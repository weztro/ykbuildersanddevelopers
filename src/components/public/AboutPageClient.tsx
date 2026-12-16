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
          {/* Dark Navy Banner */}
          <section className="relative bg-[#0A2342] text-white pt-32 pb-20 lg:pt-40 lg:pb-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0A2342] via-[#123B6D]/75 to-[#0A2342]" />
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-3xl"
              >
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-white/5 px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] text-[#D4AF37]">
                  {about.eyebrow}
                </span>
                <h1 className="mt-5 text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
                  {about.heading}
                </h1>
                <p className="mt-6 text-base sm:text-lg text-slate-200 leading-relaxed">
                  {about.companySummary}
                </p>
              </motion.div>
            </div>
          </section>

          {/* About the Founder */}
          <section className="py-20 lg:py-28 bg-white">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-5"
                >
                  <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#F5F8FC] aspect-[4/5] shadow-lg">
                    {about.founderImageUrl ? (
                      <AttachmentImage
                        srcOrId={about.founderImageUrl}
                        alt={about.founderName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-[#123B6D]/60">
                        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#123B6D]/10 text-[#123B6D]">
                          <User className="h-12 w-12" />
                        </div>
                        <p className="mt-4 text-sm font-semibold text-[#0A2342]">
                          Founder Portrait
                        </p>
                        <p className="mt-1 text-xs text-[#64748B]">
                          Upload the founder&apos;s photo in Admin → About Us &amp;
                          Founder
                        </p>
                      </div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0A2342]/90 via-[#0A2342]/50 to-transparent p-6 text-white">
                      <div className="text-lg font-bold">
                        {about.founderName}
                      </div>
                      <div className="text-xs font-medium text-[#D4AF37]">
                        {about.founderRole}
                      </div>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-7 space-y-6"
                >
                  <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
                    About The Founder
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
                    {about.founderName}
                  </h2>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#D4AF37]">
                    {about.founderRole}
                  </p>
                  <p className="text-base text-[#172033] leading-relaxed whitespace-pre-line">
                    {about.founderBio}
                  </p>

                  {/* Vision & Mission */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4">
                    <div className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-6">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#123B6D] text-white">
                        <Compass className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[#0A2342]">
                        {about.visionTitle}
                      </h3>
                      <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                        {about.visionText}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#F5F8FC] p-6">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#123B6D] text-white">
                        <Target className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[#0A2342]">
                        {about.missionTitle}
                      </h3>
                      <p className="mt-2 text-sm text-[#64748B] leading-relaxed">
                        {about.missionText}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap gap-4">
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
                </motion.div>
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
