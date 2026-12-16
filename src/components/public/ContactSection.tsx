"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { submitEnquiry } from "@/lib/firestore-service";
import type {
  ContactSettings,
  GeneralSettings,
  ServiceItem,
} from "@/types/cms";

interface ContactSectionProps {
  general: GeneralSettings;
  contact: ContactSettings;
  services: ServiceItem[];
  preselectedSubject?: string;
}

export function ContactSection({
  general,
  contact,
  services,
  preselectedSubject,
}: ContactSectionProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [interestedService, setInterestedService] = useState("");
  const [projectLocation, setProjectLocation] = useState("");
  const [approximateBudget, setApproximateBudget] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (preselectedSubject) {
      const matchedService = services.find(
        (s) => s.title.toLowerCase() === preselectedSubject.toLowerCase()
      );
      if (matchedService) {
        setInterestedService(matchedService.title);
      } else {
        setMessage((prev) =>
          prev
            ? prev
            : `I would like to enquire about: ${preselectedSubject}`
        );
      }
    }
  }, [preselectedSubject, services]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    // Honeypot spam check
    if (honeypot.trim() !== "") {
      setSuccessMsg(
        "Thank you! Your enquiry has been received. Our team will contact you shortly."
      );
      return;
    }

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (phone.trim().length < 7) {
      setErrorMsg("Please enter a valid phone number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!interestedService) {
      setErrorMsg("Please select an interested service.");
      return;
    }

    // Duplicate submission protection within 60s
    const submissionHash = `${phone.trim()}_${email.trim()}_${interestedService}`;
    if (typeof window !== "undefined") {
      const lastSubmit = sessionStorage.getItem("yk_last_enquiry");
      if (lastSubmit) {
        try {
          const parsed = JSON.parse(lastSubmit) as {
            hash: string;
            at: number;
          };
          if (
            parsed.hash === submissionHash &&
            Date.now() - parsed.at < 60_000
          ) {
            setErrorMsg(
              "You already submitted this enquiry a moment ago. Our team has received it."
            );
            return;
          }
        } catch {
          // ignore
        }
      }
    }

    setSubmitting(true);
    try {
      await submitEnquiry({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        interestedService,
        projectLocation: projectLocation.trim(),
        approximateBudget: approximateBudget || "Not specified",
        message: message.trim(),
        source: "Website Contact Form",
      });

      // Trigger server-side email notification (non-blocking if SMTP not yet configured)
      fetch("/api/send-enquiry-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          interestedService,
          projectLocation: projectLocation.trim(),
          approximateBudget: approximateBudget || "Not specified",
          message: message.trim(),
        }),
      }).catch(() => {});

      if (typeof window !== "undefined") {
        sessionStorage.setItem(
          "yk_last_enquiry",
          JSON.stringify({ hash: submissionHash, at: Date.now() })
        );
      }

      setSuccessMsg(
        "Thank you for reaching out! Your enquiry has been submitted successfully. Our engineering team will contact you within one business day."
      );
      setFullName("");
      setPhone("");
      setEmail("");
      setInterestedService("");
      setProjectLocation("");
      setApproximateBudget("");
      setMessage("");
    } catch {
      setErrorMsg(
        "We could not submit your enquiry right now. Please try again or reach us directly via WhatsApp or phone."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappClean = general.whatsappNumber.replace(/[^0-9]/g, "");

  return (
    <section id="contact" className="py-20 lg:py-28 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-[#123B6D]">
            Get In Touch
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2342]">
            {contact.heading}
          </h2>
          <p className="mt-4 text-base text-[#64748B] leading-relaxed">
            {contact.subheading}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Contact Details & Map */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="rounded-2xl bg-[#0A2342] p-7 sm:p-8 text-white shadow-xl">
              <h3 className="text-xl font-bold text-white">
                Contact Information
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Speak directly with our project consultation desk.
              </p>

              <div className="mt-7 space-y-5 text-sm">
                <a
                  href={`tel:${general.phone.replace(/\s+/g, "")}`}
                  className="flex items-start gap-4 text-slate-200 hover:text-[#D4AF37] transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#D4AF37]">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Phone
                    </div>
                    <div className="font-semibold text-white">
                      {general.phone}
                    </div>
                  </div>
                </a>

                <a
                  href={`https://wa.me/${whatsappClean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 text-slate-200 hover:text-[#D4AF37] transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#D4AF37]">
                    <MessageCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      WhatsApp
                    </div>
                    <div className="font-semibold text-white">
                      +{whatsappClean}
                    </div>
                  </div>
                </a>

                <a
                  href={`mailto:${general.email}`}
                  className="flex items-start gap-4 text-slate-200 hover:text-[#D4AF37] transition-colors"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#D4AF37]">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Email
                    </div>
                    <div className="font-semibold text-white">
                      {general.email}
                    </div>
                  </div>
                </a>

                <div className="flex items-start gap-4 text-slate-200">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#D4AF37]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Office Address
                    </div>
                    <div className="font-medium text-white leading-relaxed">
                      {general.address}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4 text-slate-200">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#D4AF37]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Business Hours
                    </div>
                    <div className="font-medium text-white">
                      {general.businessHours}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {contact.googleMapsEmbedUrl && (
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <div className="h-60 w-full">
                  <iframe
                    title="YK Builders & Developers Office Location"
                    src={contact.googleMapsEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                {contact.googleMapsLink && (
                  <a
                    href={contact.googleMapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 border-t border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#123B6D] hover:bg-[#F5F8FC]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    Open in Google Maps
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Quotation & Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7 rounded-2xl border border-slate-200 bg-[#F5F8FC] p-7 sm:p-10 shadow-sm"
          >
            <h3 className="text-2xl font-bold text-[#0A2342]">
              Request a Free Consultation &amp; Quote
            </h3>
            <p className="mt-1.5 text-sm text-[#64748B]">
              Fill out the form below and our team will prepare a tailored
              project consultation.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
              {/* Honeypot anti-spam field */}
              <input
                type="text"
                name="website_url"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="enquiry-full-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                  >
                    Full Name *
                  </label>
                  <input
                    id="enquiry-full-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="enquiry-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                  >
                    Email Address *
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enquiry-service"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                  >
                    Interested Service *
                  </label>
                  <select
                    id="enquiry-service"
                    required
                    value={interestedService}
                    onChange={(e) => setInterestedService(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                  >
                    <option value="">Select a service</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                    <option value="Turnkey Construction Package">
                      Turnkey Construction Package
                    </option>
                    <option value="Other / General Consultation">
                      Other / General Consultation
                    </option>
                  </select>
                </div>
              </div>

              {(contact.enableLocationField || contact.enableBudgetField) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {contact.enableLocationField && (
                    <div>
                      <label
                        htmlFor="enquiry-location"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                      >
                        Project Location
                      </label>
                      <input
                        id="enquiry-location"
                        type="text"
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        placeholder="City / Area / Plot location"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                      />
                    </div>
                  )}

                  {contact.enableBudgetField && (
                    <div>
                      <label
                        htmlFor="enquiry-budget"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                      >
                        Approximate Budget
                      </label>
                      <select
                        id="enquiry-budget"
                        value={approximateBudget}
                        onChange={(e) => setApproximateBudget(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                      >
                        <option value="">Select budget range</option>
                        {contact.budgetOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="enquiry-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
                >
                  Project Details / Message
                </label>
                <textarea
                  id="enquiry-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your plot size, number of floors, preferred package, or timeline..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B6D] px-6 py-4 text-sm font-semibold text-white shadow-md transition-all hover:bg-[#0A2342] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting Enquiry...
                  </>
                ) : (
                  <>
                    Submit Enquiry
                    <Send className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
