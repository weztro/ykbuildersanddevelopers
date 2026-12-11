"use client";

import React, { useState } from "react";
import { Check, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { saveSiteSettingsSection } from "@/lib/firestore-service";
import { ImageUploadField } from "./ImageUploadField";
import type { AllSiteSettings } from "@/types/cms";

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("general", form);
      onUpdated({ ...settings, general: form });
      setSaved(true);
    } catch {
      setError("Failed to save general settings.");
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

      <ImageUploadField
        label="Company Logo"
        value={form.logoUrl}
        folder="branding"
        onChange={(url) => setForm({ ...form, logoUrl: url })}
        helperText="Upload your official PNG/SVG logo. Replaces the default monogram across header, footer, and admin."
      />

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("header", form);
      onUpdated({ ...settings, header: form });
      setSaved(true);
    } catch {
      setError("Failed to save header settings.");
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
        <h2 className="text-xl font-bold text-[#0A2342]">Header Settings</h2>
        <p className="text-sm text-[#64748B]">
          Customize navigation labels, visibility, and the primary CTA button.
        </p>
      </div>

      <div className="space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#0A2342]">
          Navigation Links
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
              className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
              className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("hero", form);
      onUpdated({ ...settings, hero: form });
      setSaved(true);
    } catch {
      setError("Failed to save hero settings.");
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

      <ImageUploadField
        label="Hero Background Image"
        value={form.backgroundImageUrl}
        folder="hero"
        onChange={(url) => setForm({ ...form, backgroundImageUrl: url })}
      />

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

export function ContactAndFloatingEditor({
  settings,
  onUpdated,
}: SettingsEditorProps) {
  const [contactForm, setContactForm] = useState(settings.contact);
  const [floatingForm, setFloatingForm] = useState(settings.floating);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await Promise.all([
        saveSiteSettingsSection("contact", contactForm),
        saveSiteSettingsSection("floating", floatingForm),
      ]);
      onUpdated({
        ...settings,
        contact: contactForm,
        floating: floatingForm,
      });
      setSaved(true);
    } catch {
      setError("Failed to save contact & floating settings.");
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
          Contact &amp; Floating Button Settings
        </h2>
        <p className="text-sm text-[#64748B]">
          Configure the contact section, Google Maps embed, form options, and
          the floating WhatsApp &amp; Quotation menu.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#123B6D]">
          Contact Section
        </h3>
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
      </div>

      <div className="border-t border-slate-200 pt-6 space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#123B6D]">
          Floating WhatsApp &amp; Quotation Button
        </h3>
        <label className="flex items-center gap-2 text-sm font-medium text-[#0A2342] cursor-pointer">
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("footer", form);
      onUpdated({ ...settings, footer: form });
      setSaved(true);
    } catch {
      setError("Failed to save footer settings.");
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      await saveSiteSettingsSection("seo", form);
      onUpdated({ ...settings, seo: form });
      setSaved(true);
    } catch {
      setError("Failed to save SEO settings.");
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
