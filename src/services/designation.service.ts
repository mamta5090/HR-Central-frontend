import { api } from "@/lib/axios";
import type {
  CreateDesignationPayload,
  Designation,
  DesignationListParams,
  UpdateDesignationPayload,
} from "@/types/designation";

interface DesignationsResponse {
  success: boolean;
  message?: string;
  designations: Designation[];
}

interface DesignationResponse {
  success: boolean;
  message?: string;
  designation: Designation;
}

export const getDesignations = async (
  params: DesignationListParams = {}
): Promise<Designation[]> => {
  const response = await api.get<DesignationsResponse>("/designations", { params });
  return response.data.designations;
};

export const getDesignationById = async (id: string): Promise<Designation> => {
  const response = await api.get<DesignationResponse>(`/designations/${id}`);
  return response.data.designation;
};

export const createDesignation = async (
  data: CreateDesignationPayload
): Promise<Designation> => {
  const response = await api.post<DesignationResponse>("/designations", data);
  return response.data.designation;
};

export const updateDesignation = async (
  id: string,
  data: UpdateDesignationPayload
): Promise<Designation> => {
  const response = await api.put<DesignationResponse>(`/designations/${id}`, data);
  return response.data.designation;
};

export const deleteDesignation = async (id: string): Promise<Designation> => {
  const response = await api.delete<DesignationResponse>(`/designations/${id}`);
  return response.data.designation;
};
