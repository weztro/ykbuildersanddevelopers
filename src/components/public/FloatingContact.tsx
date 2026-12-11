"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, MessageCircle, X } from "lucide-react";
import type { FloatingContactSettings } from "@/types/cms";

interface FloatingContactProps {
  floating: FloatingContactSettings;
  onRequestQuote: () => void;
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
            className="mb-3 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl shadow-[#0A2342]/20"
          >
            <a
              role="menuitem"
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-[#172033] transition-colors hover:bg-emerald-50 hover:text-emerald-700 focus:bg-emerald-50 focus:outline-none"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <MessageCircle className="h-4 w-4" />
              </span>
              <span>{floating.whatsappOptionLabel || "WhatsApp Contact"}</span>
            </a>

            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setOpen(false);
                onRequestQuote();
              }}
              className="mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-[#172033] transition-colors hover:bg-[#F5F8FC] hover:text-[#123B6D] focus:bg-[#F5F8FC] focus:outline-none cursor-pointer"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#123B6D]/10 text-[#123B6D]">
                <FileText className="h-4 w-4" />
              </span>
              <span>
                {floating.quotationOptionLabel || "Request a Quotation"}
              </span>
            </button>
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
