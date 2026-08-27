"use client";

import { useState, ChangeEvent } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Calendar,
  UserRound,
  Plus,
  Paperclip,
  X,
  FileText,
  Info,
  ChevronDown,
} from "lucide-react";
import { useActiveLeaveTypes, useLeaveTypes } from "@/hooks/useLeaveTypes";

export default function LeaveApplyPage() {
  const [activeTab, setActiveTab] = useState<"Apply" | "Pending" | "History">("Apply");

  const [form, setForm] = useState({
    leaveType: "",
    fromDate: "",
    fromSession: "Session 1",
    toDate: "",
    toSession: "Session 2",
    contact: "",
    reason: "",
  });

  const [ccList, setCcList] = useState<string[]>([]);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddCC = () => {
    const email = window.prompt("Enter CC email address:");
    if (email && email.trim() && !ccList.includes(email.trim())) {
      setCcList((prev) => [...prev, email.trim()]);
    }
  };

  const handleRemoveCC = (emailToRemove: string) => {
    setCcList((prev) => prev.filter((email) => email !== emailToRemove));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  const {
    data:leaveTypeKeys,
    isLoading:leaveTypeKeysLoading,
    isError:leaveTypeKeysError
  }=useLeaveTypes()

const {
  data: leaveTypes = [],
  isLoading: leaveTypesLoading,
  isError: leaveTypesError,
} = useActiveLeaveTypes();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased">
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
          />
        )}

        {activeTab === "Pending" && (
          <EmptyState
            title="No Pending Requests"
            description="You currently have no pending leave requests awaiting approval."
          />
        )}

        {activeTab === "History" && (
          <EmptyState
            title="No Past History"
            description="Your historical leave applications and records will appear here."
          />
        )}
      </main>
    </div>
  );
}

/* =========================================================
   LEAVE APPLICATION FORM
========================================================= */

interface LeaveApplicationFormProps {
  form: {
    leaveType: string;
    fromDate: string;
    fromSession: string;
    toDate: string;
    toSession: string;
    contact: string;
    reason: string;
  };
  handleChange: (field: any, value: string) => void;
  ccList: string[];
  onAddCC: () => void;
  onRemoveCC: (email: string) => void;
  attachedFile: File | null;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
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
}: LeaveApplicationFormProps) {
  const [showBanner, setShowBanner] = useState(true);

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
      <form onSubmit={(e) => e.preventDefault()} className="space-y-6 px-6 py-6">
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

{leaveTypes.map((leaveType: any) => (
  <option
    key={leaveType.id}
    value={leaveType.id}
  >
    {leaveType.type}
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
              <select
                value={form.fromSession}
                onChange={(e) => handleChange("fromSession", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Session 1">Session 1 (Morning)</option>
                <option value="Session 2">Session 2 (Afternoon)</option>
              </select>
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
              <select
                value={form.toSession}
                onChange={(e) => handleChange("toSession", e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="Session 1">Session 1 (Morning)</option>
                <option value="Session 2">Session 2 (Afternoon)</option>
              </select>
            </div>

            {/* Leave Balance Panel */}
            <div className="flex flex-col justify-center rounded-lg border border-slate-200/60 bg-white p-3 text-xs shadow-xs lg:col-span-1">
              <div className="flex justify-between text-slate-500">
                <span>Balance:</span>
                <span className="font-semibold text-slate-700">12 Days</span>
              </div>
              <div className="mt-1 flex justify-between text-slate-500">
                <span>Applying For:</span>
                <span className="font-semibold text-blue-600">0 Days</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Approver & CC Section */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Applying To */}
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
                <p className="text-[11px] text-slate-500">manager@company.com</p>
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
            Reason for Leave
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

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-700 active:bg-blue-800"
          >
            Submit Application
          </button>
        </div>
      </form>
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