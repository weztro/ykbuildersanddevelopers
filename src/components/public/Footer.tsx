"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import type {
  FooterSettings,
  GeneralSettings,
  HeaderSettings,
  ServiceItem,
} from "@/types/cms";

interface FooterProps {
  general: GeneralSettings;
  header: HeaderSettings;
  footer: FooterSettings;
  services: ServiceItem[];
}

export function Footer({ general, header, footer, services }: FooterProps) {
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(
    null
  );

  const [year, setYear] = useState("2026");

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  const copyright = (
    footer.copyrightText ||
    "© {year} YK Builders & Developers. All rights reserved."
  ).replace("{year}", year);

  const whatsappClean = general.whatsappNumber.replace(/[^0-9]/g, "");
  const visibleLinks = header.navLinks.filter((l) => l.visible);

  return (
    <footer className="bg-[#0A2342] text-slate-300 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo
              logoUrl={general.logoUrl}
              companyName={general.companyName}
              variant="light"
            />
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              {footer.description || general.description}
            </p>
            <div className="flex items-center gap-3 pt-1">
              {general.socialLinks.facebook && (
                <a
                  href={general.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition hover:bg-[#D4AF37] hover:text-[#0A2342]"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                </a>
              )}
              {general.socialLinks.instagram && (
                <a
                  href={general.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition hover:bg-[#D4AF37] hover:text-[#0A2342]"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
              )}
              {general.socialLinks.linkedin && (
                <a
                  href={general.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition hover:bg-[#D4AF37] hover:text-[#0A2342]"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                </a>
              )}
              {general.socialLinks.youtube && (
                <a
                  href={general.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-slate-200 transition hover:bg-[#D4AF37] hover:text-[#0A2342]"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D4AF37]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {visibleLinks.map((link) => {
                const resolvedHref =
                  (link.id === "about" ||
                    link.label.trim().toLowerCase() === "about us") &&
                  link.href === "#about"
                    ? "/about"
                    : link.href.startsWith("#")
                      ? `/${link.href}`
                      : link.href;
                return (
                  <li key={link.id}>
                    <a
                      href={resolvedHref}
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D4AF37]">
              Our Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <a
                    href="/#services"
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#D4AF37]">
              Contact Office
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
                <a
                  href={`tel:${general.phone.replace(/\s+/g, "")}`}
                  className="hover:text-white"
                >
                  {general.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  WhatsApp: +{whatsappClean}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
                <a href={`mailto:${general.email}`} className="hover:text-white">
                  {general.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
                <span className="leading-relaxed">{general.address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-400">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <p>{copyright}</p>
            <span className="hidden sm:inline text-white/20">•</span>
            <p>
              Built by{" "}
              <a
                href={`https://wa.me/917540088390?text=${encodeURIComponent(
                  "Hello Weztro, I visited the YK Builders & Developers website and would like to connect with you."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#D4AF37] hover:text-[#e1be4d] transition-colors"
              >
                Weztro
              </a>
            </p>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal("privacy")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("terms")}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Legal Modal */}
      <AnimatePresence>
        {legalModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={() => setLegalModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 text-[#172033] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="text-xl font-bold text-[#0A2342]">
                {legalModal === "privacy"
                  ? "Privacy Policy"
                  : "Terms & Conditions"}
              </h3>
              <p className="mt-4 text-sm text-[#64748B] leading-relaxed whitespace-pre-line">
                {legalModal === "privacy"
                  ? footer.privacyPolicyText
                  : footer.termsText}
              </p>
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setLegalModal(null)}
                  className="rounded-xl bg-[#123B6D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </footer>
  );
}
