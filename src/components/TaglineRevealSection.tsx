import React, { useEffect, useRef, useState } from 'react';

const TAGLINE_WORDS: Array<{ text: string; highlight?: boolean }> = [
  { text: 'Every' },
  { text: 'component' },
  { text: 'has' },
  { text: 'a' },
  { text: 'purpose.' },
  { text: 'Every', highlight: true },
  { text: 'tolerance', highlight: true },
  { text: 'matters.', highlight: true },
  { text: 'We' },
  { text: 'engineer' },
  { text: 'functional' },
  { text: 'mechanical' },
  { text: 'concepts' },
  { text: 'into' },
  { text: 'verified', highlight: true },
  { text: 'production', highlight: true },
  { text: 'CAD.', highlight: true },
];

export const TaglineRevealSection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setReducedMotion(true);
      setRevealedCount(TAGLINE_WORDS.length);
      return;
    }

    let rafId = 0;
    let isNearViewport = false;

    const updateProgress = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el || !isNearViewport) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.25;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      const nextCount = Math.round(progress * TAGLINE_WORDS.length);
      setRevealedCount(nextCount);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isNearViewport = entry.isIntersecting;
        if (isNearViewport) scheduleUpdate();
      },
      { rootMargin: '120px 0px 120px 0px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      aria-label="Engineering philosophy statement"
      className="py-12 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-4">
        <div className="max-w-[680px]">
          <p className="caption-3 mb-4 font-mono text-[#72FF59]">
            ENGINEERING THESIS
          </p>
          <h2 className="heading-2 leading-tight">
            {TAGLINE_WORDS.map((word, index) => {
              const active = reducedMotion || index < revealedCount;
              return (
                <span
                  key={`${word.text}-${index}`}
                  className={`inline-block mr-3 transition-opacity duration-500 ease-weighted ${
                    word.highlight ? 'text-[#39FF14]' : 'text-[#F8FAF8]'
                  } ${active ? 'opacity-100' : 'opacity-25'}`}
                >
                  {word.text}
                </span>
              );
            })}
          </h2>
        </div>
      </div>
    </section>
  );
};
