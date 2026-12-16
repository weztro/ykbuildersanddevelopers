"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { createArchitecturalSvgBase64 } from "@/lib/attachments";
import { AttachmentImage } from "@/components/shared/AttachmentImage";
import type { HeroSettings } from "@/types/cms";

interface HeroSectionProps {
  hero: HeroSettings;
  isLoading?: boolean;
}

export function HeroSection({ hero, isLoading = false }: HeroSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2]);

  const scrollToSection = (href: string) => {
    if (href.startsWith("#")) {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.href = href;
    }
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[92vh] lg:min-h-screen flex items-center overflow-hidden bg-[#0A2342] text-white"
    >
      {/* Parallax Architectural Background */}
      <motion.div
        style={{ y: bgY }}
        initial={{ scale: 1.06, opacity: 0.7 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
        className="absolute inset-0 z-0"
      >
        {!isLoading && (
          <AttachmentImage
            srcOrId={hero.backgroundImageUrl}
            fallbackSrc={createArchitecturalSvgBase64(
              "YK Builders & Developers",
              "BUILDING YOUR VISION"
            )}
            loadingClassName="bg-[#0A2342]"
            alt="Luxury architectural home built by YK Builders & Developers"
            className="h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A2342]/95 via-[#0A2342]/80 to-[#0A2342]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A2342] via-transparent to-transparent opacity-80" />
      </motion.div>

      {/* Hero Content */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-32 lg:pb-24"
      >
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/40 bg-[#0A2342]/60 px-4 py-1.5 backdrop-blur-sm mb-6"
          >
            <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
              {hero.eyebrow || "BUILDING YOUR FUTURE"}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]"
          >
            {hero.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg lg:text-xl text-slate-200 leading-relaxed max-w-2xl"
          >
            {hero.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3 }}
            className="mt-9 flex flex-col sm:flex-row gap-4"
          >
            <button
              type="button"
              onClick={() => scrollToSection(hero.primaryCtaHref || "#projects")}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#2563EB] px-7 py-4 text-sm sm:text-base font-semibold text-white shadow-lg shadow-blue-950/30 transition-all hover:bg-[#1d4ed8] hover:-translate-y-0.5 cursor-pointer"
            >
              {hero.primaryCtaText || "Explore Our Projects"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToSection(hero.secondaryCtaHref || "#contact")
              }
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/30 bg-white/10 px-7 py-4 text-sm sm:text-base font-semibold text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#0A2342] hover:-translate-y-0.5 cursor-pointer"
            >
              {hero.secondaryCtaText || "Get a Free Quote"}
            </button>
          </motion.div>

          {/* Trust Indicators */}
          {hero.showTrustIndicators && hero.trustIndicators.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/15 pt-8"
            >
              {hero.trustIndicators.map((item) => (
                <div key={item.id} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/15 text-[#D4AF37]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">
                      {item.value}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-300">
                      {item.label}
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.a
        href="#services"
        onClick={(e) => {
          e.preventDefault();
          scrollToSection("#services");
        }}
        aria-label="Scroll to Services"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 7, 0] }}
        transition={{
          opacity: { delay: 0.8, duration: 0.5 },
          y: { repeat: Infinity, duration: 2, ease: "easeInOut" },
        }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1 text-xs uppercase tracking-widest text-slate-300 hover:text-[#D4AF37] transition-colors"
      >
        <span>Scroll</span>
        <ChevronDown className="h-4 w-4" />
      </motion.a>
    </section>
  );
}
