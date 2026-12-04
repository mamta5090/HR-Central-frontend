"use client";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getLeavePolicies,
  getLeavePolicyById,
  createLeavePolicy,
  updateLeavePolicy,
  activateLeavePolicy,
  deactivateLeavePolicy,
  savePolicyRule,
  removePolicyRule,
  initializeBalances,
  assignPolicy,
  removePolicyAssignment,
  getPolicyAssignmentCandidates,
} from "@/services/leavePolicy.service";

import {
  CreatePolicyPayload,
  UpdatePolicyPayload,
  CreatePolicyRulePayload,
  CreatePolicyAssignmentPayload,
} from "@/types/leave";

/* =========================================================
   QUERY KEYS
========================================================= */

export const leavePolicyKeys = {
  all: ["leavePolicies"] as const,

  list: () => [...leavePolicyKeys.all, "list"] as const,

  detail: (id: string) =>
    [...leavePolicyKeys.all, "detail", id] as const,
  assignmentCandidates: () => [...leavePolicyKeys.all, "assignmentCandidates"] as const,
};

/* =========================================================
   GET ALL LEAVE POLICIES
========================================================= */

export const useLeavePolicies = () => {
  return useQuery({
    queryKey: leavePolicyKeys.list(),
    queryFn: getLeavePolicies,
  });
};

/* =========================================================
   GET LEAVE POLICY BY ID
========================================================= */

export const useLeavePolicy = (id?: string) => {
  return useQuery({
    queryKey: leavePolicyKeys.detail(id || ""),
    queryFn: () => getLeavePolicyById(id as string),
    enabled: !!id,
  });
};

/* =========================================================
   CREATE LEAVE POLICY
========================================================= */

export const useCreateLeavePolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePolicyPayload) =>
      createLeavePolicy(data),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.list(),
      });
    },
  });
};

/* =========================================================
   UPDATE LEAVE POLICY
========================================================= */

export const useUpdateLeavePolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: UpdatePolicyPayload;
    }) => updateLeavePolicy(id, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.detail(variables.id),
      });
    },
  });
};

/* =========================================================
   ACTIVATE / DEACTIVATE LEAVE POLICY
========================================================= */

export const useToggleLeavePolicy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      active,
    }: {
      id: string;
      active: boolean;
    }) =>
      active ? activateLeavePolicy(id) : deactivateLeavePolicy(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.list(),
      });
    },
  });
};

/* =========================================================
   ADD / UPDATE POLICY RULE
========================================================= */

export const useSavePolicyRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      policyId,
      data,
    }: {
      policyId: string;
      data: CreatePolicyRulePayload;
    }) => savePolicyRule(policyId, data),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.detail(variables.policyId),
      });
    },
  });
};

/* =========================================================
   REMOVE POLICY RULE
========================================================= */

export const useRemovePolicyRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      policyId,
      ruleId,
    }: {
      policyId: string;
      ruleId: string;
    }) => removePolicyRule(policyId, ruleId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.list(),
      });

      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.detail(variables.policyId),
      });
    },
  });
};

/* =========================================================
   INITIALIZE BALANCES
========================================================= */

export const useInitializeBalances = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (policyId: string) =>
      initializeBalances(policyId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: leavePolicyKeys.list(),
      });
      queryClient.invalidateQueries({ queryKey: ["leaveBalances"] });
    },
  });
};

export const usePolicyAssignmentCandidates = () =>
  useQuery({
    queryKey: leavePolicyKeys.assignmentCandidates(),
    queryFn: getPolicyAssignmentCandidates,
  });

export const useAssignPolicy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreatePolicyAssignmentPayload) => assignPolicy(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leavePolicyKeys.list() });
    },
  });
};

export const useRemovePolicyAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removePolicyAssignment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leavePolicyKeys.list() });
    },
  });
};
