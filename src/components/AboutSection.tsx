import React from 'react';
import {
  ArrowRight,
  Certificate,
  CompassTool,
  EnvelopeSimple,
  MapPin,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { STUDIO_PROFILE } from '../data/studioData';
import { RevealSection } from './MotionPrimitives';
import type { NavSection } from './Navbar';

interface AboutSectionProps {
  onNavigate: (section: NavSection) => void;
}

const STUDIO_PLATFORMS = [
  {
    name: 'PTC Creo 12',
    role: 'Parametric Assemblies & Complex Mechanisms',
  },
  {
    name: 'SolidWorks 2025',
    role: 'CSWP Certified Solid & Sheet Metal Engineering',
  },
  {
    name: 'CATIA',
    role: 'Multi-Section Surfacing & Hybrid Modeling',
  },
  {
    name: 'AutoCAD',
    role: 'ISO Orthographic Prints & CNC Laser Flats',
  },
];

export const AboutSection: React.FC<AboutSectionProps> = ({ onNavigate }) => {
  return (
    <RevealSection id="about" className="pt-8 pb-16 sm:pt-12 sm:pb-24">
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-4">
        {/* Founder Spotlight: Dual-Column Balanced Editorial & Portrait Grid */}
        <div className="surface-card grid grid-cols-1 items-center gap-8 rounded-3xl p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-10">
          {/* Founder Portrait Card */}
          <div className="min-w-0 lg:col-span-5">
            <div className="dual-rim-sub relative mx-auto max-w-[380px] overflow-hidden rounded-3xl bg-[#0C0E10] lg:max-w-none">
              <div className="aspect-[3/4] w-full overflow-hidden">
                <img
                  src={STUDIO_PROFILE.founder.photo}
                  alt={`${STUDIO_PROFILE.lead} — ${STUDIO_PROFILE.founder.role}`}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050607]/95 via-[#050607]/20 to-transparent"
              />

              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                <span className="nav-glass caption-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[#72FF59]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#39FF14]" />
                  FOUNDER &amp; PRINCIPAL
                </span>
              </div>

              <div className="absolute inset-x-5 bottom-5 space-y-1">
                <p className="heading-4 text-[#F8FAF8]">{STUDIO_PROFILE.lead}</p>
                <p className="caption-2 text-[#D2D8D5]">
                  {STUDIO_PROFILE.founder.role}
                </p>
                <p className="caption-4 flex items-center gap-1.5 font-mono text-[#A5B0AA]">
                  <MapPin size={14} weight="bold" className="shrink-0 text-[#39FF14]" aria-hidden="true" />
                  <span>{STUDIO_PROFILE.location}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Founder Bio, Credentials & Actions */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <p className="caption-3 font-mono text-[#72FF59]">
                ABOUT ACHARYA N CO
              </p>
              <h1 className="heading-2 text-[#F8FAF8]">
                Led by <span className="text-[#39FF14]">{STUDIO_PROFILE.lead}</span>.
                <br />
                <span className="text-[#D2D8D5]">Engineered for certainty.</span>
              </h1>
              <p className="body-3 text-[#A5B0AA]">
                {STUDIO_PROFILE.thesis} Operating out of{' '}
                <span className="text-[#F8FAF8]">{STUDIO_PROFILE.location}</span>,{' '}
                {STUDIO_PROFILE.name} ({STUDIO_PROFILE.formerName}) translates early
                concepts, physical samples, and hand sketches into manufacture-ready
                3D CAD assemblies.
              </p>
              <p className="body-6 text-[#D2D8D5]">
                With over {STUDIO_PROFILE.experience} of hands-on mechanical design
                experience across defense-grade hardware, precision instrumentation,
                automotive components, hydraulic systems, and fine structural enclosures,
                every deliverable balances parametric editability with shop-floor
                tolerance discipline down to{' '}
                <span className="font-mono text-[#F8FAF8]">±0.005 mm</span>.
              </p>
            </div>

            {/* Verified Credentials & Highlights */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="dual-rim-sub rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[#39FF14]">
                  <Certificate size={18} weight="bold" aria-hidden="true" />
                  <span className="caption-3 font-mono text-[#72FF59]">
                    CERTIFICATIONS
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {STUDIO_PROFILE.certifications.map((cert) => (
                    <li key={cert} className="caption-2 text-[#F8FAF8]">
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="dual-rim-sub rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[#39FF14]">
                  <CompassTool size={18} weight="bold" aria-hidden="true" />
                  <span className="caption-3 font-mono text-[#72FF59]">
                    STUDIO METRICS
                  </span>
                </div>
                <dl className="mt-2.5 grid grid-cols-2 gap-3 tabular-nums">
                  <div>
                    <dt className="caption-5 text-[#A5B0AA]">Experience</dt>
                    <dd className="title-3 font-mono text-[#F8FAF8]">
                      {STUDIO_PROFILE.experience}
                    </dd>
                  </div>
                  <div>
                    <dt className="caption-5 text-[#A5B0AA]">Verified CAD</dt>
                    <dd className="title-3 font-mono text-[#F8FAF8]">9 Archives</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Platform Ownership Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STUDIO_PLATFORMS.map((platform) => (
                <div
                  key={platform.name}
                  className="rounded-2xl border border-white/[0.08] bg-[#0C0E10]/85 px-4 py-3"
                >
                  <p className="title-4 font-semibold text-[#F8FAF8]">
                    {platform.name}
                  </p>
                  <p className="caption-4 mt-0.5 text-[#A5B0AA]">{platform.role}</p>
                </div>
              ))}
            </div>

            {/* Actions: Direct WhatsApp Chat (with Welcome Message), Email & Portfolio */}
            <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={STUDIO_PROFILE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="button-md btn-interactive btn-glass-lime inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF]"
              >
                <WhatsappLogo size={18} weight="bold" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="button-sm btn-interactive btn-glass-lime-subtle inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5"
              >
                <span>View 9 CAD projects</span>
                <ArrowRight size={15} weight="bold" aria-hidden="true" />
              </button>

              <a
                href={`mailto:${STUDIO_PROFILE.email}`}
                className="button-sm btn-interactive btn-glass-lime-subtle inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5"
              >
                <EnvelopeSimple size={15} weight="bold" aria-hidden="true" />
                <span>Email studio</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </RevealSection>
  );
};
