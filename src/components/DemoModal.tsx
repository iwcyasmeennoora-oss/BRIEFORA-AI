import React, { useState, useEffect } from 'react';
import { X, ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { DEMO_CHAPTERS } from '../data/landingData';
import studioPreviewImg from '../assets/images/agency_studio_preview_1797256865492.jpg';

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
      if (e.key === 'Escape') onClose();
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
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl border border-white/[0.12] bg-[#0B1122] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#D4AF6A]">
              Product Walkthrough
            </p>
            <h2
              id="demo-modal-title"
              className="mt-0.5 font-editorial text-[20px] font-medium text-[#F8F9FA]"
            >
              Inside the BRIEFORA AI Workspace
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close walkthrough"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.12] text-[#A0A8B8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid lg:grid-cols-12">
          <div className="bg-[#070B16] lg:col-span-7">
            <div className="relative aspect-video w-full overflow-hidden">
              {!imgFailed ? (
                <img
                  src={studioPreviewImg}
                  alt="Digital agency workspace preview"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#070B16] p-8 text-center">
                  <div>
                    <Play className="mx-auto h-9 w-9 text-[#D4AF6A]" aria-hidden="true" />
                    <p className="mt-3 font-editorial text-lg text-[#F8F9FA]">{chapter.title}</p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#070B16]/95 via-[#070B16]/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <div className="flex items-center gap-2 font-mono text-[11.5px] text-[#D4AF6A]">
                  <span className="tabular-nums">Chapter {chapter.step}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{chapter.duration}</span>
                </div>
                <h3 className="mt-1 font-editorial text-[20px] font-medium text-white">
                  {chapter.title}
                </h3>
                <p className="mt-1 text-[13px] leading-relaxed text-[#CBD5E1]">{chapter.caption}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border-t border-white/[0.08] p-5 sm:p-6 lg:col-span-5 lg:border-t-0 lg:border-l">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8F99AA]">
                Select Chapter
              </p>
              <div className="mt-3 space-y-2">
                {DEMO_CHAPTERS.map((item, idx) => {
                  const active = idx === activeChapterIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`flex w-full items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#D4AF6A]/50 bg-[#D4AF6A]/10 text-[#F8F9FA]'
                          : 'border-white/[0.08] bg-[#070B16] text-[#A0A8B8] hover:border-white/[0.16] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[11.5px] tabular-nums text-[#D4AF6A]">
                          {item.step}
                        </span>
                        <span className="truncate text-[13px] font-medium">{item.title}</span>
                      </div>
                      <span className="ml-2 font-mono text-[11px] tabular-nums text-[#8F99AA] shrink-0">
                        {item.duration}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 border-t border-white/[0.08] pt-4">
                <p className="text-[12.5px] font-medium text-[#F8F9FA]">Shown in this stage</p>
                <ul className="mt-2.5 space-y-2">
                  {chapter.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-[13px] text-[#A0A8B8]">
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
                className="h-9 rounded-md px-3 text-[13px] font-medium text-[#A0A8B8] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('/start-project');
                }}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#D4AF6A] px-4 text-[13px] font-semibold text-[#070B16] transition-colors hover:bg-[#E0BF7E] whitespace-nowrap cursor-pointer"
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
