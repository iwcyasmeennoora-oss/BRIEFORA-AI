import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/landingData';
import { LUXURY_EASE, Reveal } from './ui/MotionPrimitives';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-b border-white/[0.06] bg-[#070B16] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#D4AF6A]">
            FAQ
          </p>
          <h2 className="font-editorial mt-3 text-[clamp(1.9rem,3.2vw,2.6rem)] font-medium text-[#F8F9FA]">
            Frequently asked <span className="italic text-[#D4AF6A]">questions.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.08} className="mt-12 divide-y divide-white/[0.08] border-y border-white/[0.08]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-trigger-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="group flex min-h-[64px] w-full items-center justify-between gap-6 py-5 text-left transition-colors duration-200 cursor-pointer"
                  >
                    <span className="font-sans text-[15.5px] font-medium text-[#F8F9FA] transition-colors duration-200 group-hover:text-[#D4AF6A] sm:text-[16.5px]">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ${
                        isOpen
                          ? 'border-[#D4AF6A]/45 bg-[#D4AF6A]/10 text-[#D4AF6A]'
                          : 'border-white/[0.12] bg-[#0B1122] text-[#8F99AA] group-hover:border-[#D4AF6A]/35'
                      }`}
                      aria-hidden="true"
                    >
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.25, ease: LUXURY_EASE }}
                        className="flex items-center justify-center"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </motion.span>
                    </span>
                  </button>
                </h3>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 pr-2 text-[14.5px] leading-relaxed text-[#8F99AA] sm:pr-10">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
};
