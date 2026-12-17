"use client";

import React, { useMemo } from "react";
import {
  AlertCircle,
  Calendar,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
} from "lucide-react";
import type { SiteVisitorItem } from "@/types/cms";

interface VisitorsDashboardProps {
  visitors: SiteVisitorItem[];
  error?: string;
  onRefresh?: () => void;
  refreshing?: boolean;
}

export function VisitorsDashboard({
  visitors,
  error,
  onRefresh,
  refreshing = false,
}: VisitorsDashboardProps) {
  const stats = useMemo(() => {
    const now = new Date();
    const todayKey = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const sevenDaysAgo = Date.now() - 7 * 86400 * 1000;
    const todayCount = visitors.filter((v) => v.dateKey === todayKey).length;
    const last7Count = visitors.filter(
      (v) => v.createdAt >= sevenDaysAgo
    ).length;

    const devices = { Mobile: 0, Tablet: 0, Desktop: 0 };
    const pages: Record<string, number> = {};

    visitors.forEach((v) => {
      if (v.device in devices) {
        devices[v.device] += 1;
      }
      pages[v.page || "/"] = (pages[v.page || "/"] || 0) + 1;
    });

    // Build last 7 days series
    const dailySeries: Array<{ label: string; dateKey: string; count: number }> =
      [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400 * 1000);
      const dk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      const count = visitors.filter((v) => v.dateKey === dk).length;
      dailySeries.push({ label, dateKey: dk, count });
    }

    const maxDaily = Math.max(1, ...dailySeries.map((d) => d.count));

    return {
      todayCount,
      last7Count,
      devices,
      pages: Object.entries(pages).sort((a, b) => b[1] - a[1]),
      dailySeries,
      maxDaily,
    };
  }, [visitors]);

  const total = visitors.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#0A2342]">
            Site Visitors &amp; Traffic Dashboard
          </h2>
          <p className="text-sm text-[#64748B]">
            Track website visits, daily trends, device breakdown, and top
            visited pages.
          </p>
        </div>
        {onRefresh && (
          <button
            type="button"
            disabled={refreshing}
            onClick={onRefresh}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#123B6D] shadow-sm hover:bg-[#F5F8FC] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Total Visits
            </span>
            <Users className="h-4 w-4 text-[#123B6D]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#0A2342]">
            {total}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Today&apos;s Visits
            </span>
            <Calendar className="h-4 w-4 text-[#D4AF37]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#123B6D]">
            {stats.todayCount}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Last 7 Days
            </span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#0A2342]">
            {stats.last7Count}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Mobile Visitors
            </span>
            <Smartphone className="h-4 w-4 text-[#123B6D]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#0A2342]">
            {total > 0
              ? `${Math.round((stats.devices.Mobile / total) * 100)}%`
              : "0%"}
          </div>
        </div>
      </div>

      {/* 7-Day Trend + Breakdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-bold text-[#0A2342]">
            Last 7 Days Visitor Trend
          </h3>
          <div className="mt-6 flex items-end justify-between gap-3 h-44 pt-4">
            {stats.dailySeries.map((day) => {
              const pct = Math.max(
                6,
                Math.round((day.count / stats.maxDaily) * 100)
              );
              return (
                <div
                  key={day.dateKey}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                >
                  <span className="text-xs font-bold text-[#0A2342]">
                    {day.count}
                  </span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end">
                    <div
                      style={{ height: `${day.count === 0 ? 4 : pct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        day.count > 0 ? "bg-[#123B6D]" : "bg-slate-200"
                      }`}
                    />
                  </div>
                  <span className="text-[11px] text-[#64748B] whitespace-nowrap">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Device & Top Pages */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-[#0A2342]">
              Device Breakdown
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#172033]">
                  <Monitor className="h-4 w-4 text-[#123B6D]" /> Desktop
                </span>
                <span className="font-bold text-[#0A2342]">
                  {stats.devices.Desktop}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#172033]">
                  <Smartphone className="h-4 w-4 text-[#123B6D]" /> Mobile
                </span>
                <span className="font-bold text-[#0A2342]">
                  {stats.devices.Mobile}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#172033]">
                  <Tablet className="h-4 w-4 text-[#123B6D]" /> Tablet
                </span>
                <span className="font-bold text-[#0A2342]">
                  {stats.devices.Tablet}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h3 className="text-base font-bold text-[#0A2342]">
              Visited Pages
            </h3>
            {stats.pages.length === 0 ? (
              <p className="text-xs text-[#64748B]">No visits recorded yet.</p>
            ) : (
              <div className="space-y-2 text-sm">
                {stats.pages.map(([pg, count]) => (
                  <div key={pg} className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-xs text-[#123B6D]">
                      <Globe className="h-3.5 w-3.5" />
                      {pg}
                    </span>
                    <span className="font-bold text-[#0A2342]">{count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Visitors Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-[#0A2342]">
            Recent Site Visits
          </h3>
        </div>
        {visitors.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            No visitor logs yet. Visits to / and /about will appear here
            automatically.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8FC] text-xs font-bold uppercase tracking-wider text-[#0A2342]">
                <tr>
                  <th className="px-5 py-3">Page</th>
                  <th className="px-5 py-3">Device</th>
                  <th className="px-5 py-3">Browser</th>
                  <th className="px-5 py-3">Source / Referrer</th>
                  <th className="px-5 py-3">Date &amp; Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visitors.slice(0, 25).map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-[#123B6D]">
                      {v.page}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#172033]">
                      {v.device}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#64748B]">
                      {v.browser}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#64748B]">
                      {v.referrer || "Direct"}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#64748B]">
                      {new Date(v.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
