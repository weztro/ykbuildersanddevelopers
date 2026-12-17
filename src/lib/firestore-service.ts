import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import type { User } from "firebase/auth";
import { createAttachmentFromBase64 } from "./attachments";
import { db, storage } from "./firebase";
import {
  DEFAULT_EMAIL_SETTINGS,
  DEFAULT_PACKAGES,
  DEFAULT_PROCESS_STEPS,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_WHY_CHOOSE_US,
} from "./defaults";
import type {
  AllSiteSettings,
  EmailSettings,
  EnquiryItem,
  EnquiryStatus,
  PackageItem,
  ProcessStepItem,
  ProjectItem,
  ServiceItem,
  SiteVisitorItem,
  TestimonialItem,
  WhyChooseUsItem,
} from "@/types/cms";

export interface PublicSiteData {
  settings: AllSiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  projects: ProjectItem[];
  whyChooseUs: WhyChooseUsItem[];
  processSteps: ProcessStepItem[];
  testimonials: TestimonialItem[];
}

export function getDefaultPublicData(): PublicSiteData {
  return {
    settings: DEFAULT_SITE_SETTINGS,
    services: DEFAULT_SERVICES,
    packages: DEFAULT_PACKAGES,
    projects: DEFAULT_PROJECTS,
    whyChooseUs: DEFAULT_WHY_CHOOSE_US,
    processSteps: DEFAULT_PROCESS_STEPS,
    testimonials: DEFAULT_TESTIMONIALS,
  };
}

function mergeSettings(
  docsMap: Record<string, Record<string, unknown>>
): AllSiteSettings {
  return {
    general: {
      ...DEFAULT_SITE_SETTINGS.general,
      ...(docsMap.general || {}),
      socialLinks: {
        ...DEFAULT_SITE_SETTINGS.general.socialLinks,
        ...((docsMap.general?.socialLinks as Record<string, string>) || {}),
      },
    },
    header: {
      ...DEFAULT_SITE_SETTINGS.header,
      ...(docsMap.header || {}),
    },
    hero: {
      ...DEFAULT_SITE_SETTINGS.hero,
      ...(docsMap.hero || {}),
    },
    stats: {
      ...DEFAULT_SITE_SETTINGS.stats,
      ...(docsMap.stats || {}),
    },
    contact: {
      ...DEFAULT_SITE_SETTINGS.contact,
      ...(docsMap.contact || {}),
    },
    floating: {
      ...DEFAULT_SITE_SETTINGS.floating,
      ...(docsMap.floating || {}),
    },
    footer: {
      ...DEFAULT_SITE_SETTINGS.footer,
      ...(docsMap.footer || {}),
    },
    seo: {
      ...DEFAULT_SITE_SETTINGS.seo,
      ...(docsMap.seo || {}),
    },
    about: {
      ...DEFAULT_SITE_SETTINGS.about,
      ...(docsMap.about || {}),
    },
  };
}

