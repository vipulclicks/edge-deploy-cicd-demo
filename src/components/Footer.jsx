export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-title">
            EdgeDeploy — Serverless CI/CD Pipeline Using AWS CodePipeline &amp;
            CodeBuild
          </p>
          <p className="footer-meta">
            Academic Project • Fog and Edge Computing • Built by Ayush Kumar
            Singh, Gaurav Singh, and Vipul Kumar Singh.
          </p>
        </div>

        <div className="footer-links">
          <span className="footer-tech">
            React • Vite • Vitest • AWS CodeConnections • CodePipeline V1 •
            CodeBuild • S3 • CloudFormation
          </span>
          <a
            href="#deployment"
            className="footer-repo-link"
            title="Configure your GitHub repository URL after creating the remote repository"
          >
            GitHub Repository (Add URL after git push)
          </a>
        </div>
      </div>
    </footer>
  );
}
