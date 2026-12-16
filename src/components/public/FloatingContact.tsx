"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  FileText,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import type { FloatingContactSettings, FloatingPlatform } from "@/types/cms";

interface FloatingContactProps {
  floating: FloatingContactSettings;
  onRequestQuote: () => void;
}

function PlatformIcon({ platform }: { platform: FloatingPlatform }) {
  switch (platform) {
    case "instagram":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-pink-50 text-pink-600">
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </span>
      );
    case "facebook":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <svg
            className="h-4 w-4"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
          </svg>
        </span>
      );
    case "linkedin":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
          <svg
            className="h-4 w-4"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
          </svg>
        </span>
      );
    case "youtube":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
          <svg
            className="h-4 w-4"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </span>
      );
    case "twitter":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
          <svg
            className="h-4 w-4"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </span>
      );
    case "phone":
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
          <Phone className="h-4 w-4" />
        </span>
      );
    default:
      return (
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8FC] text-[#123B6D]">
          <ExternalLink className="h-4 w-4" />
        </span>
      );
  }
}

export function FloatingContact({
  floating,
  onRequestQuote,
}: FloatingContactProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!floating.enabled) return null;

  const whatsappClean = floating.whatsappNumber.replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${whatsappClean}?text=${encodeURIComponent(
    floating.whatsappMessage ||
      "Hello YK Builders & Developers, I would like to know more about your construction services."
  )}`;

  const activeExtraOptions = (floating.extraOptions || []).filter(
    (opt) => opt.enabled && opt.label.trim() && opt.url.trim()
  );

  return (
    <div
      ref={containerRef}
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 flex flex-col items-end"
    >
      {/* Floating Menu ABOVE the single button */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Quick Contact Options"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mb-3 w-64 max-h-[70vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-[#0A2342]/20 space-y-1"
          >
            {whatsappClean && (
              <a
                role="menuitem"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#172033] transition-colors hover:bg-emerald-50 hover:text-emerald-700 focus:bg-emerald-50 focus:outline-none"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <MessageCircle className="h-4 w-4" />
                </span>
                <span>{floating.whatsappOptionLabel || "WhatsApp Contact"}</span>
              </a>
            )}

            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                onRequestQuote();
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-[#172033] transition-colors hover:bg-[#F5F8FC] hover:text-[#123B6D] focus:bg-[#F5F8FC] focus:outline-none cursor-pointer"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#123B6D]/10 text-[#123B6D]">
                <FileText className="h-4 w-4" />
              </span>
              <span>
                {floating.quotationOptionLabel || "Request a Quotation"}
              </span>
            </button>

            {activeExtraOptions.map((opt) => {
              const href =
                opt.platform === "phone" && !opt.url.startsWith("tel:")
                  ? `tel:${opt.url.replace(/\s+/g, "")}`
                  : opt.url;
              const isExternal =
                href.startsWith("http://") || href.startsWith("https://");

              return (
                <a
                  key={opt.id}
                  role="menuitem"
                  href={href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#172033] transition-colors hover:bg-[#F5F8FC] hover:text-[#123B6D] focus:bg-[#F5F8FC] focus:outline-none"
                >
                  <PlatformIcon platform={opt.platform} />
                  <span className="truncate">{opt.label}</span>
                </a>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single Circular Floating Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close contact menu" : "Open quick contact menu"}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`flex h-14 w-14 items-center justify-center rounded-full shadow-xl transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D4AF37]/60 cursor-pointer ${
          open
            ? "bg-[#0A2342] text-white rotate-90"
            : "bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105"
        }`}
      >
        {open ? (
          <X className="h-6 w-6 -rotate-90" />
        ) : (
          <MessageCircle className="h-6 w-6" />
        )}
      </button>
    </div>
  );
}
