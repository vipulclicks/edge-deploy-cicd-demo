import { WORKFLOW_STEPS } from '../data/pipelineStages';

export default function HowItWorks() {
  return (
    <section id="workflow" className="section">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Workflow</p>
          <h2>How It Works</h2>
        </div>

        <div className="steps-grid">
          {WORKFLOW_STEPS.map((step) => (
            <article key={step.number} className="step-card">
              <div className="step-number">{step.number}</div>
              <h3>{step.title}</h3>
              <p className="step-summary">{step.summary}</p>
              <p className="step-detail">{step.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
