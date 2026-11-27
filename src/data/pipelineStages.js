export const PIPELINE_STAGES = [
  {
    id: 'github',
    step: '01',
    name: 'GitHub',
    role: 'Source Repository',
    description:
      'Developers push commits to the main branch. Git acts as the single source of truth for application code, tests, and buildspec.yml.',
    icon: 'github',
  },
  {
    id: 'codeconnections',
    step: '02',
    name: 'CodeConnections',
    role: 'Authenticated Trigger',
    description:
      'AWS Connector for GitHub securely authorizes repository access via OAuth and emits push events without storing long-lived PATs.',
    icon: 'link',
  },
  {
    id: 'codepipeline',
    step: '03',
    name: 'CodePipeline',
    role: 'CI/CD Orchestrator (V1)',
    description:
      'Serverless workflow engine that coordinates Source, Build, and Deploy stages using an isolated private S3 artifact store.',
    icon: 'pipeline',
  },
  {
    id: 'codebuild',
    step: '04',
    name: 'CodeBuild',
    role: 'Managed Test & Build',
    description:
      'Ephemeral Linux container (BUILD_GENERAL1_SMALL, Node.js 22) runs npm ci, Vitest suite, metadata generation, and Vite production build.',
    icon: 'build',
  },
  {
    id: 's3-deploy',
    step: '05',
    name: 'S3 Deployment',
    role: 'Static Asset Extraction',
    description:
      'Extracts BuildArtifact (dist/) directly into the dedicated public website S3 bucket only when every automated test passes.',
    icon: 'bucket',
  },
  {
    id: 'live-website',
    step: '06',
    name: 'Live Website',
    role: 'S3 Static Endpoint',
    description:
      'Serves the updated React bundle and newly generated build-info.json immediately over the Amazon S3 static website HTTP endpoint.',
    icon: 'globe',
  },
];

export const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Push Code to GitHub',
    summary:
      'A developer commits application updates or tests and pushes them to the main branch of the connected GitHub repository.',
    detail: 'Command: git push origin main',
  },
  {
    number: '02',
    title: 'AWS Detects New Commit',
    summary:
      'AWS CodeConnections receives the repository webhook and triggers AWS CodePipeline V1 to fetch SourceArtifact into the private artifact bucket.',
    detail: 'Stage: Source (GitHub via CodeConnections)',
  },
  {
    number: '03',
    title: 'CodeBuild Tests & Builds',
    summary:
      'CodeBuild provisions a Node.js 22 container, installs lockfile dependencies, executes Vitest tests, writes /build-info.json, and builds dist/.',
    detail: 'Gate: Failed tests immediately halt deployment',
  },
  {
    number: '04',
    title: 'CodePipeline Deploys to S3',
    summary:
      'If tests succeed, CodePipeline extracts the compiled dist/ artifact into the S3 static website bucket so the live dashboard updates automatically.',
    detail: 'Stage: Deploy (Amazon S3 ExtractFileBeforeDeploy)',
  },
];

export const TECH_STACK = [
  {
    name: 'React',
    category: 'Frontend UI',
    purpose: 'Component-based dashboard UI rendering dynamic deployment metadata and architecture views.',
  },
  {
    name: 'Vite',
    category: 'Build Tool',
    purpose: 'Fast local development server and optimized static bundle compilation into dist/.',
  },
  {
    name: 'GitHub',
    category: 'Source Control',
    purpose: 'Hosts source code, Vitest suites, CloudFormation templates, and buildspec.yml.',
  },
  {
    name: 'CodePipeline',
    category: 'CI/CD Orchestration',
    purpose: 'Serverless V1 three-stage pipeline orchestrating Source, Build, and Deploy.',
  },
  {
    name: 'CodeBuild',
    category: 'Build & Testing',
    purpose: 'Runs npm ci, automated Vitest verification, and Vite build on ephemeral Linux compute.',
  },
  {
    name: 'S3',
    category: 'Artifacts & Hosting',
    purpose: 'Separate private artifact bucket for pipeline ZIPs and dedicated static website bucket.',
  },
  {
    name: 'IAM',
    category: 'Access Control',
    purpose: 'Least-privilege service roles isolating CodePipeline and CodeBuild permissions.',
  },
  {
    name: 'CloudWatch',
    category: 'Observability',
    purpose: 'Retains CodeBuild execution logs for build verification and failure troubleshooting.',
  },
];

export const FOG_EDGE_LAYERS = [
  {
    layer: 'Cloud Layer',
    status: 'Implemented in MVP',
    statusType: 'implemented',
    title: 'Centralized Serverless CI/CD Control Plane',
    description:
      'AWS CodePipeline, CodeBuild, IAM, CloudWatch, and S3 origin storage automate compilation, testing, and artifact publication without maintaining persistent build servers.',
    points: [
      'Event-driven source detection via CodeConnections',
      'Automated Vitest quality gate prior to artifact packaging',
      'Immutable static build output published to Amazon S3',
    ],
  },
  {
    layer: 'Fog / Distribution Layer',
    status: 'Future Enhancement',
    statusType: 'future',
    title: 'Regional Caching & Artifact Relay Nodes',
    description:
      'In a full Cloud-to-Fog topology, regional edge caches (such as Amazon CloudFront POPs or local fog gateways) pull verified artifacts from the S3 origin and cache updates closer to end users.',
    points: [
      'Lower-latency content delivery and HTTPS termination (CloudFront)',
      'Regional staging and bandwidth-efficient delta distribution',
      'Resilient local caching when upstream links experience jitter',
    ],
  },
  {
    layer: 'Edge / Device Layer',
    status: 'Future Enhancement',
    statusType: 'future',
    title: 'Edge Dashboards, IoT Gateways & Field Nodes',
    description:
      'End-user browsers, telemetry consoles, and IoT gateways consume verified software releases produced by the cloud pipeline. Physical IoT OTA rollouts are scoped as future work beyond this web MVP.',
    points: [
      'Current MVP: Browser clients loading static web builds from S3',
      'Future scope: Signed firmware/container OTA pushes to IoT gateways',
      'Future scope: Multi-region rollback and canary device rings',
    ],
  },
];

export const TEAM_MEMBERS = [
  {
    name: 'Ayush Kumar Singh',
    role: 'Cloud Architecture & CI/CD Pipeline Design',
    focus: 'CodePipeline V1, CodeBuild buildspec.yml & CloudFormation IaC',
  },
  {
    name: 'Gaurav Singh',
    role: 'Frontend Dashboard & Automated Testing',
    focus: 'React UI, Vitest test suite & build metadata verification',
  },
  {
    name: 'Vipul Kumar Singh',
    role: 'AWS Security, Cost Optimization & Integration',
    focus: 'Least-privilege IAM roles, S3 hosting & Fog/Edge documentation',
  },
];
