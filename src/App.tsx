import React, { useEffect, useState } from 'react';
import {
  CAD_PROJECTS,
  CadProject,
  ProjectCategory,
  ProofMediaItem,
} from './data/studioData';
import { AboutSection } from './components/AboutSection';
import {
  ContactIntakeView,
  FaqSectionView,
} from './components/FaqAndIntakeSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import {
  BrandedNotFoundView,
  LegalModal,
} from './components/LegalAndNotFoundModals';
import { GridBackdrop } from './components/MotionPrimitives';
import { Navbar, NavSection } from './components/Navbar';
import { ProjectDossierModal } from './components/ProjectDossierModal';
import { ProjectsArchiveSection } from './components/ProjectsArchiveSection';
import { StandardsShowcaseSection } from './components/StandardsShowcaseSection';
import { TaglineRevealSection } from './components/TaglineRevealSection';
import { TelemetrySection } from './components/TelemetrySection';
import { ValuePillarsSection } from './components/ValuePillarsSection';
import { useLiquidBubbleEffects } from './utils/useLiquidBubbleEffects';

const VALID_SECTIONS: NavSection[] = [
  'home',
  'about',
  'projects',
  'standards',
  'faq',
  'contact',
];

function getInitialSectionFromHash(): NavSection {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace('#', '') as NavSection;
  return VALID_SECTIONS.includes(hash) ? hash : 'home';
}

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<NavSection>(
    getInitialSectionFromHash
  );
  const [selectedProject, setSelectedProject] = useState<CadProject | null>(null);
  const [selectedProof, setSelectedProof] = useState<ProofMediaItem | null>(null);
  const [prefilledSubject, setPrefilledSubject] = useState('');
  const [prefilledCategory, setPrefilledCategory] = useState<
    ProjectCategory | undefined
  >(undefined);
  const [legalKind, setLegalKind] = useState<'privacy' | 'terms' | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);

  useLiquidBubbleEffects();

  useEffect(() => {
    const checkRoute = () => {
      const path = window.location.pathname;
      setIsNotFound(path !== '/' && path !== '/index.html');
    };
    checkRoute();
    window.addEventListener('popstate', checkRoute);
    return () => window.removeEventListener('popstate', checkRoute);
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace('#', '') as NavSection;
      if (VALID_SECTIONS.includes(hash)) {
        setActiveSection(hash);
      }
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const navigateTo = (
    section: NavSection,
    subject = '',
    category?: ProjectCategory
  ) => {
    if (subject) setPrefilledSubject(subject);
    if (category) setPrefilledCategory(category);
    setActiveSection(section);
    window.history.replaceState(null, '', `#${section}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isNotFound) {
    return (
      <BrandedNotFoundView
        onReturnHome={() => {
          window.history.pushState({}, '', '/');
          setIsNotFound(false);
          navigateTo('home');
        }}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#050607] text-[#F8FAF8]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#39FF14] focus:px-4 focus:py-2 focus:text-[#050607]"
      >
        Skip to main content
      </a>

      <GridBackdrop />

      <div className="relative z-10 flex min-h-screen flex-col justify-between">
        <div>
          <Navbar activeSection={activeSection} onNavigate={(s) => navigateTo(s)} />

          <main id="main-content" key={activeSection} className="view-enter">
            {activeSection === 'home' && (
              <>
                <HeroSection onNavigate={(s) => navigateTo(s)} />
                <TaglineRevealSection />
                <ValuePillarsSection onNavigate={(s) => navigateTo(s)} />
              </>
            )}

            {activeSection === 'about' && (
              <AboutSection onNavigate={(s) => navigateTo(s)} />
            )}

            {activeSection === 'projects' && (
              <ProjectsArchiveSection
                onSelectProject={(proj) => {
                  setSelectedProof(null);
                  setSelectedProject(proj);
                }}
                onSelectProofItem={(item) => {
                  setSelectedProject(null);
                  setSelectedProof(item);
                }}
              />
            )}

            {activeSection === 'standards' && (
              <>
                <StandardsShowcaseSection onNavigate={(s) => navigateTo(s)} />
                <TelemetrySection onNavigate={(s) => navigateTo(s)} />
              </>
            )}

            {activeSection === 'faq' && (
              <FaqSectionView onNavigate={(s) => navigateTo(s)} />
            )}

            {activeSection === 'contact' && (
              <ContactIntakeView
                prefilledSubject={prefilledSubject}
                prefilledCategory={prefilledCategory}
              />
            )}
          </main>
        </div>

        <FooterSection
          onNavigate={(s) => navigateTo(s)}
          onOpenLegal={setLegalKind}
          onSelectProjectById={(id) => {
            const match = CAD_PROJECTS.find((p) => p.id === id) ?? null;
            setSelectedProof(null);
            setSelectedProject(match);
          }}
        />
      </div>

      <ProjectDossierModal
        project={selectedProject}
        proofItem={selectedProof}
        onClose={() => {
          setSelectedProject(null);
          setSelectedProof(null);
        }}
        onRequestSimilar={(title, cat) => navigateTo('contact', title, cat)}
      />

      <LegalModal kind={legalKind} onClose={() => setLegalKind(null)} />
    </div>
  );
};

export default App;
