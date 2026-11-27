export const PIPELINE_STAGES = [
  {
    id: 'github',
    step: '01',
    name: 'GitHub',
    role: 'Source Repository',
    description: 'Stores source code, tests, and buildspec.yml on main.',
    icon: 'github',
  },
  {
    id: 'codeconnections',
    step: '02',
    name: 'CodeConnections',
    role: 'OAuth Trigger',
    description: 'Authorizes GitHub access and emits push events.',
    icon: 'link',
  },
  {
    id: 'codepipeline',
    step: '03',
    name: 'CodePipeline',
    role: 'Orchestrator (V1)',
    description: 'Coordinates Source, Build, and Deploy stages.',
    icon: 'pipeline',
  },
  {
    id: 'codebuild',
    step: '04',
    name: 'CodeBuild',
    role: 'Node.js 22 + Vitest',
    description: 'Runs npm ci, Vitest suite, and Vite production build.',
    icon: 'build',
  },
  {
    id: 's3-deploy',
    step: '05',
    name: 'S3 Deployment',
    role: 'Artifact Extraction',
    description: 'Extracts dist/ into S3 only when tests pass.',
    icon: 'bucket',
  },
  {
    id: 'live-website',
    step: '06',
    name: 'Live Website',
    role: 'Static Endpoint',
    description: 'Serves the live dashboard and /build-info.json.',
    icon: 'globe',
  },
];

export const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Push Code to GitHub',
    summary: 'Developer pushes commits to the main branch.',
    detail: 'git push origin main',
  },
  {
    number: '02',
    title: 'AWS Detects Commit',
    summary: 'CodeConnections triggers CodePipeline Source stage.',
    detail: 'Stage: Source',
  },
  {
    number: '03',
    title: 'Test & Build',
    summary: 'CodeBuild runs Vitest, writes metadata, and compiles dist/.',
    detail: 'Failing tests halt deploy',
  },
  {
    number: '04',
    title: 'Deploy to S3',
    summary: 'CodePipeline extracts dist/ to the website bucket.',
    detail: 'Stage: S3 Deploy',
  },
];

export const TECH_STACK = [
  { name: 'React', category: 'Frontend', purpose: 'Dynamic dashboard UI.' },
  { name: 'Vite', category: 'Build', purpose: 'Fast dev server & static bundle.' },
  { name: 'GitHub', category: 'Source', purpose: 'Git hosting on main branch.' },
  { name: 'CodePipeline', category: 'CI/CD', purpose: '3-stage serverless V1 pipeline.' },
  { name: 'CodeBuild', category: 'Test & Build', purpose: 'Node.js 22 container builds.' },
  { name: 'S3', category: 'Hosting', purpose: 'Artifact store & static website.' },
  { name: 'IAM', category: 'Security', purpose: 'Least-privilege service roles.' },
  { name: 'CloudWatch', category: 'Logs', purpose: 'Build logs & troubleshooting.' },
];

export const FOG_EDGE_LAYERS = [
  {
    layer: 'Cloud Layer',
    status: 'Implemented in MVP',
    statusType: 'implemented',
    title: 'Serverless CI/CD Control Plane',
    description: 'Automates testing, compilation, and S3 origin publishing without persistent servers.',
    points: ['GitHub push triggers via CodeConnections', 'Automated Vitest build gate'],
  },
  {
    layer: 'Fog Layer',
    status: 'Future Enhancement',
    statusType: 'future',
    title: 'Regional Caching & Relay',
    description: 'Regional caches (e.g., CloudFront POPs) distribute verified builds closer to users.',
    points: ['Low-latency delivery & HTTPS', 'Regional edge caching'],
  },
  {
    layer: 'Edge Layer',
    status: 'Future Enhancement',
    statusType: 'future',
    title: 'Clients & IoT Gateways',
    description: 'End devices consume verified releases produced by the cloud pipeline.',
    points: ['MVP: Browser web app on S3', 'Future: IoT gateway OTA updates'],
  },
];

export const TEAM_MEMBERS = [
  {
    name: 'Ayush Kumar Singh',
    role: 'Cloud Architecture & CI/CD Pipeline',
  },
  {
    name: 'Gaurav Singh',
    role: 'Frontend Dashboard & Automated Testing',
  },
  {
    name: 'Vipul Kumar Singh',
    role: 'AWS Security, Cost Control & Integration',
  },
];
