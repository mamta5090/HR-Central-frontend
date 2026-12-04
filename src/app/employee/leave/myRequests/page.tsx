"use client";

import { useMyLeaveRequests, useCancelLeaveRequest } from "@/hooks/useLeaveRequests";
import { LeaveRequestStatus } from "@/types/leaveRequest";
import { Loader2, XCircle } from "lucide-react";

const STATUS_STYLES: Record<LeaveRequestStatus, { bg: string; text: string; dot: string; label: string }> = {
  PENDING: { bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-500", label: "Pending" },
  APPROVED: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500", label: "Approved" },
  REJECTED: { bg: "bg-red-50", text: "text-red-600", dot: "bg-red-500", label: "Rejected" },
  CANCELLED: { bg: "bg-gray-100", text: "text-gray-500", dot: "bg-gray-400", label: "Cancelled" },
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: LeaveRequestStatus }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold ${s.bg} ${s.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export default function MyRequestsPage() {
  const { data: requests, isLoading, error } = useMyLeaveRequests();
  const cancelMutation = useCancelLeaveRequest();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900">My Leave Requests</h1>
        <p className="mt-1 text-xs text-slate-500">Track the status of all your leave applications.</p>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
          <span className="ml-3 text-sm text-slate-500">Loading your leave requests…</span>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load leave requests. Please try again.
        </div>
      )}

      {/* Requests Table */}
      {!isLoading && !error && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          {/* Table Header */}
          <div className="hidden grid-cols-[2fr_1.2fr_1.5fr_1fr_1fr_80px] gap-3 bg-slate-50 px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid">
            <span>Leave Type</span>
            <span>Date</span>
            <span>Duration</span>
            <span>Reason</span>
            <span>Status</span>
            <span>Action</span>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-slate-100">
            {requests && requests.length === 0 && (
              <div className="py-12 text-center text-sm text-slate-400">
                You have not applied for any leave yet.
              </div>
            )}

            {requests?.map((req) => (
              <div
                key={req.id}
                className="grid grid-cols-1 gap-2 border-b border-slate-100 px-5 py-4 last:border-b-0 sm:grid-cols-[2fr_1.2fr_1.5fr_1fr_1fr_80px] sm:items-center sm:gap-3"
              >
                {/* Leave Type */}
                <div>
                  <p className="text-xs font-semibold text-slate-800">{req.leaveType?.name || "Leave"}</p>
                  <p className="text-[10px] text-slate-400">{req.leaveType?.code}</p>
                </div>

                {/* Date */}
                <div className="text-xs text-slate-600">
                  {formatDate(req.fromDate)}
                  {req.fromDate !== req.toDate && (
                    <> – {formatDate(req.toDate)}</>
                  )}
                </div>

                {/* Duration */}
                <div className="text-xs text-slate-600">
                  {req.totalDays} {Number(req.totalDays) === 1 ? "day" : "days"}
                  {req.fromSession !== "FULL_DAY" && (
                    <span className="ml-1 text-[10px] text-slate-400">
                      ({req.fromSession === "FIRST_HALF" ? "1st Half" : "2nd Half"})
                    </span>
                  )}
                </div>

                {/* Reason */}
                <div className="text-xs text-slate-500 line-clamp-1">
                  {req.reason}
                  {req.status === "REJECTED" && req.rejectionReason && (
                    <p className="mt-0.5 text-[10px] text-red-500 line-clamp-1">
                      Rejected: {req.rejectionReason}
                    </p>
                  )}
                  {req.status === "APPROVED" && req.approvalRemarks && (
                    <p className="mt-0.5 text-[10px] text-green-700 line-clamp-1">
                      {req.approvalRemarks}
                    </p>
                  )}
                  {req.documentUrl && (
                    <a
                      href={req.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-[10px] font-medium text-blue-600 hover:underline"
                    >
                      Supporting document
                    </a>
                  )}
                </div>

                {/* Status */}
                <div>
                  <StatusBadge status={req.status} />
                </div>

                {/* Action */}
                <div>
                  {req.status === "PENDING" && (
                    <button
                      onClick={() => cancelMutation.mutate(req.id)}
                      disabled={cancelMutation.isPending}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-[10px] font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={12} />
                      Cancel
                    </button>
                  )}
                  {req.approvalHistory && req.approvalHistory.length > 0 && (
                    <details className="mt-2 text-[10px] text-slate-500">
                      <summary className="cursor-pointer font-medium text-blue-600">
                        Approval history
                      </summary>
                      <div className="mt-1 space-y-1">
                        {req.approvalHistory.map((event) => (
                          <p key={event.id}>
                            {event.action} · {event.actor?.name || "System"}
                            {event.remarks ? ` · ${event.remarks}` : ""}
                            {" · "}
                            {formatDate(event.createdAt)}
                          </p>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
