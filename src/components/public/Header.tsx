"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";
import type { GeneralSettings, HeaderSettings } from "@/types/cms";

interface HeaderProps {
  general: GeneralSettings;
  header: HeaderSettings;
}

export function Header({ general, header }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const visibleLinks = header.navLinks.filter((link) => link.visible);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-[0_4px_24px_rgba(10,35,66,0.08)] border-b border-slate-100 py-3"
          : "bg-gradient-to-b from-[#0A2342]/80 via-[#0A2342]/40 to-transparent py-4"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick("#home");
          }}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
        >
          <BrandLogo
            logoUrl={general.logoUrl}
            companyName={general.companyName}
            variant={scrolled ? "dark" : "light"}
          />
        </a>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {visibleLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(e) => {
                if (link.href.startsWith("#")) {
                  e.preventDefault();
                  handleNavClick(link.href);
                }
              }}
              className={`text-sm font-medium transition-colors hover:text-[#D4AF37] ${
                scrolled ? "text-[#172033]" : "text-white/95"
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <a
            href={header.ctaHref || "#contact"}
            onClick={(e) => {
              if ((header.ctaHref || "#contact").startsWith("#")) {
                e.preventDefault();
                handleNavClick(header.ctaHref || "#contact");
              }
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 shadow-sm ${
              scrolled
                ? "bg-[#123B6D] text-white hover:bg-[#0A2342]"
                : "bg-[#D4AF37] text-[#0A2342] hover:bg-[#e1be4d]"
            }`}
          >
            {header.ctaText || "Get a Quote"}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
            scrolled
              ? "border-slate-200 text-[#0A2342] hover:bg-slate-50"
              : "border-white/25 text-white hover:bg-white/10"
          }`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden bg-white border-b border-slate-200 shadow-xl"
          >
            <nav
              aria-label="Mobile Navigation"
              className="flex flex-col px-4 py-4 space-y-1"
            >
              {visibleLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => {
                    if (link.href.startsWith("#")) {
                      e.preventDefault();
                      handleNavClick(link.href);
                    } else {
                      setMobileOpen(false);
                    }
                  }}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#172033] hover:bg-[#F5F8FC] hover:text-[#123B6D]"
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-2">
                <a
                  href={header.ctaHref || "#contact"}
                  onClick={(e) => {
                    if ((header.ctaHref || "#contact").startsWith("#")) {
                      e.preventDefault();
                      handleNavClick(header.ctaHref || "#contact");
                    } else {
                      setMobileOpen(false);
                    }
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#123B6D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#0A2342]"
                >
                  {header.ctaText || "Get a Quote"}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
