import { api } from "../lib/axios";

import {
  Designation,
  CreateDesignationPayload,
  UpdateDesignationPayload,
} from "@/types/designation";

/* =====================================================
   RESPONSE TYPES
===================================================== */

type DesignationsResponse = {
  success: boolean;
  message?: string;
  designations: Designation[];
};

type DesignationResponse = {
  success: boolean;
  message?: string;
  designation: Designation;
};

/* =====================================================
   GET ALL DESIGNATIONS
===================================================== */

export const getDesignations = async (): Promise<Designation[]> => {
  const response = await api.get<DesignationsResponse>(
    "/designations"
  );

  return response.data.designations || [];
};

/* =====================================================
   GET DESIGNATION BY ID
===================================================== */

export const getDesignationById = async (
  id: string
): Promise<Designation> => {
  const response = await api.get<DesignationResponse>(
    `/designations/${id}`
  );

  return response.data.designation;
};

/* =====================================================
   CREATE DESIGNATION
===================================================== */

export const createDesignation = async (
  data: CreateDesignationPayload
): Promise<Designation> => {
  const response = await api.post<DesignationResponse>(
    "/designations",
    data
  );

  return response.data.designation;
};

/* =====================================================
   UPDATE DESIGNATION
===================================================== */

export const updateDesignation = async (
  id: string,
  data: UpdateDesignationPayload
): Promise<Designation> => {
  const response = await api.put<DesignationResponse>(
    `/designations/${id}`,
    data
  );

  return response.data.designation;
};

/* =====================================================
   DELETE DESIGNATION
===================================================== */

export const deleteDesignation = async (
  id: string
): Promise<void> => {
  await api.delete(`/designations/${id}`);
};