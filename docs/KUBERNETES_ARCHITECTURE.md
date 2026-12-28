# Kubernetes Architecture (Optional Profile) — Personal Developer OS

> **Architectural Stance:** **Do NOT deploy Kubernetes in Releases 1–4 or for a simple single-service Phase 7 API.**  
> Kubernetes introduces control-plane cost, minor-version upgrade overhead, and cluster operational surface that are unjustified unless explicit multi-service or GPU workloads trigger it.

---

## 1. When Kubernetes Is vs. Is Not Justified

| Workload Profile | Recommended Platform | Justification |
| --- | --- | --- |
| **Releases 1–4 (Static Portfolio OS)** | **AWS S3 + CloudFront + Route 53** *(Illustrative fixed Route 53 zone baseline `~$0.50/mo`; excludes variable/optional add-ons)* | Pure static edge delivery needs zero nodes, zero pods, and zero cluster ops. |
| **Phase 7 Standard Backend (`1–3` FastAPI services, managed LLM APIs)** | **Google Cloud Run** (`$0` idle) or **AWS ECS Fargate / App Runner** | Serverless containers eliminate Kubernetes upgrades, CNI/Gateway add-on patching, and `$73/mo` EKS control-plane fees. |
| **Optional Kubernetes (`EKS` / `GKE`)** | **GKE Autopilot** or **Amazon EKS** | **Justified ONLY when >= 1 threshold triggers:** (1) `>= 4–5` cooperating microservices needing mTLS mesh/canary routing; (2) self-hosted GPU inference (`vLLM`/`TGI`/`Triton`) requiring GPU node pools/KEDA scaling; (3) isolated multi-tenant sandbox pods or cloud-agnostic portability mandate. |

---

## 2. Amazon EKS vs. Google Cloud GKE Comparison

| Dimension | Amazon EKS | Google Cloud GKE (Autopilot) |
| --- | --- | --- |
| **Control Plane Fee** | `$0.10/hr` (`~$73/mo`, no free tier); `$0.60/hr` (`~$438/mo`) Extended Support (>14 mo). | `$0.10/hr` (`~$74.40/mo`) **offset by GCP's `$74.40/mo` Always Free Credit** for 1 cluster. |
| **Node Management** | Karpenter / EKS Auto Mode / Managed Node Groups (customer owns add-ons/ALB controller). | **Autopilot** fully manages hardened nodes, OS patching, and Pod Security baseline automatically. |
| **Workload IAM** | **EKS Pod Identity** (preferred) or IRSA (OIDC). | **Workload Identity Federation for GKE** (`iam.gke.io/gcp-service-account`). |
| **Ingress / Gateway** | AWS Load Balancer Controller (`Gateway` / `HTTPRoute` -> ALB). | Native GKE Gateway Controller (`gke-l7-global-external-managed` + Cloud Armor). |

---

## 3. All 20 Optional Kubernetes Controls

