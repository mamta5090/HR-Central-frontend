import { api } from "@/lib/axios";
import type {
  AttendanceListParams,
  AttendanceListResponse,
  AttendanceRecord,
  ManualAttendancePayload,
  MonthlyAttendanceReport,
  MyAttendanceResponse,
  TodayAttendanceResponse,
} from "@/types/attendance";

type DataResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export const getTodayAttendance = async (): Promise<TodayAttendanceResponse> => {
  const response = await api.get<DataResponse<TodayAttendanceResponse>>("/attendance/today");
  return response.data.data;
};

export const getMyAttendance = async (month?: string): Promise<MyAttendanceResponse> => {
  const response = await api.get<DataResponse<MyAttendanceResponse>>("/attendance/me", {
    params: month ? { month } : undefined,
  });
  return response.data.data;
};

export const getAttendanceRecords = async (
  params: AttendanceListParams = {},
  team = false
): Promise<AttendanceListResponse> => {
  const response = await api.get<DataResponse<AttendanceListResponse>>(
    team ? "/attendance/team" : "/attendance",
    { params }
  );
  return response.data.data;
};

export const getMonthlyAttendanceReport = async (
  month: string
): Promise<MonthlyAttendanceReport> => {
  const response = await api.get<DataResponse<MonthlyAttendanceReport>>(
    "/attendance/reports/monthly",
    { params: { month } }
  );
  return response.data.data;
};

export const checkIn = async (): Promise<AttendanceRecord> => {
  const response = await api.post<DataResponse<AttendanceRecord>>("/attendance/check-in");
  return response.data.data;
};

export const checkOut = async (): Promise<AttendanceRecord> => {
  const response = await api.post<DataResponse<AttendanceRecord>>("/attendance/check-out");
  return response.data.data;
};

export const createManualAttendance = async (
  payload: ManualAttendancePayload
): Promise<AttendanceRecord> => {
  const response = await api.post<DataResponse<AttendanceRecord>>("/attendance", payload);
  return response.data.data;
};

export const updateAttendance = async (
  id: string,
  payload: ManualAttendancePayload
): Promise<AttendanceRecord> => {
  const response = await api.put<DataResponse<AttendanceRecord>>(
    `/attendance/${id}`,
    payload
  );
  return response.data.data;
};
