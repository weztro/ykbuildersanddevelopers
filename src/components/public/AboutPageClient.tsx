"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, MotionConfig } from "framer-motion";
import { ArrowRight, Building2, Compass, Target, User } from "lucide-react";
import { initAnalytics } from "@/lib/firebase";
import {
  getDefaultPublicData,
  getPublicSiteData,
  recordSiteVisit,
  subscribePublicSiteData,
  type PublicSiteData,
} from "@/lib/firestore-service";
import { AttachmentImage } from "@/components/shared/AttachmentImage";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingContact } from "./FloatingContact";

export function AboutPageClient() {
  const [data, setData] = useState<PublicSiteData>(getDefaultPublicData);

  useEffect(() => {
    void initAnalytics();
    void recordSiteVisit("/about");

    let mounted = true;
    getPublicSiteData().then((fetched) => {
      if (mounted) setData(fetched);
    });

    const unsub = subscribePublicSiteData((liveData) => {
      if (mounted) setData(liveData);
    });

    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const { about, general, header, footer, floating } = data.settings;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#172033]">
        <Header general={general} header={header} />

        <main className="flex-1">
          {/* 1. TOP: About the Founder (with larger portrait) */}
          <section className="relative bg-[#0A2342] text-white pt-32 pb-20 lg:pt-36 lg:pb-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0A2342] via-[#123B6D]/75 to-[#0A2342]" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-6"
                >
                  <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#123B6D]/40 aspect-[4/4.6] max-h-[600px] w-full shadow-2xl">
                    {about.founderImageUrl ? (
                      <AttachmentImage
                        srcOrId={about.founderImageUrl}
                        alt={about.founderName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-white/70">
                        <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/10 text-[#D4AF37]">
                          <User className="h-14 w-14" />
                        </div>
                        <p className="mt-4 text-base font-semibold text-white">
                          Founder Portrait
                        </p>
                        <p className="mt-1 text-xs text-slate-300">
                          Upload the founder&apos;s photo in Admin → About Us &amp;
                          Founder
                        </p>
                      </div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0A2342]/95 via-[#0A2342]/60 to-transparent p-6 text-white">
                      <div className="text-xl font-bold">
                        {about.founderName}
                      </div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mt-0.5">
                        {about.founderRole}
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-6 space-y-5"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-white/5 px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
                    About The Founder
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                    {about.founderName}
                  </h1>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#D4AF37]">
                    {about.founderRole}
                  </p>
                  <p className="text-base sm:text-lg text-slate-200 leading-relaxed whitespace-pre-line">
                    {about.founderBio}
                  </p>
                </motion.div>
              </div>
            </div>
          </section>

          {/* 2. BOTTOM: About YK Builders & Developers + Vision & Mission */}
          <section className="py-20 lg:py-28 bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5 }}
                className="max-w-3xl"
              >
                <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
                  {about.eyebrow}
                </span>
                <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
                  {about.heading}
                </h2>
                <p className="mt-5 text-base sm:text-lg text-[#172033] leading-relaxed whitespace-pre-line">
                  {about.companySummary}
                </p>
              </motion.div>

              {/* Vision & Mission */}
              <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-7">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B6D] text-white">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#0A2342]">
                    {about.visionTitle}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#64748B] leading-relaxed">
                    {about.visionText}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-7">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#123B6D] text-white">
                    <Target className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-[#0A2342]">
                    {about.missionTitle}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#64748B] leading-relaxed">
                    {about.missionText}
                  </p>
                </div>
              </div>

              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#0A2342] transition-colors"
                >
                  Schedule a Consultation
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/#projects"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-6 py-3.5 text-sm font-semibold text-[#0A2342] hover:bg-[#F5F8FC] transition-colors"
                >
                  <Building2 className="h-4 w-4" />
                  View Our Projects
                </Link>
              </div>
            </div>
          </section>
        </main>

        <Footer
          general={general}
          header={header}
          footer={footer}
          services={data.services}
        />

        <FloatingContact
          floating={floating}
          onRequestQuote={() => {
            window.location.href = "/#contact";
          }}
        />
      </div>
    </MotionConfig>
  );
}
