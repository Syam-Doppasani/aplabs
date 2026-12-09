import React from 'react';
import {
  ArrowRight,
  CheckCircle,
  CompassTool,
  Cube,
  GearSix,
  Ruler,
  Star,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { CLIENT_SECTORS, STUDIO_PROFILE } from '../data/studioData';
import { RevealSection } from './MotionPrimitives';
import type { NavSection } from './Navbar';

interface TelemetrySectionProps {
  onNavigate: (section: NavSection) => void;
}

const ENGINE_NODES = [
  { label: 'Creo 12', left: '10%', top: '62%', Icon: GearSix },
  { label: 'SW 2025', left: '34%', top: '32%', Icon: Cube },
  { label: 'CATIA', left: '58%', top: '50%', Icon: CompassTool },
  { label: 'AutoCAD', left: '82%', top: '24%', Icon: Ruler },
];

export const TelemetrySection: React.FC<TelemetrySectionProps> = ({
  onNavigate,
}) => {
  return (
    <RevealSection className="py-12 sm:py-16 lg:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12 lg:px-4">
        {/* Left Visual Telemetry Canvas */}
        <div className="surface-card relative min-w-0 rounded-3xl p-4 sm:p-8 lg:col-span-6">
          <div className="relative min-h-[320px] sm:min-h-[360px]">
            <div className="dual-rim-sub relative z-10 w-full max-w-[260px] rounded-2xl p-4">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-[#39FF14]" />
                <span className="title-2 font-mono font-semibold tabular-nums text-[#F8FAF8]">
                  ±0.005 mm
                </span>
              </div>
              <p className="caption-4 mt-1 text-[#A5B0AA]">
                Critical rail and wrist pin fit held to ASME Y14.5 &amp; ISO 2768 fH.
              </p>
            </div>

            {/* Connected SVG Trajectory & CAD Engine Nodes */}
            <div className="relative my-4 h-48 w-full">
              <svg
                viewBox="0 0 400 220"
                className="h-full w-full"
                aria-label="Connected CAD environment pipeline"
              >
                <path
                  d="M 12 204 Q 44 176 64 162 T 156 96 T 252 132 T 348 76 L 392 52"
                  fill="none"
                  stroke="#39FF14"
                  strokeOpacity="0.55"
                  strokeWidth="1.75"
                />
              </svg>
              {ENGINE_NODES.map(({ label, left, top, Icon }) => (
                <div
                  key={label}
                  style={{ left, top }}
                  className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#39FF14]/60 bg-[#050607] text-[#39FF14]">
                    <Icon size={16} weight="bold" aria-hidden="true" />
                  </div>
                  <span className="caption-5 rounded bg-[#050607]/90 px-2 py-0.5 font-mono text-[#D2D8D5]">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            {/* Bottom Dual Telemetry Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="dual-rim-sub rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <span className="caption-4 text-[#A5B0AA]">Mass Optimization</span>
                  <span className="caption-5 rounded-full border border-[#39FF14]/40 bg-[#050607] px-2 py-0.5 font-mono text-[#39FF14]">
                    DFM Pass
                  </span>
                </div>
                <p className="heading-5 mt-1 font-mono tabular-nums text-[#F8FAF8]">
                  34.0%
                </p>
                <svg
                  viewBox="0 0 140 36"
                  className="mt-2 h-8 w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M 2 30 Q 32 10 64 22 T 138 6"
                    fill="none"
                    stroke="#39FF14"
                    strokeWidth="1.75"
                  />
                </svg>
              </div>

              <div className="dual-rim-sub rounded-2xl p-4">
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 rounded-full bg-[#39FF14]" />
                  <span className="title-2 font-mono font-semibold tabular-nums text-[#F8FAF8]">
                    38 Sub Assm
                  </span>
                </div>
                <p className="caption-4 mt-1 text-[#A5B0AA]">
                  Top down hydraulic barrage &amp; multi body kinematic mates verified.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Editorial & Sectors Overview */}
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <h2 className="heading-2 text-[#F8FAF8]">
            Trusted <span className="text-[#D2D8D5]">engineering</span>
            <br />
            across five sectors.
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 text-[#39FF14]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={15} weight="fill" />
              ))}
            </div>
            <span className="caption-3 font-mono text-[#D2D8D5]">
              CSWP &amp; CREO PARAMETRIC SPECIALIST
            </span>
          </div>

          <p className="body-3 text-[#A5B0AA]">
            Headquartered in {STUDIO_PROFILE.location} and led by {STUDIO_PROFILE.lead},
            our studio serves hardware teams requiring strict GD&amp;T, zero
            interference assemblies, and tooling verified solid packages.
          </p>

          <ul className="space-y-2">
            {CLIENT_SECTORS.map((sector) => (
              <li key={sector} className="body-5 flex items-center gap-2 text-[#F8FAF8]">
                <CheckCircle
                  size={16}
                  weight="fill"
                  className="shrink-0 text-[#39FF14]"
                  aria-hidden="true"
                />
                <span>{sector}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="button-md btn-interactive btn-glass-lime inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
            >
              <span>Inspect project archives</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>

            <a
              href={STUDIO_PROFILE.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="button-sm btn-interactive btn-glass-lime-subtle inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-center"
            >
              <WhatsappLogo size={16} weight="bold" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </RevealSection>
  );
};
