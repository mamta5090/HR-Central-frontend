"use client";

import { useState } from "react";
import {
  Check,
  X,
  Loader2,
  CalendarDays,
  Search,
  Filter,
  XCircle,
} from "lucide-react";
import {
  useAllLeaveRequests,
  useApproveLeaveRequest,
  useRejectLeaveRequest,
} from "@/hooks/useLeaveRequests";
import type { LeaveRequestStatus } from "@/types/leaveRequest";

/* =========================================================
   TYPES & CONSTANTS
========================================================= */

type LeaveStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

const STATUS_STYLES: Record<
  LeaveStatus,
  { bg: string; text: string; dot: string; label: string }
> = {
  PENDING: {
    bg: "bg-yellow-50",
    text: "text-yellow-700",
    dot: "bg-yellow-500",
    label: "Pending",
  },
  APPROVED: {
    bg: "bg-green-50",
    text: "text-green-700",
    dot: "bg-green-500",
    label: "Approved",
  },
  REJECTED: {
    bg: "bg-red-50",
    text: "text-red-600",
    dot: "bg-red-500",
    label: "Rejected",
  },
  CANCELLED: {
    bg: "bg-gray-100",
    text: "text-gray-500",
    dot: "bg-gray-400",
    label: "Cancelled",
  },
};

const STATUS_FILTERS: { value: LeaveStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
];

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

/* =========================================================
   MAIN PAGE
========================================================= */

