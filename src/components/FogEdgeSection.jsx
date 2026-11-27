import { FOG_EDGE_LAYERS } from '../data/pipelineStages';

export default function FogEdgeSection() {
  return (
    <section id="fog-edge" className="section">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Academic Context — Fog &amp; Edge Computing</p>
          <h2>From Cloud Automation to Fog &amp; Edge Delivery</h2>
          <p className="section-subtitle">
            Software delivery in Fog and Edge architectures spans three layers.
            This MVP implements the Cloud CI/CD control plane and static origin
            hosting while establishing the foundation for fog caching and
            edge-device rollouts.
          </p>
        </div>

        <div className="layers-grid">
          {FOG_EDGE_LAYERS.map((item) => (
            <article key={item.layer} className="layer-card">
              <div className="layer-top">
                <span className="layer-tag">{item.layer}</span>
                <span
                  className={`layer-status ${
                    item.statusType === 'implemented'
                      ? 'status-implemented'
                      : 'status-future'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3>{item.title}</h3>
              <p className="layer-desc">{item.description}</p>

              <ul className="layer-points">
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="mvp-boundary-note">
          <strong>Scope Transparency:</strong> The current MVP validates
          automated cloud-based CI/CD delivery from GitHub to Amazon S3.
          Amazon CloudFront edge caching and over-the-air updates to physical
          IoT gateways are documented as future enhancements rather than active
          deployments.
        </div>
      </div>
    </section>
  );
}
