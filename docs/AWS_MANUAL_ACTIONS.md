# AWS Manual Actions Checklist

Because AWS account authentication, MFA, GitHub OAuth authorization, email confirmations, and billing approvals cannot (and must not) be performed by an automated local assistant, **you must complete the steps below manually**.

No AWS resources have been created yet, and no code has been pushed to GitHub.

---

## Action 1 — Create an Empty GitHub Repository & Push Local Code

- **Where:** GitHub (`https://github.com/new`) + your local terminal
- **Values:**
  - Repository name (suggested): `edge-deploy-cicd-demo`
  - Visibility: Public or Private (both work with AWS CodeConnections)
  - Initialize empty (do **not** add README/.gitignore/license on GitHub, since this repository already has them)
- **Commands to run locally:**
  ```bash
  git init
  git add .
  git commit -m "Initial EdgeDeploy implementation"
  git branch -M main
  git remote add origin YOUR_GITHUB_REPOSITORY_URL
  git push -u origin main
  ```
- **Expected result:** Your local code, `buildspec.yml`, `infrastructure/cloudformation.yaml`, tests, and docs appear on branch `main` on GitHub.

---

## Action 2 — Choose One AWS Region & Verify Free Account Plan / Billing Budget

- **Where:** AWS Management Console → Top-right Region selector & **Billing and Cost Management**
- **Steps:**
  1. Sign in as an IAM / IAM Identity Center user (not root if avoidable).
  2. Pick **one AWS Region** (e.g., `us-east-1` or `ap-south-1`) and keep all steps in that same region.
  3. Open **Billing and Cost Management → Budgets → Create budget → Zero spend budget** (or Monthly cost budget of `1.00 USD`) and enter your email for alerts.
- **Expected result:** Billing alert active before provisioning any cloud resources.

---

## Action 3 — Create & Authorize the AWS CodeConnections GitHub Connection (OAuth)

- **Where:** AWS Console → **CodePipeline** → left sidebar **Settings → Connections** (or search **CodeConnections**)
- **Steps:**
  1. Click **Create connection**.
  2. Provider: **GitHub**.
  3. Connection name: `edgedeploy-github-conn`.
  4. Click **Connect to GitHub**.
  5. Sign in to GitHub if prompted and authorize **AWS Connector for GitHub**.
  6. Click **Install a new app**, select your GitHub account, and grant access to `edge-deploy-cicd-demo`.
  7. Click **Connect**.
- **Expected result:**
  - Status shows **Available** (green).
  - Copy the **Connection ARN**, e.g.:
    `arn:aws:codeconnections:<region>:<account-id>:connection/<uuid>`

---

## Action 4 — Check Account-Level S3 Block Public Access (Only If Making Website Public)

- **Where:** AWS Console → **Amazon S3** → left sidebar **Block Public Access settings for this account**
- **Steps:**
  1. Inspect whether account-level **Block public access (bucket settings)** enforces **Block public and cross-account access to buckets and objects through any public bucket or access point policies**.
  2. Remember: `infrastructure/cloudformation.yaml` does **not** alter account-level settings.
     - If account-level policy permits bucket policies, you may deploy with `MakeWebsitePublic=true` (`--public true`) for your demo.
     - If your AWS account/organization forbids public S3 bucket policies, leave `MakeWebsitePublic=false` (do not weaken organization-wide controls without approval).

---

## Action 5 — Configure AWS CLI & Deploy the CloudFormation Stack

- **Where:** Local terminal
- **Steps:**
  1. Authenticate AWS CLI (`aws configure` or `aws sso login`). Never paste access keys into chat!
  2. Make scripts executable and run checks:
     ```bash
     chmod +x scripts/*.sh
     ./scripts/check-prerequisites.sh
     ./scripts/validate-infrastructure.sh
     ```
  3. Deploy the stack (replace placeholders with your values from Actions 1–3):
     ```bash
     ./scripts/deploy-infrastructure.sh \
       --region YOUR_AWS_REGION \
       --connection-arn YOUR_GITHUB_CONNECTION_ARN \
       --repo YOUR_GITHUB_USERNAME/YOUR_REPO_NAME \
       --branch main \
       --public true
     ```
  4. Review the printed parameters, cost notice, and public-website warning, then type `DEPLOY` to confirm.
- **Expected result:** Stack `edgedeploy-cicd-stack` reaches `CREATE_COMPLETE` and outputs `PipelineName`, `CodeBuildProjectName`, `WebsiteBucketName`, `ArtifactBucketName`, `WebsiteEndpointURL`, and `CloudWatchLogGroupName`.

---

## Action 6 — Optional: Confirm SNS Email Subscription

- **Where:** AWS Console → **SNS** + your email inbox (see [OPTIONAL_SNS_SETUP.md](./OPTIONAL_SNS_SETUP.md))
- **Expected result:** Only required if you want pipeline success/failure emails. Click **Confirm subscription** in the AWS Notifications email.

---

## Information to Provide Back (If You Want Follow-Up Help)

If you encounter any issues or want verification after deploying, share **only non-secret values**:
1. The **AWS Region** you chose (e.g., `ap-south-1`).
2. Your **GitHub repository path** (`owner/repo`, no tokens).
3. Whether `WebsiteEndpointURL` loaded successfully and showed **`Build Metadata Available`**.
4. Any CloudFormation or CodeBuild error text (never share AWS Access Keys, Secret Keys, or session tokens).
