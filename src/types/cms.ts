export type EnquiryStatus = "New" | "Contacted" | "In Progress" | "Completed";

export interface NavLinkItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

export interface GeneralSettings {
  companyName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  description: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  businessHours: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    linkedin: string;
    youtube: string;
  };
}

export interface HeaderSettings {
  navLinks: NavLinkItem[];
  ctaText: string;
  ctaHref: string;
}

export interface HeroStat {
  id: string;
  label: string;
  value: string;
}

export interface HeroSettings {
  eyebrow: string;
  headline: string;
  description: string;
  backgroundImageUrl: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
  showTrustIndicators: boolean;
  trustIndicators: HeroStat[];
}

export interface CompanyStatItem {
  id: string;
  label: string;
  value: string;
  suffix?: string;
}

export interface StatsSettings {
  showStats: boolean;
  note: string;
  items: CompanyStatItem[];
}

export interface ContactSettings {
  heading: string;
  subheading: string;
  googleMapsEmbedUrl: string;
  googleMapsLink: string;
  budgetOptions: string[];
  enableBudgetField: boolean;
  enableLocationField: boolean;
}

export type FloatingPlatform =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube"
  | "twitter"
  | "phone"
  | "link";

export interface FloatingMenuOption {
  id: string;
  label: string;
  url: string;
  platform: FloatingPlatform;
  enabled: boolean;
}

export interface FloatingContactSettings {
  enabled: boolean;
  whatsappNumber: string;
  whatsappMessage: string;
  whatsappOptionLabel: string;
  quotationOptionLabel: string;
  extraOptions?: FloatingMenuOption[];
}

export interface FooterSettings {
  description: string;
  copyrightText: string;
  privacyPolicyText: string;
  termsText: string;
  showNewsletterOrCta: boolean;
}

export interface SeoSettings {
  title: string;
  metaDescription: string;
  ogImageUrl: string;
  allowIndexing: boolean;
}

export interface AboutSettings {
  eyebrow: string;
  heading: string;
  companySummary: string;
  founderName: string;
  founderRole: string;
  founderImageUrl: string;
  founderBio: string;
  visionTitle: string;
  visionText: string;
  missionTitle: string;
  missionText: string;
}

export interface EmailSettings {
  enabled: boolean;
  recipientEmail: string;
  subjectPrefix: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpAppPassword: string;
  sendAutoReplyToClient: boolean;
  autoReplySubject: string;
  autoReplyMessage: string;
}

export interface AllSiteSettings {
  general: GeneralSettings;
  header: HeaderSettings;
  hero: HeroSettings;
  stats: StatsSettings;
  contact: ContactSettings;
  floating: FloatingContactSettings;
  footer: FooterSettings;
  seo: SeoSettings;
  about: AboutSettings;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  imageUrl?: string;
  order: number;
  enabled: boolean;
}

export interface PackageItem {
  id: string;
  name: string;
  price: string;
  priceUnit: string;
  showPrice: boolean;
  description: string;
  features: string[];
  popular: boolean;
  popularBadgeText: string;
  ctaText: string;
  order: number;
  enabled: boolean;
}

export type ProjectCategory =
  | "Residential"
  | "Commercial"
  | "Villas"
  | "Apartments"
  | "Interior Projects";

export type ProjectStatus = "Completed" | "Ongoing";

export interface ProjectItem {
  id: string;
  title: string;
  location: string;
  category: ProjectCategory | string;
  status: ProjectStatus;
  description: string;
  images: string[];
  completionYear: string;
  areaOrSpecs?: string;
  order: number;
  published: boolean;
}

export interface WhyChooseUsItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  order: number;
  enabled: boolean;
}

export interface ProcessStepItem {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  order: number;
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  designationOrProject: string;
  text: string;
  imageUrl?: string;
  rating: number;
  order: number;
  published: boolean;
  isDemo?: boolean;
}

export interface EnquiryItem {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  interestedService: string;
  projectLocation: string;
  approximateBudget: string;
  message: string;
  status: EnquiryStatus;
  source?: string;
  createdAt: number;
}

export interface SiteVisitorItem {
  id: string;
  page: string;
  device: "Mobile" | "Tablet" | "Desktop";
  browser: string;
  referrer: string;
  dateKey: string;
  createdAt: number;
}
