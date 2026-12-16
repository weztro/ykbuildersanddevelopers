"use client";

import React, { useEffect, useState } from "react";
import {
  getCachedAttachmentSync,
  isDirectImageSrc,
  resolveAttachmentUrl,
} from "@/lib/attachments";
import { BuildingLoader } from "./BuildingLoader";

interface AttachmentImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  srcOrId?: string;
  fallbackSrc?: string;
  loadingClassName?: string;
}

export function AttachmentImage({
  srcOrId,
  fallbackSrc = "",
  alt = "",
  className = "",
  loadingClassName = "bg-[#0A2342]/15",
  ...rest
}: AttachmentImageProps) {
  const syncSrc = srcOrId ? getCachedAttachmentSync(srcOrId) : fallbackSrc;
  const [resolvedSrc, setResolvedSrc] = useState<string>(syncSrc);

  useEffect(() => {
    let active = true;

    if (!srcOrId) {
      setResolvedSrc(fallbackSrc);
      return;
    }

    const immediate = getCachedAttachmentSync(srcOrId);
    if (immediate) {
      setResolvedSrc(immediate);
      return;
    }

    if (isDirectImageSrc(srcOrId)) {
      setResolvedSrc(srcOrId);
      return;
    }

    // Clear previous image while resolving a new attachmentID so old/default image doesn't flash
    setResolvedSrc("");
    resolveAttachmentUrl(srcOrId).then((url) => {
      if (active) {
        setResolvedSrc(url || fallbackSrc);
      }
    });

    return () => {
      active = false;
    };
  }, [srcOrId, fallbackSrc]);

  if (!resolvedSrc) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F5F8FC] ${loadingClassName} ${className}`}
        aria-label={alt}
      >
        <BuildingLoader compact />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={resolvedSrc} alt={alt} className={className} {...rest} />
  );
}
