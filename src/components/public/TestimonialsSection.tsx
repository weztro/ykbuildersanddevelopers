"use client";

import React from "react";
import { motion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { AttachmentImage } from "@/components/shared/AttachmentImage";
import type { TestimonialItem } from "@/types/cms";

interface TestimonialsSectionProps {
  testimonials: TestimonialItem[];
}

export function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="py-20 lg:py-28 bg-[#F5F8FC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
            Client Stories
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
            Trusted by Homeowners &amp; Businesses
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            Hear from clients who partnered with YK Builders &amp; Developers to
            bring their residential and commercial spaces to life.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {testimonials.map((t, idx) => (
            <motion.article
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="relative flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[#D4AF37]">
                    {Array.from({ length: t.rating || 5 }).map((_, sIdx) => (
                      <Star
                        key={sIdx}
                        className="h-4 w-4 fill-[#D4AF37] text-[#D4AF37]"
                      />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-[#123B6D]/20" />
                </div>

                <p className="mt-4 text-sm sm:text-base text-[#172033] leading-relaxed">
                  &ldquo;{t.text}&rdquo;
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3.5 border-t border-slate-100 pt-5">
                {t.imageUrl ? (
                  <AttachmentImage
                    srcOrId={t.imageUrl}
                    alt={t.customerName}
                    className="h-11 w-11 rounded-full object-cover border border-slate-200"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#123B6D] text-sm font-bold text-white">
                    {t.customerName
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-[#0A2342]">
                    {t.customerName}
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {t.designationOrProject}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
