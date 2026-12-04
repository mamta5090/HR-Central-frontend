import { api } from "@/lib/axios";

import {
  LeaveRequest,
  ApplyLeavePayload,
  LeaveRequestFilters,
  LeaveReport,
} from "@/types/leaveRequest";

type LeaveRequestsResponse = {
  success: boolean;
  message?: string;
  data: LeaveRequest[];
};

type LeaveRequestResponse = {
  success: boolean;
  message?: string;
  data: LeaveRequest;
};

export const uploadLeaveDocument = async (
  file: File
): Promise<{ url: string; key: string; originalName: string }> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<{
    success: boolean;
    data: { url: string; key: string; originalName: string };
  }>("/upload/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data.data;
};

export const applyLeave = async (
  data: ApplyLeavePayload
): Promise<LeaveRequest> => {
  const response = await api.post<LeaveRequestResponse>(
    "/leave/requests",
    data
  );
  return response.data.data;
};

export const getMyLeaveRequests = async (): Promise<LeaveRequest[]> => {
  const response = await api.get<LeaveRequestsResponse>(
    "/leave/requests/my"
  );
  return response.data.data || [];
};

export const getAllLeaveRequests = async (
  filters?: LeaveRequestFilters
): Promise<LeaveRequest[]> => {
  const response = await api.get<LeaveRequestsResponse>(
    "/leave/requests",
    { params: filters }
  );
  return response.data.data || [];
};

export const getLeaveReport = async (
  year: number,
  filters?: LeaveRequestFilters
): Promise<LeaveReport> => {
  const response = await api.get<{ success: boolean; data: LeaveReport }>(
    "/leave/requests/reports",
    { params: { year, ...filters } }
  );
  return response.data.data;
};

export const approveLeaveRequest = async (
  id: string,
  approvalRemarks?: string
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequestResponse>(
    `/leave/requests/${id}/approve`,
    { approvalRemarks }
  );
  return response.data.data;
};

export const rejectLeaveRequest = async (
  id: string,
  rejectionReason: string
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequestResponse>(
    `/leave/requests/${id}/reject`,
    { rejectionReason }
  );
  return response.data.data;
};

export const cancelLeaveRequest = async (
  id: string
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequestResponse>(
    `/leave/requests/${id}/cancel`
  );
  return response.data.data;
};
