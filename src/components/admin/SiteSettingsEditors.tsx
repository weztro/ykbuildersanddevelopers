"use client";

import React, { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  getPrivateEmailSettings,
  savePrivateEmailSettings,
  saveSiteSettingsSection,
} from "@/lib/firestore-service";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { CustomSelect } from "@/components/shared/CustomSelect";
import { ImageUploadField } from "./ImageUploadField";
import type { AllSiteSettings, EmailSettings, FloatingPlatform } from "@/types/cms";
import { DEFAULT_EMAIL_SETTINGS } from "@/lib/defaults";

interface SettingsEditorProps {
  settings: AllSiteSettings;
  onUpdated: (next: AllSiteSettings) => void;
}

function SaveBanner({
  saving,
  saved,
  error,
}: {
  saving: boolean;
  saved: boolean;
  error: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-slate-200 pt-5 mt-6">
      <div className="text-xs">
        {saved && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
            <Check className="h-4 w-4" /> Changes saved to Firestore
          </span>
        )}
        {error && <span className="font-semibold text-red-600">{error}</span>}
      </div>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2342] disabled:opacity-60 cursor-pointer"
      >
        {saving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Changes
          </>
        )}
      </button>
    </div>
  );
}

export function GeneralSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [form, setForm] = useState(settings.general);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(settings.general);
  }, [settings.general]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("general", form);
      onUpdated({ ...settings, general: form });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save general settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">General Settings</h2>
        <p className="text-sm text-[#64748B]">
          Update your company identity, logo, favicon, contact info, and social
          links.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Company Name
          </label>
          <input
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Tagline
          </label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 text-xs text-[#64748B]">
        <strong className="text-[#0A2342]">Company Logos:</strong> Using static
        brand logos (<code className="font-mono">/logo-white.png</code> on dark
        backgrounds and <code className="font-mono">/logo-dark.png</code> on
        light backgrounds).
      </div>

      <ImageUploadField
        label="Website Favicon"
        value={form.faviconUrl}
        folder="branding"
        onChange={(url) => setForm({ ...form, faviconUrl: url })}
      />

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Company Description
        </label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Phone Number
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            WhatsApp Number (with country code)
          </label>
          <input
            type="text"
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm({ ...form, whatsappNumber: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Email Address
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Business Hours
          </label>
          <input
            type="text"
            value={form.businessHours}
            onChange={(e) =>
              setForm({ ...form, businessHours: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Office Address
        </label>
        <input
          type="text"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Facebook URL
          </label>
          <input
            type="url"
            value={form.socialLinks.facebook}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, facebook: e.target.value },
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Instagram URL
          </label>
          <input
            type="url"
            value={form.socialLinks.instagram}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, instagram: e.target.value },
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            LinkedIn URL
          </label>
          <input
            type="url"
            value={form.socialLinks.linkedin}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, linkedin: e.target.value },
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            YouTube URL
          </label>
          <input
            type="url"
            value={form.socialLinks.youtube}
            onChange={(e) =>
              setForm({
                ...form,
                socialLinks: { ...form.socialLinks, youtube: e.target.value },
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function HeaderSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [form, setForm] = useState(settings.header);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(settings.header);
  }, [settings.header]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("header", form);
      onUpdated({ ...settings, header: form });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save header settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const moveNav = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= form.navLinks.length) return;
    const updated = [...form.navLinks];
    const tmp = updated[idx];
    updated[idx] = updated[target];
    updated[target] = tmp;
    setForm({ ...form, navLinks: updated });
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">Header Settings</h2>
        <p className="text-sm text-[#64748B]">
          Customize navigation labels, visibility, and the primary CTA button.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#0A2342]">
            Navigation Links
          </div>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                navLinks: [
                  ...form.navLinks,
                  {
                    id: `nav_${Date.now()}`,
                    label: "New Link",
                    href: "#contact",
                    visible: true,
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#123B6D] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Link
          </button>
        </div>
        {form.navLinks.map((link, idx) => (
          <div
            key={link.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-slate-200 bg-[#F5F8FC] p-3"
          >
            <input
              type="text"
              value={link.label}
              onChange={(e) => {
                const updated = [...form.navLinks];
                updated[idx] = { ...link, label: e.target.value };
                setForm({ ...form, navLinks: updated });
              }}
              placeholder="Label"
              className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={link.href}
              onChange={(e) => {
                const updated = [...form.navLinks];
                updated[idx] = { ...link, href: e.target.value };
                setForm({ ...form, navLinks: updated });
              }}
              placeholder="#section"
              className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-[#0A2342] cursor-pointer">
              <input
                type="checkbox"
                checked={link.visible}
                onChange={(e) => {
                  const updated = [...form.navLinks];
                  updated[idx] = { ...link, visible: e.target.checked };
                  setForm({ ...form, navLinks: updated });
                }}
                className="h-4 w-4 rounded accent-[#123B6D]"
              />
              Visible
            </label>
            <div className="sm:col-span-2 flex items-center justify-end gap-1">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveNav(idx, -1)}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-30 cursor-pointer"
                title="Move up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === form.navLinks.length - 1}
                onClick={() => moveNav(idx, 1)}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-30 cursor-pointer"
                title="Move down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    navLinks: form.navLinks.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                title="Delete link"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            CTA Button Text
          </label>
          <input
            type="text"
            value={form.ctaText}
            onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            CTA Destination
          </label>
          <input
            type="text"
            value={form.ctaHref}
            onChange={(e) => setForm({ ...form, ctaHref: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function HeroSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [form, setForm] = useState(settings.hero);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(settings.hero);
  }, [settings.hero]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("hero", form);
      onUpdated({ ...settings, hero: form });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save hero settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">Hero Section</h2>
        <p className="text-sm text-[#64748B]">
          Manage the hero eyebrow, headline, background visual, CTAs, and trust
          indicators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Eyebrow Text
          </label>
          <input
            type="text"
            value={form.eyebrow}
            onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Main Headline
          </label>
          <input
            type="text"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Supporting Description
        </label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 text-xs text-[#64748B]">
        <strong className="text-[#0A2342]">Hero Background Image:</strong>{" "}
        Served statically from <code className="font-mono">/hero-bg.jpg</code>{" "}
        for instant first-paint loading. Replace{" "}
        <code className="font-mono">public/hero-bg.jpg</code> in the project
        repository anytime to update it.
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Primary Button Text
          </label>
          <input
            type="text"
            value={form.primaryCtaText}
            onChange={(e) =>
              setForm({ ...form, primaryCtaText: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Primary Button Link
          </label>
          <input
            type="text"
            value={form.primaryCtaHref}
            onChange={(e) =>
              setForm({ ...form, primaryCtaHref: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Secondary Button Text
          </label>
          <input
            type="text"
            value={form.secondaryCtaText}
            onChange={(e) =>
              setForm({ ...form, secondaryCtaText: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Secondary Button Link
          </label>
          <input
            type="text"
            value={form.secondaryCtaHref}
            onChange={(e) =>
              setForm({ ...form, secondaryCtaHref: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm font-semibold text-[#0A2342] cursor-pointer">
            <input
              type="checkbox"
              checked={form.showTrustIndicators}
              onChange={(e) =>
                setForm({ ...form, showTrustIndicators: e.target.checked })
              }
              className="h-4 w-4 accent-[#123B6D]"
            />
            Show Hero Trust Indicators
          </label>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                trustIndicators: [
                  ...form.trustIndicators,
                  { id: `t_${Date.now()}`, label: "New Metric", value: "100%" },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-[#F5F8FC] px-3 py-1.5 text-xs font-semibold text-[#123B6D] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> Add Indicator
          </button>
        </div>

        {form.trustIndicators.map((ind, idx) => (
          <div
            key={ind.id}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-slate-200 bg-[#F5F8FC] p-3"
          >
            <input
              type="text"
              value={ind.value}
              onChange={(e) => {
                const updated = [...form.trustIndicators];
                updated[idx] = { ...ind, value: e.target.value };
                setForm({ ...form, trustIndicators: updated });
              }}
              placeholder="Value (e.g. 100%)"
              className="sm:col-span-4 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={ind.label}
              onChange={(e) => {
                const updated = [...form.trustIndicators];
                updated[idx] = { ...ind, label: e.target.value };
                setForm({ ...form, trustIndicators: updated });
              }}
              placeholder="Label"
              className="sm:col-span-7 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  trustIndicators: form.trustIndicators.filter(
                    (_, i) => i !== idx
                  ),
                })
              }
              className="sm:col-span-1 flex justify-center text-red-600 hover:text-red-800 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function ContactSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [contactForm, setContactForm] = useState(settings.contact);
  const [budgetText, setBudgetText] = useState(
    settings.contact.budgetOptions.join("\n")
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setContactForm(settings.contact);
    setBudgetText(settings.contact.budgetOptions.join("\n"));
  }, [settings.contact]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    const nextContact = {
      ...contactForm,
      budgetOptions: budgetText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };
    try {
      await saveSiteSettingsSection("contact", nextContact);
      onUpdated({
        ...settings,
        contact: nextContact,
      });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save contact settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">Contact Settings</h2>
        <p className="text-sm text-[#64748B]">
          Configure the contact section heading, Google Maps embed, and contact
          form options.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Contact Heading
          </label>
          <input
            type="text"
            value={contactForm.heading}
            onChange={(e) =>
              setContactForm({ ...contactForm, heading: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Contact Subheading
          </label>
          <textarea
            rows={2}
            value={contactForm.subheading}
            onChange={(e) =>
              setContactForm({ ...contactForm, subheading: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
              Google Maps Embed URL
            </label>
            <input
              type="url"
              value={contactForm.googleMapsEmbedUrl}
              onChange={(e) =>
                setContactForm({
                  ...contactForm,
                  googleMapsEmbedUrl: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
              Google Maps Direct Link
            </label>
            <input
              type="url"
              value={contactForm.googleMapsLink}
              onChange={(e) =>
                setContactForm({
                  ...contactForm,
                  googleMapsLink: e.target.value,
                })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
            <input
              type="checkbox"
              checked={contactForm.enableLocationField}
              onChange={(e) =>
                setContactForm({
                  ...contactForm,
                  enableLocationField: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[#123B6D]"
            />
            Show Project Location field
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
            <input
              type="checkbox"
              checked={contactForm.enableBudgetField}
              onChange={(e) =>
                setContactForm({
                  ...contactForm,
                  enableBudgetField: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[#123B6D]"
            />
            Show Approximate Budget field
          </label>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Budget Dropdown Options (one per line)
          </label>
          <textarea
            rows={4}
            value={budgetText}
            onChange={(e) => setBudgetText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function FloatingSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [floatingForm, setFloatingForm] = useState(settings.floating);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setFloatingForm({
      ...settings.floating,
      extraOptions: settings.floating.extraOptions || [],
    });
  }, [settings.floating]);

  const extraOptions = floatingForm.extraOptions || [];

  const handleAddOption = () => {
    setFloatingForm({
      ...floatingForm,
      extraOptions: [
        ...extraOptions,
        {
          id: `flt_${Date.now()}`,
          label: "Instagram",
          url: "https://instagram.com/",
          platform: "instagram",
          enabled: true,
        },
      ],
    });
  };

  const moveOption = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= extraOptions.length) return;
    const updated = [...extraOptions];
    const tmp = updated[idx];
    updated[idx] = updated[target];
    updated[target] = tmp;
    setFloatingForm({ ...floatingForm, extraOptions: updated });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("floating", floatingForm);
      onUpdated({
        ...settings,
        floating: floatingForm,
      });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save floating contact settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">
          Floating Contact &amp; Social Menu
        </h2>
        <p className="text-sm text-[#64748B]">
          Manage the bottom-right floating button, WhatsApp, Quotation shortcut,
          and add dynamic social media links (Instagram, Facebook, LinkedIn,
          YouTube, Phone, etc.).
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-[#0A2342] cursor-pointer">
        <input
          type="checkbox"
          checked={floatingForm.enabled}
          onChange={(e) =>
            setFloatingForm({ ...floatingForm, enabled: e.target.checked })
          }
          className="h-4 w-4 accent-[#123B6D]"
        />
        Show Floating Contact Button on Website
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            WhatsApp Number (digits with country code)
          </label>
          <input
            type="text"
            value={floatingForm.whatsappNumber}
            onChange={(e) =>
              setFloatingForm({
                ...floatingForm,
                whatsappNumber: e.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            WhatsApp Option Label
          </label>
          <input
            type="text"
            value={floatingForm.whatsappOptionLabel}
            onChange={(e) =>
              setFloatingForm({
                ...floatingForm,
                whatsappOptionLabel: e.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Quotation Option Label
          </label>
          <input
            type="text"
            value={floatingForm.quotationOptionLabel}
            onChange={(e) =>
              setFloatingForm({
                ...floatingForm,
                quotationOptionLabel: e.target.value,
              })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Pre-filled WhatsApp Message
        </label>
        <textarea
          rows={2}
          value={floatingForm.whatsappMessage}
          onChange={(e) =>
            setFloatingForm({
              ...floatingForm,
              whatsappMessage: e.target.value,
            })
          }
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      {/* Dynamic Social Media & Custom Links */}
      <div className="border-t border-slate-200 pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#123B6D]">
              Social Media &amp; Extra Floating Links
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Add Instagram, Facebook, LinkedIn, YouTube, Phone, or any custom
              link to appear in the floating menu.
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddOption}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#123B6D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A2342] cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Social / Link
          </button>
        </div>

        {extraOptions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-[#F5F8FC] p-6 text-center text-xs text-[#64748B]">
            No extra social links added yet. Click &ldquo;Add Social /
            Link&rdquo; to add Instagram, Facebook, or other links.
          </div>
        ) : (
          <div className="space-y-3">
            {extraOptions.map((opt, idx) => (
              <div
                key={opt.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-xl border border-slate-200 bg-[#F5F8FC] p-3"
              >
                <CustomSelect
                  className="sm:col-span-3"
                  value={opt.platform}
                  onChange={(val) => {
                    const updated = [...extraOptions];
                    updated[idx] = {
                      ...opt,
                      platform: val as FloatingPlatform,
                    };
                    setFloatingForm({
                      ...floatingForm,
                      extraOptions: updated,
                    });
                  }}
                  options={[
                    { value: "instagram", label: "Instagram" },
                    { value: "facebook", label: "Facebook" },
                    { value: "linkedin", label: "LinkedIn" },
                    { value: "youtube", label: "YouTube" },
                    { value: "twitter", label: "X / Twitter" },
                    { value: "phone", label: "Phone Call" },
                    { value: "link", label: "Custom Link" },
                  ]}
                />

                <input
                  type="text"
                  value={opt.label}
                  onChange={(e) => {
                    const updated = [...extraOptions];
                    updated[idx] = { ...opt, label: e.target.value };
                    setFloatingForm({
                      ...floatingForm,
                      extraOptions: updated,
                    });
                  }}
                  placeholder="Button Label (e.g. Instagram)"
                  className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />

                <input
                  type="text"
                  value={opt.url}
                  onChange={(e) => {
                    const updated = [...extraOptions];
                    updated[idx] = { ...opt, url: e.target.value };
                    setFloatingForm({
                      ...floatingForm,
                      extraOptions: updated,
                    });
                  }}
                  placeholder="https://... or phone number"
                  className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />

                <label className="sm:col-span-1 flex items-center gap-1.5 text-xs font-semibold text-[#0A2342] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opt.enabled}
                    onChange={(e) => {
                      const updated = [...extraOptions];
                      updated[idx] = { ...opt, enabled: e.target.checked };
                      setFloatingForm({
                        ...floatingForm,
                        extraOptions: updated,
                      });
                    }}
                    className="h-4 w-4 accent-[#123B6D]"
                  />
                  On
                </label>

                <div className="sm:col-span-2 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOption(idx, -1)}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === extraOptions.length - 1}
                    onClick={() => moveOption(idx, 1)}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 disabled:opacity-30 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFloatingForm({
                        ...floatingForm,
                        extraOptions: extraOptions.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function FooterSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [form, setForm] = useState(settings.footer);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(settings.footer);
  }, [settings.footer]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("footer", form);
      onUpdated({ ...settings, footer: form });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save footer settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">Footer Management</h2>
        <p className="text-sm text-[#64748B]">
          Update footer description, copyright text, and legal policy
          content.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Footer Description
        </label>
        <textarea
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Copyright Text (use {"{year}"} for automatic current year)
        </label>
        <input
          type="text"
          value={form.copyrightText}
          onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Privacy Policy Text
        </label>
        <textarea
          rows={4}
          value={form.privacyPolicyText}
          onChange={(e) =>
            setForm({ ...form, privacyPolicyText: e.target.value })
          }
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Terms &amp; Conditions Text
        </label>
        <textarea
          rows={4}
          value={form.termsText}
          onChange={(e) => setForm({ ...form, termsText: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function SeoSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [form, setForm] = useState(settings.seo);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(settings.seo);
  }, [settings.seo]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("seo", form);
      onUpdated({ ...settings, seo: form });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save SEO settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">SEO Management</h2>
        <p className="text-sm text-[#64748B]">
          Configure page title, meta description, Open Graph image, and search
          indexing preferences.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Website Title
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Meta Description
        </label>
        <textarea
          rows={3}
          value={form.metaDescription}
          onChange={(e) =>
            setForm({ ...form, metaDescription: e.target.value })
          }
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <ImageUploadField
        label="Open Graph Share Image"
        value={form.ogImageUrl}
        folder="seo"
        onChange={(url) => setForm({ ...form, ogImageUrl: url })}
      />

      <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
        <input
          type="checkbox"
          checked={form.allowIndexing}
          onChange={(e) =>
            setForm({ ...form, allowIndexing: e.target.checked })
          }
          className="h-4 w-4 accent-[#123B6D]"
        />
        Allow search engine indexing
      </label>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}

export function EmailSettingsEditor() {
  const [form, setForm] = useState<EmailSettings>(DEFAULT_EMAIL_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getPrivateEmailSettings()
      .then((data) => setForm(data))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await Promise.all([
        savePrivateEmailSettings(form),
        // Save non-secret routing & auto-reply settings to siteSettings/email for server API route
        setDoc(
          doc(db, "siteSettings", "email"),
          {
            enabled: form.enabled,
            recipientEmail: form.recipientEmail,
            subjectPrefix: form.subjectPrefix,
            sendAutoReplyToClient: form.sendAutoReplyToClient,
            autoReplySubject: form.autoReplySubject,
            autoReplyMessage: form.autoReplyMessage,
          },
          { merge: true }
        ),
      ]);
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save email settings."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    setTestResult("");
    setError("");
    try {
      const res = await fetch("/api/send-enquiry-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isTest: true,
          fullName: "Test Client",
          phone: "+91 98765 43210",
          email: form.recipientEmail,
          interestedService: "Residential Construction",
          projectLocation: "Test Location",
          approximateBudget: "₹50 Lakhs – ₹1 Crore",
          message: "This is a test enquiry email from YK Builders Admin Panel.",
          testConfig: form,
        }),
      });
      const json = (await res.json()) as { sent?: boolean; reason?: string };
      if (json.sent) {
        setTestResult(
          `Test email sent successfully to ${form.recipientEmail}!`
        );
      } else {
        setError(json.reason || "Test email failed.");
      }
    } catch {
      setError("Failed to call /api/send-enquiry-email.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-[#64748B]">
        Loading email settings...
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">
          Email Notification Settings
        </h2>
        <p className="text-sm text-[#64748B]">
          Configure which email receives website enquiries and set up Gmail/SMTP
          delivery + automatic client confirmation replies.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm font-semibold text-[#0A2342] cursor-pointer">
        <input
          type="checkbox"
          checked={form.enabled}
          onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
          className="h-4 w-4 accent-[#123B6D]"
        />
        Enable Email Notifications on Enquiry Submission
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Recipient Email (Who receives enquiries) *
          </label>
          <input
            type="email"
            required
            value={form.recipientEmail}
            onChange={(e) =>
              setForm({ ...form, recipientEmail: e.target.value })
            }
            placeholder="ykbuildersofficial@gmail.com"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Email Subject Prefix
          </label>
          <input
            type="text"
            value={form.subjectPrefix}
            onChange={(e) =>
              setForm({ ...form, subjectPrefix: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#123B6D]">
          SMTP / Gmail Configuration
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
              SMTP Host
            </label>
            <input
              type="text"
              value={form.smtpHost}
              onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
              SMTP Port (465 for SSL, 587 for TLS)
            </label>
            <input
              type="number"
              value={form.smtpPort}
              onChange={(e) =>
                setForm({ ...form, smtpPort: Number(e.target.value) || 465 })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
              Sender Gmail / SMTP Username
            </label>
            <input
              type="email"
              value={form.smtpUser}
              onChange={(e) => setForm({ ...form, smtpUser: e.target.value })}
              placeholder="ykbuildersofficial@gmail.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
              Gmail App Password (16 characters)
            </label>
            <input
              type="password"
              value={form.smtpAppPassword}
              onChange={(e) =>
                setForm({ ...form, smtpAppPassword: e.target.value })
              }
              placeholder="xxxx xxxx xxxx xxxx"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <strong>Important for Production (Vercel / Hosting):</strong> For
          public visitor form submissions to send emails automatically without
          exposing your App Password, also set{" "}
          <code className="font-mono font-semibold">SMTP_USER</code> and{" "}
          <code className="font-mono font-semibold">SMTP_PASS</code> in your{" "}
          <code className="font-mono">.env.local</code> and hosting Environment
          Variables. Use <strong>Send Test Email</strong> below to verify your
          credentials right away.
        </div>
      </div>

      <div className="border-t border-slate-200 pt-5 space-y-4">
        <label className="flex items-center gap-2 text-sm font-semibold text-[#0A2342] cursor-pointer">
          <input
            type="checkbox"
            checked={form.sendAutoReplyToClient}
            onChange={(e) =>
              setForm({ ...form, sendAutoReplyToClient: e.target.checked })
            }
            className="h-4 w-4 accent-[#123B6D]"
          />
          Send automatic confirmation email to the client
        </label>

        {form.sendAutoReplyToClient && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
                Auto-Reply Subject
              </label>
              <input
                type="text"
                value={form.autoReplySubject}
                onChange={(e) =>
                  setForm({ ...form, autoReplySubject: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
                Auto-Reply Message
              </label>
              <textarea
                rows={3}
                value={form.autoReplyMessage}
                onChange={(e) =>
                  setForm({ ...form, autoReplyMessage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {testResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {testResult}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
        <div className="text-xs">
          {saved && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
              <Check className="h-4 w-4" /> Email settings saved
            </span>
          )}
          {error && <span className="font-semibold text-red-600">{error}</span>}
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={testing || !form.smtpUser || !form.smtpAppPassword}
            onClick={handleTestEmail}
            className="rounded-xl border border-[#123B6D] px-4 py-2.5 text-sm font-semibold text-[#123B6D] hover:bg-[#F5F8FC] disabled:opacity-50 cursor-pointer"
          >
            {testing ? "Sending Test..." : "Send Test Email"}
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0A2342] disabled:opacity-60 cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Email Settings
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

export function AboutSettingsEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [form, setForm] = useState(settings.about);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(settings.about);
  }, [settings.about]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("about", form);
      onUpdated({ ...settings, about: form });
      setSaved(true);
    } catch (err: unknown) {
      setError(
        (err as { message?: string })?.message ||
          "Failed to save About Us settings."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
    >
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">
          About Us &amp; Founder Page (/about)
        </h2>
        <p className="text-sm text-[#64748B]">
          Manage the company summary, founder portrait &amp; biography, and
          vision/mission displayed on the /about page.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Eyebrow Text
          </label>
          <input
            type="text"
            value={form.eyebrow}
            onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Page Heading
          </label>
          <input
            type="text"
            value={form.heading}
            onChange={(e) => setForm({ ...form, heading: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Company Summary
        </label>
        <textarea
          rows={3}
          value={form.companySummary}
          onChange={(e) =>
            setForm({ ...form, companySummary: e.target.value })
          }
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Founder Name
          </label>
          <input
            type="text"
            value={form.founderName}
            onChange={(e) => setForm({ ...form, founderName: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
            Founder Role / Title
          </label>
          <input
            type="text"
            value={form.founderRole}
            onChange={(e) => setForm({ ...form, founderRole: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 text-xs text-[#64748B]">
        <strong className="text-[#0A2342]">Founder Portrait Image:</strong>{" "}
        Served statically from <code className="font-mono">/founder.jpg</code>{" "}
        (vertical 3:4 portrait) for instant loading. Replace{" "}
        <code className="font-mono">public/founder.jpg</code> in the repository
        anytime to update it.
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-1.5">
          Founder Biography
        </label>
        <textarea
          rows={4}
          value={form.founderBio}
          onChange={(e) => setForm({ ...form, founderBio: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342]">
            Vision Title &amp; Text
          </label>
          <input
            type="text"
            value={form.visionTitle}
            onChange={(e) => setForm({ ...form, visionTitle: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={form.visionText}
            onChange={(e) => setForm({ ...form, visionText: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342]">
            Mission Title &amp; Text
          </label>
          <input
            type="text"
            value={form.missionTitle}
            onChange={(e) =>
              setForm({ ...form, missionTitle: e.target.value })
            }
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={form.missionText}
            onChange={(e) => setForm({ ...form, missionText: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
        </div>
      </div>

      <SaveBanner saving={saving} saved={saved} error={error} />
    </form>
  );
}
