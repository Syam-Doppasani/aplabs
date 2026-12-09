import React, { Suspense, lazy } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { STUDIO_PROFILE } from '../data/studioData';
import type { NavSection } from './Navbar';

const CadParticleCanvas = lazy(() =>
  import('../three/CadParticleCanvas').then((m) => ({
    default: m.CadParticleCanvas,
  }))
);

interface HeroSectionProps {
  onNavigate: (section: NavSection) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {

  return (
    <section
      id="home"
      className="relative overflow-hidden pt-8 pb-14 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-4">
        {/* Editorial Left Column */}
        <div className="min-w-0 max-w-[580px] space-y-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#39FF14]" />
            <p className="caption-3 font-mono text-[#A5B0AA]">
              BENGALURU • CSWP &amp; CREO 12 STUDIO
            </p>
          </div>

          <h1 className="heading-1">
            <span className="hero-heading-gradient block">Precision</span>
            <span className="block">
              <span className="text-[#39FF14]">3D CAD</span>{' '}
              <span className="text-[#F8FAF8]">studio</span>
            </span>
            <span className="block text-[#D2D8D5]">for production.</span>
          </h1>

          <p className="body-3 max-w-[39ch] text-[#A5B0AA]">
            {STUDIO_PROFILE.thesis} Functional mechanical assemblies engineered
            in Creo 12 and SolidWorks down to{' '}
            <span className="font-mono tabular-nums text-[#F8FAF8]">
              ±0.005 mm
            </span>
            .
          </p>

          {/* Architectural Spec Strip */}
          <dl className="flex flex-wrap items-center gap-x-8 gap-y-3 border-y border-white/[0.08] py-4 tabular-nums">
            <div>
              <dt className="caption-5 text-[#A5B0AA]">Experience</dt>
              <dd className="title-4 font-mono text-[#F8FAF8]">5+ Years</dd>
            </div>
            <div>
              <dt className="caption-5 text-[#A5B0AA]">Verified Work</dt>
              <dd className="title-4 font-mono text-[#F8FAF8]">9 Archives</dd>
            </div>
            <div>
              <dt className="caption-5 text-[#A5B0AA]">Standards</dt>
              <dd className="title-4 font-mono text-[#F8FAF8]">ASME Y14.5</dd>
            </div>
          </dl>

          {/* Apple Liquid Glass Primary & Secondary Actions */}
          <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="button-md btn-interactive btn-glass-lime inline-flex items-center justify-center gap-3 rounded-full py-2.5 pr-5 pl-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] sm:justify-start"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#85FF6E]/45 bg-[#050607]/75 text-[#39FF14]">
                <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
              </span>
              <span>Explore projects</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('standards')}
              className="button-sm btn-interactive btn-glass-lime-subtle rounded-full px-5 py-3 text-center"
            >
              CAD standards
            </button>
          </div>
        </div>

        {/* Direct Borderless Dual Rim Lit 3D CAD Animation */}
        <div className="min-w-0 lg:col-span-7">
          <div className="relative h-[320px] w-full sm:h-[440px] md:h-[480px] lg:h-[520px]">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <div className="h-36 w-36 rounded-full border border-[#39FF14]/20 bg-[#39FF14]/[0.03]" />
                </div>
              }
            >
              <CadParticleCanvas />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
};
