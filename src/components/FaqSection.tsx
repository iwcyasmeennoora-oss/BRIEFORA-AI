import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/landingData';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="border-b border-white/[0.06] bg-[#080D1B] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4"
          >
            <p className="text-xs font-medium tracking-[0.18em] text-[#D4AF6A] uppercase">
              FAQ
            </p>
            <h2 className="mt-3 font-editorial text-[clamp(2.1rem,3.4vw,2.9rem)] font-medium leading-[1.1] tracking-[-0.02em] text-[#F8F3EA] text-balance">
              Frequently asked{' '}
              <span className="italic text-[#E8CFA0]">questions.</span>
            </h2>
          </motion.div>

          {/* Right Column: Smooth Animated Accordion */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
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
                        className="flex min-h-[64px] w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#EADBC2] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4AF6A] cursor-pointer"
                      >
                        <span
                          className={`font-display text-base font-medium sm:text-[17px] ${
                            isOpen ? 'text-[#F8F3EA]' : 'text-[#DCE4F0]'
                          }`}
                        >
                          {item.question}
                        </span>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors duration-200 ${
                            isOpen
                              ? 'border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#D4AF6A]'
                              : 'border-white/[0.1] bg-[#0A1022] text-[#8E9BB3]'
                          }`}
                          aria-hidden="true"
                        >
                          {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          className="pb-6 pr-12 text-sm leading-relaxed text-[#A8B4CA] sm:text-base"
                        >
                          {item.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
