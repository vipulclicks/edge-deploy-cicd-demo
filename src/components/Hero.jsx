import { AWS_METADATA_LABEL, LOCAL_PREVIEW_LABEL } from '../hooks/useBuildInfo';

const HERO_FLOW_NODES = [
  { label: 'GitHub Push', sub: 'main branch' },
  { label: 'CodeConnections', sub: 'OAuth trigger' },
  { label: 'CodePipeline V1', sub: '3-stage orchestration' },
  { label: 'CodeBuild', sub: 'Node 22 + Vitest' },
  { label: 'Amazon S3', sub: 'Static website' },
];

export default function Hero({ buildInfo, isLoading }) {
  const isAws = buildInfo?.hasAwsMetadata;
  const badgeText = isLoading
    ? 'Checking /build-info.json...'
    : buildInfo?.badgeLabel || LOCAL_PREVIEW_LABEL;

  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-copy">
          <div
            className={`deployment-badge ${
              isAws ? 'badge-aws' : 'badge-local'
            }`}
            role="status"
            aria-live="polite"
          >
            <span className="status-dot" aria-hidden="true" />
            <span>{badgeText}</span>
          </div>

          <p className="eyebrow">Fog &amp; Edge Computing • Serverless DevOps MVP</p>
          <h1>From Git Push to Cloud Deployment.</h1>
          <p className="hero-description">
            An automated, serverless CI/CD pipeline that builds, tests and
            deploys applications directly from GitHub to AWS.
          </p>

          <div className="hero-actions">
            <a href="#deployment" className="btn btn-primary">
              Inspect Build Metadata
            </a>
            <a href="#architecture" className="btn btn-secondary">
              View Pipeline Architecture
            </a>
          </div>

          <p className="hero-note">
            {isAws
              ? `Displaying deployed metadata from ${buildInfo.metadataSource} (${AWS_METADATA_LABEL}).`
              : 'Running without AWS deployment metadata. Deploy via AWS CodePipeline to populate /build-info.json automatically.'}
          </p>
        </div>

        <aside
          className="hero-visual-card"
          aria-label="GitHub to AWS automated delivery flow"
        >
          <div className="visual-card-header">
            <span className="mono-label">GitHub → AWS Delivery Path</span>
            <span className="visual-pill">Serverless V1</span>
          </div>

          <ol className="hero-flow-list">
            {HERO_FLOW_NODES.map((node, index) => (
              <li key={node.label} className="hero-flow-item">
                <div className="flow-index">{String(index + 1).padStart(2, '0')}</div>
                <div className="flow-content">
                  <strong>{node.label}</strong>
                  <span>{node.sub}</span>
                </div>
              </li>
            ))}
          </ol>

          <div className="visual-card-footer">
            <span>Zero persistent build servers</span>
            <span>Automated Vitest gate</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
