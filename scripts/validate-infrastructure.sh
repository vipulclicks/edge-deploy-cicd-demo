#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
TEMPLATE_FILE="${REPO_ROOT}/infrastructure/cloudformation.yaml"

echo "=== EdgeDeploy Infrastructure Template Validation ==="

if [ ! -f "${TEMPLATE_FILE}" ]; then
  echo "[FAIL] Template not found at ${TEMPLATE_FILE}"
  exit 1
fi

# 1. Offline validation with cfn-lint if available
if command -v cfn-lint >/dev/null 2>&1; then
  echo "Running cfn-lint on infrastructure/cloudformation.yaml..."
  cfn-lint "${TEMPLATE_FILE}"
  echo "[OK] cfn-lint validation passed."
else
  echo "[INFO] cfn-lint not found. Running Python YAML structural check..."
  if command -v python3 >/dev/null 2>&1; then
    python3 - "${TEMPLATE_FILE}" <<'PYEOF'
import sys

path = sys.argv[1]
try:
    import yaml  # type: ignore
except ImportError:
    # Basic structural sanity check if PyYAML is not installed
    with open(path, "r", encoding="utf-8") as fh:
        content = fh.read()
    required_sections = [
        "AWSTemplateFormatVersion",
        "Parameters:",
        "Resources:",
        "Outputs:",
        "ArtifactBucket:",
        "WebsiteBucket:",
        "CodeBuildProject:",
        "DeploymentPipeline:",
        "PipelineType: V1",
    ]
    missing = [s for s in required_sections if s not in content]
    if missing:
        print(f"[FAIL] Missing expected CloudFormation sections: {missing}")
        sys.exit(1)
    print("[OK] Basic CloudFormation structural check passed (install cfn-lint or PyYAML for full offline schema linting).")
    sys.exit(0)

class CloudFormationLoader(yaml.SafeLoader):
    pass

for tag in [
    "!Ref", "!Sub", "!GetAtt", "!If", "!Equals", "!Not",
    "!And", "!Or", "!Select", "!Split", "!Join", "!FindInMap", "!ImportValue"
]:
    CloudFormationLoader.add_constructor(
        tag,
        lambda loader, node: (
            loader.construct_scalar(node)
            if isinstance(node, yaml.ScalarNode)
            else loader.construct_sequence(node)
            if isinstance(node, yaml.SequenceNode)
            else loader.construct_mapping(node)
        ),
    )

with open(path, "r", encoding="utf-8") as fh:
    doc = yaml.load(fh, Loader=CloudFormationLoader)

for key in ["AWSTemplateFormatVersion", "Parameters", "Resources", "Outputs"]:
    if key not in doc:
        print(f"[FAIL] Missing top-level CloudFormation key: {key}")
        sys.exit(1)

print(f"[OK] YAML syntax parsed cleanly ({len(doc['Resources'])} resources, {len(doc['Outputs'])} outputs).")
PYEOF
  else
    echo "[WARN] Neither cfn-lint nor python3 found; skipping offline YAML parse."
  fi
fi

# 2. AWS CloudFormation API validation if AWS CLI is configured
if command -v aws >/dev/null 2>&1 && aws sts get-caller-identity >/dev/null 2>&1; then
  echo "Running AWS CLI cloudformation validate-template..."
  aws cloudformation validate-template \
    --template-body "file://${TEMPLATE_FILE}" \
    --output table
  echo "[OK] AWS CloudFormation validate-template succeeded."
else
  echo "[INFO] Skipping 'aws cloudformation validate-template' (AWS CLI not installed or not authenticated)."
fi

echo "=== Validation finished ==="
