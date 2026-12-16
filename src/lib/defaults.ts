import { createArchitecturalSvgBase64 } from "./attachments";
import type {
  AllSiteSettings,
  EmailSettings,
  PackageItem,
  ProcessStepItem,
  ProjectItem,
  ServiceItem,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/types/cms";

export const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  enabled: true,
  recipientEmail: "ykbuildersofficial@gmail.com",
  subjectPrefix: "[YK Builders Enquiry]",
  smtpHost: "smtp.gmail.com",
  smtpPort: 465,
  smtpUser: "ykbuildersofficial@gmail.com",
  smtpAppPassword: "",
  sendAutoReplyToClient: true,
  autoReplySubject: "We received your enquiry — YK Builders & Developers",
  autoReplyMessage:
    "Thank you for contacting YK Builders & Developers. Our engineering and consultation team has received your project enquiry and will get back to you within one business day.",
};

export const DEFAULT_SITE_SETTINGS: AllSiteSettings = {
  general: {
    companyName: "YK Builders & Developers",
    tagline: "Building Your Vision. Creating Your Future.",
    logoUrl: "",
    faviconUrl: "",
    description:
      "A trusted construction and architectural design company committed to structural excellence, transparent pricing, and enduring craftsmanship.",
    phone: "+91 98765 43210",
    whatsappNumber: "919876543210",
    email: "info@ykbuilders.com",
    address: "Suite 402, Meridian Business Plaza, MG Road, Bengaluru 560001",
    businessHours: "Mon – Sat: 9:00 AM – 6:30 PM",
    socialLinks: {
      facebook: "https://facebook.com",
      instagram: "https://instagram.com",
      linkedin: "https://linkedin.com",
      youtube: "https://youtube.com",
    },
  },
  header: {
    navLinks: [
      { id: "home", label: "Home", href: "#home", visible: true },
      { id: "services", label: "Services", href: "#services", visible: true },
      { id: "packages", label: "Packages", href: "#packages", visible: true },
      { id: "projects", label: "Projects", href: "#projects", visible: true },
      { id: "about", label: "About Us", href: "/about", visible: true },
      { id: "contact", label: "Contact", href: "#contact", visible: true },
    ],
    ctaText: "Get a Quote",
    ctaHref: "#contact",
  },
  hero: {
    eyebrow: "BUILDING YOUR FUTURE",
    headline: "Building Your Vision. Creating Your Future.",
    description:
      "From thoughtfully designed homes to exceptional construction projects, YK Builders & Developers brings your dream spaces to life with quality, precision, and trust.",
    backgroundImageUrl: createArchitecturalSvgBase64(
      "YK Builders & Developers",
      "BUILDING YOUR VISION"
    ),
    primaryCtaText: "Explore Our Projects",
    primaryCtaHref: "#projects",
    secondaryCtaText: "Get a Free Quote",
    secondaryCtaHref: "#contact",
    showTrustIndicators: true,
    trustIndicators: [
      { id: "t1", label: "End-to-End Turnkey Delivery", value: "100%" },
      { id: "t2", label: "Certified Structural Quality", value: "ISO Grade" },
      { id: "t3", label: "Transparent Milestone Billing", value: "Zero Hidden Costs" },
    ],
  },
  stats: {
    showStats: true,
    note: "Verified company metrics — editable in Admin Panel",
    items: [
      { id: "s1", label: "Years of Experience", value: "12+", suffix: "Years" },
      { id: "s2", label: "Projects Completed", value: "85+", suffix: "Delivered" },
      { id: "s3", label: "Happy Customers", value: "240+", suffix: "Families" },
      { id: "s4", label: "Ongoing Projects", value: "14", suffix: "Active Sites" },
    ],
  },
  contact: {
    heading: "Start Your Project With Confidence",
    subheading:
      "Share your plot details, project goals, or renovation requirements. Our engineering and consultation team will respond within one business day.",
    googleMapsEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.9854150953766!2d77.60420097507651!3d12.97278208734267!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1670c9b44e6d%3A0xf8dfc3e8517e4fe0!2sMahatma%20Gandhi%20Rd%2C%20Bengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
    googleMapsLink: "https://maps.google.com/?q=MG+Road+Bengaluru",
    budgetOptions: [
      "Under ₹25 Lakhs",
      "₹25 Lakhs – ₹50 Lakhs",
      "₹50 Lakhs – ₹1 Crore",
      "₹1 Crore – ₹2.5 Crore",
      "Above ₹2.5 Crore",
      "Custom / To Be Discussed",
    ],
    enableBudgetField: true,
    enableLocationField: true,
  },
  floating: {
    enabled: true,
    whatsappNumber: "919876543210",
    whatsappMessage:
      "Hello YK Builders & Developers, I would like to know more about your construction services.",
    whatsappOptionLabel: "WhatsApp Contact",
    quotationOptionLabel: "Request a Quotation",
    extraOptions: [],
  },
  footer: {
    description:
      "YK Builders & Developers delivers residential, commercial, and bespoke architectural spaces built on integrity, engineering rigor, and timeless design.",
    copyrightText: "© {year} YK Builders & Developers. All rights reserved.",
    privacyPolicyText:
      "YK Builders & Developers respects your privacy. Information submitted through our quotation and contact forms is used solely to evaluate your construction requirements and communicate with you regarding your project. We never sell or share client details with third parties.",
    termsText:
      "All project estimates, architectural concepts, and construction timelines are subject to formal site inspection, soil testing, statutory approvals, and a mutually executed construction agreement.",
    showNewsletterOrCta: true,
  },
  seo: {
    title: "YK Builders & Developers | Premium Construction & Architectural Design",
    metaDescription:
      "Trusted residential and commercial construction, architectural design, interior remodeling, and turnkey building solutions by YK Builders & Developers.",
    ogImageUrl: createArchitecturalSvgBase64(
      "YK Builders & Developers",
      "CONSTRUCTION & ARCHITECTURE"
    ),
    allowIndexing: true,
  },
  about: {
    eyebrow: "ABOUT YK BUILDERS & DEVELOPERS",
    heading: "Leadership Built on Integrity & Craftsmanship",
    companySummary:
      "YK Builders & Developers is a full-service construction and architectural design firm dedicated to building enduring residential and commercial spaces. From transparent milestone billing to certified structural engineering, every project is guided by accountability and craftsmanship.",
    founderName: "Founder & Managing Director",
    founderRole: "Founder, YK Builders & Developers",
    founderImageUrl: "",
    founderBio:
      "With a deep commitment to engineering rigor, timely delivery, and client trust, our founder established YK Builders & Developers to bring transparency and architectural excellence to every home and commercial landmark we build. Update this bio and upload the founder's portrait in the Admin Panel.",
    visionTitle: "Our Vision",
    visionText:
      "To set the benchmark for trustworthy, sustainable, and architecturally timeless construction across every community we serve.",
    missionTitle: "Our Mission",
    missionText:
      "To deliver structurally sound, thoughtfully designed spaces on schedule and within transparent budgets through skilled teams and certified materials.",
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "residential-construction",
    title: "Residential Construction",
    description:
      "Custom independent homes, duplexes, and luxury villas engineered for lasting structural strength and refined everyday living.",
    icon: "Home",
    order: 1,
    enabled: true,
  },
  {
    id: "commercial-construction",
    title: "Commercial Construction",
    description:
      "High-performance office complexes, retail spaces, and commercial developments built to strict safety and timeline benchmarks.",
    icon: "Building2",
    order: 2,
    enabled: true,
  },
  {
    id: "architectural-design",
    title: "Architectural Design",
    description:
      "Space-efficient floor plans, 3D elevations, Vastu-aligned layouts, and structural blueprints tailored to your plot and lifestyle.",
    icon: "Compass",
    order: 3,
    enabled: true,
  },
  {
    id: "interior-design",
    title: "Interior Design",
    description:
      "Bespoke modular kitchens, custom woodwork, lighting design, and curated finishes that elevate every room.",
    icon: "Paintbrush",
    order: 4,
    enabled: true,
  },
  {
    id: "renovation-remodeling",
    title: "Renovation & Remodeling",
    description:
      "Structural upgrades, facade modernization, and complete interior transformations for existing residential and commercial properties.",
    icon: "Hammer",
    order: 5,
    enabled: true,
  },
  {
    id: "construction-planning",
    title: "Construction Planning",
    description:
      "Detailed BOQs, material scheduling, statutory approval support, and cost forecasting before ground is broken.",
    icon: "ClipboardList",
    order: 6,
    enabled: true,
  },
  {
    id: "project-management",
    title: "Project Management",
    description:
      "Dedicated site engineers, daily quality checks, and transparent milestone reporting from foundation to handover.",
    icon: "ShieldCheck",
    order: 7,
    enabled: true,
  },
];

