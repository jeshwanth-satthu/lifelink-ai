import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useLenis } from './hooks/useLenis';
import LoadingScreen from './components/LoadingScreen';
import CustomCursor from './components/CustomCursor';
import ScrollProgress from './components/ScrollProgress';
import Navigation from './components/Navigation';
import Hero from './components/sections/Hero';
import EmergencyFeed from './components/sections/EmergencyFeed';
import CoordinationCenter from './components/sections/CoordinationCenter';
import Stats from './components/sections/Stats';
import Features from './components/sections/Features';
import DisasterMap from './components/sections/DisasterMap';
import DashboardPreview from './components/sections/DashboardPreview';
import Workflow from './components/sections/Workflow';
import Testimonials from './components/sections/Testimonials';
import CTA from './components/sections/CTA';
import Footer from './components/sections/Footer';

function App() {
  const [loaded, setLoaded] = useState(false);
  useLenis();

  return (
    <div className="relative min-h-screen bg-ink-950 text-white">
      <AnimatePresence>
        {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}
      </AnimatePresence>

      <CustomCursor />
      <ScrollProgress />
      <Navigation />

      <main>
        <Hero />
        <div id="platform">
          <EmergencyFeed />
          <CoordinationCenter />
          <Stats />
          <Features />
        </div>
        <DisasterMap />
        <DashboardPreview />
        <Workflow />
        <Testimonials />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}

export default App;
