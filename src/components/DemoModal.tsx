import React, { useState, useEffect } from 'react';
import { X, ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { DEMO_CHAPTERS } from '../data/landingData';

interface DemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}

export const DemoModal: React.FC<DemoModalProps> = ({ isOpen, onClose, onNavigate }) => {
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const chapter = DEMO_CHAPTERS[activeChapterIdx] ?? DEMO_CHAPTERS[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[#04070F]/85 backdrop-blur-sm"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E8D5B5]/22 bg-[#0B1122] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]">
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#D4AF6A] uppercase">
              Product Walkthrough
            </p>
            <h2
              id="demo-modal-title"
              className="mt-0.5 font-display text-lg font-semibold text-[#F8F3EA]"
            >
              Inside the BRIEFORA AI Agency Workspace
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-[#B8C2D4] transition-colors hover:bg-white/[0.06] hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="grid lg:grid-cols-12">
          {/* Left Visual Stage */}
          <div className="relative lg:col-span-7 bg-[#070B16]">
            <div className="relative aspect-video w-full overflow-hidden">
              {!imgFailed ? (
                <img
                  src="/src/assets/images/agency_studio_preview_1797256865492.jpg"
                  alt="Modern architectural digital agency studio table with warm champagne lighting"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0E1730] via-[#091022] to-[#070B16] p-8">
                  <div className="text-center">
                    <Play className="mx-auto h-10 w-10 text-[#D4AF6A]" aria-hidden="true" />
                    <p className="mt-3 font-display text-base font-medium text-[#F8F3EA]">
                      {chapter.title}
                    </p>
                  </div>
                </div>
              )}

              {/* Scrim + Active Chapter Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#070B16] via-[#070B16]/55 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="flex items-center gap-2 text-xs text-[#D4AF6A]">
                  <span className="font-mono tabular-nums">Chapter {chapter.step}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{chapter.duration}</span>
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#F8F3EA] sm:text-xl">
                  {chapter.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                  {chapter.caption}
                </p>
              </div>
            </div>
          </div>

          {/* Right Chapter Selector & Key Highlights */}
          <div className="flex flex-col justify-between border-t border-white/[0.08] p-5 sm:p-6 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div>
              <p className="text-xs font-medium text-[#9AA6BC]">Select Walkthrough Chapter</p>
              <div className="mt-3 space-y-2">
                {DEMO_CHAPTERS.map((item, idx) => {
                  const active = idx === activeChapterIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer ${
                        active
                          ? 'border-[#D4AF6A]/45 bg-[#121B36] text-[#F8F3EA]'
                          : 'border-white/[0.07] bg-[#080E1E] text-[#A8B4CA] hover:border-white/[0.16] hover:text-[#F4EFE6]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs tabular-nums text-[#D4AF6A]">
                          {item.step}
                        </span>
                        <span className="truncate text-xs font-medium sm:text-sm">
                          {item.title}
                        </span>
                      </div>
                      <span className="ml-2 font-mono text-xs tabular-nums text-[#7F8CA6] shrink-0">
                        {item.duration}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-white/[0.07] pt-4">
                <p className="text-xs font-medium text-[#EADBC2]">Shown in this stage</p>
                <ul className="mt-2.5 space-y-2">
                  {chapter.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-xs text-[#B2BDD0]">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF6A]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-lg px-3 text-xs font-medium text-[#9AA6BC] transition-colors hover:text-[#F8F3EA] focus-visible:outline-2 focus-visible:outline-[#D4AF6A] cursor-pointer"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('/start-project');
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#D4AF6A] px-4 text-xs font-semibold text-[#070B16] transition-colors hover:bg-[#E2BF7D] focus-visible:outline-2 focus-visible:outline-[#F8F3EA] whitespace-nowrap cursor-pointer"
              >
                <span>Start Your Project</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
