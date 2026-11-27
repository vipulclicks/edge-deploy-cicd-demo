import { TECH_STACK } from '../data/pipelineStages';

export default function TechnologyStack() {
  return (
    <section id="stack" className="section section-alt">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Technology Stack</p>
          <h2>Core Tools &amp; AWS Managed Services</h2>
          <p className="section-subtitle">
            Built with a lightweight JavaScript frontend and cost-controlled
            serverless AWS services—no persistent EC2 build servers, containers,
            or databases required.
          </p>
        </div>

        <div className="tech-grid">
          {TECH_STACK.map((tech) => (
            <article key={tech.name} className="tech-card">
              <div className="tech-header">
                <h3>{tech.name}</h3>
                <span className="tech-category">{tech.category}</span>
              </div>
              <p>{tech.purpose}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