export async function getSiteSettings(): Promise<AllSiteSettings> {
  try {
    const snap = await getDocs(collection(db, "siteSettings"));
    const docsMap: Record<string, Record<string, unknown>> = {};
    snap.forEach((d) => {
      docsMap[d.id] = d.data() as Record<string, unknown>;
    });
    return mergeSettings(docsMap);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettingsSection<K extends keyof AllSiteSettings>(
  section: K,
  data: AllSiteSettings[K]
): Promise<void> {
  await setDoc(doc(db, "siteSettings", section), data, { merge: true });
}

export async function getPrivateEmailSettings(): Promise<EmailSettings> {
  try {
    const snap = await getDoc(doc(db, "privateSettings", "email"));
    if (!snap.exists()) return DEFAULT_EMAIL_SETTINGS;
    return {
      ...DEFAULT_EMAIL_SETTINGS,
      ...(snap.data() as Partial<EmailSettings>),
    };
  } catch {
    return DEFAULT_EMAIL_SETTINGS;
  }
}

export async function savePrivateEmailSettings(
  data: EmailSettings
): Promise<void> {
  await setDoc(doc(db, "privateSettings", "email"), data, { merge: true });
}

export async function getPublicSiteData(): Promise<PublicSiteData> {
  const defaults = getDefaultPublicData();
  try {
    const [
      settingsSnap,
      servicesSnap,
      packagesSnap,
      projectsSnap,
      whySnap,
      processSnap,
      testimonialsSnap,
    ] = await Promise.all([
      getDocs(collection(db, "siteSettings")),
      getDocs(
        query(collection(db, "services"), where("enabled", "==", true))
      ),
      getDocs(
        query(collection(db, "packages"), where("enabled", "==", true))
      ),
      getDocs(
        query(collection(db, "projects"), where("published", "==", true))
      ),
      getDocs(
        query(collection(db, "whyChooseUs"), where("enabled", "==", true))
      ),
      getDocs(
        query(collection(db, "processSteps"), orderBy("order", "asc"))
      ),
      getDocs(
        query(collection(db, "testimonials"), where("published", "==", true))
      ),
    ]);

    const isInitialized = !settingsSnap.empty;
    const docsMap: Record<string, Record<string, unknown>> = {};
    settingsSnap.forEach((d) => {
      docsMap[d.id] = d.data() as Record<string, unknown>;
    });

    const mapDocs = <T extends { id: string; order?: number }>(
      snap: Awaited<ReturnType<typeof getDocs>>,
      fallback: T[]
    ): T[] => {
      if (snap.empty) return isInitialized ? [] : fallback;
      return snap.docs
        .map((d) => ({
          ...(d.data() as Omit<T, "id">),
          id: d.id,
        }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) as T[];
    };

    return {
      settings: mergeSettings(docsMap),
      services: mapDocs<ServiceItem>(servicesSnap, defaults.services),
      packages: mapDocs<PackageItem>(packagesSnap, defaults.packages),
      projects: mapDocs<ProjectItem>(projectsSnap, defaults.projects),
      whyChooseUs: mapDocs<WhyChooseUsItem>(whySnap, defaults.whyChooseUs),
      processSteps: mapDocs<ProcessStepItem>(processSnap, defaults.processSteps),
      testimonials: mapDocs<TestimonialItem>(
        testimonialsSnap,
        defaults.testimonials
      ),
    };
  } catch {
    return defaults;
  }
}

export function stripUndefined<T extends Record<string, unknown>>(
  obj: T
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && k !== "id") {
      out[k] = v;
    }
  }
  return out;
}

export function subscribePublicSiteData(
  onChange: (data: PublicSiteData) => void
): Unsubscribe {
  const defaults = getDefaultPublicData();
  let isInitialized = false;
  let settings: AllSiteSettings = defaults.settings;

  let rawServices: ServiceItem[] | null = null;
  let rawPackages: PackageItem[] | null = null;
  let rawProjects: ProjectItem[] | null = null;
  let rawWhy: WhyChooseUsItem[] | null = null;
  let rawProcess: ProcessStepItem[] | null = null;
  let rawTestimonials: TestimonialItem[] | null = null;

  const unsubs: Unsubscribe[] = [];

  const sortByOrder = <T extends { order?: number }>(arr: T[]): T[] =>
    [...arr].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const pickList = <T,>(raw: T[] | null, fallback: T[]): T[] => {
    if (raw === null) return fallback;
    if (raw.length === 0 && !isInitialized) return fallback;
    return raw;
  };

  const emit = () => {
    onChange({
      settings,
      services: pickList(rawServices, defaults.services),
      packages: pickList(rawPackages, defaults.packages),
      projects: pickList(rawProjects, defaults.projects),
      whyChooseUs: pickList(rawWhy, defaults.whyChooseUs),
      processSteps: pickList(rawProcess, defaults.processSteps),
      testimonials: pickList(rawTestimonials, defaults.testimonials),
    });
  };

  try {
    unsubs.push(
      onSnapshot(
        collection(db, "siteSettings"),
        (snap) => {
          isInitialized = !snap.empty;
          const docsMap: Record<string, Record<string, unknown>> = {};
          snap.forEach((d) => {
            docsMap[d.id] = d.data() as Record<string, unknown>;
          });
          settings = mergeSettings(docsMap);
          emit();
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "services"), where("enabled", "==", true)),
        (snap) => {
          rawServices = sortByOrder(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<ServiceItem, "id">),
              id: d.id,
            }))
          );
          emit();
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "packages"), where("enabled", "==", true)),
        (snap) => {
          rawPackages = sortByOrder(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<PackageItem, "id">),
              id: d.id,
            }))
          );
          emit();
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "projects"), where("published", "==", true)),
        (snap) => {
          rawProjects = sortByOrder(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<ProjectItem, "id">),
              id: d.id,
            }))
          );
          emit();
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "whyChooseUs"), where("enabled", "==", true)),
        (snap) => {
          rawWhy = sortByOrder(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<WhyChooseUsItem, "id">),
              id: d.id,
            }))
          );
          emit();
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, "processSteps"),
        (snap) => {
          rawProcess = sortByOrder(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<ProcessStepItem, "id">),
              id: d.id,
            }))
          );
          emit();
        },
        () => {}
      )
    );

    unsubs.push(
      onSnapshot(
        query(collection(db, "testimonials"), where("published", "==", true)),
        (snap) => {
          rawTestimonials = sortByOrder(
            snap.docs.map((d) => ({
              ...(d.data() as Omit<TestimonialItem, "id">),
              id: d.id,
            }))
          );
          emit();
        },
        () => {}
      )
    );
  } catch {
    // Fallback to defaults if Firestore listeners fail
  }

  return () => {
    unsubs.forEach((u) => u());
  };
}

