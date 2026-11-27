import { FOG_EDGE_LAYERS } from '../data/pipelineStages';

export default function FogEdgeSection() {
  return (
    <section id="fog-edge" className="section">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Fog &amp; Edge Computing</p>
          <h2>Cloud-to-Edge Delivery Model</h2>
          <p className="section-subtitle">
            This MVP implements the Cloud CI/CD layer on AWS; Fog caching and
            Edge device rollouts are future enhancements.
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
      </div>
    </section>
  );
}
