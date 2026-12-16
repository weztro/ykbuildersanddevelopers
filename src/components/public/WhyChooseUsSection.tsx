"use client";

import React from "react";
import { motion } from "framer-motion";
import { DynamicIcon } from "@/lib/icons";
import type { StatsSettings, WhyChooseUsItem } from "@/types/cms";

interface WhyChooseUsSectionProps {
  items: WhyChooseUsItem[];
  stats: StatsSettings;
}

export function WhyChooseUsSection({ items, stats }: WhyChooseUsSectionProps) {
  return (
    <section id="why-choose-us" className="py-20 lg:py-28 bg-[#F5F8FC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
            Why Choose Us
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
            Engineering Trust Into Every Square Foot
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            YK Builders &amp; Developers combines architectural precision,
            certified materials, and disciplined project governance so your
            investment stands the test of time.
          </p>
        </div>

        {/* Editable Company Statistics */}
        {stats.showStats && stats.items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="mt-12 rounded-2xl bg-[#0A2342] p-8 sm:p-10 text-white shadow-xl shadow-[#0A2342]/15"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.items.map((stat) => (
                <div
                  key={stat.id}
                  className="border-l-2 border-[#D4AF37]/60 pl-4 sm:pl-6"
                >
                  <div className="text-3xl sm:text-4xl font-extrabold text-[#D4AF37]">
                    {stat.value}
                  </div>
                  <div className="mt-1.5 text-sm sm:text-base font-semibold text-white">
                    {stat.label}
                  </div>
                  {stat.suffix && (
                    <div className="mt-0.5 text-xs text-slate-300">
                      {stat.suffix}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* 8 Trust Pillars */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.04 }}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md hover:border-[#123B6D]/25"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B6D]/10 text-[#123B6D]">
                <DynamicIcon name={item.icon} className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0A2342]">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
