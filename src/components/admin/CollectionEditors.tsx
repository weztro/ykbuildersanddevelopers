"use client";

import React, { useEffect, useState } from "react";
import { writeBatch, doc } from "firebase/firestore";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { db } from "@/lib/firebase";
import {
  createArchitecturalSvgBase64,
  deleteAttachmentById,
  uploadAttachmentBase64,
} from "@/lib/attachments";
import {
  createDocument,
  deleteDocumentById,
  saveSiteSettingsSection,
  stripUndefined,
  upsertDocument,
} from "@/lib/firestore-service";
import { AVAILABLE_ICON_NAMES, DynamicIcon } from "@/lib/icons";
import { AttachmentImage } from "@/components/shared/AttachmentImage";
import { ImageUploadField } from "./ImageUploadField";
import type {
  AllSiteSettings,
  PackageItem,
  ProcessStepItem,
  ProjectItem,
  ProjectStatus,
  ServiceItem,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/types/cms";

async function reorderCollectionItems<T extends { id: string; order: number }>(
  collectionName: string,
  items: T[],
  index: number,
  direction: -1 | 1,
  onDone: (next: T[]) => void,
  onError: (msg: string) => void,
  mapItem?: (item: T, newIndex: number) => T
) {
  const targetIdx = index + direction;
  if (targetIdx < 0 || targetIdx >= items.length) return;

  const reordered = [...items];
  const moved = reordered[index];
  reordered[index] = reordered[targetIdx];
  reordered[targetIdx] = moved;

  const normalized = reordered.map((item, i) => {
    const base = { ...item, order: i + 1 };
    return mapItem ? mapItem(base, i) : base;
  });

  try {
    const batch = writeBatch(db);
    normalized.forEach((item) => {
      const clean = stripUndefined(
        item as unknown as Record<string, unknown>
      );
      batch.set(doc(db, collectionName, item.id), clean, { merge: true });
    });
    await batch.commit();
    onDone(normalized);
  } catch (err: unknown) {
    onError(
      (err as { message?: string })?.message ||
        `Failed to save new order for ${collectionName}.`
    );
  }
}

function nextOrderValue<T extends { order?: number }>(items: T[]): number {
  return Math.max(0, ...items.map((i) => i.order || 0)) + 1;
}

// ==========================================
// 1. SERVICES MANAGER
// ==========================================
export function ServicesManager({
  items,
  onChange,
}: {
  items: ServiceItem[];
  onChange: (next: ServiceItem[]) => void;
}) {
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const startNew = () => {
    setError("");
    setEditing({
      id: "",
      title: "",
      description: "",
      icon: "Building2",
      imageUrl: "",
      order: nextOrderValue(items),
      enabled: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    setError("");
    try {
      if (editing.id) {
        await upsertDocument(
          "services",
          editing.id,
          editing as unknown as Record<string, unknown>
        );
        onChange(items.map((i) => (i.id === editing.id ? editing : i)));
      } else {
        const newId = await createDocument(
          "services",
          editing as unknown as Record<string, unknown>
        );
        onChange([...items, { ...editing, id: newId }]);
      }
      setEditing(null);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save service."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    setError("");
    try {
      await deleteDocumentById("services", id);
      onChange(items.filter((i) => i.id !== id));
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to delete service."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">
            Services Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Add, edit, reorder, or toggle construction services.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#123B6D]/30 bg-[#F5F8FC] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0A2342]">
              {editing.id ? "Edit Service" : "New Service"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Service Title *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Icon
              </label>
              <select
                value={editing.icon}
                onChange={(e) =>
                  setEditing({ ...editing, icon: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                {AVAILABLE_ICON_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <ImageUploadField
            label="Optional Service Image"
            value={editing.imageUrl || ""}
            folder="services"
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
          />
          <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.enabled}
              onChange={(e) =>
                setEditing({ ...editing, enabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#123B6D]"
            />
            Enabled on website
          </label>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Service
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5F8FC] text-[#123B6D]">
                <DynamicIcon name={item.icon} className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0A2342]">{item.title}</span>
                  {!item.enabled && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#64748B] line-clamp-1 mt-0.5">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "services",
                    items,
                    idx,
                    -1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                title="Move up"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "services",
                    items,
                    idx,
                    1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === items.length - 1}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                title="Move down"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#123B6D] hover:bg-[#123B6D] hover:text-white cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 2. PACKAGES MANAGER
// ==========================================
export function PackagesManager({
  items,
  onChange,
}: {
  items: PackageItem[];
  onChange: (next: PackageItem[]) => void;
}) {
  const [editing, setEditing] = useState<PackageItem | null>(null);
  const [featuresText, setFeaturesText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const openEditor = (pkg: PackageItem) => {
    setError("");
    setEditing(pkg);
    setFeaturesText(pkg.features.join("\n"));
  };

  const startNew = () =>
    openEditor({
      id: "",
      name: "",
      price: "",
      priceUnit: "per sq. ft.",
      showPrice: true,
      description: "",
      features: [],
      popular: false,
      popularBadgeText: "Most Popular",
      ctaText: "Enquire Now",
      order: nextOrderValue(items),
      enabled: true,
    });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    setSaving(true);
    setError("");
    const payload: PackageItem = {
      ...editing,
      features: featuresText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
    };
    try {
      if (payload.id) {
        await upsertDocument(
          "packages",
          payload.id,
          payload as unknown as Record<string, unknown>
        );
        onChange(items.map((i) => (i.id === payload.id ? payload : i)));
      } else {
        const newId = await createDocument(
          "packages",
          payload as unknown as Record<string, unknown>
        );
        onChange([...items, { ...payload, id: newId }]);
      }
      setEditing(null);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save package."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this package?")) return;
    setError("");
    try {
      await deleteDocumentById("packages", id);
      onChange(items.filter((i) => i.id !== id));
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to delete package."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">
            Packages Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Update Silver, Gold, and Diamond packages, pricing visibility,
            order, and features.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Package
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#123B6D]/30 bg-[#F5F8FC] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0A2342]">
              {editing.id ? "Edit Package" : "New Package"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Package Name *
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) =>
                  setEditing({ ...editing, name: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Price (leave blank or uncheck Show Price to hide)
              </label>
              <input
                type="text"
                value={editing.price}
                onChange={(e) =>
                  setEditing({ ...editing, price: e.target.value })
                }
                placeholder="e.g. 2,150"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Price Unit
              </label>
              <input
                type="text"
                value={editing.priceUnit}
                onChange={(e) =>
                  setEditing({ ...editing, priceUnit: e.target.value })
                }
                placeholder="per sq. ft."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
              Features (one per line)
            </label>
            <textarea
              rows={5}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-mono"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                CTA Button Text
              </label>
              <input
                type="text"
                value={editing.ctaText}
                onChange={(e) =>
                  setEditing({ ...editing, ctaText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Popular Badge Text
              </label>
              <input
                type="text"
                value={editing.popularBadgeText}
                onChange={(e) =>
                  setEditing({ ...editing, popularBadgeText: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.showPrice}
                onChange={(e) =>
                  setEditing({ ...editing, showPrice: e.target.checked })
                }
                className="h-4 w-4 accent-[#123B6D]"
              />
              Show Price on Website
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.popular}
                onChange={(e) =>
                  setEditing({ ...editing, popular: e.target.checked })
                }
                className="h-4 w-4 accent-[#123B6D]"
              />
              Highlight as Popular
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.enabled}
                onChange={(e) =>
                  setEditing({ ...editing, enabled: e.target.checked })
                }
                className="h-4 w-4 accent-[#123B6D]"
              />
              Enabled
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Package
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((pkg, idx) => (
          <div
            key={pkg.id}
            className={`rounded-2xl border p-5 bg-white shadow-sm flex flex-col justify-between ${
              pkg.popular
                ? "border-[#D4AF37] ring-1 ring-[#D4AF37]"
                : "border-slate-200"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-lg text-[#0A2342]">{pkg.name}</h3>
                {pkg.popular && (
                  <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[11px] font-bold text-[#0A2342]">
                    {pkg.popularBadgeText || "Popular"}
                  </span>
                )}
              </div>
              <div className="mt-2 text-sm font-semibold text-[#123B6D]">
                {pkg.showPrice && pkg.price
                  ? `₹${pkg.price} ${pkg.priceUnit}`
                  : "Price Hidden"}
              </div>
              <p className="mt-2 text-xs text-[#64748B]">{pkg.description}</p>
              <div className="mt-3 text-xs text-slate-500">
                {pkg.features.length} features •{" "}
                {pkg.enabled ? "Visible" : "Hidden"}
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "packages",
                    items,
                    idx,
                    -1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-30 cursor-pointer"
                title="Move left/up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "packages",
                    items,
                    idx,
                    1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === items.length - 1}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-30 cursor-pointer"
                title="Move right/down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEditor(pkg)}
                className="flex-1 rounded-xl bg-[#F5F8FC] py-2 text-xs font-semibold text-[#123B6D] hover:bg-[#123B6D] hover:text-white cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(pkg.id)}
                className="rounded-xl bg-red-50 p-2 text-red-600 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 3. PROJECTS MANAGER
// ==========================================
export function ProjectsManager({
  items,
  onChange,
}: {
  items: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
}) {
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [uploadingMulti, setUploadingMulti] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const startNew = () => {
    setError("");
    setEditing({
      id: "",
      title: "",
      location: "",
      category: "Residential",
      status: "Completed",
      description: "",
      images: [],
      completionYear: String(new Date().getFullYear()),
      areaOrSpecs: "",
      order: nextOrderValue(items),
      published: true,
    });
  };

  const handleUploadMultiple = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (!files.length || !editing) return;
    setUploadingMulti(true);
    setError("");
    try {
      const attachmentIds = await Promise.all(
        files.map((f) => uploadAttachmentBase64(f, "projects"))
      );
      setEditing({
        ...editing,
        images: [...editing.images, ...attachmentIds],
      });
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to upload project images."
      );
    } finally {
      setUploadingMulti(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    setError("");
    try {
      if (editing.id) {
        await upsertDocument(
          "projects",
          editing.id,
          editing as unknown as Record<string, unknown>
        );
        onChange(items.map((i) => (i.id === editing.id ? editing : i)));
      } else {
        const newId = await createDocument(
          "projects",
          editing as unknown as Record<string, unknown>
        );
        onChange([...items, { ...editing, id: newId }]);
      }
      setEditing(null);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save project."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    setError("");
    try {
      await deleteDocumentById("projects", id);
      onChange(items.filter((i) => i.id !== id));
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to delete project."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">
            Projects Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Add real company projects, upload multiple Base64 photos (stored in{" "}
            <code className="font-mono">attachments</code>), reorder, and
            publish.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Project
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#123B6D]/30 bg-[#F5F8FC] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-[#0A2342]">
              {editing.id ? "Edit Project" : "New Project"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Location *
              </label>
              <input
                type="text"
                required
                value={editing.location}
                onChange={(e) =>
                  setEditing({ ...editing, location: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Villas">Villas</option>
                <option value="Apartments">Apartments</option>
                <option value="Interior Projects">Interior Projects</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Status
              </label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as ProjectStatus,
                  })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                <option value="Completed">Completed</option>
                <option value="Ongoing">Ongoing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Completion Year
              </label>
              <input
                type="text"
                value={editing.completionYear}
                onChange={(e) =>
                  setEditing({ ...editing, completionYear: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
                Area / Specifications
              </label>
              <input
                type="text"
                value={editing.areaOrSpecs || ""}
                onChange={(e) =>
                  setEditing({ ...editing, areaOrSpecs: e.target.value })
                }
                placeholder="e.g. 3,800 sq. ft. • G+2 Villa"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#0A2342] mb-1">
              Project Description
            </label>
            <textarea
              rows={3}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
          </div>

          {/* Multi-Image Base64 Upload */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold uppercase text-[#0A2342]">
              Project Images ({editing.images.length})
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 rounded-xl bg-white border border-[#123B6D]/25 px-4 py-2 text-xs font-semibold text-[#123B6D] hover:bg-[#123B6D] hover:text-white cursor-pointer">
                {uploadingMulti ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving Base64 Images...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Upload Multiple Images
                  </>
                )}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleUploadMultiple}
                  className="hidden"
                />
              </label>
            </div>

            {editing.images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {editing.images.map((img, i) => (
                  <div
                    key={i}
                    className="relative group overflow-hidden rounded-xl border border-slate-200 bg-white"
                  >
                    <AttachmentImage
                      srcOrId={img}
                      alt={`Project ${i + 1}`}
                      className="h-24 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        void deleteAttachmentById(img);
                        setEditing({
                          ...editing,
                          images: editing.images.filter((_, idx) => idx !== i),
                        });
                      }}
                      className="absolute top-1.5 right-1.5 rounded-full bg-red-600 p-1 text-white shadow cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) =>
                setEditing({ ...editing, published: e.target.checked })
              }
              className="h-4 w-4 accent-[#123B6D]"
            />
            Published on Website
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Project
          </button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((proj, idx) => (
          <div
            key={proj.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <AttachmentImage
                srcOrId={proj.images?.[0]}
                fallbackSrc={createArchitecturalSvgBase64(proj.title)}
                alt={proj.title}
                className="h-16 w-24 rounded-xl object-cover bg-slate-100 shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#0A2342]">{proj.title}</span>
                  <span className="rounded-full bg-[#F5F8FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#123B6D]">
                    {proj.category}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    {proj.status}
                  </span>
                  {!proj.published && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                      Draft
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#64748B] mt-1">
                  {proj.location} • {proj.completionYear}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "projects",
                    items,
                    idx,
                    -1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "projects",
                    items,
                    idx,
                    1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === items.length - 1}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  const next = { ...proj, published: !proj.published };
                  try {
                    await upsertDocument(
                      "projects",
                      proj.id,
                      next as unknown as Record<string, unknown>
                    );
                    onChange(
                      items.map((i) => (i.id === proj.id ? next : i))
                    );
                  } catch (err: unknown) {
                    setError(
                      (err as { message?: string })?.message ||
                        "Failed to toggle project visibility."
                    );
                  }
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  proj.published
                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {proj.published ? "Active" : "Inactive"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(proj)}
                className="rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#123B6D] hover:bg-[#123B6D] hover:text-white cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(proj.id)}
                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 4. WHY CHOOSE US + COMPANY STATS MANAGER
// ==========================================
export function WhyChooseUsManager({
  items,
  onChange,
  settings,
  onSettingsUpdated,
}: {
  items: WhyChooseUsItem[];
  onChange: (next: WhyChooseUsItem[]) => void;
  settings: AllSiteSettings;
  onSettingsUpdated: (next: AllSiteSettings) => void;
}) {
  const [statsForm, setStatsForm] = useState(settings.stats);
  const [savingStats, setSavingStats] = useState(false);
  const [savedStats, setSavedStats] = useState(false);

  const [editing, setEditing] = useState<WhyChooseUsItem | null>(null);
  const [savingItem, setSavingItem] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setStatsForm(settings.stats);
  }, [settings.stats]);

  const handleSaveStats = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStats(true);
    setSavedStats(false);
    setError("");
    try {
      await saveSiteSettingsSection("stats", statsForm);
      onSettingsUpdated({ ...settings, stats: statsForm });
      setSavedStats(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save statistics."
      );
    } finally {
      setSavingStats(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSavingItem(true);
    setError("");
    try {
      if (editing.id) {
        await upsertDocument(
          "whyChooseUs",
          editing.id,
          editing as unknown as Record<string, unknown>
        );
        onChange(items.map((i) => (i.id === editing.id ? editing : i)));
      } else {
        const newId = await createDocument(
          "whyChooseUs",
          editing as unknown as Record<string, unknown>
        );
        onChange([...items, { ...editing, id: newId }]);
      }
      setEditing(null);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save feature."
      );
    } finally {
      setSavingItem(false);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Verified Company Statistics */}
      <form
        onSubmit={handleSaveStats}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#0A2342]">
              Company Statistics
            </h2>
            <p className="text-sm text-[#64748B]">
              Enter verified statistics only. Toggle visibility if needed.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-[#0A2342] cursor-pointer">
            <input
              type="checkbox"
              checked={statsForm.showStats}
              onChange={(e) =>
                setStatsForm({ ...statsForm, showStats: e.target.checked })
              }
              className="h-4 w-4 accent-[#123B6D]"
            />
            Display Statistics Banner
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsForm.items.map((stat, idx) => (
            <div
              key={stat.id}
              className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-3.5 space-y-2"
            >
              <input
                type="text"
                value={stat.value}
                onChange={(e) => {
                  const updated = [...statsForm.items];
                  updated[idx] = { ...stat, value: e.target.value };
                  setStatsForm({ ...statsForm, items: updated });
                }}
                placeholder="Value (e.g. 12+)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-[#0A2342]"
              />
              <input
                type="text"
                value={stat.label}
                onChange={(e) => {
                  const updated = [...statsForm.items];
                  updated[idx] = { ...stat, label: e.target.value };
                  setStatsForm({ ...statsForm, items: updated });
                }}
                placeholder="Label"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
              <input
                type="text"
                value={stat.suffix || ""}
                onChange={(e) => {
                  const updated = [...statsForm.items];
                  updated[idx] = { ...stat, suffix: e.target.value };
                  setStatsForm({ ...statsForm, items: updated });
                }}
                placeholder="Subtitle (optional)"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            {savedStats && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <Check className="h-4 w-4" /> Statistics updated
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={savingStats}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {savingStats ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Statistics
          </button>
        </div>
      </form>

      {/* Why Choose Us Features */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#0A2342]">
            Why Choose Us Features
          </h3>
          <button
            type="button"
            onClick={() =>
              setEditing({
                id: "",
                title: "",
                description: "",
                icon: "Award",
                order: nextOrderValue(items),
                enabled: true,
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Feature
          </button>
        </div>

        {editing && (
          <form
            onSubmit={handleSaveItem}
            className="rounded-2xl border border-[#123B6D]/30 bg-[#F5F8FC] p-5 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
                placeholder="Feature title"
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              />
              <select
                value={editing.icon}
                onChange={(e) =>
                  setEditing({ ...editing, icon: e.target.value })
                }
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              >
                {AVAILABLE_ICON_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              placeholder="Feature description"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.enabled}
                  onChange={(e) =>
                    setEditing({ ...editing, enabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#123B6D]"
                />
                Enabled
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="rounded-xl bg-[#123B6D] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5F8FC] text-[#123B6D]">
                  <DynamicIcon name={item.icon} className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-[#0A2342]">
                    {item.title}
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    reorderCollectionItems(
                      "whyChooseUs",
                      items,
                      idx,
                      -1,
                      onChange,
                      setError
                    )
                  }
                  disabled={idx === 0}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    reorderCollectionItems(
                      "whyChooseUs",
                      items,
                      idx,
                      1,
                      onChange,
                      setError
                    )
                  }
                  disabled={idx === items.length - 1}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="rounded-lg bg-[#F5F8FC] px-2.5 py-1 text-xs font-semibold text-[#123B6D] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm("Delete feature?")) return;
                    await deleteDocumentById("whyChooseUs", item.id);
                    onChange(items.filter((i) => i.id !== item.id));
                  }}
                  className="rounded-lg bg-red-50 p-1.5 text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// 5. PROCESS STEPS MANAGER
// ==========================================
export function ProcessManager({
  items,
  onChange,
}: {
  items: ProcessStepItem[];
  onChange: (next: ProcessStepItem[]) => void;
}) {
  const [editing, setEditing] = useState<ProcessStepItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) return;
    setSaving(true);
    setError("");
    try {
      if (editing.id) {
        await upsertDocument(
          "processSteps",
          editing.id,
          editing as unknown as Record<string, unknown>
        );
        onChange(items.map((i) => (i.id === editing.id ? editing : i)));
      } else {
        const newId = await createDocument(
          "processSteps",
          editing as unknown as Record<string, unknown>
        );
        onChange([...items, { ...editing, id: newId }]);
      }
      setEditing(null);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save step."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">
            Construction Process Steps
          </h2>
          <p className="text-sm text-[#64748B]">
            Add, edit, delete, or reorder workflow steps.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: "",
              stepNumber: items.length + 1,
              title: "",
              description: "",
              order: nextOrderValue(items),
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Step
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#123B6D]/30 bg-[#F5F8FC] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="number"
              min={1}
              value={editing.stepNumber}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  stepNumber: Number(e.target.value) || 1,
                })
              }
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              placeholder="Step #"
            />
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              className="md:col-span-3 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
              placeholder="Step title"
            />
          </div>
          <textarea
            rows={2}
            value={editing.description}
            onChange={(e) =>
              setEditing({ ...editing, description: e.target.value })
            }
            placeholder="Step description"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#123B6D] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              {saving ? "Saving..." : "Save Step"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((step, idx) => (
          <div
            key={step.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#123B6D] text-sm font-bold text-white">
                {step.stepNumber}
              </div>
              <div>
                <div className="font-bold text-[#0A2342]">{step.title}</div>
                <div className="text-xs text-[#64748B]">{step.description}</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "processSteps",
                    items,
                    idx,
                    -1,
                    onChange,
                    setError,
                    (item, newIdx) => ({ ...item, stepNumber: newIdx + 1 })
                  )
                }
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "processSteps",
                    items,
                    idx,
                    1,
                    onChange,
                    setError,
                    (item, newIdx) => ({ ...item, stepNumber: newIdx + 1 })
                  )
                }
                disabled={idx === items.length - 1}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditing(step)}
                className="rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#123B6D] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm("Delete this step?")) return;
                  await deleteDocumentById("processSteps", step.id);
                  onChange(items.filter((i) => i.id !== step.id));
                }}
                className="rounded-lg bg-red-50 p-2 text-red-600 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==========================================
// 6. TESTIMONIALS MANAGER
// ==========================================
export function TestimonialsManager({
  items,
  onChange,
}: {
  items: TestimonialItem[];
  onChange: (next: TestimonialItem[]) => void;
}) {
  const [editing, setEditing] = useState<TestimonialItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.customerName.trim()) return;
    setSaving(true);
    setError("");
    try {
      const cleanItem = { ...editing, isDemo: false };
      if (cleanItem.id) {
        await upsertDocument(
          "testimonials",
          cleanItem.id,
          cleanItem as unknown as Record<string, unknown>
        );
        onChange(items.map((i) => (i.id === cleanItem.id ? cleanItem : i)));
      } else {
        const newId = await createDocument(
          "testimonials",
          cleanItem as unknown as Record<string, unknown>
        );
        onChange([...items, { ...cleanItem, id: newId }]);
      }
      setEditing(null);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message || "Failed to save testimonial."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">
            Testimonials Management
          </h2>
          <p className="text-sm text-[#64748B]">
            Add verified customer reviews, ratings, reorder, and photos.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              id: "",
              customerName: "",
              designationOrProject: "",
              text: "",
              imageUrl: "",
              rating: 5,
              order: nextOrderValue(items),
              published: true,
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add Testimonial
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#123B6D]/30 bg-[#F5F8FC] p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              value={editing.customerName}
              onChange={(e) =>
                setEditing({ ...editing, customerName: e.target.value })
              }
              placeholder="Customer Name *"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={editing.designationOrProject}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  designationOrProject: e.target.value,
                })
              }
              placeholder="Project Type / Designation"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            />
            <select
              value={editing.rating}
              onChange={(e) =>
                setEditing({ ...editing, rating: Number(e.target.value) })
              }
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={3}
            required
            value={editing.text}
            onChange={(e) => setEditing({ ...editing, text: e.target.value })}
            placeholder="Customer testimonial..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
          />
          <ImageUploadField
            label="Customer Photo (Optional)"
            value={editing.imageUrl || ""}
            folder="testimonials"
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
          />
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) =>
                  setEditing({ ...editing, published: e.target.checked })
                }
                className="h-4 w-4 accent-[#123B6D]"
              />
              Published
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#123B6D] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                {saving ? "Saving..." : "Save Testimonial"}
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((t, idx) => (
          <div
            key={t.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#0A2342]">
                  {t.customerName}
                </span>
                <span className="text-xs text-[#D4AF37] font-bold">
                  {"★".repeat(t.rating || 5)}
                </span>
                {!t.published && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                    Unpublished
                  </span>
                )}
              </div>
              <div className="text-xs text-[#64748B]">
                {t.designationOrProject}
              </div>
              <p className="text-xs text-[#172033] mt-1.5 line-clamp-2">
                {t.text}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "testimonials",
                    items,
                    idx,
                    -1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === 0}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-30 cursor-pointer"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  reorderCollectionItems(
                    "testimonials",
                    items,
                    idx,
                    1,
                    onChange,
                    setError
                  )
                }
                disabled={idx === items.length - 1}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-30 cursor-pointer"
              >
                <ArrowDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  const next = { ...t, published: !t.published };
                  try {
                    await upsertDocument(
                      "testimonials",
                      t.id,
                      next as unknown as Record<string, unknown>
                    );
                    onChange(items.map((i) => (i.id === t.id ? next : i)));
                  } catch (err: unknown) {
                    setError(
                      (err as { message?: string })?.message ||
                        "Failed to toggle testimonial visibility."
                    );
                  }
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  t.published
                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t.published ? "Active" : "Inactive"}
              </button>
              <button
                type="button"
                onClick={() => setEditing(t)}
                className="rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#123B6D] cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm("Delete testimonial?")) return;
                  await deleteDocumentById("testimonials", t.id);
                  onChange(items.filter((i) => i.id !== t.id));
                }}
                className="rounded-lg bg-red-50 p-2 text-red-600 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
