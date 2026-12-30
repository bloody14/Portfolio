import { z } from 'zod';
import { CANONICAL_APP_ID_SET, CANONICAL_APP_IDS } from '../os/registry.ts';
import type { AppId } from '../data/verified/types.ts';

export type AssistantProviderMode = 'local_deterministic' | 'hosted_llm';

export interface AssistantCitationPayload {
  readonly docId: string;
  readonly title: string;
  readonly sourceRef: string;
  readonly verifiedStatus: string;
}

export interface AssistantActionPayload {
  readonly label: string;
  readonly actionType: 'open_app' | 'open_contact' | 'start_tour';
  readonly appId?: AppId;
}

/**
 * Untrusted client payload sent to hosted API Gateway -> Lambda endpoint.
 * NEVER send browser-supplied retrievedDocIds or delimitedContext; the server MUST retrieve context independently.
 */
export interface AssistantApiRequest {
  readonly query: string;
  readonly sessionHistory: readonly { readonly role: 'user' | 'assistant'; readonly text: string }[];
}

export interface AssistantApiResponse {
  readonly heading: string;
  readonly answer: string;
  readonly statusDisclosure: string;
  readonly matchedTopicId: string;
  readonly providerMode: AssistantProviderMode;
  readonly modelLabel?: string;
  readonly citations: readonly AssistantCitationPayload[];
  readonly links: readonly AssistantActionPayload[];
}

export interface PortfolioApiClient {
  readonly enabled: boolean;
  readonly providerMode: AssistantProviderMode;
  readonly endpointLabel: string;
  readonly requestAssistant?: (
    payload: AssistantApiRequest,
    signal?: AbortSignal
  ) => Promise<AssistantApiResponse>;
}

const CanonicalAppIdZod = z.enum(CANONICAL_APP_IDS);

function hasUnsafeControlOrBidi(raw: string): boolean {
  for (const ch of raw) {
    const code = ch.codePointAt(0) ?? 0;
    const isCtrl = (code <= 0x1f && code !== 0x0a) || (code >= 0x7f && code <= 0x9f);
    const isBidi =
      (code >= 0x202a && code <= 0x202e) ||
      (code >= 0x2066 && code <= 0x2069) ||
      (code >= 0x200b && code <= 0x200f) ||
      code === 0xfeff ||
      (code >= 0xe0000 && code <= 0xe007f);
    if (isCtrl || isBidi) {
      return true;
    }
  }
  return false;
}

const SafePlainTextString = (minLen: number, maxLen: number) =>
  z
    .string()
    .trim()
    .min(minLen)
    .max(maxLen)
    .refine((val) => !hasUnsafeControlOrBidi(val), {
      message: 'Text contains forbidden control or bidi characters.'
    });

export const AssistantApiResponseSchema = z
  .object({
    heading: SafePlainTextString(1, 160),
    answer: SafePlainTextString(1, 2000),
    statusDisclosure: SafePlainTextString(1, 320),
    matchedTopicId: SafePlainTextString(1, 80),
    providerMode: z.literal('hosted_llm'),
    modelLabel: SafePlainTextString(1, 80).optional(),
    citations: z
      .array(
        z
          .object({
            docId: SafePlainTextString(1, 80),
            title: SafePlainTextString(1, 160),
            sourceRef: SafePlainTextString(1, 160),
            verifiedStatus: SafePlainTextString(1, 60)
          })
          .strict()
      )
      .max(6),
    links: z
      .array(
        z
          .object({
            label: SafePlainTextString(1, 80),
            actionType: z.enum(['open_app', 'open_contact', 'start_tour']),
            appId: CanonicalAppIdZod.optional()
          })
          .strict()
          .superRefine((val, ctx) => {
            if (val.actionType === 'open_app' && val.appId === undefined) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'open_app action requires a canonical appId.'
              });
            }
            if (val.actionType !== 'open_app' && val.appId !== undefined) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: 'Non-app navigation action must not carry appId.'
              });
            }
          })
      )
      .max(5)
  })
  .strict();

export class AssistantApiError extends Error {
  readonly statusCode: number;
  readonly isRetryable: boolean;

  constructor(message: string, statusCode: number, isRetryable: boolean) {
    super(message);
    this.name = 'AssistantApiError';
    this.statusCode = statusCode;
    this.isRetryable = isRetryable;
  }
}

const SAME_ORIGIN_API_PATH_RE = /^\/api\/[a-zA-Z0-9/_-]+$/;

