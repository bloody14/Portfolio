# Docker Architecture — Personal Developer OS

> **Scope:** Production-grade containerization strategy covering static frontend CI parity/preview verification and the optional deferred Phase 7 FastAPI backend.  
> **Strict Separation:** Static Releases 1–4 deploy `dist/` directly to S3 + CloudFront (or GCS + Cloud CDN) without requiring any backend container to render the portfolio.

---

## 1. Container Separation & 15-Point Strategy

1. **Multi-Stage Builds:**
   - *Frontend Parity Container (`Dockerfile.frontend`):* Stage 1 (`node:26-trixie-slim@sha256:...`) installs `pnpm` and locked dependencies, runs `validate-content.ts`, `vite build`, and SSR SSG prerender -> Stage 2 copies **only** `/app/dist` into `nginxinc/nginx-unprivileged` (zero source code, zero `node_modules`, zero Node runtime).
   - *Phase 7 FastAPI Container (`Dockerfile.backend`):* Stage 1 (`python:3.14-slim-trixie@sha256:...` + pinned `uv`) compiles locked bytecode into `/app/.venv` -> Stage 2 copies **only** `.venv/`, `app/`, and build-signed `corpus/` into a hardened non-root `python:3.14-slim-trixie@sha256:...` image (matching Python `3.14` ABI/symlinks and supporting Python stdlib `HEALTHCHECK`; `apt`/`dpkg` package tools purged in final layer). *(Do **not** mix a `3.14` builder `.venv` onto `distroless/python3-debian13`, which bundles Debian 13 Python `3.13`; Distroless requires either matching Python `3.13` at build time or copying `uv`-managed Python `3.14` onto `gcr.io/distroless/cc-debian13:nonroot`.)*
2. **Development vs. Production Image Separation:** Local dev uses host HMR or `compose` `target: dev` (`pnpm dev` / `uvicorn --reload`); CI verification (`Playwright`, `LHCI`, `SEC-01`–`13`) and registry pushes build strictly from `target: prod`.
3. **Minimal / Hardened Production Bases:** `nginxinc/nginx-unprivileged:*-alpine*` (~45 MB) for CI static header parity; hardened `python:3.14-slim-trixie` (`UID 10001`, `--read-only`, `--cap-drop=ALL`, `apt` lists & package tools purged) or ABI-matched `gcr.io/distroless/cc-debian13:nonroot` + standalone Python `3.14` for Phase 7 FastAPI.
4. **Non-Root Execution:** Frontend runs as numeric UID `101` on port `8080`; backend runs as numeric UID `10001`, `--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges:true`, tmpfs `/tmp` (`noexec,nosuid`).
5. **Pinned Base Versions & SHA256 Digests:** Every `FROM` pins both semantic tag and immutable `@sha256:<64-hex>` digest—zero floating `:latest` or unpinned `:slim` tags.
6. **`.dockerignore`:** Excludes `.git`, `.github`, `node_modules`, `dist`, `.venv`, `.env*`, `*.pem`, `*.key`, `docs/`, `tests/`, `playwright-report/`, and `src/data/drafts/`.
7. **Docker Compose Local Dev & Integration:** `frontend-preview` bound strictly to `127.0.0.1:4173:8080`; optional `api` service gated under `profiles: ["phase7"]` on `127.0.0.1:8000:8000` over isolated bridge networks.
8. **Environment Variable Management:** Zero secrets in `Dockerfile` `ARG`/`ENV`. Phase 7 runtime secrets mount exclusively from Cloud Secrets Manager (prod) or gitignored `.env.local` (dev).
9. **Health Checks:** Frontend exposes `GET /healthz` returning `200 ok`; Phase 7 FastAPI uses curl-free Python stdlib `urllib.request` probe against `http://127.0.0.1:8000/healthz` (superseded by ECS/Cloud Run/K8s HTTP probes in prod).
10. **Vulnerability Scanning:** CI executes `trivy image --exit-code 1 --severity HIGH,CRITICAL` + `trivy fs` on lockfiles prior to registry push, uploading SARIF to GitHub Security.
11. **Software Bill of Materials (SBOM):** Generates CycloneDX JSON SBOMs (`syft` / `trivy`) for both static releases and Phase 7 containers.
12. **Image Signing & Provenance:** Keyless OIDC **Cosign** image digest signing + `cosign attest --type cyclonedx` + SLSA v1.0 provenance (`actions/attest-build-provenance`); pre-deploy gates verify signature issuer/ref before promotion.
13. **Container Logging:** Nginx & FastAPI write structured JSON to `/dev/stdout` and `/dev/stderr` (`ts`, `severity`, `request_id`, `status`, `latency_ms`) with `\r`/`\n`/ANSI stripped and PII/headers redacted.
14. **Resource Constraints:** Frontend preview capped at `0.25 vCPU / 128 MiB / 64 PIDs`; Phase 7 FastAPI capped at `0.50 vCPU / 512 MiB / 128 PIDs` (`--workers 1`–`2` max).
15. **Reproducible Build Design *(Pending Lockfiles & Digests)*:** Once initialized at implementation time, deterministic builds rely on frozen lockfiles (`pnpm --frozen-lockfile`, `uv sync --locked`), `SOURCE_DATE_EPOCH`, BuildKit `rewrite-timestamp=true`, and verified `@sha256:<64-hex>` digests. **Honesty Note:** Reproducibility is *not yet achieved* in Phase 0—the `REPLACE_WITH_VERIFIED_SHA256` strings below are documentation placeholders requiring `docker buildx imagetools inspect` + Trivy verification prior to acceptance.

