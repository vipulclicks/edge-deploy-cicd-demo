# AWS Setup Guide — EdgeDeploy Serverless CI/CD Pipeline

This guide explains every AWS setup step in chronological order, separating **manual authentication steps** (which require your personal AWS Console and GitHub login) from **automated CloudFormation provisioning**.

---

## Step 1 — Prepare Your AWS Account and Region

1. Sign in to the AWS Management Console using an IAM user or IAM Identity Center (SSO) user with administrative or CloudFormation/CI/CD deployment permissions (avoid daily operations with the root account).
2. Choose **one consistent AWS Region** for all resources (for example, `us-east-1` or `ap-south-1`).
   - Your CodeConnections connection, S3 buckets, CodeBuild project, CloudWatch log group, and CodePipeline V1 pipeline **must** reside in the same region.
3. Verify you are on an eligible AWS Free account plan or Free Tier account and set up a billing alarm or AWS Budget ($1.00 threshold) before provisioning resources.

---

## Step 2 — Push Code to Your GitHub Repository (Local Terminal)

Before CodePipeline can fetch source code, your repository must exist on GitHub with `main` as the branch:

```bash
git init
git add .
git commit -m "Initial EdgeDeploy implementation"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

---

## Step 3 — Create and Authorize the GitHub Connection (Manual OAuth Step)

CloudFormation cannot perform interactive GitHub OAuth authorization. You must create and authorize the connection once in the AWS Console:

1. Open **AWS Console → Developer Tools → CodePipeline → Settings → Connections** (or search **CodeConnections**).
2. Click **Create connection**.
3. Select provider: **GitHub**.
4. Enter a connection name, for example: `edgedeploy-github-conn`.
5. Click **Connect to GitHub**.
6. In the GitHub OAuth popup, authorize **AWS Connector for GitHub**.
7. Click **Install a new app**, choose your GitHub account/organization, and grant access to your `edge-deploy-cicd-demo` repository (recommended: **Only select repositories**).
8. Click **Connect**.
9. Confirm the connection status changes from **Pending** to **Available**.
10. Copy the **Connection ARN** (format: `arn:aws:codeconnections:<region>:<account-id>:connection/<uuid>`).

---

## Step 4 — Verify Local Prerequisites & Validate Template

Run the local prerequisite check and template validator:

```bash
chmod +x scripts/*.sh
./scripts/check-prerequisites.sh
./scripts/validate-infrastructure.sh
```

---

## Step 5 — Deploy Infrastructure via CloudFormation

`infrastructure/cloudformation.yaml` provisions:

- **ArtifactBucket**: Private encrypted S3 bucket with versioning and 14-day artifact expiration.
- **WebsiteBucket**: S3 bucket configured for static website hosting (`index.html` index & SPA error document).
- **CodeBuildLogGroup**: `/aws/codebuild/EdgeDeploy-Build` with 7-day log retention.
- **CodeBuildServiceRole**: Least-privilege IAM role for CodeBuild.
- **CodePipelineServiceRole**: Least-privilege IAM role for CodePipeline V1 with separated bucket-level and object-level S3 permissions for `ArtifactBucket` and `WebsiteBucket` (supporting CodePipeline's S3 Deploy extraction action).
- **CodeBuildProject**: `EdgeDeploy-Build` (`BUILD_GENERAL1_SMALL`, `aws/codebuild/amazonlinux-x86_64-standard:5.0`, Node.js 22 via `buildspec.yml`).
- **DeploymentPipeline**: `EdgeDeploy-Pipeline` (`PipelineType: V1`) with Source → Build → Deploy stages.

### Account-Level S3 Block Public Access Check (If Enabling Public Website)

By default, `MakeWebsitePublic` is set to `'false'`. To expose the S3 static website URL publicly for your academic demo:

1. Verify **Amazon S3 → Block Public Access settings for this account** does **not** force `BlockPublicPolicy` and `RestrictPublicBuckets` at the account level.
   - **Important:** Never weaken account-wide security settings automatically if your organization or account policy enforces them. If account-level policies forbid public S3 bucket policies, keep `MakeWebsitePublic=false` and inspect deployed files via authenticated S3 Console / AWS CLI, or discuss alternatives with your instructor.
2. When deploying with public website access enabled, pass `--public true`:

```bash
./scripts/deploy-infrastructure.sh \
  --region YOUR_AWS_REGION \
  --connection-arn YOUR_GITHUB_CONNECTION_ARN \
  --repo YOUR_GITHUB_USERNAME/YOUR_REPO_NAME \
  --branch main \
  --public true
```

Review the displayed parameters, cost warning, and public-access warning, then type `DEPLOY` to confirm.

---

## Step 6 — Verify the First Automated Deployment

1. Open **AWS Console → CodePipeline → Pipelines → EdgeDeploy-Pipeline**.
2. Watch the three stages execute:
   - **Source (`GitHubSource`)**: Downloads `SourceArtifact` from GitHub via CodeConnections.
   - **Build (`CodeBuildAndTest`)**: Runs `npm ci`, `npm test`, generates `public/build-info.json`, and builds `dist/`.
   - **Deploy (`S3WebsiteDeploy`)**: Extracts `BuildArtifact` (`dist/`) directly into the root of `WebsiteBucket`.
3. Open the `WebsiteEndpointURL` printed in the CloudFormation stack outputs (note: direct S3 static website endpoints use **HTTP**, e.g., `http://<bucket>.s3-website-<region>.amazonaws.com`, not HTTPS).
4. Scroll to the **Latest Deployed Build Metadata** section and verify:
   - Status badge displays **`Build Metadata Available`**.
   - Commit ID, Build Number, CodeBuild Execution ID, and UTC timestamp match your CodeBuild run.

---

## Step 7 — Post-Demo Cleanup

After your academic presentation, delete the CloudFormation stack to avoid ongoing charges. See [COST_AND_SECURITY.md](./COST_AND_SECURITY.md#post-demonstration-cleanup) for exact bucket-emptying and stack deletion steps.
