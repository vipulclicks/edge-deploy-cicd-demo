# Cost Analysis, Free Allowances & Security Guide

This document explains AWS pricing verified against official AWS documentation, free-usage allowances, cost-control measures built into EdgeDeploy, security design decisions, and resource cleanup after your academic demonstration.

---

## 1. AWS Free Account Plan vs. Paid Account Plan

AWS offers new accounts a choice between a **Free account plan** and a **Paid account plan**:

- **AWS Free Account Plan:**
  - Provides initial promotional credits (typically up to \$200) and lasts up to **6 months** or until credits are exhausted, whichever occurs first.
  - Prevents accidental runaway bills by blocking high-cost services and halting/closing the account when credits expire unless upgraded to a Paid plan.
  - Certain services or capacity types are unavailable on the Free plan.
- **AWS Paid Account Plan / Legacy 12-Month Free Tier:**
  - Applies monthly Always-Free and 12-Month Free Tier allowances, after which standard pay-as-you-go rates apply automatically.

> **Important Disclaimer:** AWS free allowances and promotional credits are subject to account eligibility, region, and time limits. Do **not** assume any AWS resource is permanently zero-cost without verifying your account's Billing & Cost Management dashboard.

---

## 2. Service-by-Service Pricing & Free Allowances (Verified)

| AWS Service | Configuration Used in EdgeDeploy | Official Free Allowance | Standard Pricing Beyond Free Allowance |
|---|---|---|---|
| **AWS CodePipeline (V1)** | 1 pipeline (`EdgeDeploy-Pipeline`, `PipelineType: V1`) | **1 free active pipeline per month** (plus first 30 days free for newly created pipelines) | **\$1.00 / active pipeline / month** (pipelines with zero executions in a month incur \$0) |
| **AWS CodeBuild** | Linux `BUILD_GENERAL1_SMALL` (2 vCPU, 4 GiB RAM) | **100 build minutes / month** free on `build.general1.small` | **\$0.005 / build minute**, rounded up to nearest minute |
| **Amazon S3** | 2 small buckets (`ArtifactBucket` + `WebsiteBucket`) | **5 GB** Standard storage, **20,000 GET**, **2,000 PUT/LIST** requests/month (12-month Free Tier / Free plan credits) | ~\$0.023 / GB-month storage; ~\$0.005 / 1,000 PUTs; ~\$0.0004 / 1,000 GETs; ~\$0.09 / GB data transfer out (first 100 GB/mo free) |
| **Amazon CloudWatch Logs** | `/aws/codebuild/EdgeDeploy-Build`, 7-day retention | **5 GB / month** combined ingestion + archival + Logs Insights (Always Free) | ~\$0.50 / GB ingestion; ~\$0.03 / GB-month archive storage |
| **AWS CodeConnections** | 1 GitHub App connection | No per-connection fee for GitHub CodeConnections usage in CodePipeline | Included with CodePipeline usage |
| **AWS IAM** | 2 least-privilege service roles | **Always Free** | \$0.00 |
| **Amazon SNS (Optional)** | Email alerts only (no SMS) | **1M Standard requests/mo** & **1,000 email deliveries/mo** (Free Tier) | \$0.50 / 1M requests; \$2.00 / 100,000 email deliveries |

### Why EdgeDeploy Stays Extremely Low-Cost

- **CodePipeline V1 instead of V2:** With 1 active V1 pipeline, usage stays within the 1-free-active-pipeline/month allowance (and newly created pipelines have a 30-day free window).
- **Short CodeBuild runs:** A typical React + Vite + Vitest build takes ~1–2 minutes, meaning ~50 demo builds fit comfortably inside the 100 free minutes/month limit.
- **No always-on compute:** Zero EC2 instances, NAT Gateways, Load Balancers, RDS databases, ECS/EKS clusters, or CloudFront/Route 53 resources are provisioned.
- **Automatic S3 & Log cleanup:** `ArtifactBucket` expires old pipeline ZIPs after 14 days (noncurrent versions after 7 days), and CloudWatch Logs expire after 7 days.

