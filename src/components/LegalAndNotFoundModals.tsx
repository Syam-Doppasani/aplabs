import React, { useEffect } from 'react';
import { ArrowLeft, X } from '@phosphor-icons/react';
import { STUDIO_PROFILE } from '../data/studioData';

interface LegalModalProps {
  kind: 'privacy' | 'terms' | null;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ kind, onClose }) => {
  useEffect(() => {
    if (!kind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kind, onClose]);

  if (!kind) return null;

  const isPrivacy = kind === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050607]/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="surface-card max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-3xl p-4 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#1F2328] pb-4">
          <h3 id="legal-modal-title" className="heading-4 text-[#FFFFFF]">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Engagement'}
          </h3>
          <button
            type="button"
            aria-label="Close legal dialog"
            onClick={onClose}
            className="btn-interactive btn-glass-lime-subtle rounded-full p-2"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        <div className="space-y-3 body-6 text-[#D2D8D5]">
          {isPrivacy ? (
            <>
              <p>
                This website is a static frontend showcase for {STUDIO_PROFILE.name}.
                No cookies, analytics trackers, or backend database records are stored
                by this interface.
              </p>
              <p>
                Information entered into the project brief composer stays strictly in
                your browser until you explicitly launch WhatsApp or your local email
                client to contact {STUDIO_PROFILE.lead}.
              </p>
            </>
          ) : (
            <>
              <p>
                All mechanical CAD files, GD&amp;T tolerances, and engineering models
                commissioned with {STUDIO_PROFILE.name} follow mutually agreed NDA and
                milestone scopes prior to CAD release.
              </p>
              <p>
                Standard deliverables include native parametric files, STEP AP242,
                Parasolid, 2D ASME Y14.5 manufacturing prints, and structured BOMs.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

interface NotFoundViewProps {
  onReturnHome: () => void;
}

export const BrandedNotFoundView: React.FC<NotFoundViewProps> = ({
  onReturnHome,
}) => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-[#050607] px-4 text-center">
    <div className="surface-card max-w-md space-y-6 rounded-3xl p-8">
      <img
        src={STUDIO_PROFILE.logos.medallion}
        alt="Acharya N Co crest"
        className="mx-auto h-16 w-16 rounded-full border border-[#39FF14]"
      />
      <p className="caption-3 font-mono text-[#72FF59]">ERROR 404 • OUT OF TOLERANCE</p>
      <h1 className="heading-3 text-[#FFFFFF]">Page outside assembly bounds</h1>
      <p className="body-6 text-[#D2D8D5]">
        The requested view does not exist in the {STUDIO_PROFILE.name} portfolio.
      </p>
      <button
        type="button"
        onClick={onReturnHome}
        className="button-md btn-interactive btn-glass-lime inline-flex items-center gap-2 rounded-full px-4 py-2"
      >
        <ArrowLeft size={16} weight="bold" aria-hidden="true" />
        <span>Return to studio home</span>
      </button>
    </div>
  </main>
);
