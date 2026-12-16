"use client";

import React, { useCallback, useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import {
  Award,
  Briefcase,
  Building2,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  Navigation,
  Package,
  PhoneCall,
  Settings,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import {
  getAdminCollection,
  getDefaultPublicData,
  getEnquiries,
  getSiteSettings,
  getSiteVisitors,
  seedDefaultContentToFirestore,
} from "@/lib/firestore-service";
import { BrandLogo } from "@/components/shared/BrandLogo";
import {
  AboutSettingsEditor,
  ContactSettingsEditor,
  EmailSettingsEditor,
  FloatingSettingsEditor,
  FooterSettingsEditor,
  GeneralSettingsEditor,
  HeaderSettingsEditor,
  HeroSettingsEditor,
  SeoSettingsEditor,
} from "./SiteSettingsEditors";
import {
  PackagesManager,
  ProcessManager,
  ProjectsManager,
  ServicesManager,
  TestimonialsManager,
  WhyChooseUsManager,
} from "./CollectionEditors";
import { EnquiriesManager } from "./EnquiriesManager";
import { VisitorsDashboard } from "./VisitorsDashboard";
import type {
  AllSiteSettings,
  EnquiryItem,
  PackageItem,
  ProcessStepItem,
  ProjectItem,
  ServiceItem,
  SiteVisitorItem,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/types/cms";

type AdminTab =
  | "overview"
  | "enquiries"
  | "visitors"
  | "header"
  | "hero"
  | "services"
  | "packages"
  | "projects"
  | "why"
  | "process"
  | "testimonials"
  | "about"
  | "contact"
  | "email"
  | "floating"
  | "footer"
  | "seo"
  | "general";

const SUPER_ADMIN_EMAILS = [
  "weztrotech@gmail.com",
  "ykbuildersofficial@gmail.com",
];

// Ordered to match Dashboard/Analytics first, then exact top-to-bottom website sections
const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  superAdminOnly?: boolean;
}> = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "Enquiries", icon: Mail },
  { id: "visitors", label: "Site Visitors", icon: Users },
  { id: "header", label: "Header Settings", icon: Navigation, superAdminOnly: true },
  { id: "hero", label: "Hero Section", icon: ImageIcon },
  { id: "services", label: "Services", icon: Briefcase },
  { id: "packages", label: "Packages", icon: Package },
  { id: "projects", label: "Projects", icon: Building2 },
  { id: "why", label: "Why Choose Us & Stats", icon: Award },
  { id: "process", label: "Process Steps", icon: ListChecks },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "about", label: "About Us & Founder", icon: UserCheck },
  { id: "contact", label: "Contact Settings", icon: PhoneCall },
  { id: "email", label: "Email Notifications", icon: Mail },
  { id: "floating", label: "Floating Contact", icon: MessageCircle },
  { id: "footer", label: "Footer", icon: FileText, superAdminOnly: true },
  { id: "seo", label: "SEO Settings", icon: Globe, superAdminOnly: true },
  { id: "general", label: "General & Branding", icon: Settings, superAdminOnly: true },
];

