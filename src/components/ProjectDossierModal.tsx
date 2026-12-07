import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Play, X } from '@phosphor-icons/react';
import { CadProject, ProjectCategory, ProofMediaItem } from '../data/studioData';

interface ProjectDossierModalProps {
  project: CadProject | null;
  proofItem: ProofMediaItem | null;
  onClose: () => void;
  onRequestSimilar: (projectTitle: string, category?: ProjectCategory) => void;
}

export const ProjectDossierModal: React.FC<ProjectDossierModalProps> = ({
  project,
  proofItem,
  onClose,
  onRequestSimilar,
}) => {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    setActiveMediaIndex(0);
    setShowVideo(Boolean(project?.videoUrl && !project.imageUrl));
  }, [project, proofItem]);

  useEffect(() => {
    const isOpen = Boolean(project || proofItem);
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, proofItem, onClose]);

  if (!project && !proofItem) return null;

  if (proofItem) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="proof-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#050607]/85 p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <div
          className="surface-card max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-3xl p-4 sm:p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <span className="caption-3 font-mono text-[#72FF59]">
                {proofItem.cadTool} • {proofItem.category}
              </span>
              <h3 id="proof-modal-title" className="heading-4 mt-1 text-[#FFFFFF]">
                {proofItem.title}
              </h3>
            </div>
            <button
              type="button"
              aria-label="Close modal"
              onClick={onClose}
              className="btn-interactive btn-glass-lime-subtle rounded-full p-2"
            >
              <X size={18} weight="bold" />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#1F2328] bg-[#050607]">
            {proofItem.videoUrl ? (
              <video
                src={proofItem.videoUrl}
                controls
                autoPlay
                playsInline
                className="max-h-[60vh] w-full object-contain"
              />
            ) : proofItem.imageUrl ? (
              <img
                src={proofItem.imageUrl}
                alt={proofItem.title}
                className="max-h-[60vh] w-full object-contain"
              />
            ) : null}
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <p className="body-5 text-[#D2D8D5]">{proofItem.description}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSimilar(proofItem.title);
              }}
              className="button-sm btn-interactive btn-glass-lime inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2"
            >
              <span>Request similar CAD</span>
              <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!project) return null;

  const images = project.galleryImages ?? (project.imageUrl ? [project.imageUrl] : []);
  const currentImage = images[activeMediaIndex] ?? images[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050607]/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="surface-card max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-3xl p-4 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#1F2328] pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="caption-3 rounded-md bg-[#39FF14] px-2 py-0.5 font-mono font-semibold text-[#050607]">
                PROJECT {project.number}
              </span>
              <span className="caption-3 font-mono text-[#72FF59]">
                {project.cadEnvironment}
              </span>
              <span className="caption-4 text-[#D2D8D5]">
                • {project.primaryCategory}
              </span>
            </div>
            <h3 id="dossier-modal-title" className="heading-3 mt-2 text-[#FFFFFF]">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close project dossier"
            onClick={onClose}
            className="btn-interactive btn-glass-lime-subtle rounded-full p-2"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        {/* Media Viewport */}
        <div className="space-y-3">
          <div className="overflow-hidden rounded-xl border border-[#1F2328] bg-[#050607]">
            {showVideo && project.videoUrl ? (
              <video
                src={project.videoUrl}
                controls
                autoPlay
                playsInline
                className="max-h-[45vh] w-full object-contain sm:max-h-[420px]"
              />
            ) : currentImage ? (
              <img
                src={currentImage}
                alt={project.title}
                className="max-h-[45vh] w-full object-contain sm:max-h-[420px]"
              />
            ) : project.videoUrl ? (
              <video
                src={project.videoUrl}
                controls
                autoPlay
                playsInline
                className="max-h-[45vh] w-full object-contain sm:max-h-[420px]"
              />
            ) : null}
          </div>

          {(images.length > 1 || (images.length >= 1 && project.videoUrl)) && (
            <div className="flex flex-wrap items-center gap-2">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => {
                    setShowVideo(false);
                    setActiveMediaIndex(i);
                  }}
                  className={`caption-4 btn-interactive rounded-full px-3 py-1 font-mono ${
                    !showVideo && activeMediaIndex === i
                      ? 'btn-glass-lime-active'
                      : 'btn-glass-lime-subtle'
                  }`}
                >
                  View {i + 1}
                </button>
              ))}
              {project.videoUrl && (
                <button
                  type="button"
                  onClick={() => setShowVideo(true)}
                  className={`caption-4 btn-interactive inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono ${
                    showVideo
                      ? 'btn-glass-lime-active'
                      : 'btn-glass-lime-subtle text-[#39FF14]'
                  }`}
                >
                  <Play size={12} weight="fill" aria-hidden="true" />
                  <span>60 FPS Turnaround</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Technical Specs Table & Engineering Breakdown */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="dual-rim-sub rounded-2xl p-4">
              <p className="caption-3 font-mono text-[#72FF59]">COMPONENTS &amp; GEOMETRY</p>
              <ul className="mt-3 space-y-2">
                {project.components.map((comp) => (
                  <li key={comp} className="body-6 flex items-start gap-2 text-[#FFFFFF]">
                    <Check
                      size={16}
                      weight="bold"
                      className="mt-0.5 shrink-0 text-[#39FF14]"
                      aria-hidden="true"
                    />
                    <span>{comp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="dual-rim-sub rounded-2xl p-4">
                <p className="caption-3 font-mono text-[#72FF59]">ENGINEERING CHALLENGE</p>
                <p className="body-6 mt-2 text-[#D2D8D5]">{project.challenge}</p>
              </div>
              <div className="dual-rim-sub rounded-2xl p-4">
                <p className="caption-3 font-mono text-[#72FF59]">DESIGN APPROACH</p>
                <p className="body-6 mt-2 text-[#FFFFFF]">{project.approach}</p>
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-5">
            <div className="dual-rim-sub rounded-2xl p-4">
              <p className="caption-3 font-mono text-[#72FF59]">TECHNICAL SPECIFICATIONS</p>
              <dl className="mt-3 divide-y divide-[#1F2328]">
                {project.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex flex-col gap-1 py-2 first:pt-0 last:pb-0"
                  >
                    <dt className="caption-4 text-[#D2D8D5]">{spec.label}</dt>
                    <dd className="body-5 font-mono text-[#FFFFFF]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="dual-rim-sub rounded-2xl p-4">
              <p className="caption-3 font-mono text-[#72FF59]">DELIVERABLES PACKAGE</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.deliverables.map((del) => (
                  <span
                    key={del}
                    className="caption-4 rounded-lg border border-[#1F2328] bg-[#0C0E10] px-3 py-1 font-mono text-[#FFFFFF]"
                  >
                    {del}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSimilar(project.title, project.primaryCategory);
              }}
              className="button-md btn-interactive btn-glass-lime flex w-full items-center justify-center gap-2 rounded-full px-4 py-3"
            >
              <span>Request similar engineering work</span>
              <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
