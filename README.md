# EdgeDeploy — Serverless CI/CD Pipeline Using AWS CodePipeline & CodeBuild

**Academic Project — Fog and Edge Computing**

**Team Members:**
- Ayush Kumar Singh
- Gaurav Singh
- Vipul Kumar Singh

---

## 1. Introduction

**EdgeDeploy** is a serverless Continuous Integration and Continuous Deployment (CI/CD) demonstration project. Whenever a developer pushes code to the `main` branch on GitHub, AWS automatically detects the commit, runs automated Vitest tests, compiles the React/Vite bundle with Node.js 22, injects dynamic build metadata into `/build-info.json`, and deploys the static website to Amazon S3—with zero always-on deployment servers.

## 2. Problem Statement & Objectives

Manual builds and manual file uploads to web hosting environments are slow, repetitive, and error-prone. EdgeDeploy solves this by automating the complete delivery pipeline:

**GitHub Push → AWS CodeConnections → CodePipeline V1 → CodeBuild → Amazon S3 → Live Website**

Key objectives:
- Trigger builds automatically on every push to `main`.
- Block broken deployments using an automated Vitest quality gate (`npm test` in CodeBuild `pre_build`).
- Display real deployed build metadata (`commit`, `buildNumber`, `buildId`, `builtAt`) loaded dynamically from `/build-info.json`, while clearly showing `Local Preview — No AWS Deployment Metadata Available` locally.
- Stay cost-controlled within AWS Free account / Free Tier allowances.
- Connect cloud-based automated delivery to Fog and Edge Computing concepts.

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 (JavaScript, CSS) |
| Build Tool | Vite 6 |
| Runtime | Node.js 22 (`npm`) |
| Testing | Vitest + React Testing Library |
| Version Control | Git & GitHub |
| GitHub Integration | AWS CodeConnections |
| CI/CD Orchestration | AWS CodePipeline V1 |
| Build & Test | AWS CodeBuild (`BUILD_GENERAL1_SMALL`) |
| Artifact & Web Hosting | Amazon S3 (separate private artifact & website buckets) |
| Infrastructure as Code | AWS CloudFormation |
| Access Control | AWS IAM (least-privilege roles) |
| Observability | Amazon CloudWatch Logs |
| Notifications (Optional) | Amazon SNS (email alerts) |

## 4. Architecture Overview

```text
GitHub Repository (main)
       │
       ▼
AWS CodeConnections (GitHub App OAuth)
       │
       ▼
AWS CodePipeline V1 (EdgeDeploy-Pipeline)
       ├── Stage 1: Source  ──► Private S3 Artifact Bucket
       ├── Stage 2: Build   ──► AWS CodeBuild (Node.js 22)
       │                          ├── npm ci
       │                          ├── npm test (Vitest gate)
       │                          ├── Write public/build-info.json
       │                          └── npm run build (dist/)
       └── Stage 3: Deploy  ──► Amazon S3 Website Bucket (Extract dist/)
                                  └── Live EdgeDeploy Website (HTTP)
```

See [docs/architecture.mmd](./docs/architecture.mmd) for the Mermaid architecture diagram.

### Fog and Edge Computing Context

- **Cloud Layer (Implemented MVP):** Serverless CI/CD control plane (`CodePipeline`, `CodeBuild`, `IAM`, `CloudWatch`, and `S3` origin).
- **Fog / Distribution Layer (Future Scope):** Regional caching nodes (such as Amazon CloudFront POPs or fog relays) caching artifacts closer to consumers.
- **Edge / Device Layer (Future Scope):** IoT gateways and edge devices receiving verified software/OTA releases.

## 5. Repository Structure

```text
edge-deploy-cicd-demo/
├── public/
│   ├── favicon.svg
│   └── build-info.json
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Hero.jsx
│   │   ├── PipelineDiagram.jsx
│   │   ├── DeploymentInfo.jsx
│   │   ├── HowItWorks.jsx
│   │   ├── TechnologyStack.jsx
│   │   ├── FogEdgeSection.jsx
│   │   ├── TeamSection.jsx
│   │   └── Footer.jsx
│   ├── data/
│   │   └── pipelineStages.js
│   ├── hooks/
│   │   └── useBuildInfo.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── tests/
│   ├── setup.js
│   ├── DeploymentInfo.test.jsx
│   ├── PipelineDiagram.test.jsx
│   └── buildInfo.test.js
├── infrastructure/
│   └── cloudformation.yaml
├── scripts/
│   ├── check-prerequisites.sh
│   ├── validate-infrastructure.sh
│   └── deploy-infrastructure.sh
├── docs/
│   ├── architecture.mmd
│   ├── AWS_MANUAL_ACTIONS.md
│   ├── AWS_SETUP.md
│   ├── COST_AND_SECURITY.md
│   ├── DEMO_SCRIPT.md
│   ├── OPTIONAL_SNS_SETUP.md
│   ├── TESTING.md
│   └── TROUBLESHOOTING.md
├── .github/workflows/
│   └── optional-local-ci.yml
├── buildspec.yml
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

## 6. Local Installation & Verification

Requires **Node.js 22+**.

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Run automated Vitest test suite
npm test

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

## 7. GitHub Initialization & Push

Create an empty GitHub repository first (do **not** commit credentials or `.env` files), then run:

```bash
git init
git add .
git commit -m "Initial EdgeDeploy implementation"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

## 8. AWS Deployment & Documentation Index

Because AWS setup requires your personal AWS account authentication and GitHub OAuth approval, follow these guides in order:

1. **[docs/AWS_MANUAL_ACTIONS.md](./docs/AWS_MANUAL_ACTIONS.md)** — Exact manual console steps and inputs required from you.
2. **[docs/AWS_SETUP.md](./docs/AWS_SETUP.md)** — Chronological setup guide (GitHub connection, CloudFormation deployment, verification).
3. **[docs/COST_AND_SECURITY.md](./docs/COST_AND_SECURITY.md)** — Verified AWS pricing, Free plan limits, IAM least-privilege, and resource cleanup.
4. **[docs/TESTING.md](./docs/TESTING.md)** — Local tests and the 5 end-to-end AWS validation scenarios (including failed-test gating).
5. **[docs/OPTIONAL_SNS_SETUP.md](./docs/OPTIONAL_SNS_SETUP.md)** — Optional email notifications via Amazon SNS.
6. **[docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md)** — Fixes for CodeConnections, CodeBuild, IAM, and S3 403/404 errors.
7. **[docs/DEMO_SCRIPT.md](./docs/DEMO_SCRIPT.md)** — 3–4 minute presentation narration script and offline fallback procedure.

## 9. Future Scope

- Amazon CloudFront CDN edge distribution and HTTPS custom domains.
- Multi-environment pipelines (`dev` / `staging` / `production`) with manual approval gates.
- Automated rollback on health-check failure.
- Multi-region replication and OTA distribution to fog nodes and IoT gateways.
- Serverless backend APIs using AWS Lambda.