export const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: "silver-package",
    name: "Silver Package",
    price: "1,750",
    priceUnit: "per sq. ft.",
    showPrice: true,
    description:
      "A practical, budget-conscious construction package with dependable branded materials and essential engineering standards.",
    features: [
      "Standard 2D architectural floor plan & structural design",
      "ISI-certified steel & 43/53 grade OPC/PPC cement",
      "Vitrified tile flooring across living & bedrooms",
      "Standard UPVC / aluminum windows & flush doors",
      "Concealed copper wiring & standard modular switches",
      "Dedicated site supervisor & milestone quality checks",
    ],
    popular: false,
    popularBadgeText: "",
    ctaText: "Enquire Now",
    order: 1,
    enabled: true,
  },
  {
    id: "gold-package",
    name: "Gold Package",
    price: "2,150",
    priceUnit: "per sq. ft.",
    showPrice: true,
    description:
      "Our most preferred turnkey package balancing superior architectural aesthetics, upgraded branded fittings, and flexible customization.",
    features: [
      "Complete 2D & 3D elevation architectural design package",
      "Primary Fe-550D TMT steel & premium branded cement",
      "Large-format vitrified tiles & granite staircase finish",
      "Teak wood main entrance door & premium UPVC windows",
      "Branded sanitaryware, CP fittings & waterproof bathrooms",
      "Dedicated project engineer with weekly photo updates",
      "10-year structural warranty & post-handover support",
    ],
    popular: true,
    popularBadgeText: "Most Popular",
    ctaText: "Enquire Now",
    order: 2,
    enabled: true,
  },
  {
    id: "diamond-package",
    name: "Diamond Package",
    price: "2,650",
    priceUnit: "per sq. ft.",
    showPrice: true,
    description:
      "Bespoke luxury construction featuring top-tier architectural detailing, imported finishes, smart-home readiness, and priority execution.",
    features: [
      "Bespoke architectural, structural & interior design suite",
      "Top-tier structural steel, ready-mix concrete & waterproofing",
      "Italian marble / premium wooden flooring options",
      "Designer teak doors, toughened glass railings & acoustic windows",
      "Luxury sanitaryware, concealed diverters & smart-home wiring",
      "Solar readiness, rainwater harvesting & EV charging point",
      "Senior architect oversight & priority turnkey handover",
    ],
    popular: false,
    popularBadgeText: "",
    ctaText: "Enquire Now",
    order: 3,
    enabled: true,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "demo-azure-villa",
    title: "The Aurelia Residence (Demo)",
    location: "Whitefield, Bengaluru",
    category: "Villas",
    status: "Completed",
    description:
      "Replaceable architectural demo project. A contemporary 4-bedroom luxury villa featuring double-height living spaces, cantilevered balconies, and natural stone cladding.",
    images: [
      createArchitecturalSvgBase64("The Aurelia Residence", "LUXURY VILLA"),
    ],
    completionYear: "2025",
    areaOrSpecs: "4,200 sq. ft. • G+2 Luxury Villa",
    order: 1,
    published: true,
  },
  {
    id: "demo-meridian-towers",
    title: "Meridian Commercial Hub (Demo)",
    location: "Indiranagar, Bengaluru",
    category: "Commercial",
    status: "Completed",
    description:
      "Replaceable architectural demo project. A Grade-A commercial office building with energy-efficient glazing, basement parking, and modern corporate lobbies.",
    images: [
      createArchitecturalSvgBase64("Meridian Commercial Hub", "COMMERCIAL"),
    ],
    completionYear: "2024",
    areaOrSpecs: "18,500 sq. ft. • G+4 Commercial",
    order: 2,
    published: true,
  },
  {
    id: "demo-crestwood-apartments",
    title: "Crestwood Enclave (Demo)",
    location: "Jayanagar, Bengaluru",
    category: "Apartments",
    status: "Ongoing",
    description:
      "Replaceable architectural demo project. Boutique low-rise residential apartments designed for natural cross-ventilation, privacy, and landscaped rooftop amenities.",
    images: [
      createArchitecturalSvgBase64("Crestwood Enclave", "APARTMENTS"),
    ],
    completionYear: "2026",
    areaOrSpecs: "12 Boutique Units • Stilt + 4",
    order: 3,
    published: true,
  },
  {
    id: "demo-oakridge-home",
    title: "Oakridge Modern Home (Demo)",
    location: "HSR Layout, Bengaluru",
    category: "Residential",
    status: "Completed",
    description:
      "Replaceable architectural demo project. Turnkey urban family residence combining warm timber accents, minimalist concrete geometry, and skylight courtyards.",
    images: [
      createArchitecturalSvgBase64("Oakridge Modern Home", "RESIDENTIAL"),
    ],
    completionYear: "2025",
    areaOrSpecs: "3,450 sq. ft. • 4 BHK Duplex",
    order: 4,
    published: true,
  },
  {
    id: "demo-atelier-interiors",
    title: "Atelier Penthouse Interiors (Demo)",
    location: "Sadashivanagar, Bengaluru",
    category: "Interior Projects",
    status: "Completed",
    description:
      "Replaceable architectural demo project. Full bespoke interior execution featuring fluted walnut paneling, custom stone islands, and architectural cove lighting.",
    images: [
      createArchitecturalSvgBase64("Atelier Penthouse Interiors", "INTERIORS"),
    ],
    completionYear: "2025",
    areaOrSpecs: "2,900 sq. ft. • Turnkey Interiors",
    order: 5,
    published: true,
  },
  {
    id: "demo-sapphire-courtyard",
    title: "Sapphire Courtyard Villa (Demo)",
    location: "Sarjapur Road, Bengaluru",
    category: "Villas",
    status: "Ongoing",
    description:
      "Replaceable architectural demo project. Contemporary courtyard villa under active construction with rainwater harvesting and passive solar shading.",
    images: [
      createArchitecturalSvgBase64("Sapphire Courtyard Villa", "ONGOING VILLA"),
    ],
    completionYear: "2026",
    areaOrSpecs: "3,800 sq. ft. • Ongoing Turnkey",
    order: 6,
    published: true,
  },
];

