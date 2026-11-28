# EdgeDeploy — Serverless CI/CD Pipeline

**Academic Project — Fog and Edge Computing**

**Team Members:**
- Ayush Kumar Singh
- Gaurav Singh
- Vipul Kumar Singh

---

## Working Demo Video

> [!IMPORTANT]
> **Watch the End-to-End Working Demo:**  
> [Watch EdgeDeploy Live CI/CD Demo Video (Google Drive)](https://drive.google.com/file/d/1R37lsy0QKm_iuH55EEz-IsS3uWzcppXB/view?usp=sharing)
>
> Demonstrates automated Git push triggers, Vitest test gating, AWS CodeBuild compilation, and live Amazon S3 static website deployment.

---

## Overview

**EdgeDeploy** demonstrates a serverless Continuous Integration and Continuous Deployment (CI/CD) pipeline on AWS. Every push to the `main` branch on GitHub automatically triggers tests, builds the React + Vite application with Node.js 22, injects real build metadata into `/build-info.json`, and deploys the static site to Amazon S3.

**Pipeline Flow:**  
`GitHub (main) → AWS CodeConnections → AWS CodePipeline V1 → AWS CodeBuild (Vitest + Vite) → Amazon S3 Website`

See [docs/architecture.mmd](./docs/architecture.mmd) for the Mermaid architecture diagram.

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6 |
| Testing | Vitest, React Testing Library |
| Runtime | Node.js 22 |
| CI/CD | AWS CodeConnections, CodePipeline V1, CodeBuild (`BUILD_GENERAL1_SMALL`) |
| Hosting & Artifacts | Amazon S3 (private artifact bucket + public static website bucket) |
| Infrastructure as Code | AWS CloudFormation (`infrastructure/cloudformation.yaml`) |
| Observability & Security | Amazon CloudWatch Logs, least-privilege AWS IAM |

---

## Local Development

Requires **Node.js 22+**.

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server
npm test         # Run Vitest test suite
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build locally
```

Locally, the app displays **`Local Preview — No AWS Deployment Metadata Available`** when `/build-info.json` does not come from AWS CodeBuild.

---

## Repository Structure

```text
├── buildspec.yml                 # CodeBuild install, Vitest gate, build-info.json & Vite build
├── index.html
├── package.json
├── vite.config.js
├── public/                       # Static assets & fallback build-info.json
├── src/                          # React components, hooks, styles, pipeline stage data
├── tests/                        # Vitest automated unit & component tests
├── infrastructure/
│   └── cloudformation.yaml       # Complete AWS CI/CD Infrastructure-as-Code template
├── scripts/                      # Prerequisite, validation & CloudFormation deploy scripts
├── docs/
│   └── architecture.mmd          # Mermaid architecture diagram
└── .github/workflows/            # Optional PR validation workflow
```