/**
 * Validates optional same-origin `/api/...` path so browsers never send credentials
 * or connect to unapproved external hosts outside CloudFront CSP (`connect-src 'self'`).
 */
export function sanitizeAssistantEndpointPath(rawPath: string | undefined | null): string | null {
  if (rawPath === undefined || rawPath === null) {
    return null;
  }
  const trimmed = rawPath.trim();
  if (!SAME_ORIGIN_API_PATH_RE.test(trimmed) || trimmed.includes('..')) {
    return null;
  }
  return trimmed;
}

export function createHttpPortfolioAssistantClient(endpointPath: string): PortfolioApiClient {
  const safePath = sanitizeAssistantEndpointPath(endpointPath);
  if (safePath === null) {
    return staticPortfolioApiClient;
  }

  return {
    enabled: true,
    providerMode: 'hosted_llm',
    endpointLabel: `CloudFront -> API Gateway -> AWS Lambda (${safePath})`,
    async requestAssistant(payload: AssistantApiRequest, externalSignal?: AbortSignal): Promise<AssistantApiResponse> {
      const timeoutController = new AbortController();
      let timedOut = false;
      const timerId = globalThis.setTimeout(() => {
        timedOut = true;
        timeoutController.abort();
      }, 10_000);
      const onExternalAbort = () => timeoutController.abort();
      externalSignal?.addEventListener('abort', onExternalAbort);

      try {
        const res = await fetch(safePath, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload),
          signal: timeoutController.signal,
          credentials: 'omit'
        });

        if (res.status === 429) {
          throw new AssistantApiError('Rate limit reached. Please wait a moment before retrying.', 429, true);
        }
        if (!res.ok) {
          throw new AssistantApiError(
            `Assistant service unavailable (HTTP ${res.status}).`,
            res.status,
            res.status >= 500 || res.status === 408
          );
        }

        const contentType = res.headers?.get('content-type');
        if (contentType !== null && contentType !== undefined && !contentType.toLowerCase().includes('application/json')) {
          throw new AssistantApiError('Hosted assistant returned unexpected content type.', 502, true);
        }

        const rawJson: unknown = await res.json();
        const parsed = AssistantApiResponseSchema.safeParse(rawJson);
        if (!parsed.success) {
          throw new AssistantApiError('Hosted assistant returned an invalid or empty response payload.', 502, true);
        }

        const sanitizedLinks: AssistantActionPayload[] = parsed.data.links
          .filter((item) => {
            if (item.actionType === 'open_app') {
              return item.appId !== undefined && CANONICAL_APP_ID_SET.has(item.appId);
            }
            return true;
          })
          .map((item) => ({
            label: item.label,
            actionType: item.actionType,
            ...(item.appId !== undefined ? { appId: item.appId } : {})
          }));

        return {
          heading: parsed.data.heading,
          answer: parsed.data.answer,
          statusDisclosure: parsed.data.statusDisclosure,
          matchedTopicId: parsed.data.matchedTopicId,
          providerMode: parsed.data.providerMode,
          ...(parsed.data.modelLabel !== undefined ? { modelLabel: parsed.data.modelLabel } : {}),
          citations: parsed.data.citations,
          links: sanitizedLinks
        };
      } catch (err) {
        if (err instanceof AssistantApiError) {
          throw err;
        }
        if (err instanceof Error && err.name === 'AbortError') {
          if (externalSignal?.aborted && !timedOut) {
            throw new AssistantApiError('Assistant request was cancelled.', 499, false);
          }
          throw new AssistantApiError('Assistant request timed out after 10 seconds.', 504, true);
        }
        throw new AssistantApiError('Unable to reach the hosted AI assistant endpoint.', 503, true);
      } finally {
        globalThis.clearTimeout(timerId);
        externalSignal?.removeEventListener('abort', onExternalAbort);
      }
    }
  };
}

const CONFIGURED_ENDPOINT = sanitizeAssistantEndpointPath(
  typeof import.meta !== 'undefined' && typeof import.meta.env !== 'undefined'
    ? (import.meta.env['VITE_ASSISTANT_API_PATH'] as string | undefined)
    : undefined
);

export const staticPortfolioApiClient: PortfolioApiClient = {
  enabled: false,
  providerMode: 'local_deterministic',
  endpointLabel: 'Local Grounded RAG Engine (No Hosted LLM API Configured)'
};

export function resolveActivePortfolioApiClient(): PortfolioApiClient {
  if (CONFIGURED_ENDPOINT !== null) {
    return createHttpPortfolioAssistantClient(CONFIGURED_ENDPOINT);
  }
  return staticPortfolioApiClient;
}
