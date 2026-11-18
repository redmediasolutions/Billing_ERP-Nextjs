"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drEnquiriesService } from "../services/dr-enquiries.service";
import type { DrConvertInput, DrEnquiryFollowupInput, DrEnquiryInput } from "../types";

export const drEnquiryKeys = {
  all: ["dr", "enquiries"] as const,
  list: () => [...drEnquiryKeys.all, "list"] as const,
  followups: (id: number) => [...drEnquiryKeys.all, "followups", id] as const,
};

export function useDrEnquiries() {
  return useQuery({ queryKey: drEnquiryKeys.list(), queryFn: drEnquiriesService.list });
}

export function useDrEnquiryFollowups(id: number | null) {
  return useQuery({
    queryKey: drEnquiryKeys.followups(id || 0),
    queryFn: () => drEnquiriesService.followups(id as number),
    enabled: Boolean(id),
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: drEnquiryKeys.all });
    qc.invalidateQueries({ queryKey: ["dr", "appointments"] });
  };
}

export function useSaveDrEnquiry() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: DrEnquiryInput }) =>
      drEnquiriesService.save(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteDrEnquiry() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => drEnquiriesService.remove(id), onSuccess: invalidate });
}

export function useConvertDrEnquiry() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: DrConvertInput }) =>
      drEnquiriesService.convert(id, input),
    onSuccess: invalidate,
  });
}

export function useAddDrEnquiryFollowup() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: DrEnquiryFollowupInput }) =>
      drEnquiriesService.addFollowup(id, input),
    onSuccess: invalidate,
  });
}