export const DEFAULT_WHY_CHOOSE_US: WhyChooseUsItem[] = [
  {
    id: "w1",
    title: "Quality Construction",
    description:
      "Strict adherence to structural engineering codes, multi-stage curing, and multi-point quality checklists at every slab.",
    icon: "Award",
    order: 1,
    enabled: true,
  },
  {
    id: "w2",
    title: "Transparent Pricing",
    description:
      "Itemized Bills of Quantities (BOQ) and milestone-linked payment schedules with zero surprise escalations.",
    icon: "FileCheck2",
    order: 2,
    enabled: true,
  },
  {
    id: "w3",
    title: "Experienced Professionals",
    description:
      "In-house architects, structural engineers, and veteran site supervisors guiding every detail.",
    icon: "Users",
    order: 3,
    enabled: true,
  },
  {
    id: "w4",
    title: "On-Time Project Delivery",
    description:
      "Structured Gantt-based scheduling and proactive material procurement to honor handover commitments.",
    icon: "Clock",
    order: 4,
    enabled: true,
  },
  {
    id: "w5",
    title: "Customer-Focused Approach",
    description:
      "Dedicated single-point communication, regular site walkthroughs, and transparent progress updates.",
    icon: "HeartHandshake",
    order: 5,
    enabled: true,
  },
  {
    id: "w6",
    title: "Reliable Materials",
    description:
      "Certified primary steel, branded cement, and lab-tested aggregates sourced directly from authorized suppliers.",
    icon: "Layers",
    order: 6,
    enabled: true,
  },
  {
    id: "w7",
    title: "Modern Design",
    description:
      "Timeless elevations, intelligent daylighting, and functional floor plans tailored for modern families.",
    icon: "Sparkles",
    order: 7,
    enabled: true,
  },
  {
    id: "w8",
    title: "Professional Project Management",
    description:
      "End-to-end coordination across civil, MEP, waterproofing, and finishing teams under one roof.",
    icon: "CheckCircle2",
    order: 8,
    enabled: true,
  },
];

