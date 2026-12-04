export type JobStatus = "DRAFT" | "PUBLISHED" | "CLOSED";
export type JobType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";
export type ApplicationStatus =
  | "APPLIED"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "SELECTED"
  | "REJECTED"
  | "HIRED";
export type InterviewStatus = "SCHEDULED" | "COMPLETED" | "CANCELLED";

export interface RecruitmentPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface RecruitmentJob {
  id: string;
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  salaryMin: number | string | null;
  salaryMax: number | string | null;
  status: JobStatus;
  deadline: string | null;
  publishedAt: string | null;
  departmentId: string;
  designationId: string;
  department: { id: string; name: string };
  designation: { id: string; name: string };
  createdBy?: { id: string; name: string };
  _count?: { applications: number };
  createdAt: string;
  updatedAt: string;
}

export interface CandidateSummary {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  experienceYears: number | string;
  skills: string[];
  resumeName: string | null;
  resumeMimeType: string | null;
}

export interface Candidate extends CandidateSummary {
  createdAt: string;
  updatedAt: string;
  _count?: { applications: number };
}

export interface ApplicationHistoryEntry {
  id: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  note: string | null;
  createdAt: string;
  actor?: { id: string; name: string; role: string } | null;
}

export interface RecruitmentInterview {
  id: string;
  applicationId: string;
  interviewerId: string;
  scheduledAt: string;
  status: InterviewStatus;
  feedback: string | null;
  rating: number | null;
  interviewer: { id: string; name: string; email: string; role?: string };
  createdBy?: { id: string; name: string } | null;
  application: {
    id: string;
    status?: ApplicationStatus;
    candidate: CandidateSummary;
    job: { id: string; title: string; location: string };
  };
}

export interface RecruitmentApplication {
  id: string;
  jobId: string;
  candidateId: string;
  status: ApplicationStatus;
  appliedAt: string;
  candidate: CandidateSummary;
  job: {
    id: string;
    title: string;
    location: string;
    jobType: JobType;
    department: { id: string; name: string };
    designation: { id: string; name: string };
  };
  history: ApplicationHistoryEntry[];
  interviews: RecruitmentInterview[];
  convertedEmployee: { id: string; name: string; email: string; loginId: string } | null;
}

export interface Interviewer {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface RecruitmentDashboard {
  totalOpenings: number;
  totalApplications: number;
  applied: number;
  shortlisted: number;
  interviewScheduled: number;
  selected: number;
  rejected: number;
  hired: number;
  jobs: Array<{
    id: string;
    title: string;
    status: JobStatus;
    department: { id: string; name: string };
    applications: number;
    shortlisted: number;
    selected: number;
    rejected: number;
    hired: number;
  }>;
}

export interface RecruitmentFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  jobId?: string;
  departmentId?: string;
  fromDate?: string;
  toDate?: string;
}

export interface CreateJobPayload {
  title: string;
  description: string;
  location: string;
  jobType: JobType;
  salaryMin: number | null;
  salaryMax: number | null;
  status: JobStatus;
  deadline: string | null;
  departmentId: string;
  designationId: string;
}

export interface CreateCandidatePayload {
  name: string;
  email: string;
  phone?: string | null;
  experienceYears: number;
  skills: string[];
}

export interface PublicApplicationResult {
  applicationId: string;
  status: ApplicationStatus;
  appliedAt: string;
  jobTitle: string;
  accessToken: string;
  warning?: string;
}

export interface PublicApplicationStatus {
  id: string;
  status: ApplicationStatus;
  appliedAt: string;
  job: { title: string; location: string };
  history: Array<{
    fromStatus: ApplicationStatus | null;
    toStatus: ApplicationStatus;
    createdAt: string;
  }>;
}

export interface ConvertedEmployeeResult {
  employee: { id: string; name: string; email: string; loginId: string; role?: string };
  createdEmployee: boolean;
  alreadyConverted: boolean;
  emailSent: boolean | null;
  leaveBalancesInitialized: boolean | null;
}
