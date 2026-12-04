"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";
import {
  BriefcaseBusiness,
  CalendarClock,
  Download,
  FilePlus2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRoundCheck,
  Users,
  X,
} from "lucide-react";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useDepartments } from "@/hooks/useDepartments";
import { useDesignations } from "@/hooks/useDesignations";
import { useEmployees } from "@/hooks/useEmployees";
import {
  useConvertRecruitmentApplication,
  useCreateRecruitmentCandidate,
  useCreateRecruitmentInterview,
  useCreateRecruitmentJob,
  useDeleteRecruitmentJob,
  useRecruitmentApplications,
  useRecruitmentCandidates,
  useRecruitmentDashboard,
  useRecruitmentInterviewers,
  useRecruitmentInterviews,
  useRecruitmentJobs,
  useUpdateApplicationStatus,
  useUpdateRecruitmentCandidate,
  useUpdateRecruitmentInterview,
  useUpdateRecruitmentJob,
  useUploadCandidateResume,
} from "@/hooks/useRecruitment";
import {
  downloadApplicationResume,
  downloadCandidateResume,
} from "@/services/recruitment.service";
import type {
  ApplicationStatus,
  Candidate,
  CreateCandidatePayload,
  CreateJobPayload,
  JobStatus,
  RecruitmentApplication,
  RecruitmentInterview,
  RecruitmentJob,
} from "@/types/recruitment";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

const messageFrom = (error: unknown, fallback: string) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : fallback;

const formatLabel = (value: string) =>
  value.toLowerCase().replaceAll("_", " ");

const formatDate = (value: string | null | undefined) =>
  value
    ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value))
    : "—";

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));

const today = () => new Date().toISOString().slice(0, 10);

