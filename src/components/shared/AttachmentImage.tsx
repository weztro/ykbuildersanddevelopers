"use client";

import React, { useEffect, useState } from "react";
import { isDirectImageSrc, resolveAttachmentUrl } from "@/lib/attachments";

interface AttachmentImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> {
  srcOrId?: string;
  fallbackSrc?: string;
}

export function AttachmentImage({
  srcOrId,
  fallbackSrc = "",
  alt = "",
  className = "",
  ...rest
}: AttachmentImageProps) {
  const initialSrc = isDirectImageSrc(srcOrId)
    ? srcOrId!
    : srcOrId
      ? ""
      : fallbackSrc;
  const [resolvedSrc, setResolvedSrc] = useState<string>(initialSrc);

  useEffect(() => {
    let active = true;

    if (!srcOrId) {
      setResolvedSrc(fallbackSrc);
      return;
    }

    if (isDirectImageSrc(srcOrId)) {
      setResolvedSrc(srcOrId);
      return;
    }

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
        className={`animate-pulse bg-slate-200 ${className}`}
        aria-label={alt}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={resolvedSrc} alt={alt} className={className} {...rest} />
  );
}
