export type SimulatedRole = 'anonymous' | 'user' | 'admin' | 'bad_jwt';
export type SimulatedEndpoint = 'get_public' | 'post_admin';

export interface AuthSimulationResult {
  readonly statusCode: 200 | 401 | 403;
  readonly exploreSummary: string;
  readonly technicalTrace: string;
  readonly responseJson: string;
}

export function simulateApiAuthRequest(
  role: SimulatedRole,
  endpoint: SimulatedEndpoint
): AuthSimulationResult {
  if (endpoint === 'get_public' && role !== 'bad_jwt') {
    return {
      statusCode: 200,
      exploreSummary: 'Public read endpoints allow guests and logged-in visitors cleanly without admin permissions.',
      technicalTrace: 'Gateway -> RateLimit OK -> Public Route (no RBAC gate) -> Read-only Serializer -> 200 OK',
      responseJson: '{"status":200,"route":"GET /api/v1/projects","cache":"hit","items":[]}'
    };
  }

  if (role === 'anonymous' || role === 'bad_jwt') {
    return {
      statusCode: 401,
      exploreSummary:
        role === 'bad_jwt'
          ? 'The server rejected the modified or expired badge signature before opening the protected action.'
          : 'You are not signed in yet, so the protected route asks for authentication (401).',
      technicalTrace:
        role === 'bad_jwt'
          ? 'Gateway -> JWT Verify FAILED (sig/exp mismatch) -> Reject 401 Unauthorized'
          : 'Gateway -> Missing Authorization / HttpOnly Session Cookie -> Reject 401 Unauthorized',
      responseJson:
        '{"type":"about:blank","title":"Unauthorized","status":401,"detail":"Valid server-verified credentials required."}'
    };
  }

  if (role === 'user') {
    return {
      statusCode: 403,
      exploreSummary:
        'Your identity was verified, but only an Admin role may modify records—even if a user forces the request manually (403).',
      technicalTrace:
        'Gateway -> JWT Verified (role="user") -> Server RBAC Check requires "admin" -> Reject 403 Forbidden',
      responseJson:
        '{"type":"about:blank","title":"Forbidden","status":403,"detail":"Insufficient server-side role privileges (admin required)."}'
    };
  }

  return {
    statusCode: 200,
    exploreSummary: 'Signed-in Admin verified on the server: the request passes validation and completes safely.',
    technicalTrace:
      'Gateway -> JWT Verified (role="admin") -> RBAC Passed -> Schema Validated -> Audit Logged -> 200 OK',
    responseJson: '{"status":200,"route":"POST /api/v1/projects/verify","actorRole":"admin","auditRecorded":true}'
  };
}

export interface StreamingProtocolInfo {
  readonly name: string;
  readonly direction: string;
  readonly exploreUseCase: string;
  readonly technicalNote: string;
}

export const STREAMING_PROTOCOLS: readonly StreamingProtocolInfo[] = [
  {
    name: 'REST (HTTP JSON)',
    direction: 'One Request -> One Response',
    exploreUseCase: 'Everyday page loads, saving forms, checking profile or project lists.',
    technicalNote: 'Stateless cacheable HTTP semantics, idempotent GET/PUT, RFC 7807 error envelopes.'
  },
  {
    name: 'Server-Sent Events (SSE)',
    direction: 'Server -> Client One-Way Stream',
    exploreUseCase: 'Streaming an AI answer word-by-word cleanly over regular web connections.',
    technicalNote: 'Lightweight UTF-8 text/event-stream over HTTP; auto-reconnects and aborts upstream inference on close.'
  },
  {
    name: 'WebSockets (WS)',
    direction: 'Two-Way Live Channel',
    exploreUseCase: 'Multiplayer state, collaborative cursors, or rapid bi-directional chat.',
    technicalNote: 'Stateful full-duplex TCP upgrade; requires sticky routing or Redis Pub/Sub fanout horizontally.'
  }
];
