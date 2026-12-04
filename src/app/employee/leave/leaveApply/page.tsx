"use client";

import { useState, useMemo, ChangeEvent } from "react";
import { AxiosError, isAxiosError } from "axios";
import {
  CalendarDays,
  UserRound,
  Plus,
  Paperclip,
  X,
  FileText,
  Info,
  Loader2,
  XCircle,
} from "lucide-react";
import { useActiveLeaveTypes } from "@/hooks/useLeaveTypes";
import { useApplyLeave, useMyLeaveRequests, useCancelLeaveRequest } from "@/hooks/useLeaveRequests";
import { uploadLeaveDocument } from "@/services/leaveRequest.service";
import { useMyLeaveBalances } from "@/hooks/useLeaveBalances";
import type { LeaveType } from "@/types/leave";
import type { LeaveSession } from "@/types/leaveRequest";

const SESSION_OPTIONS: { value: LeaveSession; label: string }[] = [
  { value: "FULL_DAY", label: "Full Day" },
  { value: "FIRST_HALF", label: "First Half (Morning)" },
  { value: "SECOND_HALF", label: "Second Half (Afternoon)" },
];

export default function LeaveApplyPage() {
  const [activeTab, setActiveTab] = useState<"Apply" | "Pending" | "History">("Apply");

  const [form, setForm] = useState({
    leaveType: "",
    fromDate: "",
    fromSession: "FULL_DAY",
    toDate: "",
    toSession: "FULL_DAY",
    contact: "",
    reason: "",
  });

  const [ccList, setCcList] = useState<string[]>([]);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  const { data: myBalances = [] } = useMyLeaveBalances();  const { data: leaveTypes = [],
    isLoading: leaveTypesLoading,
    isError: leaveTypesError,
  } = useActiveLeaveTypes();

  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState("");

  const applyLeaveMutation = useApplyLeave();

  // Find the balance for the selected leave type
  const selectedBalance = useMemo(() => {
    if (!form.leaveType || !myBalances.length) return null;
    return myBalances.find((b) => b.leaveTypeId === form.leaveType) || null;
  }, [form.leaveType, myBalances]);

  // Find the selected leave type to check allowHalfDay
  const selectedLeaveTypeInfo = useMemo(() => {
    if (!form.leaveType || !leaveTypes.length) return null;
    return leaveTypes.find((t: LeaveType) => t.id === form.leaveType) || null;
  }, [form.leaveType, leaveTypes]);

  const allowHalfDay = selectedLeaveTypeInfo?.allowHalfDay ?? false;

  // Calculate the number of days being applied for
  const calculatedDays = useMemo(() => {
    if (!form.fromDate || !form.toDate) return 0;
    const fromDate = new Date(form.fromDate);
    const toDate = new Date(form.toDate);
    if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime()) || toDate < fromDate) return 0;
    let days = 0;
    const current = new Date(fromDate);
    while (current <= toDate) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) days++;
      current.setDate(current.getDate() + 1);
    }
    // Adjust for half days
    if (form.fromSession === "FIRST_HALF" || form.fromSession === "SECOND_HALF") days -= 0.5;
    if (form.toSession === "FIRST_HALF" || form.toSession === "SECOND_HALF") {
      if (fromDate.getTime() !== toDate.getTime()) days -= 0.5;
    }
    return days > 0 ? days : 0;
  }, [form.fromDate, form.toDate, form.fromSession, form.toSession]);

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // Reset session to FULL_DAY when leave type changes (if half day not allowed)
      ...(field === "leaveType"
        ? { fromSession: "FULL_DAY", toSession: "FULL_DAY" }
        : {}),
    }));
  };

  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleAddCC = () => {
    const email = window.prompt("Enter CC email address:");
    if (email && email.trim()) {
      const trimmed = email.trim().toLowerCase();
      if (!isValidEmail(trimmed)) {
        setSubmitError("Please enter a valid email address.");
        return;
      }
      if (ccList.includes(trimmed)) {
        setSubmitError("This email is already in the CC list.");
        return;
      }
      setSubmitError("");
      setCcList((prev) => [...prev, trimmed]);
    }
  };

  const handleRemoveCC = (emailToRemove: string) => {
    setCcList((prev) => prev.filter((email) => email !== emailToRemove));
  };

  const ALLOWED_FILE_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
    "image/png",
    "image/jpeg",
  ];
  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        setSubmitError(
          "Invalid file type. Allowed: PDF, DOC, DOCX, XLS, XLSX, TXT, PNG, JPG"
        );
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setSubmitError("File size exceeds the 10MB limit.");
        return;
      }
      setSubmitError("");
      setAttachedFile(file);
    }
  };

  const resetForm = () => {
    setForm({
      leaveType: "",
      fromDate: "",
      fromSession: "FULL_DAY",
      toDate: "",
      toSession: "FULL_DAY",
      contact: "",
      reason: "",
    });
    setCcList([]);
    setAttachedFile(null);
    setSubmitError("");
    setSubmitSuccess("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitSuccess("");

    if (!form.leaveType) {
      setSubmitError("Please select a leave type.");
      return;
    }
    if (!form.fromDate || !form.toDate) {
      setSubmitError("Please select both from and to dates.");
      return;
    }
    if (!form.reason.trim()) {
      setSubmitError("Reason for leave is required.");
      return;
    }

    const selectedLeaveType = leaveTypes.find(
      (t: LeaveType) => t.id === form.leaveType
    );

    if (selectedLeaveType?.requiresDocument && !attachedFile) {
      setSubmitError("This leave type requires a supporting document.");
      return;
    }

    let documentUrl: string | undefined;

    // Upload file to S3 first if attached
    if (attachedFile) {
      try {
        const uploadResult = await uploadLeaveDocument(attachedFile);
        documentUrl = uploadResult.url;
      } catch (uploadError: unknown) {
        const message = isAxiosError<{ message?: string }>(uploadError)
          ? uploadError.response?.data?.message || uploadError.message
          : uploadError instanceof Error
            ? uploadError.message
            : "Failed to upload document.";
        setSubmitError(message);
        return;
      }
    }

    applyLeaveMutation.mutate(
      {
        leaveTypeId: form.leaveType,
        fromDate: form.fromDate,
        toDate: form.toDate,
        fromSession: form.fromSession as LeaveSession,
        toSession: form.toSession as LeaveSession,
        contactDetails: form.contact.trim() || undefined,
        reason: form.reason.trim(),
        ccRecipients: ccList.length > 0 ? ccList : undefined,
        documentUrl,
      },
      {
        onSuccess: (data) => {
          console.log("Leave request submitted:", data);
          setSubmitSuccess("Leave request submitted successfully!");
          resetForm();
        },
        onError: (error) => {
          const axiosError = error as AxiosError<{
            message?: string;
          }>;
          const message =
            axiosError?.response?.data?.message ||
            "Failed to submit leave request.";
          console.error("Apply leave error:", error);
          setSubmitError(message);
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 antialiased">
      <main className="mx-auto max-w-8xl px-2 py-8 sm:px-4 lg:px-1">
        {/* Navigation Tabs */}
        <div className="mb-6 flex justify-center">
          <nav className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-1 shadow-sm">
            {(["Apply", "Pending", "History"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-md px-5 py-2 text-xs font-semibold transition-all duration-150 ${
                  activeTab === tab
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Dynamic Content */}
        {activeTab === "Apply" && (
          <LeaveApplicationForm
            form={form}
            handleChange={handleChange}
            ccList={ccList}
            onAddCC={handleAddCC}
            onRemoveCC={handleRemoveCC}
            attachedFile={attachedFile}
            onFileChange={handleFileChange}
            onRemoveFile={() => setAttachedFile(null)}
            leaveTypes={leaveTypes}
            leaveTypesLoading={leaveTypesLoading}
            leaveTypesError={leaveTypesError}
            allowHalfDay={allowHalfDay}
            selectedIsPaid={selectedLeaveTypeInfo?.isPaid}
            selectedBalance={selectedBalance}
            calculatedDays={calculatedDays}
            onReset={resetForm}
            onSubmit={handleSubmit}
            isSubmitting={applyLeaveMutation.isPending}
            submitError={submitError}
            submitSuccess={submitSuccess}
          />
        )}

        {activeTab === "Pending" && (
          <PendingRequestsSection />
        )}

        {activeTab === "History" && (
          <HistoryRequestsSection />
        )}
      </main>
    </div>
  );
}

/* =========================================================
   LEAVE APPLICATION FORM
========================================================= */

type LeaveFormState = {
  leaveType: string;
  fromDate: string;
  fromSession: string;
  toDate: string;
  toSession: string;
  contact: string;
  reason: string;
};

interface LeaveApplicationFormProps {
  form: LeaveFormState;
  handleChange: (field: keyof LeaveFormState, value: string) => void;
  ccList: string[];
  onAddCC: () => void;
  onRemoveCC: (email: string) => void;
  attachedFile: File | null;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
  leaveTypes: LeaveType[];
  leaveTypesLoading: boolean;
  leaveTypesError: boolean;
  allowHalfDay: boolean;
  selectedIsPaid?: boolean;
  selectedBalance: { remaining: number } | null;
  calculatedDays: number;
  onReset: () => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  submitError: string;
  submitSuccess: string;
}

function LeaveApplicationForm({
  form,
  handleChange,
  ccList,
  onAddCC,
  onRemoveCC,
  attachedFile,
  onFileChange,
  onRemoveFile,
  leaveTypes,
  leaveTypesLoading,
  leaveTypesError,
  allowHalfDay,
  selectedIsPaid,
  selectedBalance,
  calculatedDays,
  onReset,
  onSubmit,
  isSubmitting,
  submitError,
  submitSuccess,
}: LeaveApplicationFormProps) {
  const [showBanner, setShowBanner] = useState(true);

  // Filter session options based on allowHalfDay
  const sessionOptions = allowHalfDay
    ? SESSION_OPTIONS
    : SESSION_OPTIONS.filter((opt) => opt.value === "FULL_DAY");

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Information Banner */}
      {showBanner && (
        <div className="flex items-start justify-between border-b border-amber-100 bg-amber-50/70 px-6 py-3.5 transition-all">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-xs text-amber-900 leading-relaxed">
              Leave is granted by the organization in accordance with company policy. Ensure your requests are submitted in advance for timely approval.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBanner(false)}
            className="ml-4 shrink-0 text-xs font-semibold text-amber-700 hover:text-amber-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Header */}
      <div className="border-b border-slate-100 px-6 py-4">
        <h1 className="text-base font-semibold text-slate-900">
          Apply for Leave
        </h1>
        <p className="text-xs text-slate-500">Fill in the details below to request time off.</p>
      </div>

      {/* Main Form Elements */}
      <form onSubmit={onSubmit} className="space-y-6 px-6 py-6">
        {/* Row 1: Leave Type */}
        <div className="max-w-xs">
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Leave Type <span className="text-red-500">*</span>
          </label>
          <select
            value={form.leaveType}
            onChange={(e) => handleChange("leaveType", e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">Select leave type</option>

            {leaveTypesLoading && (
              <option value="" disabled>
                Loading leave types...
              </option>
            )}

            {leaveTypesError && (
              <option value="" disabled>
                Failed to load leave types
              </option>
            )}

            {leaveTypes.map((leaveType: LeaveType) => (
              <option key={leaveType.id} value={leaveType.id}>
                {leaveType.name}
              </option>
            ))}
          </select>
        </div>

        {/* Row 2: Date and Sessions Grid */}
        <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {/* From Date */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                From Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={form.fromDate}
                  onChange={(e) => handleChange("fromDate", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* From Session */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Session
              </label>
              {allowHalfDay ? (
                <select
                  value={form.fromSession}
                  onChange={(e) => handleChange("fromSession", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {sessionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Full Day
                </div>
              )}
            </div>

            {/* To Date */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                To Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={form.toDate}
                  onChange={(e) => handleChange("toDate", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* To Session */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Session
              </label>
              {allowHalfDay ? (
                <select
                  value={form.toSession}
                  onChange={(e) => handleChange("toSession", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  {sessionOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Full Day
                </div>
              )}
            </div>

            {/* Leave Balance Panel */}
            <div className="flex flex-col justify-center rounded-lg border border-slate-200/60 bg-white p-3 text-xs shadow-xs lg:col-span-1">
              <div className="flex justify-between text-slate-500">
                <span>Balance:</span>
                <span className="font-semibold text-slate-700">
                  {selectedIsPaid === false
                    ? "Not balance-limited"
                    : selectedBalance
                      ? `${selectedBalance.remaining} Days`
                      : "Not configured"}
                </span>
              </div>
              <div className="mt-1 flex justify-between text-slate-500">
                <span>Applying For:</span>
                <span className="font-semibold text-blue-600">
                  {calculatedDays > 0 ? `${calculatedDays} Day${calculatedDays !== 1 ? "s" : ""}` : "—"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Approver & CC Section */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Applying To - auto assigned to reporting manager */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Applying To
            </label>
            <div className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <UserRound className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">Reporting Manager</p>
                <p className="text-[11px] text-slate-500">Auto-assigned upon submission</p>
              </div>
            </div>
          </div>

          {/* CC Recipient List */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              CC To
            </label>
            <div className="flex min-h-[42px] flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2">
              {ccList.map((email) => (
                <span
                  key={email}
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs text-slate-700 border border-slate-200"
                >
                  {email}
                  <button
                    type="button"
                    onClick={() => onRemoveCC(email)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={onAddCC}
                className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-blue-500 hover:text-blue-600 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Recipient
              </button>
            </div>
          </div>
        </div>

        {/* Row 4: Contact Details */}
        <div className="max-w-md">
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Emergency Contact Number
          </label>
          <input
            type="text"
            placeholder="e.g. +1 555-0199"
            value={form.contact}
            onChange={(e) => handleChange("contact", e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Row 5: Reason */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Reason for Leave <span className="text-red-500">*</span>
          </label>
          <textarea
            rows={3}
            value={form.reason}
            onChange={(e) => handleChange("reason", e.target.value)}
            placeholder="Provide brief details regarding your leave request..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Row 6: Attachment */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-slate-700">
            Supporting Document
          </label>
          <div className="flex items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-within:ring-2 focus-within:ring-blue-500/20">
              <Paperclip className="h-3.5 w-3.5 text-slate-500" />
              <span>Attach File</span>
              <input
                type="file"
                className="sr-only"
                onChange={onFileChange}
                accept=".pdf,.xls,.xlsx,.doc,.docx,.txt,.png,.jpg,.jpeg"
              />
            </label>

            {attachedFile ? (
              <div className="flex items-center gap-2 rounded-md bg-blue-50 px-2.5 py-1.5 text-xs text-blue-700 border border-blue-200">
                <FileText className="h-3.5 w-3.5" />
                <span className="max-w-[150px] truncate">{attachedFile.name}</span>
                <button
                  type="button"
                  onClick={onRemoveFile}
                  className="text-blue-500 hover:text-blue-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400">
                Supports PDF, DOCX, PNG, JPG up to 10MB
              </span>
            )}
          </div>
        </div>

        {/* Form Messages */}
        {submitError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {submitError}
          </div>
        )}

        {submitSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-xs text-green-700">
            {submitSuccess}
          </div>
        )}

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onReset}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Submitting..." : "Submit Application"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================
   PENDING REQUESTS SECTION
========================================================= */

function PendingRequestsSection() {
  const { data: allRequests = [], isLoading } = useMyLeaveRequests();
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "APPROVED" | "REJECTED">("ALL");
  const cancelMutation = useCancelLeaveRequest();

  const filtered = allRequests.filter((r) => statusFilter === "ALL" || r.status === statusFilter);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  };

  const STATUS_MAP: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    PENDING: { bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-500", label: "Pending" },
    APPROVED: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500", label: "Approved" },
    REJECTED: { bg: "bg-red-50", text: "text-red-600", dot: "bg-red-500", label: "Rejected" },
    CANCELLED: { bg: "bg-gray-100", text: "text-gray-500", dot: "bg-gray-400", label: "Cancelled" },
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h1 className="text-base font-semibold text-slate-900">My Leave Requests</h1>
        <p className="text-xs text-slate-500">Track status of your leave applications.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          <span className="ml-2 text-xs text-slate-500">Loading…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-800">No Requests Found</h3>
          <p className="mt-1 max-w-xs text-center text-xs text-slate-500">No leave requests match the selected filter.</p>
        </div>
      ) : (
        <>
          {/* Filter Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 pt-4">
            {["ALL", "PENDING", "APPROVED", "REJECTED"].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f as typeof statusFilter)}
                className={`rounded-md px-3 py-1.5 text-[10px] font-semibold transition-all ${
                  statusFilter === f
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {/* Table Header */}
          <div className="hidden grid-cols-[2fr_1.5fr_1fr_1fr_1fr_1fr_80px] gap-3 bg-slate-50 px-6 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid">
            <span>Leave Type</span>
            <span>Date</span>
            <span>Days</span>
            <span>Reason</span>
            <span>Status</span>
            <span>Contact</span>
            <span>Action</span>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-slate-100">
            {filtered.map((req) => (
              <div key={req.id} className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-[2fr_1.5fr_1fr_1fr_1fr_1fr] sm:items-center sm:gap-3">
                {/* Leave Type */}
                <div>
                  <p className="text-xs font-semibold text-slate-800">{req.leaveType?.name || "Leave"}</p>
                  <p className="text-[10px] text-slate-400">{req.leaveType?.code}</p>
                </div>

                {/* Date */}
                <div className="text-xs text-slate-600">
                  {formatDate(req.fromDate)}
                  {req.fromDate !== req.toDate && <> – {formatDate(req.toDate)}</>}
                </div>

                {/* Days */}
                <div className="text-xs text-slate-600">{req.totalDays} {Number(req.totalDays) === 1 ? "day" : "days"}</div>

                {/* Reason */}
                <div className="text-xs text-slate-500 line-clamp-1">{req.reason}</div>

                {/* Status */}
                <div>
                  {(() => {
                    const s = STATUS_MAP[req.status] || STATUS_MAP.PENDING;
                    return (
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold ${s.bg} ${s.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    );
                  })()}
                </div>

                {/* Contact */}
                <div className="text-xs text-slate-500">{req.contactDetails || "—"}</div>

                {/* Action */}
                <div>
                  {req.status === "PENDING" && (
                    <button
                      onClick={() => cancelMutation.mutate(req.id)}
                      disabled={cancelMutation.isPending}
                      className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1.5 text-[10px] font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={11} />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================================
   HISTORY REQUESTS SECTION
========================================================= */

function HistoryRequestsSection() {
  const { data: allRequests = [], isLoading } = useMyLeaveRequests();

  const historyRequests = allRequests.filter((r) => r.status !== "PENDING");

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  };

  const STATUS_MAP: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    PENDING: { bg: "bg-yellow-50", text: "text-yellow-700", dot: "bg-yellow-500", label: "Pending" },
    APPROVED: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500", label: "Approved" },
    REJECTED: { bg: "bg-red-50", text: "text-red-600", dot: "bg-red-500", label: "Rejected" },
    CANCELLED: { bg: "bg-gray-100", text: "text-gray-500", dot: "bg-gray-400", label: "Cancelled" },
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-4">
        <h1 className="text-base font-semibold text-slate-900">Leave History</h1>
        <p className="text-xs text-slate-500">Your past leave applications and their outcomes.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
          <span className="ml-2 text-xs text-slate-500">Loading…</span>
        </div>
      ) : historyRequests.length === 0 ? (
        <div className="flex min-h-[250px] flex-col items-center justify-center p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <CalendarDays className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-800">No Past History</h3>
          <p className="mt-1 max-w-xs text-center text-xs text-slate-500">Your historical leave applications and records will appear here.</p>
        </div>
      ) : (
        <>
          <div className="hidden grid-cols-[2fr_1.5fr_1fr_1fr_1fr] gap-3 bg-slate-50 px-6 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:grid">
            <span>Leave Type</span>
            <span>Date</span>
            <span>Days</span>
            <span>Reason</span>
            <span>Status</span>
          </div>
          <div className="divide-y divide-slate-100">
            {historyRequests.map((req) => (
              <div key={req.id} className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-[2fr_1.5fr_1fr_1fr_1fr] sm:items-center sm:gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-800">{req.leaveType?.name || "Leave"}</p>
                  <p className="text-[10px] text-slate-400">{req.leaveType?.code}</p>
                </div>
                <div className="text-xs text-slate-600">
                  {formatDate(req.fromDate)}
                  {req.fromDate !== req.toDate && <> – {formatDate(req.toDate)}</>}
                </div>
                <div className="text-xs text-slate-600">{req.totalDays} {Number(req.totalDays) === 1 ? "day" : "days"}</div>
                <div className="text-xs text-slate-500 line-clamp-1">{req.reason}</div>
                <div>
                  {(() => {
                    const s = STATUS_MAP[req.status] || STATUS_MAP.PENDING;
                    return (
                      <span className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[10px] font-semibold ${s.bg} ${s.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    );
                  })()}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* =========================================================
   EMPTY STATE COMPONENT
========================================================= */

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[350px] w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <CalendarDays className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-slate-500">{description}</p>
    </div>
  );
}
