import { api } from "@/lib/axios";

import {
  LeavePolicy,
  CreatePolicyPayload,
  UpdatePolicyPayload,
  CreatePolicyRulePayload,
  CreatePolicyAssignmentPayload,
  PolicyAssignmentCandidate,
} from "@/types/leave";

/* =====================================================
   RESPONSE TYPES
===================================================== */

type LeavePoliciesResponse = {
  success: boolean;
  message?: string;
  data: LeavePolicy[];
};

type LeavePolicyResponse = {
  success: boolean;
  message?: string;
  data: LeavePolicy;
};

type InitializeResponse = {
  success: boolean;
  message?: string;
  data: {
    policyId: string;
    employeesProcessed: number;
    balancesCreated: number;
  };
};

/* =====================================================
   GET ALL LEAVE POLICIES
===================================================== */

export const getLeavePolicies = async (): Promise<LeavePolicy[]> => {
  const response = await api.get<LeavePoliciesResponse>(
    "/leave/policies"
  );

  return response.data.data || [];
};

/* =====================================================
   GET LEAVE POLICY BY ID
===================================================== */

export const getLeavePolicyById = async (
  id: string
): Promise<LeavePolicy> => {
  const response = await api.get<LeavePolicyResponse>(
    `/leave/policies/${id}`
  );

  return response.data.data;
};

/* =====================================================
   CREATE LEAVE POLICY
===================================================== */

export const createLeavePolicy = async (
  data: CreatePolicyPayload
): Promise<LeavePolicy> => {
  const response = await api.post<LeavePolicyResponse>(
    "/leave/policies",
    data
  );

  return response.data.data;
};

/* =====================================================
   UPDATE LEAVE POLICY
===================================================== */

export const updateLeavePolicy = async (
  id: string,
  data: UpdatePolicyPayload
): Promise<LeavePolicy> => {
  const response = await api.put<LeavePolicyResponse>(
    `/leave/policies/${id}`,
    data
  );

  return response.data.data;
};

/* =====================================================
   ACTIVATE LEAVE POLICY
===================================================== */

export const activateLeavePolicy = async (
  id: string
): Promise<LeavePolicy> => {
  const response = await api.patch<LeavePolicyResponse>(
    `/leave/policies/${id}/activate`
  );

  return response.data.data;
};

/* =====================================================
   DEACTIVATE LEAVE POLICY
===================================================== */

export const deactivateLeavePolicy = async (
  id: string
): Promise<LeavePolicy> => {
  const response = await api.patch<LeavePolicyResponse>(
    `/leave/policies/${id}/deactivate`
  );

  return response.data.data;
};

/* =====================================================
   ADD / UPDATE POLICY RULE
===================================================== */

export const savePolicyRule = async (
  policyId: string,
  data: CreatePolicyRulePayload
) => {
  const response = await api.post<LeavePolicyResponse>(
    `/leave/policies/${policyId}/rules`,
    data
  );

  return response.data.data;
};

/* =====================================================
   REMOVE POLICY RULE
===================================================== */

export const removePolicyRule = async (
  policyId: string,
  ruleId: string
) => {
  const response = await api.delete<LeavePolicyResponse>(
    `/leave/policies/${policyId}/rules/${ruleId}`
  );

  return response.data.data;
};

/* =====================================================
   INITIALIZE BALANCES FOR POLICY
===================================================== */

export const initializeBalances = async (policyId: string) => {
  const response = await api.post<InitializeResponse>(
    `/leave/balances/initialize/${policyId}`
  );

  return response.data;
};

export const getPolicyAssignmentCandidates = async (): Promise<PolicyAssignmentCandidate[]> => {
  const response = await api.get<{
    success: boolean;
    data: PolicyAssignmentCandidate[];
  }>("/leave/assignments/employees", { params: { type: "EMPLOYEE" } });
  return response.data.data || [];
};

export const assignPolicy = async (data: CreatePolicyAssignmentPayload) => {
  const response = await api.post("/leave/assignments", data);
  return response.data.data;
};

export const removePolicyAssignment = async (id: string) => {
  const response = await api.delete(`/leave/assignments/${id}`);
  return response.data;
};
