"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { resolveAttachmentUrl } from "@/lib/attachments";
import { BuildingLoader } from "@/components/shared/BuildingLoader";
import { initAnalytics } from "@/lib/firebase";
import {
  getDefaultPublicData,
  recordSiteVisit,
  subscribePublicSiteData,
  type PublicSiteData,
} from "@/lib/firestore-service";
import { Header } from "./Header";
import { HeroSection } from "./HeroSection";
import { ServicesSection } from "./ServicesSection";
import { PackagesSection } from "./PackagesSection";
import { ProjectsSection } from "./ProjectsSection";
import { WhyChooseUsSection } from "./WhyChooseUsSection";
import { ProcessSection } from "./ProcessSection";
import { TestimonialsSection } from "./TestimonialsSection";
import { ContactSection } from "./ContactSection";
import { FloatingContact } from "./FloatingContact";
import { Footer } from "./Footer";

export function PublicSite() {
  const [data, setData] = useState<PublicSiteData>(getDefaultPublicData);
  const [ready, setReady] = useState(false);
  const [preselectedSubject, setPreselectedSubject] = useState<string>("");

  useEffect(() => {
    void initAnalytics();
    void recordSiteVisit("/");

    // Hydrate from localStorage cache immediately to prevent default-image flash
    try {
      const cached = window.localStorage.getItem("yk_public_site_cache");
      if (cached) {
        setData(JSON.parse(cached) as PublicSiteData);
        setReady(true);
      }
    } catch {
      // ignore
    }

    let mounted = true;
    const unsubscribe = subscribePublicSiteData((liveData) => {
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
      unsubscribe();
    };
  }, []);

  // Update document title, meta description, robots, & favicon dynamically from SEO/General settings
  useEffect(() => {
    if (data.settings.seo.title) {
      document.title = data.settings.seo.title;
    }
    if (data.settings.seo.metaDescription) {
      let metaDesc = document.querySelector(
        "meta[name='description']"
      ) as HTMLMetaElement | null;
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.name = "description";
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = data.settings.seo.metaDescription;
    }
    let metaRobots = document.querySelector(
      "meta[name='robots']"
    ) as HTMLMetaElement | null;
    if (!metaRobots) {
      metaRobots = document.createElement("meta");
      metaRobots.name = "robots";
      document.head.appendChild(metaRobots);
    }
    metaRobots.content = data.settings.seo.allowIndexing
      ? "index,follow"
      : "noindex,nofollow";

    if (data.settings.general.faviconUrl) {
      resolveAttachmentUrl(data.settings.general.faviconUrl).then((url) => {
        if (!url) return;
        const link =
          (document.querySelector("link[rel*='icon']") as HTMLLinkElement) ||
          document.createElement("link");
        link.rel = "icon";
        link.href = url;
        document.head.appendChild(link);
      });
    }
  }, [
    data.settings.seo.title,
    data.settings.seo.metaDescription,
    data.settings.seo.allowIndexing,
    data.settings.general.faviconUrl,
  ]);

  const scrollToQuote = (subject?: string) => {
    if (subject) {
      setPreselectedSubject(subject);
    }
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        document.getElementById("enquiry-full-name")?.focus();
      }, 500);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-white text-[#172033]">
        <AnimatePresence>
          {!ready && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-white"
            >
              <BuildingLoader label="Building Your Experience..." />
            </motion.div>
          )}
        </AnimatePresence>

        <Header
          general={data.settings.general}
          header={data.settings.header}
        />

        <main className="flex-1">
          <HeroSection hero={data.settings.hero} />

          <ServicesSection
            services={data.services}
            onSelectServiceForQuote={(title) => scrollToQuote(title)}
          />

          <PackagesSection
            packages={data.packages}
            onEnquirePackage={(pkgName) =>
              scrollToQuote(`${pkgName} Enquiry`)
            }
          />

          <ProjectsSection
            projects={data.projects}
            onEnquireProject={(projTitle) =>
              scrollToQuote(`Similar project to ${projTitle}`)
            }
          />

          <WhyChooseUsSection
            items={data.whyChooseUs}
            stats={data.settings.stats}
          />

          <ProcessSection steps={data.processSteps} />

          <TestimonialsSection testimonials={data.testimonials} />

          <ContactSection
            general={data.settings.general}
            contact={data.settings.contact}
            services={data.services}
            preselectedSubject={preselectedSubject}
          />
        </main>

        <Footer
          general={data.settings.general}
          header={data.settings.header}
          footer={data.settings.footer}
          services={data.services}
        />

        <FloatingContact
          floating={data.settings.floating}
          onRequestQuote={() => scrollToQuote()}
        />
      </div>
    </MotionConfig>
  );
}