---

## 2. Documentation-Only Example Container Artifacts

*(Illustrative architecture templates only—zero executable files exist in Phase 0.)*

### 2.1 `.dockerignore` (Example)
```gitignore
.git
.github
node_modules
dist
out
.venv
__pycache__
*.pyc
.env
.env.*
*.pem
*.key
docs/
tests/
playwright-report/
coverage/
src/data/drafts/
```

### 2.2 `docker/nginx/security-headers.conf` & `default.conf` (Static Parity Example)
*(Note: Nginx drops server-level `add_header` inheritance whenever a `location` defines `add_header`; place `security-headers.conf` outside `/etc/nginx/conf.d/`—under `/etc/nginx/snippets/`—so it is never auto-included at `http {}` scope, and include it explicitly inside every `location` block.)*
```nginx
# /etc/nginx/snippets/security-headers.conf
add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src https://open.spotify.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests" always;
add_header Strict-Transport-Security "max-age=31536000" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```
```nginx
# /etc/nginx/conf.d/default.conf
log_format json_access escape=json '{"ts":"$time_iso8601","status":$status,"method":"$request_method","uri":"$uri","bytes":$body_bytes_sent,"rt":$request_time}';

server {
    listen 8080;
    server_name _;
    root /usr/share/nginx/html;
    server_tokens off;
    access_log /dev/stdout json_access;
    error_log  /dev/stderr warn;

    location = /healthz {
        access_log off;
        default_type text/plain;
        add_header Cache-Control "no-store" always;
        return 200 "ok\n";
    }

    location ^~ /assets/ {
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        try_files $uri =404;
    }

    location = /docs/resume.pdf {
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "public, max-age=0, must-revalidate" always;
        add_header Content-Disposition 'inline; filename="Resume.pdf"' always;
        try_files $uri =404;
    }

    location / {
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "public, max-age=0, must-revalidate" always;
        try_files $uri $uri/index.html =404;
    }

    error_page 404 /404.html;
    location = /404.html {
        internal;
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "no-store" always;
    }
}
```

### 2.3 `Dockerfile.frontend` (Example — CI Parity & Preview)
*(Placeholder Warning: Replace all `REPLACE_WITH_VERIFIED_SHA256` strings with verified 64-hex registry digests inspected via `docker buildx imagetools inspect` before execution; CI rejects placeholder strings.)*
```dockerfile
# syntax=docker/dockerfile:1.9
ARG NODE_IMAGE=node:26-trixie-slim@sha256:REPLACE_WITH_VERIFIED_SHA256
ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:1.27-alpine@sha256:REPLACE_WITH_VERIFIED_SHA256

FROM ${NODE_IMAGE} AS builder
ARG SOURCE_DATE_EPOCH=0
ENV NODE_ENV=production \
    SOURCE_DATE_EPOCH=${SOURCE_DATE_EPOCH}
WORKDIR /build
# Install exact pinned pnpm and verify binary version (or extract from pinned CI pnpm tarball with SHA256 check)
RUN npm install -g pnpm@12.31.0 && [ "$(pnpm --version)" = "12.31.0" ]
COPY package.json pnpm-lock.yaml .node-version ./
RUN pnpm install --frozen-lockfile
COPY tsconfig*.json vite.config.ts index.html ./
COPY public ./public
COPY scripts ./scripts
COPY src ./src
RUN pnpm exec tsc6 --noEmit && pnpm run validate:content && pnpm build && pnpm run build:ssg && pnpm run verify:csp-html

FROM ${NGINX_IMAGE} AS prod
COPY --chown=101:101 docker/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --chown=101:101 docker/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder --chown=101:101 /build/dist /usr/share/nginx/html
USER 101:101
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=2s --retries=3 \
  CMD ["wget", "-q", "--spider", "http://127.0.0.1:8080/healthz"]
CMD ["nginx", "-g", "daemon off;"]
```

