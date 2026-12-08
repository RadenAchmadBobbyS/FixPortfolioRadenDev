import { useCallback, useEffect, useRef, useState } from 'react';
import type { PageRoute, ProjectKey } from './data/portfolio';
import { Navbar } from './components/Navbar';
import { HalftoneWaveBackground } from './components/HalftoneWaveBackground';
import { Footer } from './components/Footer';
import {
  PageTransitionOverlay,
  type PageTransitionHandle,
} from './components/PageTransitionOverlay';
import { ProjectDetailsModal } from './components/ProjectDetailsModal';
import { ExperienceModal } from './components/ExperienceModal';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { WorkPage } from './pages/WorkPage';
import { TechStackPage } from './pages/TechStackPage';
import { ContactPage } from './pages/ContactPage';

const PAGE_TITLES: Record<PageRoute, string> = {
  home: 'Rabs® - Raden Achmad Bobby Syakir | Software Engineer',
  about: 'Rabs® - About Bobby Syakir',
  work: 'Rabs® - Selected Work',
  'tech-stack': 'Rabs® - Tech Stack',
  contact: 'Rabs® - Contact Bobby Syakir',
};

function getRouteFromHash(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (raw === 'about') return 'about';
  if (raw === 'work') return 'work';
  if (raw === 'tech-stack') return 'tech-stack';
  if (raw === 'contact') return 'contact';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageRoute>(getRouteFromHash);
  const [modalProjectKey, setModalProjectKey] = useState<ProjectKey | null>(null);
  const [experienceOpen, setExperienceOpen] = useState(false);

  const transitionRef = useRef<PageTransitionHandle | null>(null);

  useEffect(() => {
    document.title = PAGE_TITLES[activePage];
  }, [activePage]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getRouteFromHash();
      setActivePage(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback(
    (target: PageRoute) => {
      if (target === activePage) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setModalProjectKey(null);
      setExperienceOpen(false);

      const commitRoute = () => {
        const nextHash = target === 'home' ? '' : `#/${target}`;
        if (nextHash) {
          window.history.pushState(null, '', nextHash);
        } else {
          window.history.pushState(null, '', window.location.pathname);
        }
        setActivePage(target);
      };

      if (transitionRef.current) {
        transitionRef.current.triggerTransition(target, commitRoute);
      } else {
        commitRoute();
      }
    },
    [activePage]
  );

  return (
    <div
      className={`relative min-h-screen flex flex-col ${
        activePage === 'work' ? 'overflow-x-hidden' : ''
      }`}
    >
      <HalftoneWaveBackground />

      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        translucent={activePage === 'work'}
      />

      {activePage === 'home' && (
        <main className="relative z-10 flex-1">
          <HomePage
            onNavigate={handleNavigate}
            onOpenProject={(key) => setModalProjectKey(key)}
            onOpenExperience={() => setExperienceOpen(true)}
          />
        </main>
      )}
      {activePage === 'about' && <AboutPage />}
      {activePage === 'work' && <WorkPage />}
      {activePage === 'tech-stack' && <TechStackPage />}
      {activePage === 'contact' && <ContactPage />}

      <Footer onNavigate={handleNavigate} elevated={activePage === 'work'} />

      <ProjectDetailsModal
        projectKey={modalProjectKey}
        onClose={() => setModalProjectKey(null)}
        onSelectProject={(key) => setModalProjectKey(key)}
      />

      <ExperienceModal
        isOpen={experienceOpen}
        onClose={() => setExperienceOpen(false)}
      />

      <PageTransitionOverlay ref={transitionRef} />
    </div>
  );
}
