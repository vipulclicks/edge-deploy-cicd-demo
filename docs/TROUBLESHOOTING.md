# Troubleshooting Guide — EdgeDeploy CI/CD Pipeline

Common issues and exact fixes for GitHub CodeConnections, CodePipeline V1, CodeBuild, IAM, and Amazon S3 static website hosting.

---

## 1. GitHub Connection Remains in `Pending` Status

- **Symptom:** CloudFormation fails or the Source stage fails because the CodeConnections connection is `Pending`.
- **Cause:** The GitHub OAuth / AWS Connector for GitHub App installation was not completed.
- **Fix:**
  1. Open **AWS Console → CodePipeline → Settings → Connections**.
  2. Select your connection → click **Update pending connection**.
  3. Complete GitHub OAuth sign-in and grant repository access to **AWS Connector for GitHub**.
  4. Verify status becomes **Available**.

## 2. `codestar-connections:UseConnection` / `codeconnections:UseConnection` Access Denied

- **Symptom:** Source stage fails with `User is not authorized to perform: codeconnections:UseConnection` or `codestar-connections:UseConnection`.
- **Cause:** Connection ARN in `GitHubConnectionArn` parameter doesn't match the connection ARN, or the connection is in a different AWS region.
- **Fix:**
  1. Verify the CodeConnections connection is in the **exact same AWS region** as your CloudFormation stack.
  2. Copy the exact ARN from the Connections console and re-deploy/update the stack parameter.

## 3. CodePipeline Does Not Trigger on `git push`

- **Symptom:** Pushing to GitHub does not start `EdgeDeploy-Pipeline`.
- **Cause:** Push went to a branch other than `BranchName` (default `main`), or `DetectChanges` is disabled, or the GitHub App lacks access to that repository.
- **Fix:**
  1. Confirm `git branch` is `main` (`git push origin main`).
  2. In GitHub (**Settings → Applications → AWS Connector for GitHub**), confirm your repository is included in repository access.

## 4. CodeBuild Fails During `install` Phase (`npm ci` or Node.js Version)

- **Symptom:** `npm ci` fails with `package-lock.json` mismatch or unsupported Node version.
- **Cause:** `package.json` was edited without regenerating `package-lock.json`, or an incompatible CodeBuild image was selected.
- **Fix:**
  1. Verify `CodeBuildProject` uses `aws/codebuild/amazonlinux-x86_64-standard:5.0` (which supports `nodejs: 22` in `buildspec.yml`).
  2. Locally run `npm install` to sync `package-lock.json`, verify `npm ci`, and push the updated lockfile.

## 5. CodeBuild Fails During `pre_build` Phase (`npm test`)

- **Symptom:** Build stage turns red; Deploy stage is skipped.
- **Cause:** One or more Vitest assertions failed (intended behavior for Test 3!).
- **Fix:**
  1. Open **CodePipeline → Build stage → Details → Build logs** (or CloudWatch Logs `/aws/codebuild/EdgeDeploy-Build`).
  2. Inspect the failing Vitest output, fix the code/test locally, run `npm test`, and push a new commit.

## 6. S3 Deployment Uploads a Single ZIP Instead of Website Files

- **Symptom:** Visiting the S3 website URL downloads a ZIP file or shows `404` for `index.html`.
- **Cause:** `Extract: 'true'` was missing on the S3 Deploy action, or `buildspec.yml` lacked `base-directory: dist`.
- **Fix:**
  1. Verify `buildspec.yml` has `base-directory: dist` and `files: ['**/*']`.
  2. Verify `infrastructure/cloudformation.yaml` sets `Extract: 'true'` on `S3WebsiteDeploy`.

## 7. `403 Forbidden` on `WebsiteEndpointURL`

- **Symptom:** Opening the S3 static website URL returns `403 Forbidden`.
- **Possible Causes & Fixes:**
  1. **`MakeWebsitePublic` is `'false'`:** Re-deploy stack with `--public true` (or `MakeWebsitePublic=true`).
  2. **Account-Level S3 Block Public Access is enabled:** AWS accounts often enable "Block all public access" at the account level, which blocks `WebsiteBucketPolicy` creation or blocks public reads.
     - Check **S3 Console → Block Public Access settings for this account**.
     - Do **not** blindly override organizational policies; consult your account policy before allowing bucket policies.
  3. **Wrong URL used:** Static website hosting uses `http://<bucket>.s3-website-<region>.amazonaws.com` (HTTP), **not** the REST API endpoint `https://<bucket>.s3.amazonaws.com`!

## 8. `404 Not Found` on S3 Website or `/build-info.json`

- **Symptom:** Browser shows `404 NoSuchKey` for `index.html` or dashboard shows `Local Preview` even after AWS deploy.
- **Cause:** `WebsiteBucket` is empty (initial pipeline run hasn't finished), or `buildspec.yml` failed to write `public/build-info.json` before `npm run build`.
- **Fix:**
  1. Confirm `EdgeDeploy-Pipeline` **Deploy** stage completed with `Succeeded`.
  2. Check `WebsiteBucket` objects in S3 Console — `index.html`, `assets/`, and `build-info.json` should sit at the bucket root.
  3. Check CloudWatch log output for `Generated build-info.json: ...` during the `build` phase.

## 9. CloudFormation Stack Deletion Fails on S3 Bucket

- **Symptom:** `DELETE_FAILED` on `ArtifactBucket` or `WebsiteBucket`.
- **Cause:** S3 buckets are non-empty (or contain object versions in `ArtifactBucket`).
- **Fix:** Empty all objects **and object versions** in both buckets via S3 Console (**Empty**) or AWS CLI, then delete the stack again.