### 2.4 `Dockerfile.backend` (Example — Deferred Phase 7 FastAPI)
*(Placeholder Warning: `REPLACE_WITH_VERIFIED_SHA256` must be replaced with verified multi-arch registry digests before any Phase 7 image build.)*
```dockerfile
# syntax=docker/dockerfile:1.9
ARG PYTHON_IMAGE=python:3.14-slim-trixie@sha256:REPLACE_WITH_VERIFIED_SHA256
ARG UV_IMAGE=ghcr.io/astral-sh/uv:0.14.0@sha256:REPLACE_WITH_VERIFIED_SHA256

FROM ${UV_IMAGE} AS uv-bin

FROM ${PYTHON_IMAGE} AS builder
ARG SOURCE_DATE_EPOCH=0
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    SOURCE_DATE_EPOCH=${SOURCE_DATE_EPOCH}
WORKDIR /app
COPY --from=uv-bin /uv /uvx /bin/
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project
COPY backend/app ./app
COPY backend/corpus ./corpus
RUN uv sync --frozen --no-dev --no-editable

FROM ${PYTHON_IMAGE} AS prod
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PATH="/app/.venv/bin:$PATH"
WORKDIR /app
# Harden runtime: create non-root user 10001 and purge apt/dpkg caches from final stage
RUN groupadd -g 10001 app && useradd -u 10001 -g app -s /usr/sbin/nologin -M app \
    && rm -rf /var/lib/apt/lists/* /var/cache/apt/*
COPY --from=builder --chown=10001:10001 /app/.venv /app/.venv
COPY --from=builder --chown=10001:10001 /app/app /app/app
COPY --from=builder --chown=10001:10001 /app/corpus /app/corpus
USER 10001:10001
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=2s --retries=3 \
  CMD ["/app/.venv/bin/python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/healthz', timeout=1)"]
ENTRYPOINT ["/app/.venv/bin/python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1", "--proxy-headers", "--no-access-log"]
```
*(Note: Builder and `prod` share the identical pinned `python:3.14-slim-trixie@sha256` base so `.venv` symlinks and `cp314` native extension ABIs match 100%. For ECS/Cloud Run/K8s HTTP probes, a `gcr.io/distroless/cc-debian13:nonroot` alternative is viable only if copying `uv`'s standalone managed Python `3.14` runtime alongside `.venv`.)*

### 2.5 `compose.yaml` (Local Verification & Isolated Phase 7 Integration Example)
```yaml
services:
  frontend-preview:
    build:
      context: .
      dockerfile: Dockerfile.frontend
      target: prod
    ports:
      - "127.0.0.1:4173:8080"
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=16m
      - /var/cache/nginx:noexec,nosuid,size=32m
      - /var/run:noexec,nosuid,size=4m
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    pids_limit: 64
    cpus: "0.25"
    mem_limit: 128m
    networks:
      - frontend_net

  api:
    profiles: ["phase7"]
    build:
      context: .
      dockerfile: Dockerfile.backend
      target: prod
    ports:
      - "127.0.0.1:8000:8000"
    env_file:
      - path: ./backend/.env.local
        required: false
    environment:
      ENVIRONMENT: development
      ALLOWED_ORIGINS: "http://127.0.0.1:4173"
      COPILOT_ENABLED: "false"
      CONTACT_ENABLED: "true"
    read_only: true
    tmpfs:
      - /tmp:noexec,nosuid,size=64m
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
    pids_limit: 128
    cpus: "0.50"
    mem_limit: 512m
    networks:
      - backend_net

networks:
  frontend_net:
    driver: bridge
  backend_net:
    driver: bridge
```
