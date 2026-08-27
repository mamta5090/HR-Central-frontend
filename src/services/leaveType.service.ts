import { api } from "@/lib/axios";

import {
  LeaveType,
  CreateLeaveTypePayload,
  UpdateLeaveTypePayload,
} from "@/types/leave";

/* =====================================================
   RESPONSE TYPES
===================================================== */

type LeaveTypesResponse = {
  success: boolean;
  message?: string;
  data: LeaveType[];
};

type LeaveTypeResponse = {
  success: boolean;
  message?: string;
  data: LeaveType;
};

/* =====================================================
   GET ALL LEAVE TYPES
===================================================== */

export const getLeaveTypes = async (): Promise<LeaveType[]> => {
  const response = await api.get<LeaveTypesResponse>("/leave/types");

  return response.data.data || [];
};

/* =====================================================
   GET ACTIVE LEAVE TYPES
===================================================== */

export const getActiveLeaveTypes = async (): Promise<LeaveType[]> => {
  const response = await api.get<LeaveTypesResponse>(
    "/leave/types/active"
  );

  return response.data.data || [];
};

/* =====================================================
   GET LEAVE TYPE BY ID
===================================================== */

export const getLeaveTypeById = async (
  id: string
): Promise<LeaveType> => {
  const response = await api.get<LeaveTypeResponse>(
    `/leave/types/${id}`
  );

  return response.data.data;
};

/* =====================================================
   CREATE LEAVE TYPE
===================================================== */

export const createLeaveType = async (
  data: CreateLeaveTypePayload
): Promise<LeaveType> => {
  const response = await api.post<LeaveTypeResponse>(
    "/leave/types",
    data
  );

  return response.data.data;
};

/* =====================================================
   UPDATE LEAVE TYPE
===================================================== */

export const updateLeaveType = async (
  id: string,
  data: UpdateLeaveTypePayload
): Promise<LeaveType> => {
  const response = await api.put<LeaveTypeResponse>(
    `/leave/types/${id}`,
    data
  );

  return response.data.data;
};

/* =====================================================
   ACTIVATE LEAVE TYPE
===================================================== */

export const activateLeaveType = async (
  id: string
): Promise<LeaveType> => {
  const response = await api.patch<LeaveTypeResponse>(
    `/leave/types/${id}/activate`
  );

  return response.data.data;
};

/* =====================================================
   DEACTIVATE LEAVE TYPE
===================================================== */

export const deactivateLeaveType = async (
  id: string
): Promise<LeaveType> => {
  const response = await api.patch<LeaveTypeResponse>(
    `/leave/types/${id}/deactivate`
  );

  return response.data.data;
};
