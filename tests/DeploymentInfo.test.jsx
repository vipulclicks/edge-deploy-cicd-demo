import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import DeploymentInfo from '../src/components/DeploymentInfo';
import {
  AWS_METADATA_LABEL,
  LOCAL_PREVIEW_LABEL,
  createUnavailableBuildInfo,
  parseBuildInfo,
} from '../src/hooks/useBuildInfo';

describe('DeploymentInfo component', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('displays actual AWS CodeBuild metadata including commit ID and build number', () => {
    const buildInfo = parseBuildInfo({
      environment: 'aws-codebuild',
      commit: 'f00dbabe1234567890abcdef',
      buildNumber: '17',
      buildId: 'EdgeDeploy-Build:abc-123',
      builtAt: '2026-11-27T06:00:00Z',
    });

    render(<DeploymentInfo buildInfo={buildInfo} isLoading={false} />);

    expect(screen.getByText(AWS_METADATA_LABEL)).toBeInTheDocument();
    expect(screen.getByText('17')).toBeInTheDocument();
    expect(screen.getByText('f00dbabe1234567890abcdef')).toBeInTheDocument();
    expect(screen.getByText('aws-codebuild')).toBeInTheDocument();
    expect(screen.getByText('EdgeDeploy-Build:abc-123')).toBeInTheDocument();
    expect(screen.getByText('UTC: 2026-11-27T06:00:00Z')).toBeInTheDocument();
    expect(screen.getByTitle('/build-info.json')).toBeInTheDocument();
  });

  it('displays local-preview status when metadata is unavailable', () => {
    const localInfo = createUnavailableBuildInfo();

    render(<DeploymentInfo buildInfo={localInfo} isLoading={false} />);

    expect(screen.getByText(LOCAL_PREVIEW_LABEL)).toBeInTheDocument();
    expect(screen.getAllByText('Unavailable (local preview)').length).toBe(3);
  });

  it('handles incomplete metadata gracefully without crashing', () => {
    const incompleteInfo = parseBuildInfo({
      environment: 'aws-codebuild',
      commit: 'abc1234',
      buildNumber: '9',
    });

    render(<DeploymentInfo buildInfo={incompleteInfo} isLoading={false} />);

    expect(screen.getByText(AWS_METADATA_LABEL)).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByText('abc1234')).toBeInTheDocument();
    expect(
      screen.getByText(/Some AWS CodeBuild metadata fields were not present/i)
    ).toBeInTheDocument();
  });

  it('does not break the interface when /build-info.json is missing (HTTP 404) or fetch rejects', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getAllByText(LOCAL_PREVIEW_LABEL).length
      ).toBeGreaterThanOrEqual(1);
    });

    expect(
      screen.getByRole('heading', {
        name: /From Git Push to Cloud Deployment\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Metadata file unavailable \(HTTP 404\)/i)
    ).toBeInTheDocument();
  });

  it('does not break the interface when /build-info.json returns invalid JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => {
          throw new SyntaxError('Unexpected token');
        },
      })
    );

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getAllByText(LOCAL_PREVIEW_LABEL).length
      ).toBeGreaterThanOrEqual(1);
    });

    expect(
      screen.getByText(/Unable to load \/build-info\.json/i)
    ).toBeInTheDocument();
  });
});
