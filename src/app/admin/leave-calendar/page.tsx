"use client";

import { useState, useRef, useCallback } from "react";
import {
  Upload,
  FileText,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  CalendarDays,
  ExternalLink,
  Search,
  LayoutGrid,
  List,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import {
  useLeaveCalendarPdf,
  useUploadLeaveCalendarPdf,
  useDeleteLeaveCalendarPdf,
} from "@/hooks/useLeaveCalendarPdf";
import { useCalendarData } from "@/hooks/useCalendarData";
import { resolveFileUrl } from "@/lib/fileUrl";
import type { Holiday, HolidayCategory } from "@/types/holiday";

const ALLOWED_MIME = "application/pdf";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatHolidayDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getMonthShort(dateStr: string): string {
  return new Date(dateStr)
    .toLocaleDateString("en-US", { month: "short" })
    .toUpperCase();
}

function getDayNum(dateStr: string): string {
  return new Date(dateStr).getDate().toString();
}

/* =========================================================
   ADMIN LEAVE CALENDAR PAGE
========================================================= */

export default function AdminLeaveCalendarPage() {
  const currentYear = new Date().getFullYear();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Calendar state
  const [activeTab, setActiveTab] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data: existingPdf, isLoading: pdfLoading } =
    useLeaveCalendarPdf(currentYear);
  const uploadMutation = useUploadLeaveCalendarPdf();
  const deleteMutation = useDeleteLeaveCalendarPdf();

  // Calendar data (holidays)
  const { data: calendarData, isLoading: calendarLoading } =
    useCalendarData(currentYear);

  const holidays = calendarData?.holidays || [];

  const clearSelection = useCallback(() => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const validateFile = (file: File): string | null => {
    if (file.type !== ALLOWED_MIME) {
      return "Only PDF files are allowed. Please select a .pdf file.";
    }
    return null;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      setFeedback({ type: "error", message: error });
      return;
    }

    setSelectedFile(file);
    setFeedback(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      setFeedback({ type: "error", message: error });
      return;
    }

    setSelectedFile(file);
    setFeedback(null);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setFeedback(null);

    try {
      await uploadMutation.mutateAsync({
        file: selectedFile,
        year: currentYear,
      });

      setFeedback({
        type: "success",
        message: existingPdf
          ? "PDF replaced and holidays extracted successfully!"
          : "PDF uploaded and holidays extracted successfully!",
      });
      clearSelection();
    } catch (err: unknown) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setFeedback({
        type: "error",
        message:
          e?.response?.data?.message ||
          e?.message ||
          "Failed to upload PDF. Please try again.",
      });
    }
  };

  const handleDelete = async () => {
    if (!existingPdf) return;

    if (
      !confirm(
        "Are you sure you want to delete the current leave calendar PDF and its holidays?"
      )
    ) {
      return;
    }

    setFeedback(null);

    try {
      // Pass year as identifier — backend resolves by ID or year
      await deleteMutation.mutateAsync(String(existingPdf.year));
      setFeedback({
        type: "success",
        message: "PDF and holidays deleted successfully.",
      });
    } catch (err: unknown) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setFeedback({
        type: "error",
        message:
          e?.response?.data?.message ||
          e?.message ||
          "Failed to delete PDF. Please try again.",
      });
    }
  };

  const isUploading = uploadMutation.isPending;
  const isDeleting = deleteMutation.isPending;

  // Summary calculations
  const totalHolidays = holidays.length;
  const mandatoryOffs = holidays.filter((h) => h.isMandatory).length;
  const restrictedLeaves = holidays.filter((h) => !h.isMandatory).length;

  // Filter logic
  const filteredHolidays = holidays.filter((holiday) => {
    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Mandatory" && holiday.isMandatory) ||
      (activeTab === "Restricted" && !holiday.isMandatory) ||
      holiday.category === activeTab.toUpperCase();

    const matchesSearch =
      holiday.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      holiday.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (holiday.description || "").toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-6 bg-slate-50/50 p-4 md:p-6 lg:p-8 antialiased">
      <div className="mx-auto max-w-6xl">
        {/* =====================================================
            HEADER
        ===================================================== */}
        <div className="mb-7">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#0BA5F5]">
              <CalendarDays size={18} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Leave Calendar {currentYear}
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                Official company holiday schedule, gazetted holidays, and
                optional restricted days.
              </p>
            </div>
          </div>
        </div>

        {/* Feedback */}
        {feedback && (
          <div
            className={`mb-5 flex items-start gap-3 rounded-xl border p-4 ${
              feedback.type === "success"
                ? "border-green-200 bg-green-50"
                : "border-red-200 bg-red-50"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
            ) : (
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            )}
            <div>
              <p
                className={`text-sm font-semibold ${
                  feedback.type === "success" ? "text-green-800" : "text-red-800"
                }`}
              >
                {feedback.type === "success" ? "Success" : "Error"}
              </p>
              <p
                className={`mt-0.5 text-xs ${
                  feedback.type === "success" ? "text-green-600" : "text-red-600"
                }`}
              >
                {feedback.message}
              </p>
            </div>
          </div>
        )}

        {/* =====================================================
            CURRENT PDF STATUS
        ===================================================== */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">
              Current Holiday Calendar PDF
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {existingPdf
                ? "A PDF is currently uploaded for this year."
                : "No PDF has been uploaded for this year yet."}
            </p>
          </div>

          <div className="px-6 py-5">
            {pdfLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                <span className="ml-2 text-sm text-gray-500">Loading...</span>
              </div>
            ) : existingPdf ? (
              <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                      <FileText size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {existingPdf.fileName}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {formatFileSize(existingPdf.fileSize)} · Uploaded{" "}
                        {formatDate(existingPdf.createdAt)}
                        {existingPdf.uploadedBy && (
                          <> by {existingPdf.uploadedBy.name}</>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <a
                      href={resolveFileUrl(existingPdf.fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                      title="Open PDF"
                    >
                      <ExternalLink size={14} />
                    </a>
                    <a
                      href={resolveFileUrl(existingPdf.fileUrl)}
                      download={existingPdf.fileName}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                      title="Download PDF"
                    >
                      <Download size={14} />
                    </a>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                      title="Delete PDF"
                    >
                      {isDeleting ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-gray-300 py-8 text-center">
                <FileText className="mx-auto h-10 w-10 text-gray-300" />
                <p className="mt-2 text-sm font-medium text-gray-500">
                  No PDF uploaded
                </p>
                <p className="mt-0.5 text-xs text-gray-400">
                  Upload a holiday calendar PDF to display the holiday schedule.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* =====================================================
            UPLOAD / REPLACE SECTION
        ===================================================== */}
        <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-4">
            <h2 className="text-sm font-semibold text-gray-900">
              {existingPdf ? "Replace PDF" : "Upload PDF"}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Select a PDF file to {existingPdf ? "replace" : "upload"} the
              holiday calendar for {currentYear}. The PDF will be parsed to
              extract holiday data.
            </p>
          </div>

          <div className="px-6 py-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition ${
                dragOver
                  ? "border-blue-400 bg-blue-50"
                  : selectedFile
                  ? "border-green-300 bg-green-50"
                  : "border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />

              {selectedFile ? (
                <>
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                  <p className="mt-2 text-sm font-semibold text-green-800">
                    {selectedFile.name}
                  </p>
                  <p className="mt-0.5 text-xs text-green-600">
                    {formatFileSize(selectedFile.size)} · Click to change file
                  </p>
                </>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-gray-400" />
                  <p className="mt-2 text-sm font-medium text-gray-600">
                    Click to select or drag & drop a PDF
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    PDF files only
                  </p>
                </>
              )}
            </div>

            {selectedFile && (
              <div className="mt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={clearSelection}
                  disabled={isUploading}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex items-center gap-2 rounded-lg bg-[#0BA5F5] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#078fd4] disabled:opacity-60"
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Uploading & Parsing...
                    </>
                  ) : existingPdf ? (
                    <>
                      <Upload size={16} />
                      Replace PDF
                    </>
                  ) : (
                    <>
                      <Upload size={16} />
                      Upload PDF
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* =====================================================
            HOLIDAY CALENDAR SECTION
        ===================================================== */}

        {calendarLoading ? (
          <div className="mt-6 flex items-center justify-center rounded-xl border border-gray-200 bg-white py-12">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            <span className="ml-2 text-sm text-gray-500">
              Loading holiday calendar...
            </span>
          </div>
        ) : holidays.length > 0 ? (
          <>
            {/* Summary Cards */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <MetricCard
                title="Total Holidays"
                value={`${totalHolidays} Days`}
                subtitle={`Calendar Year ${currentYear}`}
                icon={<CalendarDays className="h-5 w-5 text-blue-600" />}
                bg="bg-blue-50"
              />
              <MetricCard
                title="Mandatory Offs"
                value={`${mandatoryOffs} Days`}
                subtitle="Fixed company holidays"
                icon={<CheckCircle className="h-5 w-5 text-emerald-600" />}
                bg="bg-emerald-50"
              />
              <MetricCard
                title="Restricted Leaves"
                value={`${restrictedLeaves} Days`}
                subtitle="Optional leave quota"
                icon={<Sparkles className="h-5 w-5 text-purple-600" />}
                bg="bg-purple-50"
              />
            </div>

            {/* Filter Bar */}
            <div className="mt-6 flex flex-col gap-4 rounded-xl border border-gray-200/80 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-1">
                {["All", "Mandatory", "Restricted", "National", "Festival"].map(
                  (tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                        activeTab === tab
                          ? "bg-gray-900 text-white shadow-xs"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                      }`}
                    >
                      {tab}
                    </button>
                  )
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search holiday..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50/50 py-1.5 pl-9 pr-3 text-xs text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`rounded-md p-1.5 transition ${
                      viewMode === "grid"
                        ? "bg-white text-gray-800 shadow-xs"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`rounded-md p-1.5 transition ${
                      viewMode === "list"
                        ? "bg-white text-gray-800 shadow-xs"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Holiday Cards */}
            {filteredHolidays.length === 0 ? (
              <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
                <CalendarDays className="h-10 w-10 text-gray-300" />
                <h3 className="mt-3 text-sm font-semibold text-gray-800">
                  No holidays found
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Try adjusting your search or filter settings.
                </p>
              </div>
            ) : viewMode === "grid" ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredHolidays.map((holiday) => (
                  <HolidayCard key={holiday.id} holiday={holiday} />
                ))}
              </div>
            ) : (
              <div className="mt-6 overflow-hidden rounded-xl border border-gray-200/80 bg-white shadow-xs">
                <div className="divide-y divide-gray-100">
                  {filteredHolidays.map((holiday) => (
                    <HolidayListItem key={holiday.id} holiday={holiday} />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : holidays.length === 0 && existingPdf ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white p-12 text-center">
            <CalendarDays className="h-10 w-10 text-gray-300" />
            <h3 className="mt-3 text-sm font-semibold text-gray-800">
              No holidays extracted
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              The PDF was uploaded but no holiday data could be extracted. Try
              uploading a PDF with a table containing Date, Holiday Name, and
              Type columns.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* =========================================================
   METRIC CARD
========================================================= */

function MetricCard({
  title,
  value,
  subtitle,
  icon,
  bg,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  bg: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200/80 bg-white p-5 shadow-xs">
      <div>
        <span className="text-xs font-medium text-gray-500">{title}</span>
        <p className="mt-1 text-2xl font-bold tracking-tight text-gray-900">
          {value}
        </p>
        <p className="mt-1 text-[11px] text-gray-400">{subtitle}</p>
      </div>
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}
      >
        {icon}
      </div>
    </div>
  );
}

/* =========================================================
   HOLIDAY CARD (Grid View)
========================================================= */

function HolidayCard({ holiday }: { holiday: Holiday }) {
  const isPassed = new Date(holiday.date) < new Date();

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-xl border bg-white p-5 shadow-xs transition-all hover:border-gray-300 hover:shadow-md ${
        isPassed ? "border-gray-200/60 opacity-75" : "border-gray-200/80"
      }`}
    >
      <div>
        {/* Date Badge & Type Tag */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-12 w-12 flex-col items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-center shadow-2xs">
            <span className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
              {getMonthShort(holiday.date)}
            </span>
            <span className="text-base font-bold leading-none text-gray-900">
              {getDayNum(holiday.date)}
            </span>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                holiday.isMandatory
                  ? "border border-emerald-200/60 bg-emerald-50 text-emerald-700"
                  : "border border-purple-200/60 bg-purple-50 text-purple-700"
              }`}
            >
              {holiday.isMandatory ? "Mandatory" : "Restricted"}
            </span>

            {isPassed && (
              <span className="text-[10px] font-medium text-gray-400">
                Completed
              </span>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div className="mt-4">
          <h3 className="text-sm font-bold text-gray-900 transition group-hover:text-blue-600">
            {holiday.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-gray-400">
            {formatHolidayDate(holiday.date)}
          </p>
          {holiday.description && (
            <p className="mt-2 text-xs leading-relaxed text-gray-500 line-clamp-2">
              {holiday.description}
            </p>
          )}
        </div>
      </div>

      {/* Footer Category Badge */}
      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="text-[11px] font-medium text-gray-400">Category</span>
        <span className="text-xs font-semibold text-gray-700">
          {holiday.category.charAt(0) + holiday.category.slice(1).toLowerCase()}
        </span>
      </div>
    </div>
  );
}

/* =========================================================
   HOLIDAY LIST ITEM
========================================================= */

function HolidayListItem({ holiday }: { holiday: Holiday }) {
  const isPassed = new Date(holiday.date) < new Date();

  return (
    <div
      className={`flex flex-col gap-4 p-4 transition hover:bg-gray-50/70 sm:flex-row sm:items-center sm:justify-between ${
        isPassed ? "opacity-70" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        {/* Date Box */}
        <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-center">
          <span className="text-[9px] font-bold tracking-wider text-gray-400 uppercase">
            {getMonthShort(holiday.date)}
          </span>
          <span className="text-sm font-bold leading-none text-gray-800">
            {getDayNum(holiday.date)}
          </span>
        </div>

        {/* Title & Details */}
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-bold text-gray-900">{holiday.title}</h4>
            <span
              className={`rounded-full px-2 py-0.2 text-[9px] font-semibold ${
                holiday.isMandatory
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-purple-50 text-purple-700"
              }`}
            >
              {holiday.isMandatory ? "Mandatory" : "Restricted"}
            </span>
          </div>
          <p className="text-[11px] text-gray-400">
            {formatHolidayDate(holiday.date)} •{" "}
            {holiday.category.charAt(0) +
              holiday.category.slice(1).toLowerCase()}
          </p>
        </div>
      </div>

      {/* Description & Status */}
      <div className="flex items-center justify-between gap-4 sm:justify-end">
        {holiday.description && (
          <p className="hidden max-w-xs truncate text-xs text-gray-500 md:block">
            {holiday.description}
          </p>
        )}

        <span
          className={`text-xs font-semibold ${
            isPassed ? "text-gray-400" : "text-blue-600"
          }`}
        >
          {isPassed ? "Passed" : "Upcoming"}
        </span>
      </div>
    </div>
  );
}
