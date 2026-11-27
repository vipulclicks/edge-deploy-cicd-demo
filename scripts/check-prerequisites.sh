#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_FILE="${REPO_ROOT}/infrastructure/cloudformation.yaml"
BUILDSPEC_FILE="${REPO_ROOT}/buildspec.yml"

echo "=== EdgeDeploy Prerequisite Check ==="

# 1. Node.js check
if command -v node >/dev/null 2>&1; then
  NODE_VER="$(node -v)"
  NODE_MAJOR="${NODE_VER#v}"
  NODE_MAJOR="${NODE_MAJOR%%.*}"
  echo "[OK] Node.js: ${NODE_VER}"
  if [ "${NODE_MAJOR}" -lt 22 ]; then
    echo "[WARN] Node.js 22+ is recommended to match AWS CodeBuild runtime (found ${NODE_VER})."
  fi
else
  echo "[FAIL] Node.js is not installed."
  exit 1
fi

# 2. npm check
if command -v npm >/dev/null 2>&1; then
  echo "[OK] npm: v$(npm -v)"
else
  echo "[FAIL] npm is not installed."
  exit 1
fi

# 3. Git check
if command -v git >/dev/null 2>&1; then
  echo "[OK] Git: $(git --version)"
else
  echo "[FAIL] Git is not installed."
  exit 1
fi

# 4. Required project files
if [ -f "${TEMPLATE_FILE}" ]; then
  echo "[OK] CloudFormation template found: infrastructure/cloudformation.yaml"
else
  echo "[FAIL] Missing infrastructure/cloudformation.yaml"
  exit 1
fi

if [ -f "${BUILDSPEC_FILE}" ]; then
  echo "[OK] CodeBuild spec found: buildspec.yml"
else
  echo "[FAIL] Missing buildspec.yml"
  exit 1
fi

# 5. Optional cfn-lint check
if command -v cfn-lint >/dev/null 2>&1; then
  echo "[OK] cfn-lint: $(cfn-lint --version)"
else
  echo "[INFO] cfn-lint not installed (optional; offline YAML validation can still run)."
fi

# 6. AWS CLI check & read-only identity status (no secret output)
if command -v aws >/dev/null 2>&1; then
  echo "[OK] AWS CLI: $(aws --version 2>&1 | head -n 1)"
  if aws sts get-caller-identity >/dev/null 2>&1; then
    AWS_REGION_CFG="$(aws configure get region 2>/dev/null || true)"
    echo "[OK] AWS CLI authentication: active (configured region: ${AWS_REGION_CFG:-not set})"
  else
    echo "[INFO] AWS CLI authentication: not configured yet (run 'aws configure' or SSO login before AWS deployment)."
  fi
else
  echo "[WARN] AWS CLI is not installed. Local build/tests work, but AWS deployment requires AWS CLI v2."
fi

echo "=== Prerequisite check complete ==="
