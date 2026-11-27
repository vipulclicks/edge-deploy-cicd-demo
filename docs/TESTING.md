# Testing & Validation Scenarios — EdgeDeploy

This document defines the local automated tests and the 5 end-to-end AWS CI/CD validation scenarios required for project verification.

---

## Part A — Local Automated Testing (Vitest)

Run locally before every commit:

```bash
npm ci
npm test
npm run build
```

Current test suites in `tests/`:

1. `tests/buildInfo.test.js`
   - Parses valid AWS CodeBuild metadata (`environment: "aws-codebuild"`, commit SHA, build number, build ID, UTC timestamp).
   - Verifies local-preview fallback when `environment: "local-preview"`.
   - Handles `null`, `undefined`, arrays, and invalid primitives safely.
   - Handles incomplete AWS metadata without fabricating missing fields.
   - Formats valid UTC timestamps while preserving the raw UTC string.
2. `tests/DeploymentInfo.test.jsx`
   - Renders `Build Metadata Available`, commit ID, build number, build ID, UTC timestamp, and `/build-info.json` source.
   - Renders `Local Preview — No AWS Deployment Metadata Available` when metadata is absent.
   - Handles HTTP 404 or invalid JSON from `/build-info.json` without crashing the UI.
3. `tests/PipelineDiagram.test.jsx`
   - Verifies all 6 workflow stages render in order (`GitHub`, `CodeConnections`, `CodePipeline`, `CodeBuild`, `S3 Deployment`, `Live Website`).
   - Verifies supporting services chips and architectural-illustration disclaimer are visible.

---

## Part B — End-to-End AWS Pipeline Validation Scenarios

> Perform these scenarios only after deploying `infrastructure/cloudformation.yaml` and verifying the GitHub connection is **Available**.

### Test 1 — Initial Deployment

- **Action:** Push the initial `EdgeDeploy` repository to the `main` branch (`git push -u origin main`).
- **Expected Result:**
  - CodePipeline (`EdgeDeploy-Pipeline`) automatically starts.
  - **Source** stage succeeds and stores `SourceArtifact`.
  - **Build** stage runs `npm ci`, `npm test` (14/14 pass), generates `public/build-info.json`, and builds `dist/`.
  - **Deploy** stage extracts `dist/` into `WebsiteBucket`.
  - Opening `WebsiteEndpointURL` shows the live dashboard with **`Build Metadata Available`**.

### Test 2 — Automatic Update

- **Action:** Update the hero heading or subtitle in `src/components/Hero.jsx`, run `npm test` locally, then commit and push to `main`.
- **Expected Result:**
  - CodePipeline triggers automatically within seconds without running any manual upload script.
  - After completion, refreshing the S3 website URL shows the updated text, a new Git commit ID, an incremented Build Number, and a newer UTC timestamp.

### Test 3 — Failed Test Gate (Negative Test)

- **Action:** Temporarily introduce a failing assertion in a test file (for example, `expect(1).toBe(2)` in `tests/buildInfo.test.js`), commit, and push to `main`.
- **Expected Result:**
  - **Source** stage succeeds.
  - **Build** stage executes `npm test` in `pre_build`, detects the failing Vitest exit code, and **fails**.
  - **Deploy** stage **does not execute**.
  - CloudWatch Logs (`/aws/codebuild/EdgeDeploy-Build`) display the exact Vitest failure trace.
  - Visiting the S3 website URL confirms the **previously deployed working version remains online untouched**.

### Test 4 — Pipeline Recovery

- **Action:** Revert the temporary failing assertion, verify `npm test` passes locally, commit, and push to `main`.
- **Expected Result:**
  - CodePipeline executes again automatically.
  - **Source**, **Build**, and **Deploy** all succeed.
  - Live S3 website updates to the recovered commit metadata.

### Test 5 — Metadata Verification

- **Action:** Inspect the live S3 website `/build-info.json` and the **Latest Deployed Build Metadata** section on screen.
- **Expected Result:**
  - `commit` matches `git rev-parse HEAD` of the latest passing commit.
  - `buildNumber` incremented compared to Test 1 / Test 2.
  - `buildId` matches the AWS CodeBuild execution ID in CloudWatch/CodeBuild.
  - `builtAt` matches the UTC build time of the latest deployment.
