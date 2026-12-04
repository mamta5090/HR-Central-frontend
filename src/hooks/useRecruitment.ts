"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  convertRecruitmentApplication,
  createCandidate,
  createRecruitmentInterview,
  createRecruitmentJob,
  deleteRecruitmentJob,
  getCandidates,
  getInterviewers,
  getRecruitmentApplications,
  getRecruitmentDashboard,
  getRecruitmentInterviews,
  getRecruitmentJobs,
  updateApplicationStatus,
  updateCandidate,
  updateRecruitmentInterview,
  updateRecruitmentJob,
  uploadCandidateResume,
} from "@/services/recruitment.service";
import type { RecruitmentFilters } from "@/types/recruitment";

export const recruitmentKeys = {
  all: ["recruitment"] as const,
  dashboard: (filters?: RecruitmentFilters) => [...recruitmentKeys.all, "dashboard", filters] as const,
  jobs: (filters?: RecruitmentFilters) => [...recruitmentKeys.all, "jobs", filters] as const,
  candidates: (filters?: RecruitmentFilters) => [...recruitmentKeys.all, "candidates", filters] as const,
  applications: (filters?: RecruitmentFilters) => [...recruitmentKeys.all, "applications", filters] as const,
  interviews: (filters?: RecruitmentFilters) => [...recruitmentKeys.all, "interviews", filters] as const,
  interviewers: () => [...recruitmentKeys.all, "interviewers"] as const,
};

const invalidateRecruitment = (queryClient: ReturnType<typeof useQueryClient>) =>
  queryClient.invalidateQueries({ queryKey: recruitmentKeys.all });

export const useRecruitmentDashboard = (filters?: RecruitmentFilters, enabled = true) =>
  useQuery({
    queryKey: recruitmentKeys.dashboard(filters),
    queryFn: () => getRecruitmentDashboard(filters),
    enabled,
  });

export const useRecruitmentJobs = (filters?: RecruitmentFilters, enabled = true) =>
  useQuery({
    queryKey: recruitmentKeys.jobs(filters),
    queryFn: () => getRecruitmentJobs(filters),
    enabled,
  });

export const useRecruitmentCandidates = (filters?: RecruitmentFilters, enabled = true) =>
  useQuery({
    queryKey: recruitmentKeys.candidates(filters),
    queryFn: () => getCandidates(filters),
    enabled,
  });

export const useRecruitmentApplications = (filters?: RecruitmentFilters, enabled = true) =>
  useQuery({
    queryKey: recruitmentKeys.applications(filters),
    queryFn: () => getRecruitmentApplications(filters),
    enabled,
  });

export const useRecruitmentInterviews = (filters?: RecruitmentFilters, enabled = true) =>
  useQuery({
    queryKey: recruitmentKeys.interviews(filters),
    queryFn: () => getRecruitmentInterviews(filters),
    enabled,
  });

export const useRecruitmentInterviewers = (enabled = true) =>
  useQuery({
    queryKey: recruitmentKeys.interviewers(),
    queryFn: getInterviewers,
    enabled,
  });

export const useCreateRecruitmentJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRecruitmentJob,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useUpdateRecruitmentJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateRecruitmentJob,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useDeleteRecruitmentJob = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteRecruitmentJob,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useCreateRecruitmentCandidate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCandidate,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useUpdateRecruitmentCandidate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCandidate,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useUploadCandidateResume = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: uploadCandidateResume,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useUpdateApplicationStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateApplicationStatus,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useCreateRecruitmentInterview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createRecruitmentInterview,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useUpdateRecruitmentInterview = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateRecruitmentInterview,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};

export const useConvertRecruitmentApplication = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: convertRecruitmentApplication,
    onSuccess: () => invalidateRecruitment(queryClient),
  });
};
