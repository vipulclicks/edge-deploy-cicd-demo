import Header from './components/Header';
import Hero from './components/Hero';
import PipelineDiagram from './components/PipelineDiagram';
import DeploymentInfo from './components/DeploymentInfo';
import HowItWorks from './components/HowItWorks';
import TechnologyStack from './components/TechnologyStack';
import FogEdgeSection from './components/FogEdgeSection';
import TeamSection from './components/TeamSection';
import Footer from './components/Footer';
import { useBuildInfo } from './hooks/useBuildInfo';

export default function App() {
  const { buildInfo, isLoading } = useBuildInfo();

  return (
    <div className="app-shell">
      <Header hasAwsMetadata={buildInfo.hasAwsMetadata} />
      <main>
        <Hero buildInfo={buildInfo} isLoading={isLoading} />
        <PipelineDiagram />
        <DeploymentInfo buildInfo={buildInfo} isLoading={isLoading} />
        <HowItWorks />
        <TechnologyStack />
        <FogEdgeSection />
        <TeamSection />
      </main>
      <Footer />
    </div>
  );
}