### If a Service Is Restricted on Your Account Plan

If your Free account plan blocks any service (for example, if a specific region or pipeline feature is restricted):

1. Do **not** blindly upgrade to a Paid plan without discussing with your team.
2. Check whether switching to a standard region such as `us-east-1` resolves availability.
3. As a zero-AWS-cost fallback for CI only, `.github/workflows/optional-local-ci.yml` can run `npm ci`, `npm test`, and `npm run build` on GitHub Actions, though AWS CodePipeline + S3 remains the primary project architecture.

---

## 3. Cost Monitoring Best Practices

1. Enable **AWS Budgets → Create a Zero-Spend Budget** (or a **\$1.00 Monthly Cost Budget**) with email alerts in the Billing Console.
2. Check **AWS Billing & Cost Management → Free Tier** weekly during your project semester to confirm CodeBuild minutes and S3 requests remain well below limits.

---

## 4. Security Architecture

### Least-Privilege IAM Roles

- **`CodeBuildServiceRole`** can only:
  - Write logs to `/aws/codebuild/EdgeDeploy-Build`.
  - Read `SourceArtifact` and write `BuildArtifact` inside `ArtifactBucket`.
  - It has **zero** permissions on `WebsiteBucket`, GitHub connections, or unrelated AWS accounts/services.
- **`CodePipelineServiceRole`** can only:
  - Use the single parameterized `GitHubConnectionArn`.
  - Read/write artifacts inside `ArtifactBucket`.
  - Start and inspect the single `EdgeDeploy-Build` project.
  - Upload (`s3:PutObject`) extracted static files into `WebsiteBucket`.

### Public S3 Hosting Implications

- **HTTP Only:** Direct Amazon S3 static website endpoints serve traffic over **HTTP** (not HTTPS). Do not serve authentication forms, sensitive user data, or confidential student records on this endpoint. (HTTPS via Amazon CloudFront is documented as a future enhancement.)
- **Read-Only Bucket Policy:** When `MakeWebsitePublic=true`, `WebsiteBucketPolicy` grants only `s3:GetObject` for `Principal: '*'`. Public uploads, deletions, and bucket listing (`s3:ListBucket`) remain denied.
- **Account-Level Block Public Access:** CloudFormation modifies `PublicAccessBlockConfiguration` only on `WebsiteBucket` (keeping `BlockPublicAcls: true` and `IgnorePublicAcls: true`). It never alters account-wide S3 Block Public Access settings.
- **Artifact Isolation:** Pipeline source and build ZIPs remain strictly private in `ArtifactBucket` (`BlockPublicPolicy: true`, `RestrictPublicBuckets: true`, AES-256 encryption).

### Credential Safety

- Never commit `.env` files, AWS access keys, secret keys, or account IDs into Git.
- GitHub integration uses AWS CodeConnections OAuth (AWS Connector for GitHub App) rather than hardcoding Personal Access Tokens.

---

## 5. Post-Demonstration Cleanup

After grading and submitting your demonstration video, remove all AWS resources so no residual storage or active-pipeline fees accumulate:

1. **Empty both S3 buckets first** (CloudFormation cannot delete non-empty S3 buckets):
   ```bash
   # Replace with actual bucket names from CloudFormation Outputs
   aws s3 rm s3://YOUR_WEBSITE_BUCKET_NAME --recursive
   aws s3 rm s3://YOUR_ARTIFACT_BUCKET_NAME --recursive
   ```
   *(Because `ArtifactBucket` has versioning enabled, also delete all object versions via S3 Console → Bucket → Empty, or via `aws s3api delete-objects`.)*
2. **Delete the CloudFormation stack:**
   ```bash
   aws cloudformation delete-stack --stack-name edgedeploy-cicd-stack --region YOUR_AWS_REGION
   ```
3. **Delete the CodeConnections connection** (optional, if no longer needed) in **CodePipeline → Settings → Connections**.
4. **Confirm in Billing Console** after 24–48 hours that no active pipelines, buckets, or log groups remain.
