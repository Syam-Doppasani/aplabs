import React from 'react';
import {
  CompassTool,
  FileCode,
  Ruler,
  ShieldCheck,
} from '@phosphor-icons/react';
import {
  CAD_ENVIRONMENTS,
  ENGINEERING_STANDARDS,
  STUDIO_PROFILE,
} from '../data/studioData';
import { RevealSection } from './MotionPrimitives';
import type { NavSection } from './Navbar';

interface StandardsShowcaseSectionProps {
  onNavigate: (section: NavSection) => void;
}

const STANDARD_ICONS = [ShieldCheck, Ruler, CompassTool, FileCode];

export const StandardsShowcaseSection: React.FC<StandardsShowcaseSectionProps> = ({
  onNavigate,
}) => {
  return (
    <RevealSection id="standards" className="overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12 lg:px-4">
        {/* Left Column: Heading + 2x2 Standards Grid + CAD Ecosystem */}
        <div className="min-w-0 space-y-8 lg:col-span-6">
          <div className="max-w-[640px]">
            <p className="caption-3 mb-2 font-mono text-[#72FF59]">
              ENGINEERING STANDARDS &amp; CAD PLATFORMS
            </p>
            <h1 className="heading-2 text-[#F8FAF8]">
              Verified <span className="text-[#D2D8D5]">tolerances</span> &amp;
              <br />
              CAD environments
            </h1>
            <p className="body-6 mt-4 border-l border-white/[0.14] pl-4 text-[#A5B0AA]">
              Every drawing package ships calibrated to international GD&amp;T,
              ISO fit grades, and shop floor fabrication tables.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {ENGINEERING_STANDARDS.map((item, idx) => {
              const Icon = STANDARD_ICONS[idx];
              return (
                <div key={item.code} className="space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#39FF14]/45 bg-[#0C0E10] text-[#39FF14]">
                      <Icon size={18} weight="bold" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="caption-4 font-mono tabular-nums text-[#72FF59]">
                        {item.code}
                      </p>
                      <h2 className="title-4 font-semibold text-[#F8FAF8]">
                        {item.title}
                      </h2>
                    </div>
                  </div>
                  <p className="caption-2 text-[#A5B0AA]">{item.detail}</p>
                </div>
              );
            })}
          </div>

          {/* CAD Environments Grid */}
          <div className="grid gap-3 pt-2 sm:grid-cols-2">
            {CAD_ENVIRONMENTS.map((env) => (
              <div key={env.code} className="surface-card rounded-2xl p-4">
                <span className="caption-3 font-mono text-[#72FF59]">
                  {env.code}
                </span>
                <p className="caption-2 mt-1 text-[#D2D8D5]">{env.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Dual Overlapping Angled Visual Mockups */}
        <div className="relative flex min-h-[300px] min-w-0 items-center justify-center sm:min-h-[380px] lg:col-span-6">
          <svg
            aria-hidden="true"
            viewBox="0 0 420 380"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <ellipse
              cx="210"
              cy="190"
              rx="180"
              ry="84"
              transform="rotate(-18 210 190)"
              fill="none"
              stroke="#39FF14"
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            <circle cx="52" cy="230" r="3" fill="#39FF14" />
            <circle cx="364" cy="145" r="3" fill="#39FF14" />
          </svg>

          <div className="relative z-10 flex w-full max-w-[440px] items-center justify-center">
            {/* Back Angled Studio Identity Frame */}
            <div className="surface-card w-[156px] -translate-x-2 translate-y-4 -rotate-6 rounded-3xl p-3 shadow-2xl sm:w-[235px] sm:-translate-x-4 sm:p-4">
              <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#050607]">
                <img
                  src={STUDIO_PROFILE.logos.wordmark}
                  alt="Acharya N Co metallic wordmark"
                  className="h-32 w-full object-cover sm:h-44"
                />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="caption-4 font-mono text-[#F8FAF8]">
                  {STUDIO_PROFILE.displayMark}
                </span>
                <span className="caption-5 font-mono text-[#39FF14]">HYD • IN</span>
              </div>
            </div>

            {/* Front Angled Spatial 3D Layout Video Card */}
            <div className="surface-card -ml-12 w-[160px] -translate-y-4 rotate-6 rounded-3xl p-3 shadow-2xl sm:w-[248px] sm:p-4">
              <div className="mb-2 flex items-center justify-between gap-1">
                <span className="caption-5 sm:caption-4 truncate font-mono text-[#39FF14]">
                  SPATIAL 3D CAD
                </span>
                <span className="caption-5 shrink-0 font-mono tabular-nums text-[#A5B0AA]">
                  164.6 sq ft
                </span>
              </div>
              <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#050607]">
                <video
                  src="/assets/home-design.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-label="2D floor plan to interactive 3D room walkthrough"
                  className="h-28 w-full object-cover sm:h-36"
                />
              </div>
              <div className="mt-3 space-y-2">
                <p className="title-4 font-medium text-[#F8FAF8]">
                  2D Floorplan to 3D Assembly
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="button-xsm btn-interactive btn-glass-lime inline-flex w-full items-center justify-center rounded-full px-3 py-2"
                >
                  Submit your drawing
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RevealSection>
  );
};