1. **Namespace:** `portfolio-os` with `pod-security.kubernetes.io/enforce: restricted`, `ResourceQuota`, and `LimitRange`.
2. **Deployment:** `portfolio-api` (`replicas: 2`, `revisionHistoryLimit: 5`, immutable `@sha256` image). Static frontend remains on Edge CDN.
3. **Service:** `ClusterIP` (`port: 80 -> targetPort: 8000`) isolating pods from external networks.
4. **Ingress / Gateway API:** `Gateway` + `HTTPRoute` routing `/api/v1/*` with SSE streaming pass-through (`8 KB` body cap, security headers).
5. **TLS:** Managed TLS 1.3 via **AWS ACM** (EKS) or **Certificate Manager** (GKE) or **cert-manager** (ACME), plus HTTP -> HTTPS `301`.
6. **ConfigMap:** `portfolio-api-config` (`ALLOWED_ORIGINS`, `COPILOT_ENABLED`, `CONTACT_ENABLED`, `MAX_INPUT_TOKENS`) — zero secrets.
7. **Secrets:** **External Secrets Operator (ESO)** syncing from AWS Secrets Manager / GCP Secret Manager (`etcd` KMS encrypted); zero plaintext `Secret` YAML in Git.
8. **Readiness Probe:** `httpGet /readyz:8000` (`periodSeconds: 10`, `failureThreshold: 3`) verifying signed corpus loaded cleanly.
9. **Liveness Probe:** `httpGet /livez:8000` (`periodSeconds: 20`, `failureThreshold: 3`) checking local event loop only (never calling upstream LLM APIs).
10. **Startup Probe:** `httpGet /livez:8000` (`periodSeconds: 3`, `failureThreshold: 10` = 30s startup budget).
11. **Resources:** `requests: { cpu: "250m", memory: "256Mi", ephemeral-storage: "64Mi" }`, `limits: { cpu: "1000m", memory: "512Mi", ephemeral-storage: "128Mi" }`.
12. **Pod Security:** `restricted` PSA; `runAsNonRoot: true`, `runAsUser: 10001`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `capabilities.drop: ["ALL"]`, `seccompProfile: RuntimeDefault`.
13. **RBAC:** Dedicated `portfolio-api-sa` with `automountServiceAccountToken: false`; separate scoped ESO ServiceAccount.
14. **NetworkPolicies:** Default-deny `Ingress`/`Egress`; allow Ingress strictly from `gateway-system:8000`; allow Egress strictly to `kube-system` `k8s-app: kube-dns` on port `53` + public HTTPS `443` **excluding** RFC1918/link-local/loopback/CGNAT (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`, `127.0.0.0/8`) plus IPv6 `fc00::/7`, `fe80::/10`, `::1/128` on dual-stack clusters (CNI SSRF block).
15. **HPA & PDB:** `autoscaling/v2` (`minReplicas: 2, maxReplicas: 10`, CPU `70%` / Memory `80%`, requiring `metrics-server` add-on on EKS) + `PodDisruptionBudget` (`minAvailable: 1`).
16. **Rolling Updates:** `maxUnavailable: 0, maxSurge: 1`, `terminationGracePeriodSeconds: 30`, `preStop` sleep (`5s`) draining active SSE streams cleanly.
17. **Rollback:** `helm rollback portfolio-api <rev>` / `kubectl rollout undo` + immutable `@sha256` GitOps tag revert.
18. **Storage:** Zero PersistentVolumeClaims (`PVC`); ephemeral `/tmp` `emptyDir` (`64Mi`). (Any synthetic RO SQL demo uses managed RDS/Cloud SQL over TLS.)
19. **Registry Pull & Auth:** Node IAM pulls from private ECR/Artifact Registry (zero `imagePullSecrets`); workload creds via EKS Pod Identity / GKE WIF.
20. **Helm Packaging:** Single `deploy/helm/portfolio-api/` chart (`values.yaml`, `values-eks.yaml`, `values-gke.yaml`) validated via `helm lint`, `kubeconform -strict`, and `trivy config` in CI.

---

## 4. Documentation-Only Example Manifest Structure

*(Illustrative snippets only—`REPLACE_WITH_VERIFIED_SHA256` must be replaced with verified 64-hex registry digests prior to deployment; no deployed resources exist in Phase 0.)*

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: portfolio-os
  labels:
    pod-security.kubernetes.io/enforce: restricted
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: portfolio-api
  namespace: portfolio-os
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  selector:
    matchLabels: { app.kubernetes.io/name: portfolio-api }
  template:
    metadata:
      labels: { app.kubernetes.io/name: portfolio-api }
    spec:
      serviceAccountName: portfolio-api-sa
      automountServiceAccountToken: false
      terminationGracePeriodSeconds: 30
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        fsGroup: 10001
        seccompProfile: { type: RuntimeDefault }
      containers:
        - name: fastapi
          image: "REGISTRY/portfolio-api@sha256:REPLACE_WITH_VERIFIED_SHA256"
          ports: [{ name: http, containerPort: 8000 }]
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: { drop: ["ALL"] }
          resources:
            requests: { cpu: "250m", memory: "256Mi", ephemeral-storage: "64Mi" }
            limits: { cpu: "1000m", memory: "512Mi", ephemeral-storage: "128Mi" }
          startupProbe: { httpGet: { path: /livez, port: http }, periodSeconds: 3, failureThreshold: 10 }
          readinessProbe: { httpGet: { path: /readyz, port: http }, periodSeconds: 10, failureThreshold: 3 }
          livenessProbe: { httpGet: { path: /livez, port: http }, periodSeconds: 20, failureThreshold: 3 }
          volumeMounts: [{ name: tmp, mountPath: /tmp }]
      volumes:
        - name: tmp
          emptyDir: { sizeLimit: 64Mi }
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: portfolio-api-netpol
  namespace: portfolio-os
spec:
  podSelector: { matchLabels: { app.kubernetes.io/name: portfolio-api } }
  policyTypes: ["Ingress", "Egress"]
  ingress:
    - from: [{ namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: gateway-system } } }]
      ports: [{ protocol: TCP, port: 8000 }]
  egress:
    - to:
        - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }
          podSelector: { matchLabels: { k8s-app: kube-dns } }
      ports: [{ protocol: UDP, port: 53 }, { protocol: TCP, port: 53 }]
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except: [10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 169.254.0.0/16, 100.64.0.0/10, 127.0.0.0/8]
      ports: [{ protocol: TCP, port: 443 }]
```
