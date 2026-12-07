import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  FilmStrip,
  Images,
  MagnifyingGlass,
  Play,
  X,
} from '@phosphor-icons/react';
import {
  CAD_PROJECTS,
  CadProject,
  PROJECT_CATEGORIES,
  ProjectCategory,
  ProofMediaItem,
  WORK_PROOF_GALLERY,
} from '../data/studioData';
import { RevealSection } from './MotionPrimitives';

interface ProjectsArchiveSectionProps {
  onSelectProject: (project: CadProject) => void;
  onSelectProofItem: (item: ProofMediaItem) => void;
}

export const ProjectsArchiveSection: React.FC<ProjectsArchiveSectionProps> = ({
  onSelectProject,
  onSelectProofItem,
}) => {
  const [viewMode, setViewMode] = useState<'archives' | 'proof'>('archives');
  const [activeCategory, setActiveCategory] = useState<ProjectCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CAD_PROJECTS.filter((proj) => {
      const matchesCat =
        activeCategory === 'All' ||
        proj.primaryCategory === activeCategory ||
        proj.secondaryCategories.includes(activeCategory);
      const matchesQuery =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.cadEnvironment.toLowerCase().includes(q) ||
        proj.summary.toLowerCase().includes(q) ||
        proj.specs.some((s) => s.value.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const filteredProof = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return WORK_PROOF_GALLERY;
    return WORK_PROOF_GALLERY.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.cadTool.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <RevealSection id="projects" className="pt-8 pb-16 sm:pt-12 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-4">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0 max-w-[640px]">
            <p className="caption-3 font-mono text-[#72FF59]">
              VERIFIED ENGINEERING ARCHIVE
            </p>
            <h1 className="heading-2 mt-2 text-[#F8FAF8]">
              CAD <span className="text-[#D2D8D5]">projects &amp; work proof</span>
            </h1>
            <p className="body-6 mt-3 text-[#A5B0AA]">
              Inspect native Creo 12, SolidWorks 2025, and CATIA assemblies complete
              with tolerance specs, design rationale, and 60 FPS turnaround renders.
            </p>
          </div>

          <div className="surface-card grid w-full grid-cols-2 items-center gap-2 rounded-full p-2 sm:inline-flex sm:w-auto">
            <button
              type="button"
              onClick={() => setViewMode('archives')}
              className={`button-sm btn-interactive inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 ${
                viewMode === 'archives'
                  ? 'btn-glass-lime-active'
                  : 'btn-glass-lime-subtle'
              }`}
            >
              <FilmStrip size={16} weight="bold" aria-hidden="true" />
              <span>9 CAD Projects</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('proof')}
              className={`button-sm btn-interactive inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 ${
                viewMode === 'proof'
                  ? 'btn-glass-lime-active'
                  : 'btn-glass-lime-subtle'
              }`}
            >
              <Images size={16} weight="bold" aria-hidden="true" />
              <span>Proof Vault ({WORK_PROOF_GALLERY.length})</span>
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="surface-card mb-8 space-y-4 rounded-2xl p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={16}
                weight="bold"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#A5B0AA]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by material, CAD tool, tolerance, or assembly..."
                aria-label="Search CAD project archives"
                className="body-6 w-full rounded-full border border-white/[0.08] bg-[#050607] py-2 pr-9 pl-9 text-[#F8FAF8] placeholder:text-[#A5B0AA] focus:border-[#39FF14]/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search query"
                  onClick={() => setSearchQuery('')}
                  className="btn-glass-lime-subtle absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1"
                >
                  <X size={14} weight="bold" />
                </button>
              )}
            </div>

            <span className="caption-4 font-mono tabular-nums text-[#A5B0AA]">
              {viewMode === 'archives'
                ? `${filteredProjects.length} of ${CAD_PROJECTS.length} archives`
                : `${filteredProof.length} of ${WORK_PROOF_GALLERY.length} renders`}
            </span>
          </div>

          {viewMode === 'archives' && (
            <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className={`caption-4 btn-interactive shrink-0 rounded-full px-3 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14] ${
                  activeCategory === 'All'
                    ? 'btn-glass-lime-active font-semibold'
                    : 'btn-glass-lime-subtle'
                }`}
              >
                All
              </button>
              {PROJECT_CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`caption-4 btn-interactive shrink-0 rounded-full px-3 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14] ${
                      active
                        ? 'btn-glass-lime-active font-semibold'
                        : 'btn-glass-lime-subtle'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Grid View: 9 Verified CAD Archives */}
        {viewMode === 'archives' &&
          (filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="surface-card group flex min-w-0 flex-col justify-between rounded-3xl p-4 transition-colors duration-300 ease-weighted hover:border-[#39FF14]/45"
                >
                  <div>
                    <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg border border-white/[0.06] bg-[#050607]">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-weighted group-hover:scale-[1.03]"
                        />
                      ) : project.videoUrl ? (
                        <video
                          src={project.videoUrl}
                          muted
                          loop
                          autoPlay
                          playsInline
                          aria-label={project.title}
                          className="h-full w-full object-cover"
                        />
                      ) : null}

                      <div className="absolute top-2 left-2 flex items-center gap-2">
                        <span className="caption-5 rounded-md border border-white/[0.1] bg-[#050607]/85 px-2 py-0.5 font-mono tabular-nums text-[#39FF14]">
                          {project.number}
                        </span>
                        <span className="caption-5 rounded-md border border-white/[0.1] bg-[#050607]/85 px-2 py-0.5 font-mono text-[#F8FAF8]">
                          {project.cadEnvironment}
                        </span>
                      </div>

                      {project.videoUrl && (
                        <span className="caption-5 absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-[#050607]/90 border border-[#39FF14]/40 px-3 py-0.5 font-mono text-[#39FF14]">
                          <Play size={10} weight="fill" aria-hidden="true" />
                          <span>60 FPS</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-2 px-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="caption-4 text-[#72FF59]">
                          {project.primaryCategory}
                        </span>
                        <span className="caption-4 font-mono tabular-nums text-[#F8FAF8]">
                          {project.keyMetric}
                        </span>
                      </div>
                      <h3 className="title-2 font-semibold text-[#F8FAF8]">
                        {project.title}
                      </h3>
                      <p className="body-6 text-[#A5B0AA]">{project.summary}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                    <span className="caption-5 font-mono text-[#D2D8D5]">
                      {project.keyMetricLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="button-sm btn-interactive btn-glass-lime inline-flex items-center gap-2 rounded-full px-4 py-2"
                    >
                      <span>Open dossier</span>
                      <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="surface-card flex flex-col items-center justify-center rounded-3xl p-12 text-center">
              <p className="heading-5 text-[#F8FAF8]">No matching CAD archives</p>
              <p className="body-6 mt-2 max-w-md text-[#A5B0AA]">
                No verified archive matched your active filter or search term. Reset
                filters to inspect all 9 mechanical projects.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
                className="button-sm btn-interactive btn-glass-lime mt-6 rounded-full px-4 py-2"
              >
                Reset archive filters
              </button>
            </div>
          ))}

        {/* Grid View: Additional Work Proof Vault */}
        {viewMode === 'proof' &&
          (filteredProof.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProof.map((item) => (
                <article
                  key={item.id}
                  className="surface-card group flex min-w-0 flex-col justify-between rounded-3xl p-4 transition-colors duration-300 ease-weighted hover:border-[#39FF14]/45"
                >
                  <div>
                    <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-lg border border-white/[0.06] bg-[#050607]">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-weighted group-hover:scale-[1.03]"
                        />
                      ) : item.videoUrl ? (
                        <video
                          src={item.videoUrl}
                          muted
                          loop
                          autoPlay
                          playsInline
                          aria-label={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                      <span className="caption-5 absolute top-2 left-2 rounded-md border border-white/[0.1] bg-[#050607]/85 px-2 py-0.5 font-mono text-[#72FF59]">
                        {item.cadTool}
                      </span>
                      {item.videoUrl && (
                        <span className="caption-5 absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full border border-[#39FF14]/40 bg-[#050607]/90 px-3 py-0.5 font-mono text-[#39FF14]">
                          <Play size={10} weight="fill" aria-hidden="true" />
                          <span>3D Walkthrough</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 px-1">
                      <p className="caption-4 text-[#72FF59]">{item.category}</p>
                      <h3 className="title-3 font-semibold text-[#F8FAF8]">
                        {item.title}
                      </h3>
                      <p className="body-6 text-[#A5B0AA]">{item.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end border-t border-white/[0.08] pt-3">
                    <button
                      type="button"
                      onClick={() => onSelectProofItem(item)}
                      className="button-sm btn-interactive btn-glass-lime-subtle inline-flex items-center gap-2 rounded-full px-4 py-2"
                    >
                      <span>Inspect viewport</span>
                      <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="surface-card flex flex-col items-center justify-center rounded-3xl p-12 text-center">
              <p className="heading-5 text-[#F8FAF8]">No matching proof captures</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="button-sm btn-interactive btn-glass-lime mt-4 rounded-full px-4 py-2"
              >
                Clear search
              </button>
            </div>
          ))}
      </div>
    </RevealSection>
  );
};
