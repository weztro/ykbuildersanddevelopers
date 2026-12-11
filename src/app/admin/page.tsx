"use client";

import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { auth } from "@/lib/firebase";
import { getSiteSettings, verifyAdminAccess } from "@/lib/firestore-service";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  const [checking, setChecking] = useState(true);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [logoUrl, setLogoUrl] = useState<string>("");
  const [companyName, setCompanyName] = useState<string>(
    "YK Builders & Developers"
  );

  useEffect(() => {
    getSiteSettings().then((s) => {
      setLogoUrl(s.general.logoUrl);
      setCompanyName(s.general.companyName);
    });

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdminUser(null);
        setChecking(false);
        return;
      }
      const allowed = await verifyAdminAccess(user);
      if (allowed) {
        setAdminUser(user);
      } else {
        await signOut(auth);
        setAdminUser(null);
      }
      setChecking(false);
    });

    return () => unsub();
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] text-[#123B6D]">
        <div className="flex items-center gap-3 text-sm font-semibold">
          <Loader2 className="h-5 w-5 animate-spin" />
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLogin
        logoUrl={logoUrl}
        companyName={companyName}
        onSuccess={() => {
          if (auth.currentUser) setAdminUser(auth.currentUser);
        }}
      />
    );
  }

  return (
    <AdminDashboard
      adminEmail={adminUser.email || "Administrator"}
      onLoggedOut={() => setAdminUser(null)}
    />
  );
}
