"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { DynamicIcon } from "@/lib/icons";
import { AttachmentImage } from "@/components/shared/AttachmentImage";
import type { ServiceItem } from "@/types/cms";

interface ServicesSectionProps {
  services: ServiceItem[];
  onSelectServiceForQuote: (serviceTitle: string) => void;
}

export function ServicesSection({
  services,
  onSelectServiceForQuote,
}: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(
    null
  );

  return (
    <section id="services" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
            What We Do
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
            Comprehensive Construction &amp; Development Services
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            From architectural conceptualization to turnkey handover, we deliver
            end-to-end expertise tailored to residential and commercial spaces.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => (
            <motion.article
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: index * 0.05 }}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#123B6D]/30 hover:shadow-xl hover:shadow-slate-200/60"
            >
              <div>
                {service.imageUrl ? (
                  <div className="mb-5 h-36 w-full overflow-hidden rounded-xl bg-[#F5F8FC]">
                    <AttachmentImage
                      srcOrId={service.imageUrl}
                      alt={service.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#123B6D] transition-colors group-hover:bg-[#123B6D] group-hover:text-white">
                    <DynamicIcon name={service.icon} className="h-6 w-6" />
                  </div>
                )}

                <h3 className="text-lg font-bold text-[#0A2342] group-hover:text-[#123B6D] transition-colors">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#64748B] leading-relaxed">
                  {service.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedService(service)}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#123B6D] hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                Learn More
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Service Detail Modal */}
      <AnimatePresence>
        {selectedService && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2342]/60 p-4 backdrop-blur-sm"
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#123B6D]">
                <DynamicIcon name={selectedService.icon} className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-[#0A2342]">
                {selectedService.title}
              </h3>
              <p className="mt-3 text-base text-[#64748B] leading-relaxed">
                {selectedService.description}
              </p>
              <div className="mt-6 rounded-xl bg-[#F5F8FC] p-4 text-sm text-[#172033]">
                Ready to discuss your{" "}
                <span className="font-semibold">{selectedService.title}</span>{" "}
                requirements? Our engineering team provides site evaluations and
                itemized proposals.
              </div>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedService.title;
                    setSelectedService(null);
                    onSelectServiceForQuote(title);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#123B6D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
                >
                  Request a Quote
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
