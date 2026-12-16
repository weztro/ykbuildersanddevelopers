"use client";

import React, { useState } from "react";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { auth } from "@/lib/firebase";
import { verifyAdminAccessDetailed } from "@/lib/firestore-service";
import { BrandLogo } from "@/components/shared/BrandLogo";

interface AdminLoginProps {
  logoUrl?: string;
  companyName?: string;
  onSuccess: () => void;
}

export function AdminLogin({
  logoUrl,
  companyName = "YK Builders & Developers",
  onSuccess,
}: AdminLoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [error, setError] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const handleForgotPassword = async () => {
    setError("");
    setResetMessage("");
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(
        "Enter your administrator email address above, then click Forgot password."
      );
      return;
    }

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmed);
      setResetMessage(
        `Password reset link sent to ${trimmed}. Check your inbox and spam folder.`
      );
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/too-many-requests") {
        setError("Too many requests. Please wait a moment and try again.");
      } else {
        setError(
          "Could not send reset email. Verify the email address and Firebase Authentication settings."
        );
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResetMessage("");

    if (!email.trim() || !password) {
      setError("Please enter both your administrator email and password.");
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const check = await verifyAdminAccessDetailed(cred.user);
      if (!check.allowed) {
        await signOut(auth);
        setError(
          `Access denied. ${check.reason || "Your account is not authorized in the administrators allowlist."}`
        );
        return;
      }
      onSuccess();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/user-not-found" ||
        code === "auth/wrong-password"
      ) {
        setError("Invalid email or password.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please wait a moment and try again.");
      } else {
        setError(
          "Unable to sign in. Verify Firebase Authentication is enabled and credentials are correct."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F8FC] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-xl shadow-[#0A2342]/10">
        <div className="flex flex-col items-center text-center">
          <BrandLogo logoUrl={logoUrl} companyName={companyName} />
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F5F8FC] px-3.5 py-1 text-xs font-semibold text-[#123B6D]">
            <Lock className="h-3.5 w-3.5 text-[#D4AF37]" />
            Authorized Admin Portal
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#0A2342]">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-sm text-[#64748B]">
            Sign in to manage website content, projects, packages, and client
            enquiries.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-5" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342] mb-2"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gmail.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#0A2342]"
              >
                Password
              </label>
              <button
                type="button"
                disabled={resetLoading || loading}
                onClick={handleForgotPassword}
                className="text-xs font-semibold text-[#123B6D] hover:text-[#2563EB] hover:underline disabled:opacity-50 cursor-pointer"
              >
                {resetLoading ? "Sending link..." : "Forgot password?"}
              </button>
            </div>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-11 text-sm text-[#172033] outline-none transition focus:border-[#123B6D] focus:ring-2 focus:ring-[#123B6D]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-[#123B6D] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {resetMessage && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-800"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
              <span>{resetMessage}</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-700"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B6D] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#0A2342] disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying Credentials...
              </>
            ) : (
              "Sign In to Admin Panel"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#64748B]">
          Public registration is disabled. Admin access is restricted to
          authorized accounts.
        </p>
      </div>
    </div>
  );
}
