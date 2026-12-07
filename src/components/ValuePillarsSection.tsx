import React from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { VALUE_PILLARS } from '../data/studioData';
import { RevealSection } from './MotionPrimitives';
import type { NavSection } from './Navbar';

interface ValuePillarsSectionProps {
  onNavigate: (section: NavSection) => void;
}

export const ValuePillarsSection: React.FC<ValuePillarsSectionProps> = ({
  onNavigate,
}) => {
  return (
    <RevealSection className="py-16 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-4">
        <div className="mb-10 grid grid-cols-1 items-end gap-6 md:grid-cols-12">
          <div className="min-w-0 md:col-span-7">
            <p className="caption-3 mb-3 font-mono text-[#72FF59]">
              STUDIO FOUNDATION
            </p>
            <h2 className="heading-2 text-[#F8FAF8]">
              Engineered for tooling,
              <br />
              <span className="text-[#D2D8D5]">built for manufacturing.</span>
            </h2>
          </div>
          <div className="min-w-0 md:col-span-5">
            <p className="body-6 text-[#A5B0AA]">
              Every solid model pairs parametric feature control with ASME
              Y14.5 GD&amp;T, ISO 2768 tolerance grades, and shop floor clarity.
            </p>
          </div>
        </div>

        {/* Architectural Hairline Specification Ledger */}
        <div className="surface-card grid grid-cols-1 divide-y divide-white/[0.08] overflow-hidden rounded-3xl md:grid-cols-3 md:divide-x md:divide-y-0">
          {VALUE_PILLARS.map((pillar) => (
            <article
              key={pillar.number}
              className="flex min-w-0 flex-col justify-between p-6 sm:p-8 lg:p-10"
            >
              <div className="space-y-4">
                <span
                  className={`title-4 block font-mono tabular-nums ${
                    pillar.featured ? 'text-[#39FF14]' : 'text-[#A5B0AA]'
                  }`}
                >
                  {pillar.number}
                </span>
                <h3 className="heading-5 text-[#F8FAF8]">{pillar.title}</h3>
                <p className="body-6 text-[#D2D8D5]">{pillar.description}</p>
              </div>

              {pillar.featured && (
                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => onNavigate('standards')}
                    className="button-sm btn-interactive btn-glass-lime inline-flex items-center gap-2 rounded-full px-4 py-2"
                  >
                    <span>Inspect CAD standards</span>
                    <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </RevealSection>
  );
};
