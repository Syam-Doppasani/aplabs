import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CaretDown,
  Check,
  Copy,
  EnvelopeSimple,
  FilePlus,
  GearSix,
  Package,
  WhatsappLogo,
} from '@phosphor-icons/react';
import {
  DELIVERABLE_FORMATS,
  FAQ_ITEMS,
  INTAKE_INPUT_TYPES,
  PROJECT_CATEGORIES,
  ProjectCategory,
  STUDIO_PROFILE,
  WORKFLOW_STEPS,
} from '../data/studioData';
import { RevealSection } from './MotionPrimitives';
import type { NavSection } from './Navbar';

interface FaqViewProps {
  onNavigate: (section: NavSection) => void;
}

const WORKFLOW_ICONS = [FilePlus, GearSix, Package];

export const FaqSectionView: React.FC<FaqViewProps> = ({ onNavigate }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <RevealSection id="faq" className="pt-8 pb-16 sm:pt-12 sm:pb-24">
      <div className="mx-auto max-w-6xl space-y-16 px-4 sm:px-6 lg:px-4">
        {/* 3 Step Workflow Strip */}
        <div>
          <div className="mb-10 max-w-[640px]">
            <p className="caption-3 font-mono text-[#72FF59]">
              ENGAGEMENT WORKFLOW
            </p>
            <h1 className="heading-2 mt-2 text-[#F8FAF8]">
              From sketch to <span className="text-[#D2D8D5]">production CAD</span>
            </h1>
            <p className="body-6 mt-3 text-[#A5B0AA]">
              Asynchronous engineering intake built for hardware teams, CNC shops,
              and R&amp;D founders.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((item, idx) => {
              const Icon = WORKFLOW_ICONS[idx];
              return (
                <article
                  key={item.step}
                  className={`flex min-w-0 flex-col justify-between rounded-3xl p-6 sm:p-8 ${
                    item.featured
                      ? 'surface-card border-[#39FF14]/35'
                      : 'surface-card'
                  }`}
                >
                  <div>
                    <div className="mb-6 flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#39FF14]/45 bg-[#050607] text-[#39FF14]">
                        <Icon size={20} weight="bold" aria-hidden="true" />
                      </div>
                      <span className="caption-3 font-mono tabular-nums text-[#A5B0AA]">
                        STEP {item.step}
                      </span>
                    </div>
                    <h2 className="heading-5 text-[#F8FAF8]">{item.title}</h2>
                    <p className="body-6 mt-3 text-[#D2D8D5]">{item.description}</p>
                  </div>

                  {item.featured && (
                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={() => onNavigate('contact')}
                        className="button-sm btn-interactive btn-glass-lime inline-flex items-center gap-2 rounded-full px-4 py-2"
                      >
                        <span>Start your brief</span>
                        <ArrowRight size={15} weight="bold" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Technical FAQ Grid */}
        <div>
          <div className="mb-8 max-w-[640px]">
            <p className="caption-3 font-mono text-[#72FF59]">
              FREQUENT QUESTIONS
            </p>
            <h2 className="heading-3 mt-2 text-[#F8FAF8]">
              Engineering <span className="text-[#D2D8D5]">process &amp; specs</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.question}
                  className="surface-card min-w-0 rounded-2xl p-4 sm:p-6"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="btn-interactive flex w-full items-start justify-between gap-4 rounded-xl px-2 py-1 text-left hover:bg-[#39FF14]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#39FF14]"
                  >
                    <span className="title-3 font-medium text-[#F8FAF8]">
                      {item.question}
                    </span>
                    <CaretDown
                      size={18}
                      weight="bold"
                      className={`mt-1 shrink-0 text-[#39FF14] transition-transform duration-300 ease-weighted ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <p className="body-6 mt-4 border-t border-white/[0.08] pt-4 text-[#A5B0AA]">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </RevealSection>
  );
};

interface ContactIntakeProps {
  prefilledSubject: string;
  prefilledCategory?: ProjectCategory;
}

interface FormErrors {
  name?: string;
  email?: string;
  brief?: string;
}

export const ContactIntakeView: React.FC<ContactIntakeProps> = ({
  prefilledSubject,
  prefilledCategory,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<string>(PROJECT_CATEGORIES[0].id);
  const [inputFormat, setInputFormat] = useState<string>(INTAKE_INPUT_TYPES[0]);
  const [brief, setBrief] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [composedSummary, setComposedSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefilledCategory) {
      setCategory(prefilledCategory);
    }
    if (prefilledSubject) {
      setBrief((prev) =>
        prev.includes(prefilledSubject)
          ? prev
          : `Reference project: ${prefilledSubject}. Looking for native CAD modeling and production drawings.`
      );
    }
  }, [prefilledCategory, prefilledSubject]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) {
      next.name = 'Please enter your name or company.';
    }
    if (!email.trim()) {
      next.email = 'Please enter a contact email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address such as name@company.com.';
    }
    if (brief.trim().length < 15) {
      next.brief =
        'Include at least 15 characters describing dimensions, material, or target CAD format.';
    }
    return next;
  };

  const handleComposeBrief = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setComposedSummary(null);

    window.setTimeout(() => {
      const formatted = [
        `Acharya N Co Project Brief`,
        `Contact: ${name.trim()} (${email.trim()})`,
        `Scope Category: ${category}`,
        `Input Material: ${inputFormat}`,
        `Requirements: ${brief.trim()}`,
      ].join('\n');

      setComposedSummary(formatted);
      setSubmitting(false);
    }, 450);
  };

  const handleCopySummary = async () => {
    if (!composedSummary) return;
    try {
      await navigator.clipboard.writeText(composedSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const whatsappHref = composedSummary
    ? `${STUDIO_PROFILE.whatsappBaseUrl}?text=${encodeURIComponent(composedSummary)}`
    : STUDIO_PROFILE.whatsappUrl;

  const mailtoHref = composedSummary
    ? `mailto:${STUDIO_PROFILE.email}?subject=${encodeURIComponent(
        `CAD Project Brief: ${category} (${name.trim()})`
      )}&body=${encodeURIComponent(composedSummary)}`
    : `mailto:${STUDIO_PROFILE.email}`;

  return (
    <RevealSection id="contact" className="pt-8 pb-16 sm:pt-12 sm:pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-4">
        <div className="surface-card grid grid-cols-1 gap-8 rounded-3xl p-4 sm:p-6 lg:grid-cols-12 lg:p-10">
          {/* Left Accepted Inputs & Studio Contact */}
          <div className="flex min-w-0 flex-col justify-between space-y-6 lg:col-span-5">
            <div className="space-y-4">
              <p className="caption-3 font-mono text-[#72FF59]">
                DIRECT ENGINEERING INTAKE
              </p>
              <h1 className="heading-2 text-[#F8FAF8]">
                Start your <span className="text-[#D2D8D5]">CAD consultation</span>
              </h1>
              <p className="body-6 text-[#A5B0AA]">
                No account or upload portal required. Compose your technical brief
                below and dispatch directly to {STUDIO_PROFILE.lead} via WhatsApp or
                email.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={STUDIO_PROFILE.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="button-sm btn-interactive btn-glass-lime inline-flex items-center gap-2 rounded-full px-4 py-2"
                >
                  <WhatsappLogo size={17} weight="bold" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={`mailto:${STUDIO_PROFILE.email}`}
                  className="button-sm btn-interactive btn-glass-lime-subtle inline-flex items-center gap-2 rounded-full px-4 py-2"
                >
                  <EnvelopeSimple size={16} weight="bold" aria-hidden="true" />
                  <span>{STUDIO_PROFILE.email}</span>
                </a>
              </div>
            </div>

            <div className="space-y-4">
              <div className="dual-rim-sub rounded-2xl p-4">
                <p className="caption-3 font-mono text-[#72FF59]">ACCEPTED INPUTS</p>
                <ul className="mt-2 space-y-2">
                  {INTAKE_INPUT_TYPES.map((input) => (
                    <li
                      key={input}
                      className="caption-2 flex items-center gap-2 text-[#F8FAF8]"
                    >
                      <Check
                        size={14}
                        weight="bold"
                        className="shrink-0 text-[#39FF14]"
                        aria-hidden="true"
                      />
                      <span>{input}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="dual-rim-sub rounded-2xl p-4">
                <p className="caption-3 font-mono text-[#72FF59]">
                  DELIVERABLES INCLUDED
                </p>
                <ul className="mt-2 space-y-2">
                  {DELIVERABLE_FORMATS.map((fmt) => (
                    <li
                      key={fmt}
                      className="caption-2 flex items-center gap-2 text-[#D2D8D5]"
                    >
                      <Check
                        size={14}
                        weight="bold"
                        className="shrink-0 text-[#39FF14]"
                        aria-hidden="true"
                      />
                      <span>{fmt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Interactive Brief Composer Form */}
          <div className="dual-rim-sub min-w-0 rounded-2xl p-4 sm:p-6 lg:col-span-7">
            <form onSubmit={handleComposeBrief} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="intake-name"
                    className="caption-1 mb-2 block text-[#F8FAF8]"
                  >
                    Your name or organization
                  </label>
                  <input
                    id="intake-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Verma, Precision Tooling"
                    className="body-6 w-full rounded-xl border border-white/[0.1] bg-[#050607] px-3 py-2 text-[#F8FAF8] placeholder:text-[#A5B0AA] focus:border-[#39FF14]/60 focus:outline-none"
                  />
                  {errors.name && (
                    <p className="caption-4 mt-1 text-[#39FF14]" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="intake-email"
                    className="caption-1 mb-2 block text-[#F8FAF8]"
                  >
                    Work email address
                  </label>
                  <input
                    id="intake-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@company.com"
                    className="body-6 w-full rounded-xl border border-white/[0.1] bg-[#050607] px-3 py-2 text-[#F8FAF8] placeholder:text-[#A5B0AA] focus:border-[#39FF14]/60 focus:outline-none"
                  />
                  {errors.email && (
                    <p className="caption-4 mt-1 text-[#39FF14]" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="intake-category"
                    className="caption-1 mb-2 block text-[#F8FAF8]"
                  >
                    Project focus
                  </label>
                  <select
                    id="intake-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="body-6 w-full rounded-xl border border-white/[0.1] bg-[#050607] px-3 py-2 text-[#F8FAF8] focus:border-[#39FF14]/60 focus:outline-none"
                  >
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.id}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="intake-format"
                    className="caption-1 mb-2 block text-[#F8FAF8]"
                  >
                    Available input material
                  </label>
                  <select
                    id="intake-format"
                    value={inputFormat}
                    onChange={(e) => setInputFormat(e.target.value)}
                    className="body-6 w-full rounded-xl border border-white/[0.1] bg-[#050607] px-3 py-2 text-[#F8FAF8] focus:border-[#39FF14]/60 focus:outline-none"
                  >
                    {INTAKE_INPUT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="intake-brief"
                  className="caption-1 mb-2 block text-[#F8FAF8]"
                >
                  Technical scope, tolerances &amp; material notes
                </label>
                <textarea
                  id="intake-brief"
                  rows={4}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Specify target CAD format (Creo 12 or SolidWorks 2025), critical fits, materials, and manufacturing process..."
                  className="body-6 w-full rounded-xl border border-white/[0.1] bg-[#050607] px-3 py-2 text-[#F8FAF8] placeholder:text-[#A5B0AA] focus:border-[#39FF14]/60 focus:outline-none"
                />
                {errors.brief && (
                  <p className="caption-4 mt-1 text-[#39FF14]" role="alert">
                    {errors.brief}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="button-md btn-interactive btn-glass-lime inline-flex w-full items-center justify-center rounded-full px-4 py-3 disabled:opacity-60"
              >
                {submitting
                  ? 'Preparing engineering brief...'
                  : 'Generate technical brief for dispatch'}
              </button>
            </form>

            {submitting && (
              <div
                aria-busy="true"
                className="mt-4 space-y-2 rounded-xl border border-white/[0.08] bg-[#0C0E10] p-4"
              >
                <div className="h-4 w-1/3 rounded bg-white/[0.08]" />
                <div className="h-3 w-full rounded bg-white/[0.06]" />
                <div className="h-3 w-4/5 rounded bg-white/[0.06]" />
              </div>
            )}

            {composedSummary && !submitting && (
              <div className="mt-4 space-y-4 rounded-xl border border-[#39FF14]/45 bg-[#0C0E10] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="title-4 font-semibold text-[#39FF14]">
                    Brief formatted for {STUDIO_PROFILE.lead}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="caption-3 btn-interactive btn-glass-lime-subtle inline-flex items-center gap-1 rounded-full px-3 py-1"
                  >
                    {copied ? (
                      <>
                        <Check size={14} weight="bold" className="text-[#39FF14]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} weight="bold" />
                        <span>Copy text</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="caption-4 overflow-x-auto whitespace-pre-wrap rounded-lg border border-white/[0.08] bg-[#050607] p-3 font-mono text-[#F8FAF8]">
                  {composedSummary}
                </pre>

                <div className="grid gap-3 sm:grid-cols-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="button-sm btn-interactive btn-glass-lime inline-flex items-center justify-center gap-2 rounded-full px-4 py-2"
                  >
                    <WhatsappLogo size={18} weight="bold" aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </a>
                  <a
                    href={mailtoHref}
                    className="button-sm btn-interactive btn-glass-lime-subtle inline-flex items-center justify-center gap-2 rounded-full px-4 py-2"
                  >
                    <EnvelopeSimple size={18} weight="bold" aria-hidden="true" />
                    <span>Send via Email</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </RevealSection>
  );
};
