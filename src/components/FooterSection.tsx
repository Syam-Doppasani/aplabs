import React, { useState } from 'react';
import {
  ArrowUp,
  Check,
  EnvelopeSimple,
  FileText,
  WhatsappLogo,
} from '@phosphor-icons/react';
import { CAD_PROJECTS, STUDIO_PROFILE } from '../data/studioData';
import type { NavSection } from './Navbar';

interface FooterSectionProps {
  onNavigate: (section: NavSection) => void;
  onOpenLegal: (kind: 'privacy' | 'terms') => void;
  onSelectProjectById: (id: string) => void;
}

export const FooterSection: React.FC<FooterSectionProps> = ({
  onNavigate,
  onOpenLegal,
  onSelectProjectById,
}) => {
  const [quickEmail, setQuickEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  const handleQuickConnect = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickEmail.trim();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setEmailError('Enter a valid email address.');
      setEmailSent(false);
      return;
    }
    setEmailError('');
    setEmailSent(true);
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#050607] pt-12 pb-10 shadow-[inset_0_1px_0_rgba(245,247,245,0.12),0_-12px_40px_-20px_rgba(57,255,20,0.15)] sm:pt-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-4">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand Column */}
          <div className="min-w-0 space-y-4 sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-3">
              <img
                src={STUDIO_PROFILE.logos.medallion}
                alt="Acharya N Co crest"
                className="h-12 w-12 rounded-full border border-white/[0.12] object-cover"
              />
              <div>
                <p className="title-2 font-semibold text-[#F8FAF8]">
                  {STUDIO_PROFILE.displayMark}
                </p>
                <p className="caption-4 text-[#A5B0AA]">
                  {STUDIO_PROFILE.tagline} • {STUDIO_PROFILE.location}
                </p>
              </div>
            </div>

            <p className="body-6 max-w-xs text-[#A5B0AA]">
              {STUDIO_PROFILE.thesis} Native Creo 12 &amp; SolidWorks 2025
              engineering packages.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href={STUDIO_PROFILE.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp consultation"
                className="btn-interactive btn-glass-lime flex h-10 w-10 items-center justify-center rounded-full"
              >
                <WhatsappLogo size={18} weight="bold" />
              </a>
              <a
                href={`mailto:${STUDIO_PROFILE.email}`}
                aria-label="Direct email consultation"
                className="btn-interactive btn-glass-lime flex h-10 w-10 items-center justify-center rounded-full"
              >
                <EnvelopeSimple size={18} weight="bold" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                aria-label="Browse project archives"
                className="btn-interactive btn-glass-lime flex h-10 w-10 items-center justify-center rounded-full"
              >
                <FileText size={18} weight="bold" />
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                aria-label="Back to top"
                className="btn-interactive btn-glass-lime flex h-10 w-10 items-center justify-center rounded-full"
              >
                <ArrowUp size={18} weight="bold" />
              </button>
            </div>
          </div>

          {/* Column 2: Sections Navigation (No Disciplines) */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="title-4 font-semibold text-[#F8FAF8]">Navigation</h3>
            <ul className="space-y-2">
              {(['home', 'about', 'projects', 'standards', 'faq', 'contact'] as NavSection[]).map(
                (sec) => (
                  <li key={sec}>
                    <button
                      type="button"
                      onClick={() => onNavigate(sec)}
                      className="caption-2 capitalize text-[#A5B0AA] transition-colors duration-300 ease-weighted hover:text-[#39FF14]"
                    >
                      {sec}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Column 3: Selected Archives */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="title-4 font-semibold text-[#F8FAF8]">Archives</h3>
            <ul className="space-y-2">
              {CAD_PROJECTS.slice(0, 5).map((proj) => (
                <li key={proj.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProjectById(proj.id)}
                    className="caption-2 text-left text-[#A5B0AA] transition-colors duration-300 ease-weighted hover:text-[#39FF14]"
                  >
                    {proj.title.split(' ').slice(0, 3).join(' ')}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Resources & Legal */}
          <div className="space-y-3 lg:col-span-2">
            <h3 className="title-4 font-semibold text-[#F8FAF8]">Resources</h3>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('standards')}
                  className="caption-2 text-[#A5B0AA] hover:text-[#39FF14]"
                >
                  CAD Standards
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('faq')}
                  className="caption-2 text-[#A5B0AA] hover:text-[#39FF14]"
                >
                  Engineering FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="caption-2 text-[#A5B0AA] hover:text-[#39FF14]"
                >
                  Project Intake
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('privacy')}
                  className="caption-2 text-[#A5B0AA] hover:text-[#39FF14]"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal('terms')}
                  className="caption-2 text-[#A5B0AA] hover:text-[#39FF14]"
                >
                  Terms of Engagement
                </button>
              </li>
            </ul>
          </div>

          {/* Column 5: Quick Email Connect */}
          <div className="min-w-0 space-y-3 sm:col-span-2 lg:col-span-2">
            <h3 className="title-4 font-semibold text-[#F8FAF8]">Direct Contact</h3>
            <form onSubmit={handleQuickConnect} noValidate className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="email"
                  value={quickEmail}
                  onChange={(e) => setQuickEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Enter email for engineering callback"
                  className="caption-2 min-w-0 flex-1 rounded-full border border-white/[0.1] bg-[#0C0E10] px-3 py-2 text-[#F8FAF8] placeholder:text-[#A5B0AA] focus:border-[#39FF14]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="button-xsm btn-interactive btn-glass-lime shrink-0 rounded-full px-4 py-2"
                >
                  Connect
                </button>
              </div>
              {emailError && (
                <p className="caption-5 text-[#39FF14]" role="alert">
                  {emailError}
                </p>
              )}
              {emailSent && (
                <p className="caption-5 flex items-center gap-1 text-[#39FF14]">
                  <Check size={12} weight="bold" aria-hidden="true" />
                  <span>Ready. Reach K. Acharya at {STUDIO_PROFILE.email}.</span>
                </p>
              )}
            </form>
            <p className="caption-5 text-[#A5B0AA]">{STUDIO_PROFILE.email}</p>
            <a
              href={STUDIO_PROFILE.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="button-xsm btn-interactive btn-glass-lime inline-flex items-center gap-2 rounded-full px-3.5 py-2"
            >
              <WhatsappLogo size={15} weight="bold" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center">
          <p className="caption-4 text-[#A5B0AA]">
            Acharya N Co ({STUDIO_PROFILE.formerName}) • {STUDIO_PROFILE.location}
          </p>
          <p className="caption-4 font-mono text-[#A5B0AA]">
            ASME Y14.5 • ISO 2768 • DIN 6935
          </p>
        </div>
      </div>

      {/* Full-Viewport Left-to-Right Extra-Bold Wide Brand Wordmark (Fluid across all devices) */}
      <div className="mt-10 w-full border-t border-white/[0.06] px-4 pt-6 sm:mt-12 sm:px-6 sm:pt-8 lg:px-10">
        <svg
          viewBox="0 0 1170 112"
          role="img"
          aria-label="Acharya N Co"
          className="block h-auto w-full select-none overflow-hidden"
        >
          <text
            x="0"
            y="88"
            textAnchor="start"
            fontFamily="Syne, Space Grotesk, sans-serif"
            fontWeight="800"
            fontSize="90"
            letterSpacing="4"
          >
            <tspan fill="#39FF14">A</tspan>
            <tspan fill="#868E8A">CHARYA</tspan>
          </text>
          <text
            x="852"
            y="88"
            textAnchor="middle"
            fontFamily="Syne, Space Grotesk, sans-serif"
            fontWeight="800"
            fontSize="90"
            fill="#FFE600"
          >
            N
          </text>
          <text
            x="1170"
            y="88"
            textAnchor="end"
            fontFamily="Syne, Space Grotesk, sans-serif"
            fontWeight="800"
            fontSize="90"
            letterSpacing="4"
          >
            <tspan fill="#39FF14">C</tspan>
            <tspan fill="#868E8A">O</tspan>
          </text>
        </svg>
      </div>
    </footer>
  );
};
