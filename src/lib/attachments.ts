import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const attachmentCache = new Map<string, string>();
const pendingFetches = new Map<string, Promise<string>>();
const STORAGE_PREFIX = "yk_att_";

function readFromLocalCache(id: string): string {
  const mem = attachmentCache.get(id);
  if (mem) return mem;
  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(STORAGE_PREFIX + id);
      if (stored) {
        attachmentCache.set(id, stored);
        return stored;
      }
    } catch {
      // ignore storage errors
    }
  }
  return "";
}

function writeToLocalCache(id: string, base64: string): void {
  attachmentCache.set(id, base64);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_PREFIX + id, base64);
    } catch {
      // ignore quota exceeded
    }
  }
}

export function getCachedAttachmentSync(srcOrId?: string): string {
  if (!srcOrId) return "";
  if (isDirectImageSrc(srcOrId)) return srcOrId;
  return readFromLocalCache(srcOrId);
}

export function isDirectImageSrc(value?: string): boolean {
  if (!value) return false;
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:") ||
    value.startsWith("/")
  );
}

export function generateShortUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 14).padEnd(12, "0");
}

export function createArchitecturalSvgBase64(
  title: string,
  subtitle: string = "YK Builders & Developers"
): string {
  const safeTitle = title.replace(/[<>&"']/g, "");
  const safeSub = subtitle.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0A2342"/>
      <stop offset="55%" stop-color="#123B6D"/>
      <stop offset="100%" stop-color="#1E4E8C"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="800" fill="url(#bg)"/>
  <g opacity="0.16" fill="#FFFFFF">
    <rect x="140" y="340" width="90" height="340"/>
    <polygon points="260,240 380,180 380,680 260,680"/>
    <rect x="410" y="290" width="110" height="390"/>
    <rect x="550" y="140" width="140" height="540"/>
    <rect x="720" y="220" width="120" height="460" rx="60"/>
    <rect x="870" y="310" width="180" height="370"/>
  </g>
  <path d="M80 680 L280 560 L480 650 L820 510 L1120 680" fill="none" stroke="#D4AF37" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="600" y="420" text-anchor="middle" fill="#FFFFFF" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="38" font-weight="700">${safeTitle}</text>
  <text x="600" y="468" text-anchor="middle" fill="#D4AF37" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="20" font-weight="600" letter-spacing="3">${safeSub}</text>
</svg>`;
  const encoded =
    typeof window !== "undefined"
      ? window.btoa(unescape(encodeURIComponent(svg)))
      : Buffer.from(svg, "utf8").toString("base64");
  return `data:image/svg+xml;base64,${encoded}`;
}

export async function createAttachmentFromBase64(
  base64: string,
  mimeType: string = "image/svg+xml",
  folder: string = "defaults"
): Promise<string> {
  const attachmentId = generateShortUuid();
  await setDoc(doc(db, "attachments", attachmentId), {
    base64,
    mimeType,
    folder,
    createdAt: Date.now(),
  });
  attachmentCache.set(attachmentId, base64);
  return attachmentId;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses large raster images so the Base64 string fits comfortably
 * under Firestore's 1 MB per-document limit while preserving crisp quality.
 */
export async function fileToCompressedBase64(file: File): Promise<string> {
  if (file.type === "image/svg+xml" || file.size <= 350 * 1024) {
    return readFileAsDataUrl(file);
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1600;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);

      const outputMime =
        file.type === "image/png" ? "image/webp" : "image/jpeg";
      let quality = 0.82;
      let result = canvas.toDataURL(outputMime, quality);

      // Ensure resulting Base64 fits safely under Firestore's ~1MB limit
      while (result.length > 850_000 && quality > 0.35) {
        quality -= 0.12;
        result = canvas.toDataURL("image/jpeg", quality);
      }

      resolve(result);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export async function uploadAttachmentBase64(
  file: File,
  folder: string = "general"
): Promise<string> {
  const base64 = await fileToCompressedBase64(file);
  if (base64.length > 980_000) {
    throw new Error(
      "Compressed image still exceeds Firestore's 1 MB document limit. Please use a smaller image."
    );
  }

  const attachmentId = generateShortUuid();
  await setDoc(doc(db, "attachments", attachmentId), {
    base64,
    mimeType: file.type,
    folder,
    createdAt: Date.now(),
  });

  attachmentCache.set(attachmentId, base64);
  return attachmentId;
}

export async function resolveAttachmentUrl(srcOrId?: string): Promise<string> {
  if (!srcOrId) return "";
  if (isDirectImageSrc(srcOrId)) return srcOrId;

  const cached = readFromLocalCache(srcOrId);
  if (cached) return cached;

  const existingPromise = pendingFetches.get(srcOrId);
  if (existingPromise) return existingPromise;

  const promise = (async () => {
    try {
      const snap = await getDoc(doc(db, "attachments", srcOrId));
      if (snap.exists()) {
        const data = snap.data() as { base64?: string; value?: string };
        const base64 = data.base64 || data.value || "";
        if (base64) {
          writeToLocalCache(srcOrId, base64);
          return base64;
        }
      }
      return "";
    } catch {
      return "";
    } finally {
      pendingFetches.delete(srcOrId);
    }
  })();

  pendingFetches.set(srcOrId, promise);
  return promise;
}

export async function deleteAttachmentById(srcOrId?: string): Promise<void> {
  if (!srcOrId || isDirectImageSrc(srcOrId)) return;
  attachmentCache.delete(srcOrId);
  try {
    await deleteDoc(doc(db, "attachments", srcOrId));
  } catch {
    // Best-effort cleanup
  }
}
