import { describe, expect, it } from 'vitest';
import {
  AWS_METADATA_LABEL,
  LOCAL_PREVIEW_LABEL,
  formatBuildTimestamp,
  parseBuildInfo,
} from '../src/hooks/useBuildInfo';

describe('parseBuildInfo', () => {
  it('parses valid AWS CodeBuild metadata accurately', () => {
    const payload = {
      environment: 'aws-codebuild',
      commit: 'a1b2c3d4e5f678901234567890abcdef12345678',
      buildNumber: '42',
      buildId: 'EdgeDeploy-Build:12345678-abcd-ef00-1122-334455667788',
      builtAt: '2026-11-27T04:30:00Z',
    };

    const result = parseBuildInfo(payload);

    expect(result.hasAwsMetadata).toBe(true);
    expect(result.status).toBe('aws-metadata');
    expect(result.badgeLabel).toBe(AWS_METADATA_LABEL);
    expect(result.commit).toBe(payload.commit);
    expect(result.shortCommit).toBe('a1b2c3d');
    expect(result.buildNumber).toBe('42');
    expect(result.buildId).toBe(payload.buildId);
    expect(result.builtAt).toBe('2026-11-27T04:30:00Z');
    expect(result.hasValidTimestamp).toBe(true);
    expect(result.formattedBuiltAt).toContain('UTC');
    expect(result.isIncomplete).toBe(false);
    expect(result.errorMessage).toBeNull();
  });

  it('returns local-preview status when metadata marks local-preview', () => {
    const result = parseBuildInfo({
      environment: 'local-preview',
      commit: null,
      buildNumber: null,
      buildId: null,
      builtAt: null,
    });

    expect(result.hasAwsMetadata).toBe(false);
    expect(result.status).toBe('local-preview');
    expect(result.badgeLabel).toBe(LOCAL_PREVIEW_LABEL);
    expect(result.commit).toBeNull();
    expect(result.buildNumber).toBeNull();
  });

  it('handles null, undefined, or non-object JSON safely', () => {
    expect(parseBuildInfo(null).badgeLabel).toBe(LOCAL_PREVIEW_LABEL);
    expect(parseBuildInfo(undefined).badgeLabel).toBe(LOCAL_PREVIEW_LABEL);
    expect(parseBuildInfo(['unexpected']).badgeLabel).toBe(LOCAL_PREVIEW_LABEL);
    expect(parseBuildInfo('broken').badgeLabel).toBe(LOCAL_PREVIEW_LABEL);
  });

  it('marks incomplete AWS metadata gracefully without fabricating missing fields', () => {
    const result = parseBuildInfo({
      environment: 'aws-codebuild',
      commit: '9f8e7d6c',
      buildNumber: '',
      buildId: null,
      builtAt: 'not-a-valid-date',
    });

    expect(result.hasAwsMetadata).toBe(true);
    expect(result.badgeLabel).toBe(AWS_METADATA_LABEL);
    expect(result.commit).toBe('9f8e7d6c');
    expect(result.buildNumber).toBeNull();
    expect(result.buildId).toBeNull();
    expect(result.formattedBuiltAt).toBe('Invalid timestamp');
    expect(result.hasValidTimestamp).toBe(false);
    expect(result.isIncomplete).toBe(true);
    expect(result.errorMessage).toContain('Some AWS CodeBuild metadata fields');
  });

  it('falls back to local-preview when environment is aws-codebuild but all fields are empty', () => {
    const result = parseBuildInfo({
      environment: 'aws-codebuild',
      commit: '',
      buildNumber: null,
      buildId: null,
      builtAt: null,
    });

    expect(result.hasAwsMetadata).toBe(false);
    expect(result.badgeLabel).toBe(LOCAL_PREVIEW_LABEL);
    expect(result.errorMessage).toContain('missing build attributes');
  });
});

describe('formatBuildTimestamp', () => {
  it('formats valid UTC timestamps and preserves the raw UTC string', () => {
    const formatted = formatBuildTimestamp('2026-11-27T10:15:30Z');
    expect(formatted.isValid).toBe(true);
    expect(formatted.utc).toBe('2026-11-27T10:15:30Z');
    expect(formatted.formatted).toContain('2026');
    expect(formatted.formatted).toContain('UTC');
  });

  it('handles empty or invalid timestamps safely', () => {
    expect(formatBuildTimestamp(null)).toEqual({
      utc: null,
      formatted: 'Unavailable',
      isValid: false,
    });

    expect(formatBuildTimestamp('invalid-date')).toEqual({
      utc: 'invalid-date',
      formatted: 'Invalid timestamp',
      isValid: false,
    });
  });

  // TEMPORARY: Remove after Test 3 verification (Test 4 recovery)
  it('TEMPORARY TEST 3: intentionally fails to verify CodePipeline blocks Deploy', () => {
    expect('broken-build').toBe('valid-build');
  });
});
