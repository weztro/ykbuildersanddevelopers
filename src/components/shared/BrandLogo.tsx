"use client";

import React from "react";

interface BrandLogoProps {
  logoUrl?: string;
  companyName?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}

export function BrandLogo({
  companyName = "YK Builders & Developers",
  variant = "dark",
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === "light";
  // Dark background -> White Logo (/logo-white.png)
  // Light background -> Dark Logo (/logo-dark.png)
  const logoSrc = isLight ? "/logo-white.png" : "/logo-dark.png";

  return (
    <div className="flex items-center gap-3 select-none">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoSrc}
        alt={companyName}
        className="h-10 sm:h-11 w-auto max-w-[140px] object-contain"
      />
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-tight text-base sm:text-lg ${
              isLight ? "text-white" : "text-[#0A2342]"
            }`}
          >
            {companyName}
          </span>
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.2em] mt-1 ${
              isLight ? "text-[#D4AF37]" : "text-[#123B6D]"
            }`}
          >
            Construction &amp; Architecture
          </span>
        </div>
      )}
    </div>
  );
}
