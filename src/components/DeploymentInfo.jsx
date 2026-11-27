import { LOCAL_PREVIEW_LABEL } from '../hooks/useBuildInfo';

export default function DeploymentInfo({ buildInfo, isLoading }) {
  const isAws = Boolean(buildInfo?.hasAwsMetadata);
  const badgeText = isLoading
    ? 'Loading deployment metadata...'
    : buildInfo?.badgeLabel || LOCAL_PREVIEW_LABEL;

  const metrics = [
    {
      label: 'Build Number',
      value: buildInfo?.buildNumber || 'Unavailable (local preview)',
      mono: Boolean(buildInfo?.buildNumber),
    },
    {
      label: 'Git Commit ID',
      value: buildInfo?.commit || 'Unavailable (local preview)',
      mono: Boolean(buildInfo?.commit),
    },
    {
      label: 'Build Timestamp',
      value: buildInfo?.formattedBuiltAt || 'Unavailable',
      subValue: buildInfo?.builtAt ? `UTC: ${buildInfo.builtAt}` : null,
      mono: false,
    },
    {
      label: 'Build Environment',
      value: buildInfo?.environment || 'local-preview',
      mono: true,
    },
    {
      label: 'CodeBuild Execution ID',
      value: buildInfo?.buildId || 'Unavailable (local preview)',
      mono: Boolean(buildInfo?.buildId),
    },
    {
      label: 'Deployment Metadata Source',
      value: buildInfo?.metadataSource || '/build-info.json',
      mono: true,
    },
  ];

  return (
    <section id="deployment" className="section section-alt">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Deployment Verification</p>
          <h2>Latest Deployed Build Metadata</h2>
          <p className="section-subtitle">
            This panel reads static metadata packaged during the latest build
            from <code>/build-info.json</code>. It reflects the deployed artifact
            state, not an independently queried real-time CodePipeline API
            status.
          </p>
        </div>

        <div
          className={`metadata-banner ${isAws ? 'is-aws' : 'is-local'}`}
          role="status"
          aria-live="polite"
        >
          <div className="metadata-banner-main">
            <span className="status-dot" aria-hidden="true" />
            <div>
              <strong>{badgeText}</strong>
              <p>
                {isAws
                  ? 'Verified AWS CodeBuild metadata was injected into this bundle during the CI/CD build phase.'
                  : 'No AWS CodeBuild metadata is present. In local development, /build-info.json remains a preview placeholder until AWS CodeBuild generates real values.'}
              </p>
            </div>
          </div>

          {buildInfo?.errorMessage && (
            <p className="metadata-warning" role="note">
              {buildInfo.errorMessage}
            </p>
          )}
        </div>

        <div className="metadata-grid">
          {metrics.map((metric) => (
            <article key={metric.label} className="metadata-card">
              <span className="metadata-label">{metric.label}</span>
              <p
                className={`metadata-value ${metric.mono ? 'is-mono' : ''}`}
                title={metric.value}
              >
                {metric.value}
              </p>
              {metric.subValue && (
                <p className="metadata-subvalue is-mono">{metric.subValue}</p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
