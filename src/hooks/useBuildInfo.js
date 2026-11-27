import { useEffect, useState } from 'react';

export const LOCAL_PREVIEW_LABEL =
  'Local Preview — No AWS Deployment Metadata Available';
export const AWS_METADATA_LABEL = 'Build Metadata Available';
export const BUILD_INFO_ENDPOINT = '/build-info.json';

/**
 * Normalize a metadata field into a trimmed non-empty string, or null.
 */
export function normalizeField(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Format an ISO/UTC timestamp into a human-readable UTC string
 * while preserving the original UTC string.
 */
export function formatBuildTimestamp(value) {
  const raw = normalizeField(value);
  if (!raw) {
    return {
      utc: null,
      formatted: 'Unavailable',
      isValid: false,
    };
  }

  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return {
      utc: raw,
      formatted: 'Invalid timestamp',
      isValid: false,
    };
  }

  const formatted = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(parsed);

  return {
    utc: raw,
    formatted,
    isValid: true,
  };
}

/**
 * Create a safe fallback state representing local preview or unavailable metadata.
 */
export function createUnavailableBuildInfo(errorMessage = null) {
  return {
    status: 'local-preview',
    badgeLabel: LOCAL_PREVIEW_LABEL,
    hasAwsMetadata: false,
    environment: 'local-preview',
    commit: null,
    shortCommit: null,
    buildNumber: null,
    buildId: null,
    builtAt: null,
    formattedBuiltAt: 'Unavailable',
    hasValidTimestamp: false,
    metadataSource: BUILD_INFO_ENDPOINT,
    isIncomplete: false,
    errorMessage,
  };
}

/**
 * Parse and validate JSON payload loaded from /build-info.json.
 * Never fabricates missing fields or throws on malformed payloads.
 */
export function parseBuildInfo(rawData) {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    return createUnavailableBuildInfo('Invalid build metadata format.');
  }

  const environment = normalizeField(rawData.environment);
  const commit = normalizeField(rawData.commit);
  const buildNumber = normalizeField(rawData.buildNumber);
  const buildId = normalizeField(rawData.buildId);
  const timestampInfo = formatBuildTimestamp(rawData.builtAt);

  const isAwsBuild = environment === 'aws-codebuild';
  const hasAnyAwsField = Boolean(
    commit || buildNumber || buildId || timestampInfo.utc
  );

  if (!isAwsBuild || !hasAnyAwsField) {
    return {
      ...createUnavailableBuildInfo(
        isAwsBuild && !hasAnyAwsField
          ? 'AWS CodeBuild metadata file is missing build attributes.'
          : null
      ),
      environment: environment || 'local-preview',
      metadataSource:
        normalizeField(rawData.source) || BUILD_INFO_ENDPOINT,
    };
  }

  const isIncomplete = !(
    commit &&
    buildNumber &&
    buildId &&
    timestampInfo.isValid
  );

  return {
    status: 'aws-metadata',
    badgeLabel: AWS_METADATA_LABEL,
    hasAwsMetadata: true,
    environment,
    commit,
    shortCommit: commit ? commit.slice(0, 7) : null,
    buildNumber,
    buildId,
    builtAt: timestampInfo.utc,
    formattedBuiltAt: timestampInfo.formatted,
    hasValidTimestamp: timestampInfo.isValid,
    metadataSource: BUILD_INFO_ENDPOINT,
    isIncomplete,
    errorMessage: isIncomplete
      ? 'Some AWS CodeBuild metadata fields were not present in /build-info.json.'
      : null,
  };
}

/**
 * Load build metadata dynamically from /build-info.json.
 */
export function useBuildInfo() {
  const [buildInfo, setBuildInfo] = useState(() => createUnavailableBuildInfo());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadBuildInfo() {
      try {
        const response = await fetch(BUILD_INFO_ENDPOINT, {
          cache: 'no-store',
        });

        if (!response.ok) {
          if (isMounted) {
            setBuildInfo(
              createUnavailableBuildInfo(
                `Metadata file unavailable (HTTP ${response.status}).`
              )
            );
          }
          return;
        }

        const data = await response.json();
        if (isMounted) {
          setBuildInfo(parseBuildInfo(data));
        }
      } catch {
        if (isMounted) {
          setBuildInfo(
            createUnavailableBuildInfo(
              'Unable to load /build-info.json; showing local preview status.'
            )
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadBuildInfo();

    return () => {
      isMounted = false;
    };
  }, []);

  return { buildInfo, isLoading };
}
