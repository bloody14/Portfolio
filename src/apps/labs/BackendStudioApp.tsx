import { useState } from 'react';
import {
  STREAMING_PROTOCOLS,
  simulateApiAuthRequest,
  type SimulatedEndpoint,
  type SimulatedRole
} from '../../lib/backendSimulator.ts';
import type { AppId } from '../../data/verified/types.ts';
import { StudioChrome, type StudioMode } from './StudioChrome.tsx';
import { ConceptVisualCard } from '../../components/ui/ConceptVisualCard.tsx';

export interface BackendStudioAppProps {
  readonly onOpenApp?: ((id: AppId) => void) | undefined;
}

type BackendTab = 'api-auth' | 'db-cache' | 'queues-realtime' | 'scale-ratelimit' | 'devops-basics';
type QueueStage = 'idle' | 'queued' | 'processing' | 'retry_backoff' | 'dlq' | 'completed';

export function BackendStudioApp({ onOpenApp }: BackendStudioAppProps) {
  const [mode, setMode] = useState<StudioMode>('explore');
  const [activeTab, setActiveTab] = useState<BackendTab>('api-auth');

  // Auth / RBAC simulator state
  const [role, setRole] = useState<SimulatedRole>('user');
  const [endpoint, setEndpoint] = useState<SimulatedEndpoint>('post_admin');

  // Cache + Index simulator state
  const [cacheWarm, setCacheWarm] = useState<boolean>(false);
  const [cacheLog, setCacheLog] = useState<string>('Cache is currently cold (empty). Click Fetch Record to simulate.');
  const [useBtreeIndex, setUseBtreeIndex] = useState<boolean>(true);

  // Async Queue simulator state
  const [queueStage, setQueueStage] = useState<QueueStage>('idle');
  const [retryCount, setRetryCount] = useState<number>(0);

  // Token-bucket Rate Limiter state (5 max capacity)
  const [tokensLeft, setTokensLeft] = useState<number>(5);
  const [lastRateStatus, setLastRateStatus] = useState<string>('Ready (5 / 5 request tokens available)');

  const authResult = simulateApiAuthRequest(role, endpoint);

  const handleFetchCacheRecord = () => {
    if (cacheWarm) {
      setCacheLog('REDIS CACHE HIT -> Returned record in ~1 ms without hitting PostgreSQL.');
    } else {
      setCacheWarm(true);
      setCacheLog(
        `CACHE MISS -> Queried PostgreSQL (${useBtreeIndex ? 'B-tree index O(log N)' : 'Sequential table scan O(N)'}) and stored key in Redis (TTL=60s).`
      );
    }
  };

  const handleSendRateLimitedRequest = () => {
    if (tokensLeft > 0) {
      const next = tokensLeft - 1;
      setTokensLeft(next);
      setLastRateStatus(`200 OK — Request accepted (${next} / 5 bucket tokens remaining).`);
    } else {
      setLastRateStatus('429 Too Many Requests — Token bucket empty! Rate limiter protects downstream services.');
    }
  };

  return (
    <StudioChrome
      title="Backend & System Design Studio — APIs, Data, Async & Scale"
      integrityNote="Educational Visualization & Local State Simulators (No External Backend Server)"
      mode={mode}
      onChangeMode={setMode}
      onOpenApp={onOpenApp}
    >
      <div role="tablist" aria-label="Backend Engineering Topics" className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'api-auth', label: '1. REST API, JWT & RBAC' },
            { id: 'db-cache', label: '2. Postgres Index & Redis Cache' },
            { id: 'queues-realtime', label: '3. Queues & SSE / WebSockets' },
            { id: 'scale-ratelimit', label: '4. Rate Limit & System Design' },
            { id: 'devops-basics', label: '5. DevOps Basics & CI/CD' }
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-[var(--radius-control)] border px-2.5 py-1.5 font-mono text-xs font-bold ${
              activeTab === tab.id
                ? 'border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] shadow-[1px_1px_0px_#2B2723]'
                : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'api-auth' ? (
        <section
          aria-label="API Lifecycle, JWT and RBAC Simulator"
          className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
        >
          <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">
            {mode === 'explore'
              ? 'Test how a server acts like a careful security desk: first it checks who you are (JWT Authentication -> 401), then checks what your role can do (RBAC Authorization -> 403).'
              : 'Request lifecycle validates cryptographic JWT integrity first (401), enforces server-side RBAC policy at object boundaries (403), and emits RFC 7807 Problem Details.'}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-bold uppercase text-[var(--color-teal-primary)]">
                Simulated Visitor Role
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'anonymous', label: 'Guest (No Token)' },
                    { id: 'user', label: 'Standard User' },
                    { id: 'admin', label: 'Admin' },
                    { id: 'bad_jwt', label: 'Tampered JWT' }
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    aria-pressed={role === item.id}
                    className={`rounded-[4px] border px-2 py-1 font-mono text-xs font-semibold ${
                      role === item.id
                        ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                        : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-bold uppercase text-[var(--color-teal-primary)]">
                Target API Endpoint
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setEndpoint('get_public')}
                  aria-pressed={endpoint === 'get_public'}
                  className={`rounded-[4px] border px-2 py-1 font-mono text-xs font-semibold ${
                    endpoint === 'get_public'
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                  }`}
                >
                  GET /api/v1/projects
                </button>
                <button
                  type="button"
                  onClick={() => setEndpoint('post_admin')}
                  aria-pressed={endpoint === 'post_admin'}
                  className={`rounded-[4px] border px-2 py-1 font-mono text-xs font-semibold ${
                    endpoint === 'post_admin'
                      ? 'border-[var(--color-border-strong)] bg-[var(--color-teal-tint)]'
                      : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)]'
                  }`}
                >
                  POST /api/v1/projects/verify
                </button>
              </div>
            </div>
          </div>

          <div
            role="status"
            className={`rounded-[var(--radius-control)] border p-3 ${
              authResult.statusCode === 200
                ? 'border-[var(--color-border-strong)] bg-[var(--color-sage-tint)]'
                : 'border-[var(--color-terracotta)] bg-[#F9E3DF]'
            }`}
          >
            <p className="font-mono text-xs font-bold">HTTP Status: {authResult.statusCode}</p>
            <p className="mt-1 text-xs text-[var(--color-ink-primary)]">
              {mode === 'explore' ? authResult.exploreSummary : authResult.technicalTrace}
            </p>
            <pre className="mt-2 overflow-x-auto rounded-[4px] bg-[#1B1D1B] p-2 font-mono text-[11px] text-[#F2EDE0]">
              {authResult.responseJson}
            </pre>
          </div>
        </section>
      ) : null}

      {activeTab === 'db-cache' ? (
        <section
          aria-label="Database Indexing and Redis Cache Simulator"
          className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
        >
          <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">
            {mode === 'explore'
              ? 'Caching keeps frequent answers in ultra-fast memory (Redis) so the main database stays relaxed. Database indexes work like a book table of contents.'
              : 'Cache-aside pattern stores hot read models with TTL expiration & mutation invalidation; PostgreSQL B-tree indexes avoid O(N) sequential disk scans on selective predicates.'}
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleFetchCacheRecord}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-3 py-1.5 font-mono text-xs font-bold shadow-[1px_1px_0px_#2B2723]"
            >
              Fetch Record (project:42)
            </button>
            <button
              type="button"
              onClick={() => {
                setCacheWarm(false);
                setCacheLog('Cache key evicted (mutation invalidation). Next read queries PostgreSQL.');
              }}
              className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-3 py-1.5 font-mono text-xs font-semibold"
            >
              Invalidate Cache Key
            </button>
            <label className="flex items-center gap-1.5 font-mono text-xs font-semibold">
              <input
                type="checkbox"
                checked={useBtreeIndex}
                onChange={(e) => setUseBtreeIndex(e.target.checked)}
              />
              Postgres B-Tree Index Active
            </label>
          </div>

          <div role="status" className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] p-3 font-mono text-xs">
            <p className="font-bold">State: {cacheWarm ? 'WARM IN REDIS' : 'COLD / EVICTED'}</p>
            <p className="mt-1">{cacheLog}</p>
          </div>
        </section>
      ) : null}

      {activeTab === 'queues-realtime' ? (
        <section
          aria-label="Async Queues and Real-Time Streaming"
          className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
        >
          <div className="space-y-2">
            <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">
              Async Worker & Retry / Dead-Letter Queue Simulator
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={queueStage === 'queued' || queueStage === 'processing' || queueStage === 'retry_backoff'}
                onClick={() => {
                  setQueueStage('queued');
                  setRetryCount(0);
                }}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-teal-tint)] px-2.5 py-1 font-mono text-xs font-bold disabled:opacity-45"
              >
                1. Enqueue Job
              </button>
              <button
                type="button"
                disabled={queueStage !== 'queued' && queueStage !== 'retry_backoff'}
                onClick={() => setQueueStage('processing')}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-1 font-mono text-xs font-semibold disabled:opacity-45"
              >
                2. Worker Pick Up
              </button>
              <button
                type="button"
                disabled={queueStage !== 'processing'}
                onClick={() => {
                  const nextRetry = retryCount + 1;
                  setRetryCount(nextRetry);
                  setQueueStage(nextRetry >= 3 ? 'dlq' : 'retry_backoff');
                }}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-tint)] px-2.5 py-1 font-mono text-xs font-semibold disabled:opacity-45"
              >
                3. Simulate Failure ({retryCount}/3)
              </button>
              <button
                type="button"
                disabled={queueStage !== 'processing'}
                onClick={() => setQueueStage('completed')}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-sage-tint)] px-2.5 py-1 font-mono text-xs font-semibold disabled:opacity-45"
              >
                Complete Job
              </button>
            </div>
            <p role="status" className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-2.5 font-mono text-xs">
              Queue Stage: <strong>{queueStage.toUpperCase()}</strong>
              {queueStage === 'dlq' ? ' — Max retries hit; isolated in Dead-Letter Queue for inspection.' : ''}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            {STREAMING_PROTOCOLS.map((proto) => (
              <div
                key={proto.name}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/65 p-2.5"
              >
                <h3 className="font-mono text-xs font-bold text-[var(--color-ink-primary)]">{proto.name}</h3>
                <p className="font-mono text-[10px] font-semibold text-[var(--color-teal-primary)]">{proto.direction}</p>
                <p className="mt-1 text-xs text-[var(--color-ink-primary)]">
                  {mode === 'explore' ? proto.exploreUseCase : proto.technicalNote}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {activeTab === 'scale-ratelimit' ? (
        <section
          aria-label="Rate Limiting and System Architecture"
          className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">
                Token-Bucket Rate Limiter Simulator ({tokensLeft} / 5 tokens)
              </p>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handleSendRateLimitedRequest}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-ochre-folder)] px-2.5 py-1 font-mono text-xs font-bold"
                >
                  Send Request (-1 token)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTokensLeft(5);
                    setLastRateStatus('Bucket refilled (5 / 5 tokens available).');
                  }}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)] px-2.5 py-1 font-mono text-xs font-semibold"
                >
                  Refill Bucket
                </button>
              </div>
            </div>
            <p role="status" className="rounded-[4px] border border-[var(--color-border-subtle)] bg-[var(--color-surface-beige)] p-2 font-mono text-xs">
              {lastRateStatus}
            </p>
          </div>

          <div className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-3">
            <p className="mb-2 font-mono text-xs font-bold uppercase text-[var(--color-ink-primary)]">
              Scalable Multi-Tier Architecture Flow
            </p>
            <div className="grid gap-2 sm:grid-cols-4">
              {[
                { step: '1. Edge / CDN', detail: 'Static HTML + SRI assets cached close to visitors' },
                { step: '2. API Gateway', detail: 'Rate limit, CORS, JWT verification & schema checks' },
                { step: '3. Stateless API', detail: 'Horizontal autoscaling FastAPI/Node workers' },
                { step: '4. Data & Async', detail: 'Redis cache + Postgres primary + DLQ jobs' }
              ].map((node) => (
                <div
                  key={node.step}
                  className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-2"
                >
                  <span className="block font-mono text-[11px] font-bold text-[var(--color-teal-primary)]">
                    {node.step}
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--color-ink-primary)]">{node.detail}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {activeTab === 'devops-basics' ? (
        <section
          aria-label="DevOps Basics and CI/CD Fundamentals"
          className="space-y-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--color-border-strong)] bg-[var(--color-surface-paper)] p-3.5"
        >
          <p className="text-xs leading-relaxed text-[var(--color-ink-primary)]">
            {mode === 'explore'
              ? 'DevOps basics keep code reliable between your laptop and production: package the app inside Docker, verify it automatically with Pytest & Postman before merging, route traffic cleanly through Linux + Nginx, and watch health logs.'
              : 'Foundational DevOps workflow pairs immutable multi-stage Docker builds and least-privilege Linux runtimes with Nginx TLS termination, CI/CD automated gates (GitHub Actions / Jenkins + Pytest), strict env separation, and health/error monitoring.'}
          </p>

          <ConceptVisualCard kind="devops_cicd" />

          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              {
                title: '1. Containerization (Docker Basics)',
                explore: 'Runs Python APIs and PostgreSQL with identical dependencies across local machines and servers.',
                technical: 'Multi-stage builds separate build tools from minimal runtime layers, run as non-root UID, and pass config via injected env vars rather than baked secrets.'
              },
              {
                title: '2. Linux & Nginx Reverse Proxy',
                explore: 'Linux hosts the process safely while Nginx handles incoming HTTPS traffic and forwards it cleanly.',
                technical: 'Nginx terminates TLS, enforces request body limits and security headers, serves static assets, and proxies `/api/*` upstream to FastAPI/Gunicorn/Flask.'
              },
              {
                title: '3. CI/CD & API Testing (GitHub / Jenkins / Pytest)',
                explore: 'Every Git push automatically checks formatting, unit tests, and API endpoints before deployment.',
                technical: 'Automated pipelines run `pytest`, Postman/Newman API contract checks, dependency audits, and immutable build artifacts prior to environment promotion.'
              },
              {
                title: '4. Environment Management & Monitoring',
                explore: 'Keeps dev, staging, and production settings isolated while tracking uptime and error logs.',
                technical: 'Strict `.env` separation keeps secrets outside Git, alongside structured JSON logs, `/readyz` readiness & `/healthz` liveness probes, and latency/error alerting.'
              }
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-surface-beige)]/70 p-2.5"
              >
                <p className="font-mono text-xs font-bold text-[var(--color-teal-primary)]">{card.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-primary)]">
                  {mode === 'explore' ? card.explore : card.technical}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </StudioChrome>
  );
}