export default function AdminLeaveRequestsPage() {
  const { data: allRequests = [], isLoading, error } = useAllLeaveRequests();
  const approveMutation = useApproveLeaveRequest();
  const rejectMutation = useRejectLeaveRequest();

  const [statusFilter, setStatusFilter] = useState<LeaveStatus | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [rejectModal, setRejectModal] = useState<{
    id: string;
    employeeName: string;
  } | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Filter requests
  const filtered = allRequests.filter((req) => {
    const matchesStatus =
      statusFilter === "ALL" || req.status === statusFilter;
    const matchesSearch =
      searchQuery === "" ||
      req.employee?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.leaveType?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.reason?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Stats
  const pendingCount = allRequests.filter((r) => r.status === "PENDING").length;
  const approvedCount = allRequests.filter((r) => r.status === "APPROVED").length;
  const rejectedCount = allRequests.filter((r) => r.status === "REJECTED").length;

  const handleApprove = (id: string) => {
    approveMutation.mutate(id);
  };

  const handleReject = () => {
    if (!rejectModal || !rejectReason.trim()) return;
    rejectMutation.mutate(
      { id: rejectModal.id, reason: rejectReason.trim() },
      {
        onSuccess: () => {
          setRejectModal(null);
          setRejectReason("");
        },
      }
    );
  };

  const openRejectModal = (id: string, employeeName: string) => {
    setRejectModal({ id, employeeName });
    setRejectReason("");
  };

  return (
    <div className="p-5 sm:p-7 lg:p-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          label="Pending"
          count={pendingCount}
          color="text-yellow-600"
          bgColor="bg-yellow-50"
          dotColor="bg-yellow-500"
        />
        <StatCard
          label="Approved"
          count={approvedCount}
          color="text-green-600"
          bgColor="bg-green-50"
          dotColor="bg-green-500"
        />
        <StatCard
          label="Rejected"
          count={rejectedCount}
          color="text-red-600"
          bgColor="bg-red-50"
          dotColor="bg-red-500"
        />
      </div>

      {/* Main Table Section */}
      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold">Leave Requests</h3>
            <p className="mt-0.5 text-xs text-gray-500">
              Review and manage employee leave applications
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
              <Search size={14} className="text-gray-400" />
              <input
                type="text"
                placeholder="Search employee, type, reason..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-gray-800 outline-none placeholder:text-gray-400 sm:w-48"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <Filter size={14} className="text-gray-400" />
              <div className="flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
                {STATUS_FILTERS.map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-medium transition-all ${
                      statusFilter === filter.value
                        ? "bg-white text-gray-800 shadow-sm"
                        : "text-gray-500 hover:text-gray-700"
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
            <span className="ml-2 text-xs text-gray-500">
              Loading leave requests…
            </span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-xs text-red-700">
            Failed to load leave requests. Please try again.
          </div>
        )}

        {/* Table */}
        {!isLoading && !error && (
          <>
            {/* Table Header */}
            <div className="hidden grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr_120px] gap-3 bg-gray-50 px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500 sm:grid">
              <span>Employee</span>
              <span>Leave Type</span>
              <span>Date</span>
              <span>Days</span>
              <span>Status</span>
              <span>Actions</span>
            </div>

            {/* Empty State */}
            {filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-sm font-semibold text-gray-800">
                  No Leave Requests
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  {statusFilter !== "ALL"
                    ? `No ${statusFilter.toLowerCase()} leave requests found.`
                    : "No leave requests found."}
                </p>
              </div>
            )}

            {/* Table Rows */}
            <div className="divide-y divide-gray-100">
              {filtered.map((req) => {
                const s =
                  STATUS_STYLES[req.status as LeaveStatus] ||
                  STATUS_STYLES.PENDING;
                return (
                  <div
                    key={req.id}
                    className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr_120px] sm:items-center"
                  >
                    {/* Employee */}
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[9px] font-bold text-blue-700">
                        {getInitials(req.employee?.name || "UN")}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-800">
                          {req.employee?.name || "Unknown"}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {req.employee?.email}
                        </p>
                      </div>
                    </div>

                    {/* Leave Type */}
                    <div>
                      <p className="text-xs font-medium text-gray-700">
                        {req.leaveType?.name || "Leave"}
                      </p>
                      <p className="text-[10px] text-gray-400">
                        {req.leaveType?.code}
                      </p>
                    </div>

                    {/* Date */}
                    <div className="text-xs text-gray-600">
                      {formatDate(req.fromDate)}
                      {req.fromDate !== req.toDate && (
                        <> – {formatDate(req.toDate)}</>
                      )}
                    </div>

                    {/* Days */}
                    <div className="text-xs font-medium text-gray-700">
                      {req.totalDays}{" "}
                      {Number(req.totalDays) === 1 ? "day" : "days"}
                    </div>

                    {/* Status */}
                    <div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold ${s.bg} ${s.text}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${s.dot}`}
                        />
                        {s.label}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {req.status === "PENDING" ? (
                        <>
                          <button
                            onClick={() => handleApprove(req.id)}
                            disabled={approveMutation.isPending}
                            className="inline-flex items-center gap-1 rounded-md border border-green-200 bg-green-50 px-2.5 py-1.5 text-[10px] font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                          >
                            {approveMutation.isPending ? (
                              <Loader2 size={11} className="animate-spin" />
                            ) : (
                              <Check size={11} />
                            )}
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              openRejectModal(
                                req.id,
                                req.employee?.name || "Unknown"
                              )
                            }
                            disabled={rejectMutation.isPending}
                            className="inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[10px] font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                          >
                            <X size={11} />
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] text-gray-400">
                          {req.rejectionReason
                            ? req.rejectionReason
                            : req.status === "APPROVED"
                            ? `Approved${req.approvedAt ? ` on ${formatDate(req.approvedAt)}` : ""}`
                            : ""}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Reject Reason Modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">
                Reject Leave Request
              </h3>
              <button
                onClick={() => setRejectModal(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <XCircle size={18} />
              </button>
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Provide a reason for rejecting{" "}
              <span className="font-medium text-gray-700">
                {rejectModal.employeeName}
              </span>
              &apos;s leave request.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="mt-4 w-full rounded-lg border border-gray-300 p-3 text-xs text-gray-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setRejectModal(null)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim() || rejectMutation.isPending}
                className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {rejectMutation.isPending && (
                  <Loader2 size={12} className="animate-spin" />
                )}
                Reject Leave
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  label,
  count,
  color,
  bgColor,
  dotColor,
}: {
  label: string;
  count: number;
  color: string;
  bgColor: string;
  dotColor: string;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center gap-3 p-4">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${bgColor}`}
        >
          <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
        </div>
        <div>
          <p className="text-[10px] font-medium text-gray-500">{label}</p>
          <p className={`text-2xl font-bold tracking-tight ${color}`}>
            {count}
          </p>
        </div>
      </div>
    </div>
  );
}