// ---------- Admin Verification ----------

export async function verifyAdminAccessDetailed(
  user: User
): Promise<{ allowed: boolean; reason?: string }> {
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims?.admin === true) {
      return { allowed: true };
    }
    const adminByUid = await getDoc(doc(db, "admins", user.uid));
    if (adminByUid.exists()) return { allowed: true };

    if (user.email) {
      const adminByEmail = await getDoc(doc(db, "admins", user.email));
      if (adminByEmail.exists()) return { allowed: true };

      const lower = user.email.toLowerCase();
      if (lower !== user.email) {
        const adminByLower = await getDoc(doc(db, "admins", lower));
        if (adminByLower.exists()) return { allowed: true };
      }
    }

    return {
      allowed: false,
      reason: `No document found in Firestore "admins" collection for UID "${user.uid}" or email "${user.email || ""}".`,
    };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || "unknown";
    const msg = (err as { message?: string })?.message || String(err);
    return {
      allowed: false,
      reason: `Firestore check failed (${code}): ${msg}`,
    };
  }
}

export async function verifyAdminAccess(user: User): Promise<boolean> {
  const res = await verifyAdminAccessDetailed(user);
  return res.allowed;
}

// ---------- Generic Admin Collection CRUD ----------

export async function getAdminCollection<T extends { id: string; order?: number }>(
  collectionName: string
): Promise<T[]> {
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs
    .map((d) => ({
      ...(d.data() as Omit<T, "id">),
      id: d.id,
    }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)) as T[];
}

export async function upsertDocument<T extends Record<string, unknown>>(
  collectionName: string,
  id: string,
  data: T
): Promise<void> {
  await setDoc(doc(db, collectionName, id), stripUndefined(data), {
    merge: true,
  });
}

export async function createDocument<T extends Record<string, unknown>>(
  collectionName: string,
  data: T
): Promise<string> {
  const refDoc = await addDoc(
    collection(db, collectionName),
    stripUndefined(data)
  );
  return refDoc.id;
}

export async function deleteDocumentById(
  collectionName: string,
  id: string
): Promise<void> {
  await deleteDoc(doc(db, collectionName, id));
}

// ---------- Enquiries ----------

export async function submitEnquiry(
  payload: Omit<EnquiryItem, "id" | "status" | "createdAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "enquiries"), {
    ...payload,
    status: "New" as EnquiryStatus,
    createdAt: Date.now(),
  });
  return docRef.id;
}

export async function getEnquiries(): Promise<EnquiryItem[]> {
  const q = query(collection(db, "enquiries"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    ...(d.data() as Omit<EnquiryItem, "id">),
    id: d.id,
  }));
}

export async function updateEnquiryStatus(
  id: string,
  status: EnquiryStatus
): Promise<void> {
  await updateDoc(doc(db, "enquiries", id), { status });
}

export async function deleteEnquiry(id: string): Promise<void> {
  await deleteDoc(doc(db, "enquiries", id));
}

// ---------- Site Visitors Analytics ----------

