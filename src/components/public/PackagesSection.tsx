"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check, Crown, ArrowRight } from "lucide-react";
import type { PackageItem } from "@/types/cms";

interface PackagesSectionProps {
  packages: PackageItem[];
  onEnquirePackage: (packageName: string) => void;
}

export function PackagesSection({
  packages,
  onEnquirePackage,
}: PackagesSectionProps) {
  return (
    <section id="packages" className="py-20 lg:py-28 bg-[#F5F8FC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
            Construction Packages
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
            Transparent Turnkey Building Packages
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            Choose a specification tier tailored to your architectural goals
            and budget. Every package includes structural integrity and
            milestone-based transparency.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {packages.map((pkg, idx) => {
            const isPopular = pkg.popular;
            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className={`relative flex flex-col justify-between rounded-2xl p-8 transition-all duration-300 ${
                  isPopular
                    ? "bg-[#0A2342] text-white shadow-2xl shadow-[#0A2342]/25 ring-2 ring-[#D4AF37] lg:-translate-y-3"
                    : "bg-white text-[#172033] border border-slate-200 shadow-sm hover:shadow-lg"
                }`}
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#0A2342] shadow-md">
                    <Crown className="h-3.5 w-3.5" />
                    {pkg.popularBadgeText || "Most Popular"}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <h3
                      className={`text-2xl font-bold ${
                        isPopular ? "text-white" : "text-[#0A2342]"
                      }`}
                    >
                      {pkg.name}
                    </h3>
                  </div>

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      isPopular ? "text-slate-300" : "text-[#64748B]"
                    }`}
                  >
                    {pkg.description}
                  </p>

                  <div
                    className={`mt-6 border-y py-5 ${
                      isPopular ? "border-white/15" : "border-slate-100"
                    }`}
                  >
                    {pkg.showPrice && pkg.price ? (
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                            isPopular ? "text-[#D4AF37]" : "text-[#123B6D]"
                          }`}
                        >
                          ₹{pkg.price}
                        </span>
                        {pkg.priceUnit && (
                          <span
                            className={`text-sm font-medium ${
                              isPopular ? "text-slate-300" : "text-[#64748B]"
                            }`}
                          >
                            {pkg.priceUnit}
                          </span>
                        )}
                      </div>
                    ) : (
                      <div
                        className={`text-base font-semibold ${
                          isPopular ? "text-[#D4AF37]" : "text-[#123B6D]"
                        }`}
                      >
                        Custom Estimate Available
                      </div>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3.5">
                    {pkg.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-3 text-sm">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            isPopular
                              ? "bg-[#D4AF37]/20 text-[#D4AF37]"
                              : "bg-[#F5F8FC] text-[#123B6D]"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span
                          className={
                            isPopular ? "text-slate-200" : "text-[#172033]"
                          }
                        >
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onEnquirePackage(pkg.name)}
                  className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all cursor-pointer ${
                    isPopular
                      ? "bg-[#D4AF37] text-[#0A2342] hover:bg-[#e1be4d] shadow-lg shadow-black/20"
                      : "bg-[#123B6D] text-white hover:bg-[#0A2342]"
                  }`}
                >
                  {pkg.ctaText || "Enquire Now"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
