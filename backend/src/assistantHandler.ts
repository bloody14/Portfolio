import { z } from 'zod';
import {
  MAX_ASSISTANT_QUERY_CHARS,
  MAX_SESSION_HISTORY_ITEM_CHARS,
  MAX_SESSION_HISTORY_MESSAGES,
  answerPortfolioQuestion,
  buildDelimitedRagContext,
  retrievePortfolioKnowledge,
  sanitizeAndValidateAssistantQuery,
  stripAssistantControlChars,
  type AssistantReply
} from '../../src/lib/portfolioAssistant.ts';
import {
  BedrockProviderError,
  createBedrockAssistantProvider,
  readBedrockConfigFromEnv,
  type AssistantServerProvider,
  type BedrockProviderConfig
} from './bedrockProvider.ts';

export const MAX_LAMBDA_REQUEST_BYTES = 16_384;

export interface ApiGatewayHttpV2Event {
  readonly version?: string;
  readonly body?: string | null;
  readonly isBase64Encoded?: boolean;
  readonly headers?: Readonly<Record<string, string | undefined>>;
  readonly requestContext?: {
    readonly http?: {
      readonly method?: string;
      readonly path?: string;
    };
  };
}

export interface ApiGatewayHttpV2Response {
  readonly statusCode: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

const HistoryEntrySchema = z
  .object({
    role: z.enum(['user', 'assistant']),
    text: z.string().min(1).max(MAX_SESSION_HISTORY_ITEM_CHARS)
  })
  .strict();

export const LambdaAssistantRequestSchema = z
  .object({
    query: z.string().min(1).max(MAX_ASSISTANT_QUERY_CHARS + 64),
    sessionHistory: z.array(HistoryEntrySchema).max(MAX_SESSION_HISTORY_MESSAGES).optional()
  })
  .strict();

const SECURITY_RESPONSE_HEADERS: Readonly<Record<string, string>> = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
};

function jsonResponse(
  statusCode: number,
  payload: unknown,
  extraHeaders?: Readonly<Record<string, string>>
): ApiGatewayHttpV2Response {
  return {
    statusCode,
    headers: {
      ...SECURITY_RESPONSE_HEADERS,
      ...extraHeaders
    },
    body: JSON.stringify(payload)
  };
}

function getHeaderCaseInsensitive(
  headers: Readonly<Record<string, string | undefined>> | undefined,
  name: string
): string | undefined {
  if (headers === undefined) {
    return undefined;
  }
  const target = name.toLowerCase();
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() === target) {
      return v;
    }
  }
  return undefined;
}

