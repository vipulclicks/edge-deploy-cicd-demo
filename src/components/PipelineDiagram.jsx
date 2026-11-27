import { PIPELINE_STAGES } from '../data/pipelineStages';

function StageIcon({ type }) {
  switch (type) {
    case 'github':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path
            d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'link':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path
            d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'pipeline':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <circle cx="5" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="6" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="19" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M7.2 10.6L9.8 7.4M14.2 7.4L16.8 10.6M7.5 12h9"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'build':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <path
            d="M4 7l8-4 8 4-8 4-8-4zM4 12l8 4 8-4M4 17l8 4 8-4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bucket':
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7" ry="2.8" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M5 6v11c0 1.6 3.1 3 7 3s7-1.4 7-3V6"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M5 11.5c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
  }
}

export default function PipelineDiagram() {
  return (
    <section id="architecture" className="section">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Pipeline Architecture</p>
          <h2>End-to-End Serverless Delivery Topology</h2>
          <p className="section-subtitle">
            Each stage executes automatically when code is pushed to the main
            branch. Note: this diagram illustrates the AWS architectural
            workflow rather than querying live CodePipeline execution APIs.
          </p>
        </div>

        <div
          className="pipeline-grid"
          role="list"
          aria-label="CI/CD pipeline architecture stages"
        >
          {PIPELINE_STAGES.map((stage, index) => (
            <div key={stage.id} className="pipeline-stage-wrapper" role="listitem">
              <article className="stage-card">
                <div className="stage-card-top">
                  <span className="stage-icon">
                    <StageIcon type={stage.icon} />
                  </span>
                  <span className="stage-step">Stage {stage.step}</span>
                </div>
                <h3>{stage.name}</h3>
                <p className="stage-role">{stage.role}</p>
                <p className="stage-description">{stage.description}</p>
              </article>

              {index < PIPELINE_STAGES.length - 1 && (
                <div className="stage-arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
                    <path
                      d="M5 12h14m-5-5 5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="supporting-services-bar">
          <span className="supporting-label">Supporting Services:</span>
          <span className="supporting-chip">Private S3 Artifact Bucket</span>
          <span className="supporting-chip">Least-Privilege IAM Roles</span>
          <span className="supporting-chip">CloudWatch Build Logs</span>
          <span className="supporting-chip">Optional SNS Email Alerts</span>
        </div>
      </div>
    </section>
  );
}
