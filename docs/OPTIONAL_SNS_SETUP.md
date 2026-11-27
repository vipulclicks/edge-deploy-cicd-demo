# Optional Amazon SNS Email Notifications Setup

Amazon SNS email notifications are **optional** and are intentionally excluded from the core `infrastructure/cloudformation.yaml` template so that email confirmation never blocks automated stack provisioning.

> **Cost Note:** SNS Standard topics include 1 million free requests/month and 1,000 free email notifications/month under the AWS Free Tier. **Do not configure SMS notifications**, as SMS incurs per-message carrier charges in most regions.

---

## Step 1 — Create an SNS Standard Topic

1. Open **AWS Console → Simple Notification Service (SNS) → Topics**.
2. Ensure you are in the **same AWS Region** as `EdgeDeploy-Pipeline`.
3. Click **Create topic**.
4. Select **Standard** (not FIFO).
5. Name: `EdgeDeploy-Pipeline-Alerts`.
6. Click **Create topic**.

## Step 2 — Create and Confirm an Email Subscription

1. Inside `EdgeDeploy-Pipeline-Alerts`, click **Create subscription**.
2. Protocol: **Email**.
3. Endpoint: enter your team member's email address.
4. Click **Create subscription**.
5. Open your email inbox, find the message from **AWS Notifications** (`Confirm subscription`), and click **Confirm subscription**.
   - Until confirmed, notifications will not be delivered.

## Step 3 — Allow CodeStar Notifications to Publish to the Topic

In SNS topic **Access policy** (or automatically when creating the notification rule in CodePipeline):
- Ensure `codestar-notifications.amazonaws.com` is permitted to call `sns:Publish` on the topic ARN. (Creating the rule via the CodePipeline Console configures this automatically.)

## Step 4 — Create a CodePipeline Notification Rule

1. Open **AWS Console → CodePipeline → Pipelines → EdgeDeploy-Pipeline**.
2. Click **Notify → Create notification rule**.
3. Rule name: `EdgeDeploy-Execution-Alerts`.
4. Detail type: **Basic** (sufficient and concise).
5. Events that trigger notifications:
   - Check **Pipeline execution → Succeeded**
   - Check **Pipeline execution → Failed**
6. Targets:
   - Target type: **SNS topic**
   - Select `EdgeDeploy-Pipeline-Alerts`.
7. Click **Submit**.

## Step 5 — Verify Email Alerts

1. Push a minor commit to `main` (or click **Release change** in CodePipeline).
2. Confirm you receive an email when `EdgeDeploy-Pipeline` finishes with `SUCCEEDED` or `FAILED`.

## Cleanup

Delete the notification rule in CodePipeline and delete the `EdgeDeploy-Pipeline-Alerts` SNS topic after your academic demonstration.
