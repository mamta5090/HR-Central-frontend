import { api } from "@/lib/axios";

import {
  LeaveRequest,
  ApplyLeavePayload,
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

export const getAllLeaveRequests = async (): Promise<LeaveRequest[]> => {
  const response = await api.get<LeaveRequestsResponse>(
    "/leave/requests"
  );
  return response.data.data || [];
};

export const approveLeaveRequest = async (
  id: string
): Promise<LeaveRequest> => {
  const response = await api.patch<LeaveRequestResponse>(
    `/leave/requests/${id}/approve`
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