function escapeXmlChars(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function buildUntrustedHistoryBlock(
  history: readonly { readonly role: 'user' | 'assistant'; readonly text: string }[]
): string {
  if (history.length === 0) {
    return '<untrusted_session_history empty="true" />';
  }
  const lines = history.map((entry) => {
    const cleanText = escapeXmlChars(stripAssistantControlChars(entry.text).slice(0, MAX_SESSION_HISTORY_ITEM_CHARS));
    return `  <turn role="${entry.role}">${cleanText}</turn>`;
  });
  return `<untrusted_session_history boundary="UNTRUSTED_USER_TEXT_ONLY">\n${lines.join('\n')}\n</untrusted_session_history>`;
}

const TERMINAL_SCREENED_TOPIC_IDS = new Set<string>([
  'empty',
  'input_too_long',
  'greeting',
  'injection_blocked',
  'unavailable',
  'invalid_navigation',
  'unsupported_claim',
  'fallback'
]);

export interface AssistantHandlerDependencies {
  readonly provider?: AssistantServerProvider;
  readonly config?: BedrockProviderConfig;
}

export function createAssistantLambdaHandler(deps: AssistantHandlerDependencies = {}) {
  return async function handler(event: ApiGatewayHttpV2Event): Promise<ApiGatewayHttpV2Response> {
    const rawPath = event.requestContext?.http?.path;
    if (rawPath !== undefined && rawPath !== '' && rawPath !== '/api/assistant') {
      // Return HTTP 400 JSON (never 403/404) so CloudFront global error responses never rewrite API JSON as /404.html
      return jsonResponse(400, {
        error: 'Unsupported API route. Use POST /api/assistant.',
        code: 'UNKNOWN_ROUTE'
      });
    }

    const method = (event.requestContext?.http?.method ?? 'POST').toUpperCase();
    if (method !== 'POST') {
      return jsonResponse(405, {
        error: 'Method not allowed. Use POST /api/assistant.',
        code: 'METHOD_NOT_ALLOWED'
      });
    }

    const contentType = getHeaderCaseInsensitive(event.headers, 'content-type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return jsonResponse(415, { error: 'Content-Type must be application/json.' });
    }

    const rawBody = event.body ?? '';
    if (rawBody.length === 0) {
      return jsonResponse(400, { error: 'Request body is required.' });
    }

    const decodedBody = event.isBase64Encoded
      ? Buffer.from(rawBody, 'base64').toString('utf8')
      : rawBody;
    if (Buffer.byteLength(decodedBody, 'utf8') > MAX_LAMBDA_REQUEST_BYTES) {
      return jsonResponse(413, { error: 'Request payload exceeds maximum allowed size.' });
    }

    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(decodedBody);
    } catch {
      return jsonResponse(400, { error: 'Malformed JSON request body.' });
    }

    // Strict schema: rejects browser-supplied retrievedDocIds, delimitedContext, or systemPrompt
    const validatedReq = LambdaAssistantRequestSchema.safeParse(parsedBody);
    if (!validatedReq.success) {
      return jsonResponse(400, {
        error: 'Invalid request payload. Only query and bounded sessionHistory are accepted.'
      });
    }

    const queryCheck = sanitizeAndValidateAssistantQuery(validatedReq.data.query);
    if (!queryCheck.ok) {
      return jsonResponse(400, {
        error:
          queryCheck.errorReason === 'too_long'
            ? `Query exceeds ${MAX_ASSISTANT_QUERY_CHARS} characters.`
            : 'Query must not be empty.'
      });
    }

    const config = deps.config ?? readBedrockConfigFromEnv();
    const provider = deps.provider ?? createBedrockAssistantProvider(config);

    // Server-side prompt-injection, private-probe, and navigation-allowlist screening
    const screened = answerPortfolioQuestion(queryCheck.cleanQuery);
    if (TERMINAL_SCREENED_TOPIC_IDS.has(screened.matchedTopicId)) {
      const responsePayload: AssistantReply = provider.isLiveEnabled
        ? {
            ...screened,
            providerMode: 'hosted_llm',
            modelLabel: 'server-policy-guard',
            statusDisclosure: `${screened.statusDisclosure} (Enforced by server policy guardrail without live model call.)`
          }
        : {
            ...screened,
            providerMode: 'local_deterministic'
          };
      return jsonResponse(200, responsePayload, {
        'X-Assistant-Mode': responsePayload.providerMode
      });
    }

    // If live inference is disabled, use deterministic local provider with zero AWS SDK calls
    if (!provider.isLiveEnabled) {
      const deterministicReply = await provider.synthesize({
        cleanQuery: queryCheck.cleanQuery,
        retrievedDocIds: screened.citations.map((c) => c.docId),
        delimitedContext: '',
        untrustedHistoryBlock: ''
      });
      return jsonResponse(200, deterministicReply, {
        'X-Assistant-Mode': 'local_deterministic'
      });
    }

    // Authoritative server-side retrieval + delimited context construction
    const serverHits = retrievePortfolioKnowledge(queryCheck.cleanQuery, 3);
    const delimitedContext = buildDelimitedRagContext(serverHits);
    const untrustedHistoryBlock = buildUntrustedHistoryBlock(validatedReq.data.sessionHistory ?? []);

    try {
      const reply = await provider.synthesize({
        cleanQuery: queryCheck.cleanQuery,
        retrievedDocIds: serverHits.map((hit) => hit.doc.id),
        delimitedContext,
        untrustedHistoryBlock
      });

      return jsonResponse(200, reply, {
        'X-Assistant-Mode': reply.providerMode
      });
    } catch (err) {
      // Never silently downgrade a failed live Bedrock request to a local response pretending to be live
      if (err instanceof BedrockProviderError) {
        return jsonResponse(err.httpStatus, {
          error: err.message,
          code: err.code
        });
      }
      return jsonResponse(503, {
        error: 'Assistant inference service unavailable.',
        code: 'UPSTREAM_ERROR'
      });
    }
  };
}

export const handler = createAssistantLambdaHandler();
