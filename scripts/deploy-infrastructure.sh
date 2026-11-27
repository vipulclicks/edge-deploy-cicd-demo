#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_FILE="${REPO_ROOT}/infrastructure/cloudformation.yaml"

STACK_NAME="edgedeploy-cicd-stack"
REGION="${AWS_REGION:-}"
CONNECTION_ARN=""
REPO_ID=""
BRANCH_NAME="main"
MAKE_PUBLIC="false"
LOG_RETENTION="7"

usage() {
  cat <<EOF
Usage: $0 --connection-arn <ARN> --repo <owner/repo> [options]

Required arguments:
  --connection-arn <ARN>   Pre-authorized AWS CodeConnections GitHub connection ARN
  --repo <owner/repo>      GitHub repository in owner/repo format

Optional arguments:
  --stack-name <name>      CloudFormation stack name (default: ${STACK_NAME})
  --region <aws-region>    AWS region (default: \$AWS_REGION or configured CLI region)
  --branch <branch>        Git branch to track (default: ${BRANCH_NAME})
  --public <true|false>    Enable public read-only S3 website hosting (default: ${MAKE_PUBLIC})
  --log-days <days>        CloudWatch retention days: 1,3,5,7,14,30 (default: ${LOG_RETENTION})
  -h, --help               Show this help message
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --connection-arn)
      CONNECTION_ARN="${2:-}"
      shift 2
      ;;
    --repo)
      REPO_ID="${2:-}"
      shift 2
      ;;
    --stack-name)
      STACK_NAME="${2:-}"
      shift 2
      ;;
    --region)
      REGION="${2:-}"
      shift 2
      ;;
    --branch)
      BRANCH_NAME="${2:-}"
      shift 2
      ;;
    --public)
      MAKE_PUBLIC="${2:-}"
      shift 2
      ;;
    --log-days)
      LOG_RETENTION="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[ERROR] Unknown argument: $1"
      usage
      exit 1
      ;;
  esac
done

if [ -z "${CONNECTION_ARN}" ] || [ -z "${REPO_ID}" ]; then
  echo "[ERROR] --connection-arn and --repo are required."
  usage
  exit 1
fi

if [ "${MAKE_PUBLIC}" != "true" ] && [ "${MAKE_PUBLIC}" != "false" ]; then
  echo "[ERROR] --public must be 'true' or 'false'."
  exit 1
fi

if ! command -v aws >/dev/null 2>&1; then
  echo "[ERROR] AWS CLI is not installed."
  exit 1
fi

if ! aws sts get-caller-identity >/dev/null 2>&1; then
  echo "[ERROR] AWS CLI is not authenticated. Configure AWS SSO or credentials first."
  exit 1
fi

if [ -z "${REGION}" ]; then
  REGION="$(aws configure get region 2>/dev/null || true)"
fi

if [ -z "${REGION}" ]; then
  echo "[ERROR] No AWS region specified. Pass --region <aws-region> or configure default region."
  exit 1
fi

echo "=== EdgeDeploy CloudFormation Deployment Review ==="
echo "Template:               ${TEMPLATE_FILE}"
echo "Stack Name:             ${STACK_NAME}"
echo "AWS Region:             ${REGION}"
echo "GitHub Repository:      ${REPO_ID}"
echo "Branch Name:            ${BRANCH_NAME}"
echo "GitHub Connection ARN:  ${CONNECTION_ARN}"
echo "MakeWebsitePublic:      ${MAKE_PUBLIC}"
echo "LogRetentionDays:       ${LOG_RETENTION}"
echo ""

if [ "${MAKE_PUBLIC}" = "true" ]; then
  echo "[WARNING] MakeWebsitePublic=true will attach a public read-only (s3:GetObject)"
  echo "          bucket policy to the WebsiteBucket and serve over HTTP."
  echo "          Account-level S3 Block Public Access must permit bucket policies."
  echo ""
fi

echo "[COST NOTICE] Creating AWS resources (CodePipeline V1, CodeBuild, S3, CloudWatch)"
echo "              may incur charges if your account exceeds AWS Free Tier / Free plan"
echo "              allowances or after promotional credits expire."
echo ""

read -r -p "Type DEPLOY to proceed with CloudFormation stack creation/update: " CONFIRMATION
if [ "${CONFIRMATION}" != "DEPLOY" ]; then
  echo "Deployment cancelled. No AWS resources were created or modified."
  exit 0
fi

echo "Validating template with AWS CloudFormation..."
aws cloudformation validate-template \
  --region "${REGION}" \
  --template-body "file://${TEMPLATE_FILE}" >/dev/null

echo "Deploying CloudFormation stack '${STACK_NAME}' in '${REGION}'..."
aws cloudformation deploy \
  --region "${REGION}" \
  --stack-name "${STACK_NAME}" \
  --template-file "${TEMPLATE_FILE}" \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides \
    "GitHubConnectionArn=${CONNECTION_ARN}" \
    "GitHubFullRepositoryId=${REPO_ID}" \
    "BranchName=${BRANCH_NAME}" \
    "MakeWebsitePublic=${MAKE_PUBLIC}" \
    "LogRetentionDays=${LOG_RETENTION}"

echo ""
echo "=== Deployment Complete. Stack Outputs ==="
aws cloudformation describe-stacks \
  --region "${REGION}" \
  --stack-name "${STACK_NAME}" \
  --query "Stacks[0].Outputs" \
  --output table
