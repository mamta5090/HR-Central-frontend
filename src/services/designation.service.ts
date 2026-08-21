import {api} from '../lib/axios'
import { Designation,CreateDesignationPayload, UpdateDesignationPayload } from '@/types/designation';
import { dataTagErrorSymbol } from '@tanstack/react-query';

type DesignationResponse = {
  success: boolean;
  message: string;
  data: Designation;
};

type DesignationsResponse = {
  success: boolean;
  message: string;
  data: Designation[];
};

export const getDesignations = async (): Promise<Designation[]> => {
  const response = await api.get<DesignationsResponse>(
    "/designations"
  );

  return response.data.data;
};

export const getDesignationById = async (
  id: string
): Promise<Designation> => {
  const response = await api.get<DesignationResponse>(
    `/designations/${id}`
  );

  return response.data.data;
};

export const createDesignation = async (
  data: CreateDesignationPayload
): Promise<Designation> => {
  const response = await api.post<DesignationResponse>(
    "/designations",
    data
  );

  return response.data.data;
};

export const updateDesignation = async (
  id: string,
  data: UpdateDesignationPayload
): Promise<Designation> => {
  const response = await api.put<DesignationResponse>(
    `/designations/${id}`,
    data
  );

  return response.data.data;
};

export const deleteDesignation = async (
  id: string
): Promise<void> => {
  await api.delete(`/designations/${id}`);
};