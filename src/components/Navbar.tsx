import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
import { STUDIO_PROFILE } from '../data/studioData';

export type NavSection = 'home' | 'about' | 'projects' | 'standards' | 'faq' | 'contact';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

const NAV_LINKS: Array<{ id: NavSection; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'standards', label: 'Standards' },
  { id: 'faq', label: 'FAQ' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navListRef = useRef<HTMLUListElement | null>(null);
  const linkRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pillRect, setPillRect] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({
    left: 0,
    width: 0,
    visible: false,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useLayoutEffect(() => {
    const updatePill = () => {
      const listEl = navListRef.current;
      const activeEl = linkRefs.current[activeSection];
      if (!listEl || !activeEl) {
        setPillRect((prev) => ({ ...prev, visible: false }));
        return;
      }

      const listRect = listEl.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      if (elRect.width === 0) return;

      setPillRect({
        left: elRect.left - listRect.left,
        width: elRect.width,
        visible: true,
      });
    };

    updatePill();
    const ro = new ResizeObserver(updatePill);
    if (navListRef.current) ro.observe(navListRef.current);
    window.addEventListener('resize', updatePill);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updatePill);
    };
  }, [activeSection]);

  const handleSelect = (section: NavSection) => {
    setMobileOpen(false);
    onNavigate(section);
  };

  return (
    <>
      <header className="sticky top-2.5 z-50 mx-auto max-w-6xl px-3 sm:top-4 sm:px-4">
        <nav
          aria-label="Primary navigation"
          className="nav-glass flex items-center justify-between gap-2.5 rounded-full px-3 py-1.5 sm:gap-4 sm:px-4 sm:py-2"
        >
          <button
            type="button"
            onClick={() => handleSelect('home')}
            className="flex shrink-0 items-center gap-2 rounded-full pr-1.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14] sm:gap-3 sm:pr-2"
          >
            <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border border-white/[0.14] bg-[#050607] sm:h-8 sm:w-8">
              <img
                src={STUDIO_PROFILE.logos.medallion}
                alt="Acharya N Co crest"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="caption-1 font-semibold tracking-wide text-[#F8FAF8] sm:title-4">
                ACHARYA N CO
              </span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#39FF14]" />
            </div>
          </button>

          {/* Single-capsule sliding Liquid Glass Tab Strip */}
          <ul
            ref={navListRef}
            className="relative hidden items-center gap-1 md:flex"
          >
            <li
              aria-hidden="true"
              style={{
                width: `${pillRect.width}px`,
                transform: `translate3d(${pillRect.left}px, 0, 0)`,
                opacity: pillRect.visible ? 1 : 0,
              }}
              className="btn-glass-lime-active pointer-events-none absolute top-0 bottom-0 left-0 rounded-full transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.45,0.64,1)]"
            />
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id} className="relative z-10">
                  <button
                    ref={(el) => {
                      linkRefs.current[item.id] = el;
                    }}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`title-4 block rounded-full px-4 py-1.5 transition-colors duration-300 ease-weighted focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14] ${
                      isActive
                        ? 'text-[#FFFFFF]'
                        : 'text-[#D2D8D5] hover:text-[#F8FAF8]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelect('contact')}
              className={`button-sm btn-interactive hidden items-center gap-2 rounded-full px-4 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] sm:inline-flex ${
                activeSection === 'contact' ? 'btn-glass-lime-active' : 'btn-glass-lime'
              }`}
            >
              <span>Request quote</span>
              <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="btn-interactive btn-glass-lime-subtle inline-flex h-8 w-8 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14] sm:h-9 sm:w-9 md:hidden"
            >
              <span
                className="transition-transform duration-500 ease-weighted"
                style={{ transform: mobileOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}
              >
                {mobileOpen ? (
                  <X size={17} weight="bold" aria-hidden="true" />
                ) : (
                  <List size={17} weight="bold" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Slimmer glassmorphic mobile drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto border-t border-white/[0.08] bg-[#050607]/85 px-4 pt-18 pb-6 backdrop-blur-2xl transition-opacity duration-500 ease-weighted md:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <ul className="flex flex-col gap-1.5">
          {[...NAV_LINKS, { id: 'contact' as NavSection, label: 'Contact' }].map(
            (item, idx) => {
              const isActive = activeSection === item.id;
              const delayMs = Math.min(idx * 50, 300);
              return (
                <li
                  key={item.id}
                  style={{
                    transitionDelay: mobileOpen ? `${delayMs}ms` : '0ms',
                  }}
                  className={`transition-all duration-500 ease-weighted ${
                    mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`title-3 block w-full rounded-full px-4 py-2 text-left ${
                      isActive
                        ? 'btn-glass-lime-active text-[#FFFFFF]'
                        : 'btn-glass-lime-subtle text-[#D2D8D5]'
                    }`}
                  >
                    {item.label}
                  </button>
                </li>
              );
            }
          )}
        </ul>

        <div className="space-y-3 border-t border-white/[0.08] pt-4">
          <p className="caption-3 text-[#A5B0AA]">{STUDIO_PROFILE.thesis}</p>
          <button
            type="button"
            onClick={() => handleSelect('contact')}
            className="button-sm btn-interactive btn-glass-lime flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5"
          >
            <span>Request CAD quote</span>
            <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
};