export const DEFAULT_PROCESS_STEPS: ProcessStepItem[] = [
  {
    id: "step-1",
    stepNumber: 1,
    title: "Initial Consultation",
    description:
      "We discuss your vision, lifestyle needs, plot dimensions, timeline, and budget expectations.",
    order: 1,
  },
  {
    id: "step-2",
    stepNumber: 2,
    title: "Site Visit & Requirement Analysis",
    description:
      "Our engineers inspect plot topography, soil conditions, road access, and local setback norms.",
    order: 2,
  },
  {
    id: "step-3",
    stepNumber: 3,
    title: "Planning & Design",
    description:
      "Our architects craft customized 2D floor plans, 3D elevations, and structural drawings for your review.",
    order: 3,
  },
  {
    id: "step-4",
    stepNumber: 4,
    title: "Cost Estimation & Approval",
    description:
      "You receive a transparent package or itemized BOQ proposal, material specifications, and milestone schedule.",
    order: 4,
  },
  {
    id: "step-5",
    stepNumber: 5,
    title: "Construction Begins",
    description:
      "Excavation, foundation, superstructure, and finishing commence under dedicated site engineer supervision.",
    order: 5,
  },
  {
    id: "step-6",
    stepNumber: 6,
    title: "Quality Inspection",
    description:
      "Rigorous stage-by-stage structural, waterproofing, electrical, and finishing inspections are completed.",
    order: 6,
  },
  {
    id: "step-7",
    stepNumber: 7,
    title: "Project Handover",
    description:
      "Final walkthrough, key handover, as-built documentation, and ongoing structural warranty support.",
    order: 7,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "demo-t1",
    customerName: "Rajesh & Meera Nair (Demo)",
    designationOrProject: "Custom 4 BHK Villa • Gold Package",
    text: "Sample demo testimonial — replace with real client feedback in the Admin Panel. YK Builders & Developers maintained complete transparency from foundation to handover and delivered our home right on schedule.",
    rating: 5,
    order: 1,
    published: true,
    isDemo: true,
  },
  {
    id: "demo-t2",
    customerName: "Arvind Sharma (Demo)",
    designationOrProject: "Commercial Office Space • Turnkey",
    text: "Sample demo testimonial — replace with real client feedback in the Admin Panel. Their engineering team handled structural approvals, material quality, and milestone reporting with remarkable professionalism.",
    rating: 5,
    order: 2,
    published: true,
    isDemo: true,
  },
  {
    id: "demo-t3",
    customerName: "Dr. Kavita Menon (Demo)",
    designationOrProject: "Full Home Renovation & Interiors",
    text: "Sample demo testimonial — replace with real client feedback in the Admin Panel. The attention to detail in both structural remodeling and interior woodwork exceeded our expectations.",
    rating: 5,
    order: 3,
    published: true,
    isDemo: true,
  },
];
