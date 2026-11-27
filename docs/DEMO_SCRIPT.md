# Video & Live Demonstration Script — EdgeDeploy (3–4 Minutes)

Target duration: **3 minutes 30 seconds**.
Follows the recommended 14-point recording sequence.

---

## Pre-Recording Checklist

- [ ] Terminal open inside repository root (`edge-deploy-cicd-demo`), showing `src/components/Hero.jsx` in your editor.
- [ ] GitHub repository open in Browser Tab 1.
- [ ] AWS Console → **CodePipeline → `EdgeDeploy-Pipeline`** open in Browser Tab 2.
- [ ] AWS Console → **CloudWatch Logs → `/aws/codebuild/EdgeDeploy-Build`** (or CodeBuild build history) open in Browser Tab 3.
- [ ] Live **S3 Static Website Endpoint** (`http://...s3-website-...amazonaws.com`) open in Browser Tab 4.

---

## Spoken Narration & Screen Cues

### 1. Introduction & Problem Statement (0:00 – 0:30)

- **On Screen:** EdgeDeploy live website (Tab 4) or title slide showing team names (Ayush Kumar Singh, Gaurav Singh, Vipul Kumar Singh) and subject (*Fog and Edge Computing*).
- **Narration:**
  > "Hello everyone. We are Ayush Kumar Singh, Gaurav Singh, and Vipul Kumar Singh, presenting our Fog and Edge Computing project: **EdgeDeploy — a Serverless CI/CD Pipeline using AWS CodePipeline and CodeBuild**.
  > In traditional workflows, developers manually build code, run tests locally, and upload files to hosting servers—a slow and error-prone process. Our project eliminates manual deployment completely: whenever a developer pushes code to GitHub, AWS automatically detects the commit, tests it, builds it, and deploys the updated web application to Amazon S3."

### 2. GitHub Repository & `buildspec.yml` (0:30 – 1:00)

- **On Screen:** Switch to Tab 1 (GitHub repo), then open `buildspec.yml` and `infrastructure/cloudformation.yaml`.
- **Narration:**
  > "Here is our GitHub repository containing the React and Vite dashboard, Vitest automated tests, our CloudFormation Infrastructure-as-Code template, and `buildspec.yml`.
  > In `buildspec.yml`, CodeBuild runs inside a managed Node.js 22 container: first `npm ci` installs dependencies, then `npm test` runs our Vitest suite—if any test fails, the pipeline immediately stops so broken code never reaches production. Next, CodeBuild dynamically generates `public/build-info.json` using real CodeBuild environment variables like the commit SHA and build number, compiles the bundle into `dist/`, and passes only `dist/` to the Deploy stage."

### 3. Pipeline Architecture & AWS CodePipeline / CodeBuild (1:00 – 1:45)

- **On Screen:** Switch to Tab 2 (`EdgeDeploy-Pipeline` in AWS CodePipeline) and briefly show Tab 3 (CodeBuild logs in CloudWatch), pointing out the 3 stages: **Source**, **Build**, and **Deploy**.
- **Narration:**
  > "Inside AWS CodePipeline V1, we have three serverless stages:
  > First, **Source** uses AWS CodeConnections with the AWS Connector for GitHub App to securely detect pushes on `main`.
  > Second, **Build** runs `EdgeDeploy-Build` on ephemeral `BUILD_GENERAL1_SMALL` compute and streams logs to CloudWatch.
  > Third, **Deploy** extracts the compiled `dist/` artifact directly into our dedicated public S3 website bucket, kept strictly separate from our private encrypted artifact bucket using least-privilege IAM roles."

### 4. Inspecting the Live S3 Website & Triggering a Real Update (1:45 – 2:45)

- **On Screen:** Show Tab 4 (current S3 website endpoint, highlighting the **Build Metadata Available** badge, Build Number, and Commit ID). Then switch to editor, edit the subheading or badge note in `src/components/Hero.jsx` (or heading text), save, and run in terminal:
  ```bash
  git add src/components/Hero.jsx
  git commit -m "Demo: update EdgeDeploy hero text"
  git push origin main
  ```
- **Narration:**
  > "Right now, the live S3 website displays **`Build Metadata Available`** along with the exact Git commit ID, CodeBuild build number, and UTC timestamp from `/build-info.json`.
  > Let's prove the automation live. I'll update a line in `src/components/Hero.jsx`, commit, and push to `main`. Notice I am not running any manual upload or deploy command."

- **On Screen:** Switch back to Tab 2 (CodePipeline). Show Source → Build → Deploy transitioning to **Succeeded**. Then switch to Tab 4 and hard-refresh the S3 website URL!
- **Narration:**
  > "AWS CodeConnections detected our push immediately, CodePipeline triggered `EdgeDeploy-Build`, all Vitest tests passed, and S3 Deploy extracted the new bundle. Refreshing the S3 website endpoint now shows our updated text and an incremented Build Number, new Commit ID, and updated UTC timestamp."

### 5. Fog & Edge Computing Connection + Cost-Efficient Conclusion (2:45 – 3:30)

- **On Screen:** Scroll to the **From Cloud Automation to Fog & Edge Delivery** section on the refreshed EdgeDeploy site.
- **Narration:**
  > "From a Fog and Edge Computing perspective, this MVP implements the **Cloud Layer**—centralized serverless CI/CD automation and S3 origin hosting. In future work, a **Fog/Distribution Layer** such as CloudFront POPs or regional fog nodes caches artifacts closer to users, and an **Edge Layer** distributes verified updates to IoT gateways and client devices.
  > Finally, by using one CodePipeline V1 pipeline, `BUILD_GENERAL1_SMALL` compute, short CloudWatch retention, and zero always-on EC2 servers, the entire setup stays minimal and cost-controlled within AWS Free allowances. Thank you!"

---

## Emergency Fallback Procedure (If Internet / AWS Console Fails During Live Demo)

If Wi-Fi or AWS Console access fails during an in-person presentation:

1. **Pre-recorded Video Backup:** Play your previously recorded successful end-to-end run (Steps 1–14) directly from your laptop.
2. **Local Live Execution:** Run `npm test && npm run build && npm run preview` locally in the terminal to demonstrate:
   - All 14 Vitest automated tests passing.
   - How EdgeDeploy honestly reports **`Local Preview — No AWS Deployment Metadata Available`** when `/build-info.json` lacks AWS CodeBuild metadata (proving no fake metadata is hardcoded).
3. **Architecture & IaC Walkthrough:** Show `docs/architecture.mmd`, `buildspec.yml`, and `infrastructure/cloudformation.yaml` directly in your editor and run `./scripts/validate-infrastructure.sh` offline.
4. **Never** fake an AWS screenshot or claim a live push occurred during the fallback.
