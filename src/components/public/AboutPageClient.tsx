"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { resolveAttachmentUrl } from "@/lib/attachments";
import { initAnalytics } from "@/lib/firebase";
import { ArrowRight, Building2, Compass, Target } from "lucide-react";
import {
  getDefaultPublicData,
  recordSiteVisit,
  subscribePublicSiteData,
  type PublicSiteData,
} from "@/lib/firestore-service";
import { AttachmentImage } from "@/components/shared/AttachmentImage";
import { BuildingLoader } from "@/components/shared/BuildingLoader";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingContact } from "./FloatingContact";

export function AboutPageClient() {
  const [data, setData] = useState<PublicSiteData>(getDefaultPublicData);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    void initAnalytics();
    void recordSiteVisit("/about");

    let mounted = true;
    try {
      const cached = window.localStorage.getItem("yk_public_site_cache");
      if (cached) {
        const parsed = JSON.parse(cached) as PublicSiteData;
        const founderImg = parsed.settings.about.founderImageUrl;
        if (!founderImg) {
          setData(parsed);
          setReady(true);
        } else {
          void resolveAttachmentUrl(founderImg).then(() => {
            if (!mounted) return;
            setData(parsed);
            setReady(true);
          });
        }
      }
    } catch {
      // ignore
    }

    const unsub = subscribePublicSiteData(async (liveData) => {
      if (!mounted) return;
      const founderImg = liveData.settings.about.founderImageUrl;
      if (founderImg) {
        await resolveAttachmentUrl(founderImg);
      }
      if (!mounted) return;
      setData(liveData);
      setReady(true);
      try {
        window.localStorage.setItem(
          "yk_public_site_cache",
          JSON.stringify(liveData)
        );
      } catch {
        // ignore
      }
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
        <AnimatePresence>
          {!ready && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
            >
              <BuildingLoader label="Loading About YK Builders..." />
            </motion.div>
          )}
        </AnimatePresence>

        <Header general={general} header={header} />

        <main className="flex-1">
          {/* 1. TOP: About the Founder (clean light background, vertical 3:4 portrait) */}
          <section className="relative bg-[#F5F8FC] text-[#172033] pt-32 pb-20 lg:pt-36 lg:pb-24 border-b border-slate-200/70">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="lg:col-span-5"
                >
                  <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white aspect-[3/4] max-w-[440px] mx-auto lg:mx-0 w-full shadow-xl">
                    <AttachmentImage
                      srcOrId={about.founderImageUrl}
                      fallbackSrc="/founder.jpg"
                      loadingClassName="bg-[#F5F8FC]"
                      alt={about.founderName}
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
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
                  className="lg:col-span-7 space-y-5"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#123B6D]/20 bg-white px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
                    About The Founder
                  </span>
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0A2342] leading-tight">
                    {about.founderName}
                  </h1>
                  <p className="text-sm font-semibold uppercase tracking-wider text-[#D4AF37]">
                    {about.founderRole}
                  </p>
                  <p className="text-base sm:text-lg text-[#172033] leading-relaxed whitespace-pre-line">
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
