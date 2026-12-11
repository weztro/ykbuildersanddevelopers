"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { uploadImageToStorage } from "@/lib/firestore-service";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export function ImageUploadField({
  label,
  value,
  folder,
  onChange,
  helperText,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be smaller than 10 MB.");
      return;
    }

    setError("");
    setUploading(true);
    try {
      const url = await uploadImageToStorage(file, folder);
      onChange(url);
    } catch {
      setError(
        "Upload failed. Ensure Firebase Storage is enabled and Storage Rules allow admin uploads."
      );
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342]">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <input
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or upload an image"
          className="flex-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#172033] outline-none focus:border-[#123B6D]"
        />

        <div className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5F8FC] border border-[#123B6D]/20 px-4 py-2.5 text-xs font-semibold text-[#123B6D] hover:bg-[#123B6D] hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" />
                Upload
              </>
            )}
          </button>

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Clear image"
              className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-600 hover:bg-red-100 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {helperText && <p className="text-xs text-[#64748B]">{helperText}</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}

      {value && (
        <div className="mt-2 inline-block overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="h-20 w-auto max-w-[220px] rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