export function AdminDashboard({
  adminEmail,
  onLoggedOut,
}: {
  adminEmail: string;
  onLoggedOut: () => void;
}) {
  const defaults = getDefaultPublicData();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [settings, setSettings] = useState<AllSiteSettings>(defaults.settings);
  const [services, setServices] = useState<ServiceItem[]>(defaults.services);
  const [packages, setPackages] = useState<PackageItem[]>(defaults.packages);
  const [projects, setProjects] = useState<ProjectItem[]>(defaults.projects);
  const [whyItems, setWhyItems] = useState<WhyChooseUsItem[]>(
    defaults.whyChooseUs
  );
  const [processSteps, setProcessSteps] = useState<ProcessStepItem[]>(
    defaults.processSteps
  );
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(
    defaults.testimonials
  );
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [visitors, setVisitors] = useState<SiteVisitorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [
        siteSettings,
        srv,
        pkg,
        proj,
        why,
        proc,
        testi,
        enq,
        vis,
      ] = await Promise.all([
        getSiteSettings(),
        getAdminCollection<ServiceItem>("services").catch(() => []),
        getAdminCollection<PackageItem>("packages").catch(() => []),
        getAdminCollection<ProjectItem>("projects").catch(() => []),
        getAdminCollection<WhyChooseUsItem>("whyChooseUs").catch(() => []),
        getAdminCollection<ProcessStepItem>("processSteps").catch(() => []),
        getAdminCollection<TestimonialItem>("testimonials").catch(() => []),
        getEnquiries().catch(() => []),
        getSiteVisitors().catch(() => []),
      ]);

      setSettings(siteSettings);
      if (srv.length) setServices(srv);
      if (pkg.length) setPackages(pkg);
      if (proj.length) setProjects(proj);
      if (why.length) setWhyItems(why);
      if (proc.length) setProcessSteps(proc);
      if (testi.length) setTestimonials(testi);
      setEnquiries(enq);
      setVisitors(vis);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    setSeedMessage("");
    try {
      await seedDefaultContentToFirestore();
      await loadAll();
      setSeedMessage(
        "Default website content has been initialized in Firestore."
      );
    } catch {
      setSeedMessage(
        "Could not initialize Firestore. Check your Firestore Security Rules and admin allowlist."
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onLoggedOut();
  };

  const isSuperAdmin = SUPER_ADMIN_EMAILS.includes(
    adminEmail.trim().toLowerCase()
  );
  const visibleNavItems = NAV_ITEMS.filter(
    (item) => !item.superAdminOnly || isSuperAdmin
  );

  const publishedProjectsCount = projects.filter((p) => p.published).length;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0A2342] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <BrandLogo
          logoUrl={settings.general.logoUrl}
          companyName={settings.general.companyName}
          variant="light"
          compact
        />
        <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
          Admin CMS
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setDrawerOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.id === "enquiries" && enquiries.length > 0 && (
                <span className="ml-auto rounded-full bg-[#D4AF37] px-2 py-0.5 text-[10px] font-bold text-[#0A2342]">
                  {enquiries.filter((e) => e.status === "New").length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <div className="truncate text-xs text-slate-400">{adminEmail}</div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600/80 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F8FC]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          onClick={() => setDrawerOpen(false)}
        >
          <div className="fixed inset-0 bg-black/50" />
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-72 max-w-[85vw] h-full"
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 z-20 rounded-lg p-1.5 text-white hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-8 py-3.5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#0A2342]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-[#0A2342]">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F5F8FC] px-3.5 py-2 text-xs font-semibold text-[#123B6D] hover:bg-[#123B6D] hover:text-white transition-colors"
          >
            View Live Website
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-28 animate-pulse rounded-2xl bg-slate-200"
                />
              ))}
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <div className="space-y-8">
                  {/* KPI Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Site Visitors
                      </div>
                      <div className="mt-2 text-3xl font-extrabold text-[#123B6D]">
                        {visitors.length}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Published Projects
                      </div>
                      <div className="mt-2 text-3xl font-extrabold text-[#0A2342]">
                        {publishedProjectsCount}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Total Enquiries
                      </div>
                      <div className="mt-2 text-3xl font-extrabold text-[#123B6D]">
                        {enquiries.length}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Active Services
                      </div>
                      <div className="mt-2 text-3xl font-extrabold text-[#0A2342]">
                        {services.filter((s) => s.enabled).length}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                        Testimonials
                      </div>
                      <div className="mt-2 text-3xl font-extrabold text-[#0A2342]">
                        {testimonials.filter((t) => t.published).length}
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions & Firestore Seed */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-[#0A2342] flex items-center gap-2">
                        <Database className="h-5 w-5 text-[#123B6D]" />
                        Firestore Content Setup
                      </h2>
                      <p className="text-sm text-[#64748B] mt-1">
                        First time setting up? Initialize Firestore with the
                        default services, packages, process steps, and site
                        settings so you can customize everything immediately.
                      </p>
                      {seedMessage && (
                        <p className="mt-2 text-xs font-semibold text-emerald-700">
                          {seedMessage}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedDefaults}
                      className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-[#123B6D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0A2342] disabled:opacity-60 cursor-pointer"
                    >
                      <Layers className="h-4 w-4" />
                      {seeding ? "Initializing..." : "Initialize Default Content"}
                    </button>
                  </div>

                  {/* Quick Navigation Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {(
                      [
                        ["enquiries", "Manage Enquiries"],
                        ["projects", "Add / Edit Projects"],
                        ["packages", "Edit Packages"],
                        isSuperAdmin
                          ? ["general", "Company & Branding"]
                          : ["services", "Manage Services"],
                      ] as Array<[AdminTab, string]>
                    ).map(([tab, label]) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className="rounded-2xl border border-slate-200 bg-white p-4 text-left text-sm font-bold text-[#0A2342] shadow-sm hover:border-[#123B6D] hover:text-[#123B6D] transition-colors cursor-pointer"
                      >
                        {label} →
                      </button>
                    ))}
                  </div>

                  {/* Recent Enquiries */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold text-[#0A2342]">
                        Recent Enquiries
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("enquiries")}
                        className="text-xs font-semibold text-[#123B6D] hover:underline cursor-pointer"
                      >
                        View All →
                      </button>
                    </div>
                    {enquiries.length === 0 ? (
                      <p className="text-sm text-[#64748B]">
                        No enquiries submitted yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {enquiries.slice(0, 5).map((enq) => (
                          <div
                            key={enq.id}
                            className="py-3 flex items-center justify-between gap-4"
                          >
                            <div>
                              <div className="text-sm font-bold text-[#0A2342]">
                                {enq.fullName}
                              </div>
                              <div className="text-xs text-[#64748B]">
                                {enq.interestedService} • {enq.phone}
                              </div>
                            </div>
                            <span className="rounded-full bg-[#F5F8FC] px-3 py-1 text-xs font-semibold text-[#123B6D]">
                              {enq.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "enquiries" && (
                <EnquiriesManager
                  enquiries={enquiries}
                  onChange={setEnquiries}
                />
              )}
              {activeTab === "visitors" && (
                <VisitorsDashboard visitors={visitors} />
              )}
              {activeTab === "general" && isSuperAdmin && (
                <GeneralSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "header" && isSuperAdmin && (
                <HeaderSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "hero" && (
                <HeroSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "services" && (
                <ServicesManager items={services} onChange={setServices} />
              )}
              {activeTab === "packages" && (
                <PackagesManager items={packages} onChange={setPackages} />
              )}
              {activeTab === "projects" && (
                <ProjectsManager items={projects} onChange={setProjects} />
              )}
              {activeTab === "why" && (
                <WhyChooseUsManager
                  items={whyItems}
                  onChange={setWhyItems}
                  settings={settings}
                  onSettingsUpdated={setSettings}
                />
              )}
              {activeTab === "process" && (
                <ProcessManager
                  items={processSteps}
                  onChange={setProcessSteps}
                />
              )}
              {activeTab === "testimonials" && (
                <TestimonialsManager
                  items={testimonials}
                  onChange={setTestimonials}
                />
              )}
              {activeTab === "about" && (
                <AboutSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "contact" && (
                <ContactSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "email" && <EmailSettingsEditor />}
              {activeTab === "floating" && (
                <FloatingSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "footer" && isSuperAdmin && (
                <FooterSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
              {activeTab === "seo" && isSuperAdmin && (
                <SeoSettingsEditor
                  settings={settings}
                  onUpdated={setSettings}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
