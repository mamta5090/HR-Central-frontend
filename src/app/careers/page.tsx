"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { ArrowLeft, BriefcaseBusiness, CheckCircle2, Copy, Search } from "lucide-react";
import Link from "next/link";
import {
  applyToRecruitmentJob,
  getPublicApplicationStatus,
  getPublicJobs,
} from "@/services/recruitment.service";
import type {
  PublicApplicationResult,
  PublicApplicationStatus,
  RecruitmentJob,
} from "@/types/recruitment";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const statusLabel = (value: string) =>
  value.toLowerCase().replaceAll("_", " ");

const requestMessage = (error: unknown, fallback: string) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : fallback;

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(new Date(value));

export default function CareersPage() {
  const jobs = useQuery({
    queryKey: ["public-recruitment-jobs"],
    queryFn: () => getPublicJobs({ page: 1, limit: 100 }),
  });
  const apply = useMutation({ mutationFn: applyToRecruitmentJob });
  const [selectedJob, setSelectedJob] = useState<RecruitmentJob>();
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    experienceYears: "0",
    skills: "",
  });
  const [resume, setResume] = useState<File>();
  const [application, setApplication] = useState<PublicApplicationResult>();
  const [accessToken, setAccessToken] = useState("");
  const [trackId, setTrackId] = useState("");
  const [trackToken, setTrackToken] = useState("");
  const [trackedStatus, setTrackedStatus] = useState<PublicApplicationStatus>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const filteredJobs = (jobs.data?.jobs || []).filter((job) =>
    `${job.title} ${job.department.name} ${job.designation.name} ${job.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const submitApplication = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedJob || !resume) {
      setError("Select a resume in PDF, DOC or DOCX format.");
      return;
    }
    setError("");
    setNotice("");
    try {
      const result = await apply.mutateAsync({
        jobId: selectedJob.id,
        candidate: {
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim() || null,
          experienceYears: Number(form.experienceYears),
          skills: form.skills.split(",").map((skill) => skill.trim()).filter(Boolean),
        },
        resume,
      });
      setApplication(result);
      setAccessToken(result.accessToken);
      setTrackId(result.applicationId);
      setTrackToken(result.accessToken);
      setSelectedJob(undefined);
      setResume(undefined);
      setForm({ name: "", email: "", phone: "", experienceYears: "0", skills: "" });
      setNotice("Application submitted. Save the private access code below to check your status later.");
      try {
        const status = await getPublicApplicationStatus(result.applicationId, result.accessToken);
        setTrackedStatus(status);
      } catch {
        setError("Application submitted. Save the access code above; status can be checked using the reference and code.");
      }
    } catch (requestError) {
      setError(requestMessage(requestError, "Could not submit application."));
    }
  };

  const trackApplication = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setTrackedStatus(undefined);
    try {
      const status = await getPublicApplicationStatus(trackId.trim(), trackToken.trim());
      setTrackedStatus(status);
    } catch (requestError) {
      setError(requestMessage(requestError, "Could not find this application."));
    }
  };

  const copyAccessToken = async () => {
    try {
      await navigator.clipboard.writeText(accessToken);
      setNotice("Access code copied.");
    } catch {
      setNotice("Copy is unavailable. Select and copy the access code manually.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50/50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="text-sm font-bold tracking-widest text-blue-700">JABIT SOFT</p>
            <p className="text-xs text-gray-500">Careers</p>
          </div>
          <Link href="/login" className="text-sm font-medium text-blue-700 hover:text-blue-900">Employee sign in</Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-8 px-5 py-8 sm:py-12">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-9">
          <p className="text-sm font-semibold text-blue-700">Build what comes next</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Find your next role</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">Explore current openings and apply directly. Your application status is private and can be checked with the access code provided after applying.</p>
        </section>

        {error && <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
        {notice && <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}

        {application && accessToken && (
          <section className="rounded-xl border border-emerald-200 bg-white p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={20} />
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">Application received</h2>
                <p className="mt-1 text-sm text-gray-600">Reference: <span className="font-mono">{application.applicationId}</span></p>
                <p className="mt-2 text-sm text-gray-700">Save this access code. It will not be shown again.</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <code className="max-w-full break-all rounded bg-gray-50 px-3 py-2 text-xs">{accessToken}</code>
                  <button type="button" onClick={() => void copyAccessToken()} className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700"><Copy size={14} /> Copy code</button>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-xl font-semibold">Open positions</h2><p className="mt-1 text-sm text-gray-500">Only published, currently accepting positions are listed.</p></div>
            <label className="relative block w-full sm:max-w-xs">
              <Search size={16} className="absolute left-3 top-3 text-gray-400" />
              <input aria-label="Search job openings" className={`${inputClass} mt-0 pl-9`} placeholder="Search role or location" value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
          </div>

          {jobs.isLoading && <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">Loading openings...</p>}
          {jobs.isError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">Could not load openings. Please try again later.</p>}
          {!jobs.isLoading && !jobs.isError && !filteredJobs.length && <p className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">No current openings match your search.</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {filteredJobs.map((job) => (
              <article key={job.id} className="rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-200 hover:shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div><h3 className="text-lg font-semibold">{job.title}</h3><p className="mt-1 text-sm text-blue-700">{job.department.name} · {job.designation.name}</p></div>
                  <BriefcaseBusiness size={19} className="shrink-0 text-blue-600" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                  <span className="rounded-full bg-gray-100 px-2.5 py-1">{job.location}</span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-1">{job.jobType.toLowerCase().replace("_", "-")}</span>
                  {job.deadline && <span className="rounded-full bg-gray-100 px-2.5 py-1">Apply by {formatDate(job.deadline)}</span>}
                </div>
                <p className="mt-4 line-clamp-3 whitespace-pre-line text-sm leading-6 text-gray-600">{job.description}</p>
                {(job.salaryMin !== null || job.salaryMax !== null) && <p className="mt-3 text-xs font-medium text-gray-700">Salary range: {job.salaryMin ?? "—"} – {job.salaryMax ?? "—"}</p>}
                <button type="button" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700" onClick={() => { setSelectedJob(job); setError(""); }}>
                  Apply for this role
                </button>
              </article>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-semibold">Check application status</h2>
            <p className="mt-1 text-sm text-gray-500">Enter your application reference and private access code.</p>
          </div>
          <form onSubmit={trackApplication} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <label className="text-sm font-medium text-gray-700">Application reference<input required className={inputClass} value={trackId} onChange={(event) => setTrackId(event.target.value)} /></label>
            <label className="text-sm font-medium text-gray-700">Access code<input required type="password" className={inputClass} value={trackToken} onChange={(event) => setTrackToken(event.target.value)} /></label>
            <button type="submit" className="mt-auto rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Check status</button>
          </form>
          {trackedStatus && (
            <div className="mt-5 rounded-lg bg-slate-50 p-4">
              <p className="font-medium">{trackedStatus.job.title} · {trackedStatus.job.location}</p>
              <p className="mt-1 text-sm text-gray-600">Current status: <span className="font-semibold capitalize">{statusLabel(trackedStatus.status)}</span> · Applied {formatDate(trackedStatus.appliedAt)}</p>
              <ol className="mt-3 flex flex-wrap gap-2">
                {trackedStatus.history.map((item, index) => <li key={`${item.toStatus}-${item.createdAt}-${index}`} className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs text-gray-600">{statusLabel(item.toStatus)} · {formatDate(item.createdAt)}</li>)}
              </ol>
            </div>
          )}
        </section>

        <footer className="pb-4 text-center text-xs text-gray-500">Your candidate information and resume are shared only with authorized recruitment staff and assigned interviewers.</footer>
      </div>

      {selectedJob && (
        <div role="dialog" aria-modal="true" aria-labelledby="apply-heading" className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/30 p-4">
          <form onSubmit={submitApplication} className="my-4 w-full max-w-2xl space-y-4 rounded-xl bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div><button type="button" onClick={() => setSelectedJob(undefined)} className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-blue-700"><ArrowLeft size={14} /> Back to openings</button><h2 id="apply-heading" className="text-xl font-semibold">{selectedJob.title}</h2><p className="text-sm text-gray-500">{selectedJob.department.name} · {selectedJob.location}</p></div>
              <button type="button" aria-label="Close application form" onClick={() => setSelectedJob(undefined)} className="rounded-md p-1 text-gray-500">×</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-gray-700">Full name *<input required minLength={2} maxLength={100} autoComplete="name" className={inputClass} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} /></label>
              <label className="text-sm font-medium text-gray-700">Email *<input required type="email" autoComplete="email" className={inputClass} value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} /></label>
              <label className="text-sm font-medium text-gray-700">Phone<input type="tel" autoComplete="tel" className={inputClass} value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} /></label>
              <label className="text-sm font-medium text-gray-700">Experience (years)<input required type="number" min="0" max="80" step="0.01" className={inputClass} value={form.experienceYears} onChange={(event) => setForm((current) => ({ ...current, experienceYears: event.target.value }))} /></label>
              <label className="text-sm font-medium text-gray-700 sm:col-span-2">Skills (comma separated)<input className={inputClass} value={form.skills} onChange={(event) => setForm((current) => ({ ...current, skills: event.target.value }))} /></label>
              <label className="text-sm font-medium text-gray-700 sm:col-span-2">Resume * (PDF, DOC, or DOCX; max 10 MB)
                <input required type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" className={`${inputClass} file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-blue-700`} onChange={(event) => setResume(event.target.files?.[0])} />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSelectedJob(undefined)} className="rounded-lg border border-gray-200 px-3 py-2 text-sm">Cancel</button>
              <button type="submit" disabled={apply.isPending} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{apply.isPending ? "Submitting..." : "Submit application"}</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
