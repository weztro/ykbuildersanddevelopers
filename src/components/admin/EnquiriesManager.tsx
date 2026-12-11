"use client";

import React, { useMemo, useState } from "react";
import { Eye, Search, Trash2, X } from "lucide-react";
import { deleteEnquiry, updateEnquiryStatus } from "@/lib/firestore-service";
import type { EnquiryItem, EnquiryStatus } from "@/types/cms";

interface EnquiriesManagerProps {
  enquiries: EnquiryItem[];
  onChange: (next: EnquiryItem[]) => void;
}

const STATUS_OPTIONS: EnquiryStatus[] = [
  "New",
  "Contacted",
  "In Progress",
  "Completed",
];

function statusBadge(status: EnquiryStatus) {
  switch (status) {
    case "New":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Contacted":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "In Progress":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Completed":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function EnquiriesManager({
  enquiries,
  onChange,
}: EnquiriesManagerProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [serviceFilter, setServiceFilter] = useState<string>("All");
  const [dateFilter, setDateFilter] = useState<string>("All");
  const [selected, setSelected] = useState<EnquiryItem | null>(null);

  const uniqueServices = useMemo(() => {
    const set = new Set(
      enquiries.map((e) => e.interestedService).filter(Boolean)
    );
    return Array.from(set);
  }, [enquiries]);

  const filtered = useMemo(() => {
    const now = Date.now();
    return enquiries.filter((item) => {
      const q = search.trim().toLowerCase();
      if (q) {
        const match =
          item.fullName.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.toLowerCase().includes(q) ||
          (item.projectLocation || "").toLowerCase().includes(q) ||
          (item.message || "").toLowerCase().includes(q);
        if (!match) return false;
      }

      if (statusFilter !== "All" && item.status !== statusFilter) return false;
      if (
        serviceFilter !== "All" &&
        item.interestedService !== serviceFilter
      ) {
        return false;
      }
      if (dateFilter === "7d" && now - item.createdAt > 7 * 86400 * 1000) {
        return false;
      }
      if (dateFilter === "30d" && now - item.createdAt > 30 * 86400 * 1000) {
        return false;
      }
      return true;
    });
  }, [enquiries, search, statusFilter, serviceFilter, dateFilter]);

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    await updateEnquiryStatus(id, status);
    onChange(enquiries.map((e) => (e.id === id ? { ...e, status } : e)));
    if (selected?.id === id) {
      setSelected({ ...selected, status });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this enquiry?")) return;
    await deleteEnquiry(id);
    onChange(enquiries.filter((e) => e.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#0A2342]">
          Enquiry Management
        </h2>
        <p className="text-sm text-[#64748B]">
          Search, filter, review, and track client quotation requests.
        </p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email..."
            className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-[#123B6D]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Services</option>
          {uniqueServices.map((srv) => (
            <option key={srv} value={srv}>
              {srv}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="All">All Dates</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#64748B]">
            No enquiries match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F8FC] text-xs font-bold uppercase tracking-wider text-[#0A2342]">
                <tr>
                  <th className="px-5 py-3.5">Client</th>
                  <th className="px-5 py-3.5">Service</th>
                  <th className="px-5 py-3.5">Location / Budget</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-bold text-[#0A2342]">
                        {item.fullName}
                      </div>
                      <div className="text-xs text-[#64748B]">
                        {item.phone} • {item.email}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-medium text-[#172033]">
                      {item.interestedService}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#64748B]">
                      <div>{item.projectLocation || "—"}</div>
                      <div className="font-semibold text-[#123B6D]">
                        {item.approximateBudget || "—"}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#64748B]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleStatusChange(
                            item.id,
                            e.target.value as EnquiryStatus
                          )
                        }
                        className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none cursor-pointer ${statusBadge(
                          item.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="rounded-lg bg-[#F5F8FC] p-2 text-[#123B6D] hover:bg-[#123B6D] hover:text-white cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Enquiry Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl space-y-4"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-bold text-[#0A2342]">
              Enquiry Details
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm border-y border-slate-100 py-4">
              <div>
                <div className="text-xs text-[#64748B]">Client Name</div>
                <div className="font-semibold text-[#0A2342]">
                  {selected.fullName}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Phone</div>
                <div className="font-semibold text-[#0A2342]">
                  {selected.phone}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Email</div>
                <div className="font-semibold text-[#0A2342]">
                  {selected.email}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Interested Service</div>
                <div className="font-semibold text-[#123B6D]">
                  {selected.interestedService}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Location</div>
                <div className="font-semibold text-[#0A2342]">
                  {selected.projectLocation || "Not specified"}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#64748B]">Approximate Budget</div>
                <div className="font-semibold text-[#0A2342]">
                  {selected.approximateBudget || "Not specified"}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs text-[#64748B] mb-1">Message</div>
              <p className="rounded-xl bg-[#F5F8FC] p-4 text-sm text-[#172033] whitespace-pre-line">
                {selected.message || "No additional message provided."}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <select
                value={selected.status}
                onChange={(e) =>
                  handleStatusChange(
                    selected.id,
                    e.target.value as EnquiryStatus
                  )
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    Status: {s}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-xl bg-[#123B6D] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