function StatusBadge({ value }: { value: string }) {
  const color =
    value === "PUBLISHED" || value === "HIRED" || value === "SELECTED"
      ? "bg-emerald-50 text-emerald-700"
      : value === "REJECTED" || value === "CLOSED"
        ? "bg-rose-50 text-rose-700"
        : value === "DRAFT" || value === "APPLIED"
          ? "bg-slate-100 text-slate-600"
          : "bg-amber-50 text-amber-700";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${color}`}>
      {formatLabel(value)}
    </span>
  );
}

function JobEditor({
  initial,
  departments,
  designations,
  saving,
  onCancel,
  onSave,
}: {
  initial?: RecruitmentJob;
  departments: Array<{ id: string; name: string }>;
  designations: Array<{ id: string; name: string; departmentId: string | null }>;
  saving: boolean;
  onCancel: () => void;
  onSave: (data: CreateJobPayload) => Promise<void>;
}) {
  const [form, setForm] = useState({
    title: initial?.title || "",
    description: initial?.description || "",
    location: initial?.location || "",
    jobType: initial?.jobType || "FULL_TIME",
    salaryMin: initial?.salaryMin == null ? "" : String(initial.salaryMin),
    salaryMax: initial?.salaryMax == null ? "" : String(initial.salaryMax),
    status: initial?.status || "DRAFT",
    deadline: initial?.deadline?.slice(0, 10) || "",
    departmentId: initial?.departmentId || "",
    designationId: initial?.designationId || "",
  });
  const availableDesignations = designations.filter(
    (item) => !form.departmentId || !item.departmentId || item.departmentId === form.departmentId
  );
  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSave({
      ...form,
      jobType: form.jobType as CreateJobPayload["jobType"],
      status: form.status as JobStatus,
      salaryMin: form.salaryMin === "" ? null : Number(form.salaryMin),
      salaryMax: form.salaryMax === "" ? null : Number(form.salaryMax),
      deadline: form.deadline || null,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/40 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">{initial ? "Edit job opening" : "Create job opening"}</h2>
        <button type="button" onClick={onCancel} aria-label="Close job form" className="rounded-md p-1 text-gray-500 hover:bg-white">
          <X size={18} />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium text-gray-700">
          Job title *
          <input required maxLength={120} className={inputClass} value={form.title} onChange={(event) => set("title", event.target.value)} />
        </label>
        <label className="text-sm font-medium text-gray-700">
          Location *
          <input required maxLength={120} className={inputClass} value={form.location} onChange={(event) => set("location", event.target.value)} />
        </label>
        <label className="text-sm font-medium text-gray-700">
          Job type *
          <select className={inputClass} value={form.jobType} onChange={(event) => set("jobType", event.target.value)}>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERN">Intern</option>
          </select>
        </label>
        <label className="text-sm font-medium text-gray-700">
          Department *
          <select required className={inputClass} value={form.departmentId} onChange={(event) => {
            set("departmentId", event.target.value);
            set("designationId", "");
          }}>
            <option value="">Select department</option>
            {departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-gray-700">
          Designation *
          <select required className={inputClass} value={form.designationId} onChange={(event) => set("designationId", event.target.value)}>
            <option value="">Select designation</option>
            {availableDesignations.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-gray-700">
          Application deadline
          <input type="date" className={inputClass} value={form.deadline} onChange={(event) => set("deadline", event.target.value)} />
        </label>
        <label className="text-sm font-medium text-gray-700">
          Salary minimum
          <input type="number" min="0" step="0.01" className={inputClass} value={form.salaryMin} onChange={(event) => set("salaryMin", event.target.value)} />
        </label>
        <label className="text-sm font-medium text-gray-700">
          Salary maximum
          <input type="number" min="0" step="0.01" className={inputClass} value={form.salaryMax} onChange={(event) => set("salaryMax", event.target.value)} />
        </label>
        <label className="text-sm font-medium text-gray-700">
          Posting status
          <select className={inputClass} value={form.status} onChange={(event) => set("status", event.target.value)}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="CLOSED">Closed</option>
          </select>
        </label>
      </div>
      <label className="block text-sm font-medium text-gray-700">
        Job description *
        <textarea required maxLength={20000} rows={5} className={inputClass} value={form.description} onChange={(event) => set("description", event.target.value)} />
      </label>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700">Cancel</button>
        <button type="submit" disabled={saving} className={buttonClass}>{saving ? "Saving..." : "Save job"}</button>
      </div>
    </form>
  );
}

function CandidateEditor({
  initial,
  saving,
  onCancel,
  onSave,
}: {
  initial?: Candidate;
  saving: boolean;
  onCancel: () => void;
  onSave: (data: CreateCandidatePayload) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: initial?.name || "",
    email: initial?.email || "",
    phone: initial?.phone || "",
    experienceYears: String(initial?.experienceYears ?? "0"),
    skills: initial?.skills.join(", ") || "",
  });
  const set = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSave({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim() || null,
      experienceYears: Number(form.experienceYears),
      skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/40 p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">{initial ? "Edit candidate" : "Add candidate"}</h2>
        <button type="button" onClick={onCancel} aria-label="Close candidate form" className="rounded-md p-1 text-gray-500 hover:bg-white"><X size={18} /></button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-medium text-gray-700">Name *<input required minLength={2} maxLength={100} className={inputClass} value={form.name} onChange={(event) => set("name", event.target.value)} /></label>
        <label className="text-sm font-medium text-gray-700">Email *<input required type="email" className={inputClass} value={form.email} onChange={(event) => set("email", event.target.value)} /></label>
        <label className="text-sm font-medium text-gray-700">Phone<input type="tel" maxLength={30} className={inputClass} value={form.phone} onChange={(event) => set("phone", event.target.value)} /></label>
        <label className="text-sm font-medium text-gray-700">Experience (years)<input type="number" min="0" max="80" step="0.01" className={inputClass} value={form.experienceYears} onChange={(event) => set("experienceYears", event.target.value)} /></label>
        <label className="text-sm font-medium text-gray-700 sm:col-span-2">Skills (comma separated)<input className={inputClass} value={form.skills} onChange={(event) => set("skills", event.target.value)} /></label>
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700">Cancel</button>
        <button type="submit" disabled={saving} className={buttonClass}>{saving ? "Saving..." : "Save candidate"}</button>
      </div>
    </form>
  );
}

function FeedbackEditor({
  interview,
  saving,
  onSave,
}: {
  interview: RecruitmentInterview;
  saving: boolean;
  onSave: (data: {
    feedback: string;
    rating: number | null;
    status?: string;
    recommendation?: ApplicationStatus;
  }) => Promise<void>;
}) {
  const [feedback, setFeedback] = useState(interview.feedback || "");
  const [rating, setRating] = useState(interview.rating ? String(interview.rating) : "");
  const [recommendation, setRecommendation] = useState("");

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await onSave({
          feedback,
          rating: rating ? Number(rating) : null,
          ...(recommendation ? { recommendation: recommendation as ApplicationStatus } : {}),
        });
      }}
      className="mt-3 grid gap-2 sm:grid-cols-[1fr_110px_180px_auto]"
    >
      <textarea rows={2} maxLength={5000} className={inputClass} placeholder="Interview feedback" value={feedback} onChange={(event) => setFeedback(event.target.value)} />
      <select className={inputClass} value={rating} onChange={(event) => setRating(event.target.value)} aria-label="Interview rating">
        <option value="">Rating</option>
        {[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score} / 5</option>)}
      </select>
      <select className={inputClass} value={recommendation} onChange={(event) => setRecommendation(event.target.value)} aria-label="Candidate recommendation">
        <option value="">No status change</option>
        <option value="SHORTLISTED">Shortlist</option>
        <option value="SELECTED">Select</option>
        <option value="REJECTED">Reject</option>
      </select>
      <button type="submit" disabled={saving} className={buttonClass}>{saving ? "Saving..." : "Save feedback"}</button>
    </form>
  );
}

const applicationTransitions: Record<ApplicationStatus, ApplicationStatus[]> = {
  APPLIED: ["SHORTLISTED", "REJECTED"],
  SHORTLISTED: ["SELECTED", "REJECTED"],
  INTERVIEW_SCHEDULED: ["SHORTLISTED", "SELECTED", "REJECTED"],
  SELECTED: ["REJECTED"],
  REJECTED: [],
  HIRED: [],
};

export default function RecruitmentPage() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canManage = currentUser?.role === "ADMIN" || currentUser?.role === "HR";
  const [tab, setTab] = useState<"jobs" | "applications" | "candidates" | "interviews">("jobs");
  const [jobFormOpen, setJobFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<RecruitmentJob>();
  const [candidateFormOpen, setCandidateFormOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate>();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [interviewTarget, setInterviewTarget] = useState<RecruitmentApplication>();
  const [interviewForm, setInterviewForm] = useState({ interviewerId: "", scheduledAt: "" });
  const [convertTarget, setConvertTarget] = useState<RecruitmentApplication>();
  const [joiningDate, setJoiningDate] = useState(today());
  const [managerId, setManagerId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const dashboardFilters = {
    ...(departmentFilter ? { departmentId: departmentFilter } : {}),
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
  };
  const applicationFilters = {
    page: 1,
    limit: 50,
    ...(search ? { search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(jobFilter ? { jobId: jobFilter } : {}),
    ...(departmentFilter ? { departmentId: departmentFilter } : {}),
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
  };

  const dashboard = useRecruitmentDashboard(dashboardFilters, canManage);
  const jobs = useRecruitmentJobs({ page: 1, limit: 100 }, canManage);
  const candidates = useRecruitmentCandidates({
    page: 1,
    limit: 100,
    ...(search ? { search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(jobFilter ? { jobId: jobFilter } : {}),
  }, canManage && tab === "candidates");
  const applications = useRecruitmentApplications(applicationFilters, canManage && tab === "applications");
  const interviews = useRecruitmentInterviews({
    page: 1,
    limit: 100,
    ...(search ? { search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(departmentFilter ? { departmentId: departmentFilter } : {}),
    ...(fromDate ? { fromDate } : {}),
    ...(toDate ? { toDate } : {}),
  }, canManage && tab === "interviews");
  const interviewers = useRecruitmentInterviewers(canManage && (tab === "applications" || tab === "interviews"));
  const departmentsQuery = useDepartments({ status: "ACTIVE" });
  const designationsQuery = useDesignations({ status: "ACTIVE" });
  const employeesQuery = useEmployees({ page: 1, limit: 100 }, canManage);

  const createJob = useCreateRecruitmentJob();
  const updateJob = useUpdateRecruitmentJob();
  const deleteJob = useDeleteRecruitmentJob();
  const createCandidate = useCreateRecruitmentCandidate();
  const updateCandidate = useUpdateRecruitmentCandidate();
  const uploadResume = useUploadCandidateResume();
  const updateStatus = useUpdateApplicationStatus();
  const scheduleInterview = useCreateRecruitmentInterview();
  const updateInterview = useUpdateRecruitmentInterview();
  const convertApplication = useConvertRecruitmentApplication();

  const clearMessages = () => {
    setError("");
    setNotice("");
  };

  const saveJob = async (data: CreateJobPayload) => {
    clearMessages();
    try {
      if (editingJob) {
        await updateJob.mutateAsync({ id: editingJob.id, data });
      } else {
        await createJob.mutateAsync(data);
      }
      setJobFormOpen(false);
      setEditingJob(undefined);
      setNotice(editingJob ? "Job opening updated." : "Job opening created.");
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not save job opening."));
    }
  };

  const saveCandidate = async (data: CreateCandidatePayload) => {
    clearMessages();
    try {
      if (editingCandidate) {
        await updateCandidate.mutateAsync({ id: editingCandidate.id, data });
      } else {
        await createCandidate.mutateAsync(data);
      }
      setCandidateFormOpen(false);
      setEditingCandidate(undefined);
      setNotice(editingCandidate ? "Candidate updated." : "Candidate added.");
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not save candidate."));
    }
  };

  const changeApplicationStatus = async (applicationId: string, status: ApplicationStatus) => {
    clearMessages();
    try {
      await updateStatus.mutateAsync({ id: applicationId, status });
      setNotice(`Application moved to ${formatLabel(status)}.`);
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not update application status."));
    }
  };

  const submitInterview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!interviewTarget || !interviewForm.interviewerId || !interviewForm.scheduledAt) return;
    clearMessages();
    try {
      await scheduleInterview.mutateAsync({
        applicationId: interviewTarget.id,
        interviewerId: interviewForm.interviewerId,
        scheduledAt: new Date(interviewForm.scheduledAt).toISOString(),
      });
      setInterviewTarget(undefined);
      setInterviewForm({ interviewerId: "", scheduledAt: "" });
      setNotice("Interview scheduled.");
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not schedule interview."));
    }
  };

  const convertCandidate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!convertTarget) return;
    clearMessages();
    try {
      const result = await convertApplication.mutateAsync({
        id: convertTarget.id,
        joiningDate,
        ...(managerId ? { managerId } : {}),
      });
      setConvertTarget(undefined);
      setNotice(
        result.createdEmployee
          ? `Employee ${result.employee.loginId} created${result.emailSent ? " and onboarding email sent" : "; onboarding email needs follow-up"}.`
          : `Existing employee ${result.employee.loginId} linked; no duplicate account created.`
      );
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not convert candidate."));
    }
  };

  const handleResumeUpload = async (candidateId: string, file?: File) => {
    if (!file) return;
    clearMessages();
    try {
      await uploadResume.mutateAsync({ id: candidateId, file });
      setNotice("Resume uploaded to private storage.");
    } catch (requestError) {
      setError(messageFrom(requestError, "Could not upload resume."));
    }
  };

  if (userLoading) return <p className="p-6 text-sm text-gray-500">Loading account...</p>;
  if (!canManage) {
    return <div className="m-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Only Admin and HR users can manage recruitment.</div>;
  }

  const managerOptions = (employeesQuery.data?.employees || []).filter(
    (employee) => employee.role === "MANAGER" && employee.status
  );
  const tabItems = [
    { id: "jobs" as const, label: "Job openings", icon: <BriefcaseBusiness size={16} /> },
    { id: "applications" as const, label: "Applications", icon: <FilePlus2 size={16} /> },
    { id: "candidates" as const, label: "Candidates", icon: <Users size={16} /> },
    { id: "interviews" as const, label: "Interviews", icon: <CalendarClock size={16} /> },
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-5 sm:p-7 lg:p-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600">People operations</p>
          <h1 className="mt-1 text-2xl font-semibold text-gray-900">Recruitment</h1>
          <p className="mt-1 text-sm text-gray-500">Manage openings, candidates, interviews, and hiring.</p>
        </div>
        <Link href="/careers" target="_blank" rel="noreferrer" className="text-sm font-medium text-blue-600 hover:text-blue-700">Open candidate careers page ↗</Link>
      </header>

      {error && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {notice && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Openings", dashboard.data?.totalOpenings ?? 0],
          ["Applications", dashboard.data?.totalApplications ?? 0],
          ["Shortlisted", dashboard.data?.shortlisted ?? 0],
          ["Selected / Hired", `${dashboard.data?.selected ?? 0} / ${dashboard.data?.hired ?? 0}`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-gray-900">{dashboard.isLoading ? "—" : value}</p>
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap gap-2 border-b border-gray-100 px-4 pt-3">
          {tabItems.map((item) => (
            <button key={item.id} type="button" onClick={() => {
              setTab(item.id);
              setStatusFilter("");
              clearMessages();
            }}
              className={`inline-flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium ${tab === item.id ? "border-blue-600 text-blue-700" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
              {item.icon}{item.label}
            </button>
          ))}
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {tab !== "jobs" && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="relative block sm:col-span-2 lg:col-span-1">
                <Search size={16} className="absolute left-3 top-3 text-gray-400" />
                <input aria-label="Search recruitment records" placeholder="Search..." className={`${inputClass} mt-0 pl-9`} value={search} onChange={(event) => setSearch(event.target.value)} />
              </label>
              <select aria-label="Filter by department" className={`${inputClass} mt-0`} value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
                <option value="">All departments</option>
                {(departmentsQuery.data || []).map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
              </select>
              {(tab === "applications" || tab === "candidates") && (
                <select aria-label="Filter by job opening" className={`${inputClass} mt-0`} value={jobFilter} onChange={(event) => setJobFilter(event.target.value)}>
                  <option value="">All job openings</option>
                  {(jobs.data?.jobs || []).map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
                </select>
              )}
              <label className="text-xs text-gray-500">From<input type="date" className={`${inputClass} mt-1`} value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label>
              <label className="text-xs text-gray-500">To<input type="date" className={`${inputClass} mt-1`} value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
            </div>
          )}

          {tab === "jobs" && (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900">Job openings</h2>
                  <p className="text-sm text-gray-500">Published jobs appear on the candidate application portal.</p>
                </div>
                <button type="button" className={buttonClass} onClick={() => { setEditingJob(undefined); setJobFormOpen((open) => !open); }}>
                  <Plus size={16} /> Create job
                </button>
              </div>
              {jobFormOpen && (
                <JobEditor
                  key={editingJob?.id || "new"}
                  initial={editingJob}
                  departments={departmentsQuery.data || []}
                  designations={designationsQuery.data || []}
                  saving={createJob.isPending || updateJob.isPending}
                  onCancel={() => { setJobFormOpen(false); setEditingJob(undefined); }}
                  onSave={saveJob}
                />
              )}
              {jobs.isLoading ? <p className="py-8 text-center text-sm text-gray-500">Loading job openings...</p> : (
                <div className="overflow-x-auto rounded-lg border border-gray-100">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                      <tr><th className="px-4 py-3">Position</th><th className="px-4 py-3">Department</th><th className="px-4 py-3">Type / Location</th><th className="px-4 py-3">Deadline</th><th className="px-4 py-3">Applications</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {(jobs.data?.jobs || []).map((job) => (
                        <tr key={job.id} className="align-top">
                          <td className="px-4 py-4"><p className="font-medium text-gray-900">{job.title}</p><p className="mt-1 text-xs text-gray-500">{job.designation.name}</p></td>
                          <td className="px-4 py-4">{job.department.name}</td>
                          <td className="px-4 py-4"><p>{formatLabel(job.jobType)}</p><p className="text-xs text-gray-500">{job.location}</p></td>
                          <td className="px-4 py-4">{formatDate(job.deadline)}</td>
                          <td className="px-4 py-4">{job._count?.applications ?? 0}</td>
                          <td className="px-4 py-4"><StatusBadge value={job.status} /></td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2">
                              <button type="button" aria-label={`Edit ${job.title}`} className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50" onClick={() => { setEditingJob(job); setJobFormOpen(true); }}><Pencil size={15} /></button>
                              <button type="button" aria-label={`Delete ${job.title}`} className="rounded-md border border-gray-200 p-2 text-rose-600 hover:bg-rose-50" onClick={async () => {
                                if (!window.confirm(`Delete "${job.title}"? Jobs with applications must be closed instead.`)) return;
                                try { await deleteJob.mutateAsync(job.id); setNotice("Job opening deleted."); setError(""); }
                                catch (requestError) { setError(messageFrom(requestError, "Could not delete job opening.")); }
                              }}><Trash2 size={15} /></button>
                              {job.status !== "CLOSED" && (
                                <button type="button" className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50" onClick={async () => {
                                  try { await updateJob.mutateAsync({ id: job.id, data: { status: "CLOSED" } }); setNotice("Job opening closed."); }
                                  catch (requestError) { setError(messageFrom(requestError, "Could not close job opening.")); }
                                }}>Close</button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!jobs.data?.jobs.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-gray-500">No job openings yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {tab === "applications" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-semibold text-gray-900">Applications</h2><p className="text-sm text-gray-500">Review candidate details and move each application through the hiring pipeline.</p></div>
                <select aria-label="Filter by application status" className={`${inputClass} mt-0 w-48`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="">All statuses</option>
                  {["APPLIED", "SHORTLISTED", "INTERVIEW_SCHEDULED", "SELECTED", "REJECTED", "HIRED"].map((status) => <option key={status} value={status}>{formatLabel(status)}</option>)}
                </select>
              </div>
              {applications.isLoading ? <p className="py-8 text-center text-sm text-gray-500">Loading applications...</p> : (
                <div className="space-y-3">
                  {(applications.data?.applications || []).map((application) => (
                    <article key={application.id} className="rounded-lg border border-gray-200 p-4">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-gray-900">{application.candidate.name}</h3><StatusBadge value={application.status} /></div>
                          <p className="mt-1 text-sm text-gray-600">{application.candidate.email}{application.candidate.phone ? ` · ${application.candidate.phone}` : ""}</p>
                          <p className="mt-1 text-sm text-gray-600">{application.job.title} · {application.job.department.name} · {application.job.location}</p>
                          <p className="mt-1 text-xs text-gray-500">{Number(application.candidate.experienceYears)} years · {application.candidate.skills.join(", ") || "No skills listed"} · Applied {formatDate(application.appliedAt)}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select aria-label={`Move ${application.candidate.name} to next status`} className={`${inputClass} mt-0 w-44`} value="" disabled={!applicationTransitions[application.status].length || updateStatus.isPending} onChange={(event) => {
                            if (event.target.value) void changeApplicationStatus(application.id, event.target.value as ApplicationStatus);
                          }}>
                            <option value="">Change status</option>
                            {applicationTransitions[application.status].map((status) => <option key={status} value={status}>{formatLabel(status)}</option>)}
                          </select>
                          {application.candidate.resumeName && <button type="button" title="Download resume" className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50" onClick={() => void downloadApplicationResume(application.id).catch((requestError) => setError(messageFrom(requestError, "Could not download resume.")))}><Download size={16} /></button>}
                          {["SHORTLISTED", "INTERVIEW_SCHEDULED"].includes(application.status) && <button type="button" className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50" onClick={() => { setInterviewTarget(application); setInterviewForm({ interviewerId: currentUser?.id || "", scheduledAt: "" }); }}><CalendarClock size={14} /> Schedule</button>}
                          {application.status === "SELECTED" && <button type="button" className={buttonClass} onClick={() => { setConvertTarget(application); setJoiningDate(today()); }}><UserRoundCheck size={15} /> Hire</button>}
                          {application.convertedEmployee && <span className="text-xs text-emerald-700">Employee ID: {application.convertedEmployee.loginId}</span>}
                        </div>
                      </div>
                      <details className="mt-3 border-t border-gray-100 pt-3">
                        <summary className="cursor-pointer text-xs font-medium text-blue-700">History and interviews ({application.history.length} / {application.interviews.length})</summary>
                        <div className="mt-3 grid gap-4 lg:grid-cols-2">
                          <div>
                            <h4 className="text-xs font-semibold uppercase text-gray-500">Application history</h4>
                            <ol className="mt-2 space-y-2">
                              {application.history.map((item) => <li key={item.id} className="text-xs text-gray-600"><span className="font-medium">{formatLabel(item.toStatus)}</span> · {formatDateTime(item.createdAt)}{item.actor ? ` · ${item.actor.name}` : ""}{item.note ? <p className="mt-1 text-gray-500">{item.note}</p> : null}</li>)}
                            </ol>
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold uppercase text-gray-500">Interviews</h4>
                            <div className="mt-2 space-y-2">
                              {application.interviews.map((interview) => <div key={interview.id} className="rounded-md bg-gray-50 p-2 text-xs text-gray-600"><p className="font-medium text-gray-800">{formatDateTime(interview.scheduledAt)} · {interview.interviewer.name}</p><p>{interview.status}{interview.rating ? ` · Rating ${interview.rating}/5` : ""}</p>{interview.feedback && <p className="mt-1">{interview.feedback}</p>}</div>)}
                              {!application.interviews.length && <p className="text-xs text-gray-500">No interviews scheduled.</p>}
                            </div>
                          </div>
                        </div>
                      </details>
                    </article>
                  ))}
                  {!applications.data?.applications.length && <p className="rounded-lg border border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">No applications match these filters.</p>}
                </div>
              )}
            </>
          )}

          {tab === "candidates" && (
            <>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="font-semibold text-gray-900">Candidate directory</h2><p className="text-sm text-gray-500">Candidate contact details and resumes are restricted to recruitment staff.</p></div>
                <div className="flex items-center gap-2">
                  <select aria-label="Filter candidates by application status" className={`${inputClass} mt-0 w-48`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                    <option value="">All application statuses</option>
                    {["APPLIED", "SHORTLISTED", "INTERVIEW_SCHEDULED", "SELECTED", "REJECTED", "HIRED"].map((status) => <option key={status} value={status}>{formatLabel(status)}</option>)}
                  </select>
                  <button type="button" className={buttonClass} onClick={() => { setEditingCandidate(undefined); setCandidateFormOpen((open) => !open); }}><Plus size={16} /> Add candidate</button>
                </div>
              </div>
              {candidateFormOpen && (
                <CandidateEditor
                  key={editingCandidate?.id || "new"}
                  initial={editingCandidate}
                  saving={createCandidate.isPending || updateCandidate.isPending}
                  onCancel={() => { setCandidateFormOpen(false); setEditingCandidate(undefined); }}
                  onSave={saveCandidate}
                />
              )}
              {candidates.isLoading ? <p className="py-8 text-center text-sm text-gray-500">Loading candidates...</p> : (
                <div className="overflow-x-auto rounded-lg border border-gray-100">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr><th className="px-4 py-3">Candidate</th><th className="px-4 py-3">Experience / Skills</th><th className="px-4 py-3">Applications</th><th className="px-4 py-3">Resume</th><th className="px-4 py-3">Actions</th></tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {(candidates.data?.candidates || []).map((candidate) => (
                        <tr key={candidate.id}>
                          <td className="px-4 py-4"><p className="font-medium text-gray-900">{candidate.name}</p><p className="text-xs text-gray-500">{candidate.email}{candidate.phone ? ` · ${candidate.phone}` : ""}</p></td>
                          <td className="px-4 py-4"><p>{Number(candidate.experienceYears)} years</p><p className="max-w-xs truncate text-xs text-gray-500">{candidate.skills.join(", ") || "—"}</p></td>
                          <td className="px-4 py-4">{candidate._count?.applications ?? 0}</td>
                          <td className="px-4 py-4">
                            {candidate.resumeName ? <button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700" onClick={() => void downloadCandidateResume(candidate.id).catch((requestError) => setError(messageFrom(requestError, "Could not download resume.")))}><Download size={14} /> Download</button> : <span className="text-xs text-gray-400">Not uploaded</span>}
                            <label className="ml-3 cursor-pointer text-xs font-medium text-blue-700 hover:text-blue-900">
                              Upload
                              <input className="sr-only" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => { void handleResumeUpload(candidate.id, event.target.files?.[0]); event.currentTarget.value = ""; }} />
                            </label>
                          </td>
                          <td className="px-4 py-4"><button type="button" className="rounded-md border border-gray-200 p-2 text-gray-600 hover:bg-gray-50" aria-label={`Edit ${candidate.name}`} onClick={() => { setEditingCandidate(candidate); setCandidateFormOpen(true); }}><Pencil size={15} /></button></td>
                        </tr>
                      ))}
                      {!candidates.data?.candidates.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-500">No candidates found.</td></tr>}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {tab === "interviews" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-semibold text-gray-900">Interview schedule</h2><p className="text-sm text-gray-500">Submit feedback and a recommendation to update the application pipeline.</p></div>
                <select aria-label="Filter by interview status" className={`${inputClass} mt-0 w-48`} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="">All interview statuses</option>
                  {["SCHEDULED", "COMPLETED", "CANCELLED"].map((status) => <option key={status} value={status}>{formatLabel(status)}</option>)}
                </select>
              </div>
              {interviews.isLoading ? <p className="py-8 text-center text-sm text-gray-500">Loading interviews...</p> : (
                <div className="space-y-3">
                  {(interviews.data?.interviews || []).map((interview) => (
                    <article key={interview.id} className="rounded-lg border border-gray-200 p-4">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div><p className="font-semibold text-gray-900">{interview.application.candidate.name} · {interview.application.job.title}</p><p className="mt-1 text-sm text-gray-600">{formatDateTime(interview.scheduledAt)} · Interviewer: {interview.interviewer.name}</p><p className="mt-1 text-xs text-gray-500">{interview.application.candidate.email} · {interview.application.candidate.skills.join(", ")}</p></div>
                        <StatusBadge value={interview.status} />
                      </div>
                      <FeedbackEditor interview={interview} saving={updateInterview.isPending} onSave={async (data) => {
                        clearMessages();
                        try { await updateInterview.mutateAsync({ id: interview.id, data }); setNotice("Interview feedback saved."); }
                        catch (requestError) { setError(messageFrom(requestError, "Could not save interview feedback.")); }
                      }} />
                    </article>
                  ))}
                  {!interviews.data?.interviews.length && <p className="rounded-lg border border-dashed border-gray-200 py-10 text-center text-sm text-gray-500">No interviews found.</p>}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {interviewTarget && (
        <div role="dialog" aria-modal="true" aria-labelledby="schedule-heading" className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form onSubmit={submitInterview} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between"><div><h2 id="schedule-heading" className="font-semibold">Schedule interview</h2><p className="text-sm text-gray-500">{interviewTarget.candidate.name} · {interviewTarget.job.title}</p></div><button type="button" aria-label="Close" onClick={() => setInterviewTarget(undefined)}><X size={18} /></button></div>
            <label className="block text-sm font-medium text-gray-700">Interviewer *
              <select required className={inputClass} value={interviewForm.interviewerId} onChange={(event) => setInterviewForm((current) => ({ ...current, interviewerId: event.target.value }))}>
                <option value="">Select interviewer</option>
                {(interviewers.data || []).map((person) => <option key={person.id} value={person.id}>{person.name} ({person.role})</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium text-gray-700">Date and time *
              <input required type="datetime-local" className={inputClass} value={interviewForm.scheduledAt} onChange={(event) => setInterviewForm((current) => ({ ...current, scheduledAt: event.target.value }))} />
            </label>
            <div className="flex justify-end gap-2"><button type="button" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" onClick={() => setInterviewTarget(undefined)}>Cancel</button><button type="submit" className={buttonClass} disabled={scheduleInterview.isPending}>{scheduleInterview.isPending ? "Scheduling..." : "Schedule interview"}</button></div>
          </form>
        </div>
      )}

      {convertTarget && (
        <div role="dialog" aria-modal="true" aria-labelledby="hire-heading" className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form onSubmit={convertCandidate} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between"><div><h2 id="hire-heading" className="font-semibold">Convert selected candidate</h2><p className="text-sm text-gray-500">{convertTarget.candidate.name} · {convertTarget.job.title}</p></div><button type="button" aria-label="Close" onClick={() => setConvertTarget(undefined)}><X size={18} /></button></div>
            <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">This reuses the employee account if the candidate already exists, otherwise it creates an employee profile with the job department and designation.</p>
            <label className="block text-sm font-medium text-gray-700">Joining date<input required type="date" className={inputClass} value={joiningDate} onChange={(event) => setJoiningDate(event.target.value)} /></label>
            <label className="block text-sm font-medium text-gray-700">Reporting manager (optional)
              <select className={inputClass} value={managerId} onChange={(event) => setManagerId(event.target.value)}><option value="">No manager assigned</option>{managerOptions.map((manager) => <option key={manager.id} value={manager.id}>{manager.name} ({manager.loginId})</option>)}</select>
            </label>
            <div className="flex justify-end gap-2"><button type="button" className="rounded-lg border border-gray-200 px-3 py-2 text-sm" onClick={() => setConvertTarget(undefined)}>Cancel</button><button type="submit" className={buttonClass} disabled={convertApplication.isPending}>{convertApplication.isPending ? "Converting..." : "Create employee"}</button></div>
          </form>
        </div>
      )}

      {tab === "jobs" && dashboard.data?.jobs?.length ? (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div><h2 className="font-semibold text-gray-900">Hiring report by opening</h2><p className="text-sm text-gray-500">Applications and outcomes for open job listings.</p></div>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Report department filter" className={`${inputClass} mt-0 w-52`} value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">All departments</option>{(departmentsQuery.data || []).map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select>
              <label className="text-xs text-gray-500">From<input type="date" className={`${inputClass} mt-1`} value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label>
              <label className="text-xs text-gray-500">To<input type="date" className={`${inputClass} mt-1`} value={toDate} onChange={(event) => setToDate(event.target.value)} /></label>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="text-xs uppercase text-gray-500"><tr><th className="py-2">Opening</th><th className="py-2">Applications</th><th className="py-2">Shortlisted</th><th className="py-2">Selected</th><th className="py-2">Rejected</th><th className="py-2">Hired</th></tr></thead>
              <tbody className="divide-y divide-gray-100">{dashboard.data.jobs.map((item) => <tr key={item.id}><td className="py-3"><p className="font-medium text-gray-800">{item.title}</p><p className="text-xs text-gray-500">{item.department.name}</p></td><td className="py-3">{item.applications}</td><td className="py-3">{item.shortlisted}</td><td className="py-3">{item.selected}</td><td className="py-3">{item.rejected}</td><td className="py-3">{item.hired}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      ) : null}
    </main>
  );
}
