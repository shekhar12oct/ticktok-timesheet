"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { statusFromHours } from "@/lib/db";
import { formatDateRange } from "@/lib/utils";
import AppHeader from "@/components/AppHeader";
import type { Entry, StatusKey } from "@/lib/types";

interface StatusConfig {
  color: string;
  label: string;
  action: string;
}

const STATUS_CONFIG: Record<StatusKey, StatusConfig> = {
  submitted: { color: "bg-green-100 text-green-700", label: "COMPLETED", action: "View" },
  draft:     { color: "bg-yellow-100 text-yellow-700", label: "INCOMPLETE", action: "Update" },
  missing:   { color: "bg-red-100 text-red-600", label: "MISSING", action: "Create" },
};

interface DateBounds {
  from: Date;
  to: Date;
}

function getDateRangeBounds(dateRange: string): DateBounds | null {
  const today = new Date();
  if (dateRange === "current") {
    const day = today.getDay();
    const diffToMon = day === 0 ? -6 : 1 - day;
    const mon = new Date(today);
    mon.setDate(today.getDate() + diffToMon);
    mon.setHours(0, 0, 0, 0);
    const fri = new Date(mon);
    fri.setDate(mon.getDate() + 4);
    fri.setHours(23, 59, 59, 999);
    return { from: mon, to: fri };
  }
  if (dateRange === "month") {
    return {
      from: new Date(today.getFullYear(), today.getMonth(), 1),
      to: new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999),
    };
  }
  return null;
}

function buildPageNumbers(total: number, current: number): (number | string)[] {
  const windowSize = 8;
  if (total <= windowSize + 1) return Array.from({ length: total }, (_, i) => i + 1);
  const windowEnd = Math.min(Math.max(windowSize, current), total);
  const windowStart = Math.max(1, windowEnd - windowSize + 1);
  const pages: (number | string)[] = Array.from({ length: windowEnd - windowStart + 1 }, (_, i) => windowStart + i);
  if (windowEnd < total - 1) { pages.push("..."); pages.push(total); }
  else if (windowEnd < total) { pages.push(total); }
  return pages;
}

type EntryWithStatus = Entry & { status: StatusKey };

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [dateRange, setDateRange] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [loading, setLoading] = useState(true);
  const [jumpInput, setJumpInput] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    setLoading(true);
    fetch("/api/entries")
      .then((r) => r.json())
      .then((data: Entry[]) => setEntries(data))
      .catch((err) => console.error("Failed to fetch entries:", err))
      .finally(() => setLoading(false));
  }, [status]);

  const rangeBounds = useMemo(() => getDateRangeBounds(dateRange), [dateRange]);

  const filteredEntries = useMemo<EntryWithStatus[]>(() => {
    return entries
      .map((entry) => ({ ...entry, status: statusFromHours(entry.hours) }))
      .filter((entry) => {
        if (statusFilter !== "all" && entry.status !== statusFilter) return false;
        if (rangeBounds) {
          const weekStart = new Date(entry.startDate);
          const weekEnd = new Date(entry.endDate);
          weekEnd.setHours(23, 59, 59, 999);
          if (weekEnd < rangeBounds.from || weekStart > rangeBounds.to) return false;
        }
        return true;
      });
  }, [entries, statusFilter, rangeBounds]);

  const totalPages = Math.ceil(filteredEntries.length / itemsPerPage);
  const paginatedEntries = filteredEntries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const pageNumbers = buildPageNumbers(totalPages, currentPage);

  if (status === "loading" || loading) {
    return <div className="text-center py-20 text-gray-500">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <AppHeader onLogoClick={() => router.push("/dashboard")} />

      <main className="flex-1 max-w-screen-2xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8">
        <div className="bg-white rounded-lg shadow-sm p-4 sm:p-8">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Your Timesheets</h1>

          <div className="flex flex-wrap gap-3 mb-6">
            <select
              value={dateRange}
              onChange={(e) => { setDateRange(e.target.value); setCurrentPage(1); }}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-700 cursor-pointer focus:outline-none"
            >
              <option value="all">Date Range</option>
              <option value="current">Current Week</option>
              <option value="month">This Month</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="px-4 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-700 cursor-pointer focus:outline-none"
            >
              <option value="all">Status</option>
              <option value="submitted">Completed</option>
              <option value="draft">Incomplete</option>
              <option value="missing">Missing</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-[10%]" />
                <col className="w-[40%]" />
                <col className="w-[30%]" />
                <col className="w-[20%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Week #&nbsp;<span className="text-gray-400">↓</span>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Date&nbsp;<span className="text-gray-400">↓</span>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status&nbsp;<span className="text-gray-400">↓</span>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedEntries.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-gray-400 text-sm">
                      No timesheets found.
                    </td>
                  </tr>
                ) : (
                  paginatedEntries.map((entry) => {
                    const config = STATUS_CONFIG[entry.status] ?? STATUS_CONFIG.draft;
                    return (
                      <tr key={entry.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{entry.week}</td>
                        <td className="px-6 py-4 text-sm text-gray-700 whitespace-nowrap">
                          {formatDateRange(entry.startDate, entry.endDate)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
                            {config.label}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => router.push(`/dashboard/week/${entry.id}`)}
                            className="text-blue-500 hover:text-blue-700 text-sm font-medium"
                          >
                            {config.action}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-0 justify-between mt-6 pt-4 border-t border-gray-100">
            <select
              value={itemsPerPage}
              onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
              className="px-3 py-1.5 border border-gray-300 rounded-md text-sm bg-white cursor-pointer focus:outline-none text-gray-700"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
            </select>

            <div className="flex items-center border border-gray-300 rounded-full overflow-hidden text-sm divide-x divide-gray-300 max-w-full overflow-x-auto">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {pageNumbers.map((p, i) =>
                p === "..." ? (
                  jumpInput === String(i) ? (
                    <input
                      key={`ellipsis-${i}`}
                      autoFocus
                      type="number"
                      min={1}
                      max={totalPages}
                      placeholder="pg"
                      className="w-14 px-1 py-2 text-center text-sm text-gray-700 border-0 outline-none focus:ring-1 focus:ring-blue-400"
                      onBlur={() => setJumpInput("")}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const v = Math.min(totalPages, Math.max(1, Number((e.target as HTMLInputElement).value)));
                          if (v) setCurrentPage(v);
                          setJumpInput("");
                        }
                        if (e.key === "Escape") setJumpInput("");
                      }}
                    />
                  ) : (
                    <button
                      key={`ellipsis-${i}`}
                      onClick={() => setJumpInput(String(i))}
                      className="px-3 py-2 text-gray-400 hover:text-blue-500 hover:bg-gray-50"
                      title="Jump to page"
                    >···</button>
                  )
                ) : (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p as number)}
                    className={`px-1 py-2 w-10 text-center font-medium ${
                      currentPage === p ? "text-blue-500 font-semibold" : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {currentPage === p ? (
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-blue-500 text-white text-sm font-semibold">{p}</span>
                    ) : p}
                  </button>
                )
              )}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-100 mt-auto">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-8 py-5 text-center text-sm text-gray-500">
          © 2024 tentwenty. All rights reserved.
        </div>
      </footer>
    </div>
  );
}