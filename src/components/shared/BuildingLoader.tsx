"use client";

import React from "react";
import { motion } from "framer-motion";

interface BuildingLoaderProps {
  compact?: boolean;
  label?: string;
  className?: string;
}

export function BuildingLoader({
  compact = false,
  label = "Constructing Your Experience...",
  className = "",
}: BuildingLoaderProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`flex flex-col items-center justify-center select-none ${
        compact ? "p-4" : "p-8"
      } ${className}`}
    >
      <div className={compact ? "w-24 h-24" : "w-36 h-36"}>
        <svg
          viewBox="0 0 160 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Blueprint Grid Lines */}
          <line
            x1="12"
            y1="140"
            x2="148"
            y2="140"
            stroke="#94A3B8"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.4"
          />

          {/* 1. Basement / Foundation */}
          <motion.rect
            x="26"
            y="128"
            width="108"
            height="12"
            rx="2"
            fill="#0A2342"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: [0, 1, 1, 1, 0], opacity: [0, 1, 1, 1, 0] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              times: [0, 0.15, 0.8, 0.92, 1],
              ease: "easeOut",
            }}
            style={{ originX: 0.5 }}
          />

          {/* 2. Ground Floor */}
          <motion.g
            initial={{ y: 14, opacity: 0 }}
            animate={{
              y: [14, 0, 0, 0, 14],
              opacity: [0, 1, 1, 1, 0],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              times: [0.12, 0.28, 0.8, 0.92, 1],
              ease: "easeOut",
            }}
          >
            <rect
              x="34"
              y="104"
              width="92"
              height="24"
              rx="1.5"
              fill="#123B6D"
            />
            <rect x="44" y="110" width="14" height="12" rx="1" fill="#F5F8FC" />
            <rect x="73" y="108" width="14" height="20" rx="1" fill="#D4AF37" />
            <rect
              x="102"
              y="110"
              width="14"
              height="12"
              rx="1"
              fill="#F5F8FC"
            />
          </motion.g>

          {/* 3. First Floor */}
          <motion.g
            initial={{ y: 14, opacity: 0 }}
            animate={{
              y: [14, 0, 0, 0, 14],
              opacity: [0, 0, 1, 1, 0],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              times: [0.24, 0.28, 0.44, 0.92, 1],
              ease: "easeOut",
            }}
          >
            <rect
              x="38"
              y="80"
              width="84"
              height="24"
              rx="1.5"
              fill="#1E4E8C"
            />
            <rect x="48" y="86" width="14" height="12" rx="1" fill="#F5F8FC" />
            <rect x="73" y="86" width="14" height="12" rx="1" fill="#F5F8FC" />
            <rect x="98" y="86" width="14" height="12" rx="1" fill="#F5F8FC" />
          </motion.g>

          {/* 4. Second Floor */}
          <motion.g
            initial={{ y: 14, opacity: 0 }}
            animate={{
              y: [14, 0, 0, 0, 14],
              opacity: [0, 0, 1, 1, 0],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              times: [0.4, 0.44, 0.6, 0.92, 1],
              ease: "easeOut",
            }}
          >
            <rect
              x="44"
              y="56"
              width="72"
              height="24"
              rx="1.5"
              fill="#2563EB"
            />
            <rect x="54" y="62" width="12" height="12" rx="1" fill="#F5F8FC" />
            <rect x="74" y="62" width="12" height="12" rx="1" fill="#F5F8FC" />
            <rect x="94" y="62" width="12" height="12" rx="1" fill="#F5F8FC" />
          </motion.g>

          {/* 5. Architectural Roof / Crown */}
          <motion.path
            d="M36 56 L80 28 L124 56 Z"
            fill="#D4AF37"
            stroke="#0A2342"
            strokeWidth="2"
            strokeLinejoin="round"
            initial={{ y: -12, opacity: 0 }}
            animate={{
              y: [-12, -12, 0, 0, -12],
              opacity: [0, 0, 1, 1, 0],
            }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              times: [0.56, 0.6, 0.76, 0.92, 1],
              ease: "easeOut",
            }}
          />
        </svg>
      </div>

      {!compact && label && (
        <p className="mt-3 text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#123B6D]">
          {label}
        </p>
      )}
    </div>
  );
}
