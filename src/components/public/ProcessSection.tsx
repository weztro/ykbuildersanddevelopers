"use client";

import React from "react";
import { motion } from "framer-motion";
import type { ProcessStepItem } from "@/types/cms";

interface ProcessSectionProps {
  steps: ProcessStepItem[];
}

export function ProcessSection({ steps }: ProcessSectionProps) {
  return (
    <section id="process" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
            How We Work
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
            Our 7-Step Construction Process
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            A structured, predictable workflow that keeps you informed at every
            milestone from first consultation to key handover.
          </p>
        </div>

        <div className="mt-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, idx) => {
              const hasNextInList = idx < steps.length - 1;
              const connectDesktop = hasNextInList && (idx + 1) % 4 !== 0;
              const connectTablet = hasNextInList && (idx + 1) % 2 !== 0;

              return (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="relative rounded-2xl border border-slate-200 bg-[#F5F8FC]/60 p-6 transition-all hover:bg-white hover:shadow-lg"
                >
                  {/* Row-aware horizontal connector lines for Desktop (4-col) & Tablet (2-col) */}
                  {connectDesktop && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute top-12 left-16 -right-8 h-0.5 bg-[#123B6D]/20 z-0"
                    />
                  )}
                  {connectTablet && (
                    <span
                      aria-hidden="true"
                      className="hidden md:block lg:hidden absolute top-12 left-16 -right-8 h-0.5 bg-[#123B6D]/20 z-0"
                    />
                  )}

                  <div className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#123B6D] text-base font-bold text-white shadow-md ring-4 ring-white">
                    {String(step.stepNumber || idx + 1).padStart(2, "0")}
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#0A2342]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
