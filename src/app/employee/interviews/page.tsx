"use client";

import { useState } from "react";
import axios from "axios";
import { CalendarClock, Download } from "lucide-react";
import { useCurrentUser } from "@/hooks/auth/useLogin";
import { useRecruitmentInterviews, useUpdateRecruitmentInterview } from "@/hooks/useRecruitment";
import { downloadApplicationResume } from "@/services/recruitment.service";
import type { ApplicationStatus, RecruitmentInterview } from "@/types/recruitment";

const inputClass =
  "mt-1 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

const errorMessage = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "Could not save interview feedback.";

function InterviewFeedback({
  interview,
  saving,
  onSave,
}: {
  interview: RecruitmentInterview;
  saving: boolean;
  onSave: (data: {
    feedback: string;
    rating: number | null;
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
      className="mt-4 space-y-3"
    >
      <label className="block text-sm font-medium text-gray-700">
        Interview feedback
        <textarea required maxLength={5000} rows={4} className={inputClass} value={feedback} onChange={(event) => setFeedback(event.target.value)} />
      </label>
      <div className="grid gap-3 sm:grid-cols-[140px_1fr_auto]">
        <label className="text-sm font-medium text-gray-700">
          Rating
          <select className={inputClass} value={rating} onChange={(event) => setRating(event.target.value)}>
            <option value="">No rating</option>
            {[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score} / 5</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-gray-700">
          Recommendation
          <select className={inputClass} value={recommendation} onChange={(event) => setRecommendation(event.target.value)}>
            <option value="">No status change</option>
            <option value="SHORTLISTED">Continue to shortlist</option>
            <option value="SELECTED">Select candidate</option>
            <option value="REJECTED">Reject candidate</option>
          </select>
        </label>
        <button type="submit" disabled={saving} className="mt-auto rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">{saving ? "Saving..." : "Submit feedback"}</button>
      </div>
    </form>
  );
}

export default function EmployeeInterviewsPage() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();
  const canLoad = currentUser?.role === "EMPLOYEE" || currentUser?.role === "MANAGER";
  const interviews = useRecruitmentInterviews({ page: 1, limit: 100 }, canLoad);
  const updateInterview = useUpdateRecruitmentInterview();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitFeedback = async (interview: RecruitmentInterview, data: {
    feedback: string;
    rating: number | null;
    recommendation?: ApplicationStatus;
  }) => {
    setError("");
    setMessage("");
    try {
      await updateInterview.mutateAsync({ id: interview.id, data });
      setMessage("Feedback saved. Application status was updated when a recommendation was selected.");
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  if (userLoading) return <p className="text-sm text-gray-500">Loading interviews...</p>;
  if (!canLoad) return <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Assigned interviews are available to employee and manager accounts.</p>;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header>
        <div className="flex items-center gap-2 text-blue-700"><CalendarClock size={19} /><span className="text-sm font-medium">Recruitment</span></div>
        <h1 className="mt-2 text-2xl font-semibold text-gray-900">My interviews</h1>
        <p className="mt-1 text-sm text-gray-500">Only interviews assigned to your account are listed here.</p>
      </header>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {message && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
      {interviews.isLoading && <p className="py-8 text-center text-sm text-gray-500">Loading assigned interviews...</p>}
      {interviews.isError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">Could not load assigned interviews.</p>}
      <div className="space-y-4">
        {(interviews.data?.interviews || []).map((interview) => (
          <article key={interview.id} className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-semibold text-gray-900">{interview.application.candidate.name} · {interview.application.job.title}</h2>
                <p className="mt-1 text-sm text-gray-600">{formatDateTime(interview.scheduledAt)} · {interview.application.job.location}</p>
                <p className="mt-1 text-xs text-gray-500">{interview.application.candidate.email} · {interview.application.candidate.phone || "No phone"} · {interview.application.candidate.skills.join(", ")}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-700">{interview.status.toLowerCase()}</span>
                {interview.application.candidate.resumeName && (
                  <button type="button" className="inline-flex items-center gap-1 text-xs font-medium text-blue-700" onClick={() => void downloadApplicationResume(interview.application.id).catch((requestError) => setError(errorMessage(requestError)))}><Download size={14} /> Resume</button>
                )}
              </div>
            </div>
            <InterviewFeedback interview={interview} saving={updateInterview.isPending} onSave={(data) => submitFeedback(interview, data)} />
          </article>
        ))}
        {!interviews.isLoading && !interviews.isError && !interviews.data?.interviews.length && (
          <p className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">No interviews are currently assigned to you.</p>
        )}
      </div>
    </div>
  );
}
