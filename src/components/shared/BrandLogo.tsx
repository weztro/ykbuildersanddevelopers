"use client";

import React from "react";

interface BrandLogoProps {
  logoUrl?: string;
  companyName?: string;
  variant?: "light" | "dark";
  compact?: boolean;
}

export function BrandLogo({
  logoUrl,
  companyName = "YK Builders & Developers",
  variant = "dark",
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === "light";

  if (logoUrl) {
    return (
      <div className="flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={companyName}
          className="h-10 w-auto max-w-[180px] object-contain"
        />
        {!compact && (
          <div className="hidden sm:flex flex-col leading-tight">
            <span
              className={`font-bold tracking-tight text-base ${
                isLight ? "text-white" : "text-[#0A2342]"
              }`}
            >
              {companyName}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded-lg shadow-sm border ${
          isLight
            ? "bg-white/10 border-white/20 text-white"
            : "bg-[#0A2342] border-[#123B6D] text-white"
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          className="h-7 w-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M8 31V15L20 7L32 15V31"
            stroke="#D4AF37"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14 29V19L20 15L26 19V29"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 15V29"
            stroke="#D4AF37"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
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
            Construction &amp; Real Estate
          </span>
        </div>
      )}
    </div>
  );
}
