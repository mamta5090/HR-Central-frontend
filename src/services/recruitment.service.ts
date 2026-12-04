import { api } from "@/lib/axios";
import type {
  ApplicationStatus,
  Candidate,
  ConvertedEmployeeResult,
  CreateCandidatePayload,
  CreateJobPayload,
  Interviewer,
  PublicApplicationResult,
  PublicApplicationStatus,
  RecruitmentApplication,
  RecruitmentDashboard,
  RecruitmentFilters,
  RecruitmentInterview,
  RecruitmentJob,
  RecruitmentPagination,
} from "@/types/recruitment";

type DataResponse<T> = { success: boolean; data: T; message?: string };
export const getRecruitmentDashboard = async (filters: RecruitmentFilters = {}) => {
  const response = await api.get<DataResponse<RecruitmentDashboard>>("/recruitment/dashboard", {
    params: filters,
  });
  return response.data.data;
};

export const getRecruitmentJobs = async (filters: RecruitmentFilters = {}) => {
  const response = await api.get<DataResponse<{
    jobs: RecruitmentJob[];
    pagination: RecruitmentPagination;
  }>>("/recruitment/jobs", { params: filters });
  return response.data.data;
};

export const getPublicJobs = async (filters: RecruitmentFilters = {}) => {
  const response = await api.get<DataResponse<{
    jobs: RecruitmentJob[];
    pagination: RecruitmentPagination;
  }>>("/recruitment/public/jobs", { params: filters });
  return response.data.data;
};

export const createRecruitmentJob = async (data: CreateJobPayload) => {
  const response = await api.post<DataResponse<RecruitmentJob>>("/recruitment/jobs", data);
  return response.data.data;
};

export const updateRecruitmentJob = async ({
  id,
  data,
}: {
  id: string;
  data: Partial<CreateJobPayload>;
}) => {
  const response = await api.patch<DataResponse<RecruitmentJob>>(`/recruitment/jobs/${id}`, data);
  return response.data.data;
};

export const deleteRecruitmentJob = async (id: string) => {
  const response = await api.delete<DataResponse<RecruitmentJob>>(`/recruitment/jobs/${id}`);
  return response.data.data;
};

export const getCandidates = async (filters: RecruitmentFilters = {}) => {
  const response = await api.get<DataResponse<{
    candidates: Candidate[];
    pagination: RecruitmentPagination;
  }>>("/recruitment/candidates", { params: filters });
  return response.data.data;
};

export const createCandidate = async (data: CreateCandidatePayload) => {
  const response = await api.post<DataResponse<Candidate>>("/recruitment/candidates", data);
  return response.data.data;
};

export const updateCandidate = async ({
  id,
  data,
}: {
  id: string;
  data: Partial<CreateCandidatePayload>;
}) => {
  const response = await api.patch<DataResponse<Candidate>>(`/recruitment/candidates/${id}`, data);
  return response.data.data;
};

export const uploadCandidateResume = async ({ id, file }: { id: string; file: File }) => {
  const body = new FormData();
  body.append("resume", file);
  const response = await api.post<DataResponse<{ id: string; resumeName: string; resumeMimeType: string }>>(
    `/recruitment/candidates/${id}/resume`,
    body,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data.data;
};

export const getRecruitmentApplications = async (filters: RecruitmentFilters = {}) => {
  const response = await api.get<DataResponse<{
    applications: RecruitmentApplication[];
    pagination: RecruitmentPagination;
  }>>("/recruitment/applications", { params: filters });
  return response.data.data;
};

export const updateApplicationStatus = async ({
  id,
  status,
  note,
}: {
  id: string;
  status: ApplicationStatus;
  note?: string;
}) => {
  const response = await api.patch<DataResponse<{ id: string; status: ApplicationStatus }>>(
    `/recruitment/applications/${id}/status`,
    { status, note }
  );
  return response.data.data;
};

export const getInterviewers = async () => {
  const response = await api.get<DataResponse<Interviewer[]>>("/recruitment/interviewers");
  return response.data.data;
};

export const getRecruitmentInterviews = async (filters: RecruitmentFilters = {}) => {
  const response = await api.get<DataResponse<{
    interviews: RecruitmentInterview[];
    pagination: RecruitmentPagination;
  }>>("/recruitment/interviews", { params: filters });
  return response.data.data;
};

export const createRecruitmentInterview = async ({
  applicationId,
  interviewerId,
  scheduledAt,
}: {
  applicationId: string;
  interviewerId: string;
  scheduledAt: string;
}) => {
  const response = await api.post<DataResponse<RecruitmentInterview>>(
    `/recruitment/applications/${applicationId}/interviews`,
    { interviewerId, scheduledAt }
  );
  return response.data.data;
};

export const updateRecruitmentInterview = async ({
  id,
  data,
}: {
  id: string;
  data: { feedback?: string; rating?: number | null; status?: string; recommendation?: ApplicationStatus; note?: string };
}) => {
  const response = await api.patch<DataResponse<RecruitmentInterview>>(
    `/recruitment/interviews/${id}`,
    data
  );
  return response.data.data;
};

export const convertRecruitmentApplication = async ({
  id,
  joiningDate,
  managerId,
}: {
  id: string;
  joiningDate?: string;
  managerId?: string;
}) => {
  const response = await api.post<DataResponse<ConvertedEmployeeResult>>(
    `/recruitment/applications/${id}/convert`,
    { joiningDate, managerId }
  );
  return response.data.data;
};

export const applyToRecruitmentJob = async ({
  jobId,
  candidate,
  resume,
}: {
  jobId: string;
  candidate: CreateCandidatePayload;
  resume: File;
}) => {
  const body = new FormData();
  body.append("name", candidate.name);
  body.append("email", candidate.email);
  body.append("phone", candidate.phone || "");
  body.append("experienceYears", String(candidate.experienceYears));
  body.append("skills", candidate.skills.join(", "));
  body.append("resume", resume);
  const response = await api.post<DataResponse<PublicApplicationResult>>(
    `/recruitment/public/jobs/${jobId}/applications`,
    body,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data.data;
};

export const getPublicApplicationStatus = async (
  applicationId: string,
  accessToken: string
) => {
  const response = await api.get<DataResponse<PublicApplicationStatus>>(
    `/recruitment/public/applications/${applicationId}/status`,
    { headers: { "X-Application-Access-Token": accessToken } }
  );
  return response.data.data;
};

const downloadFile = async (endpoint: string, fallbackName: string) => {
  const response = await api.get<Blob>(endpoint, { responseType: "blob" });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  const disposition = response.headers["content-disposition"] as string | undefined;
  const suppliedName = disposition?.match(/filename="?([^";]+)"?/i)?.[1];
  link.download = suppliedName?.replace(/[^\w.-]/g, "_") || fallbackName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const downloadCandidateResume = (candidateId: string) =>
  downloadFile(`/recruitment/candidates/${candidateId}/resume`, `candidate-${candidateId}-resume`);

export const downloadApplicationResume = (applicationId: string) =>
  downloadFile(`/recruitment/applications/${applicationId}/resume`, `application-${applicationId}-resume`);