export async function recordSiteVisit(page: string): Promise<void> {
  if (typeof window === "undefined") return;
  const sessionKey = `yk_visit_${page}`;
  try {
    if (window.sessionStorage.getItem(sessionKey)) return;
  } catch {
    // ignore storage errors
  }

  const ua = navigator.userAgent || "";
  const width = window.innerWidth;
  const device: SiteVisitorItem["device"] =
    width < 768 ? "Mobile" : width < 1024 ? "Tablet" : "Desktop";

  let browser = "Other";
  if (ua.includes("Edg")) browser = "Edge";
  else if (ua.includes("Chrome")) browser = "Chrome";
  else if (ua.includes("Safari")) browser = "Safari";
  else if (ua.includes("Firefox")) browser = "Firefox";

  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;

  let referrer = "Direct";
  if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host && host !== window.location.hostname) {
        referrer = host;
      }
    } catch {
      referrer = "Direct";
    }
  }

  try {
    await addDoc(collection(db, "siteVisitors"), {
      page,
      device,
      browser,
      referrer,
      dateKey,
      createdAt: Date.now(),
    });
    try {
      window.sessionStorage.setItem(sessionKey, "1");
    } catch {
      // ignore
    }
  } catch {
    // Non-blocking analytics
  }
}

export async function getSiteVisitors(): Promise<SiteVisitorItem[]> {
  const q = query(
    collection(db, "siteVisitors"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    ...(d.data() as Omit<SiteVisitorItem, "id">),
    id: d.id,
  }));
}

// ---------- Firebase Storage ----------

export async function uploadImageToStorage(
  file: File,
  folder: string
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `uploads/${folder}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function deleteImageFromStorage(url: string): Promise<void> {
  if (!url.includes("firebasestorage.googleapis.com")) return;
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch {
    // Ignore if already deleted or external URL
  }
}

// ---------- One-Click Seed Defaults to Firestore ----------

export async function seedDefaultContentToFirestore(): Promise<void> {
  const heroBgId = await createAttachmentFromBase64(
    DEFAULT_SITE_SETTINGS.hero.backgroundImageUrl,
    "image/svg+xml",
    "hero"
  );
  const seoOgId = await createAttachmentFromBase64(
    DEFAULT_SITE_SETTINGS.seo.ogImageUrl,
    "image/svg+xml",
    "seo"
  );

  const projectImageIds = await Promise.all(
    DEFAULT_PROJECTS.map(async (proj) => {
      const ids = await Promise.all(
        proj.images.map((img) =>
          createAttachmentFromBase64(img, "image/svg+xml", "projects")
        )
      );
      return ids;
    })
  );

  const batch = writeBatch(db);

  (
    Object.keys(DEFAULT_SITE_SETTINGS) as Array<keyof AllSiteSettings>
  ).forEach((key) => {
    if (key === "hero") {
      batch.set(
        doc(db, "siteSettings", key),
        { ...DEFAULT_SITE_SETTINGS.hero, backgroundImageUrl: heroBgId },
        { merge: true }
      );
    } else if (key === "seo") {
      batch.set(
        doc(db, "siteSettings", key),
        { ...DEFAULT_SITE_SETTINGS.seo, ogImageUrl: seoOgId },
        { merge: true }
      );
    } else {
      batch.set(doc(db, "siteSettings", key), DEFAULT_SITE_SETTINGS[key], {
        merge: true,
      });
    }
  });

  DEFAULT_SERVICES.forEach((item) => {
    const { id, ...rest } = item;
    batch.set(doc(db, "services", id), rest, { merge: true });
  });

  DEFAULT_PACKAGES.forEach((item) => {
    const { id, ...rest } = item;
    batch.set(doc(db, "packages", id), rest, { merge: true });
  });

  DEFAULT_PROJECTS.forEach((item, idx) => {
    const { id, ...rest } = item;
    batch.set(
      doc(db, "projects", id),
      { ...rest, images: projectImageIds[idx] },
      { merge: true }
    );
  });

  DEFAULT_WHY_CHOOSE_US.forEach((item) => {
    const { id, ...rest } = item;
    batch.set(doc(db, "whyChooseUs", id), rest, { merge: true });
  });

  DEFAULT_PROCESS_STEPS.forEach((item) => {
    const { id, ...rest } = item;
    batch.set(doc(db, "processSteps", id), rest, { merge: true });
  });

  DEFAULT_TESTIMONIALS.forEach((item) => {
    const { id, ...rest } = item;
    batch.set(doc(db, "testimonials", id), rest, { merge: true });
  });

  await batch.commit();
}
