"use client";

import { useQuery } from "@tanstack/react-query";

import { useTenant } from "@/features/tenant/hooks/use-tenant";

import { drClinicService } from "../services/dr-clinic.service";

export const drClinicKeys = {
  all: ["dr"] as const,
  tenant: () => [...drClinicKeys.all, "tenant"] as const,
  subscription: () => [...drClinicKeys.all, "subscription"] as const,
  dashboard: () => [...drClinicKeys.all, "dashboard"] as const,
};

/**
 * true when the ERP tenant has the Anwy Med clinic switched on
 * (tenants.clinic_enabled = 1). The backend checks the same flag.
 */
export function useIsClinicTenant() {
  const { data: tenant, isLoading } = useTenant();
  const flag = (tenant as { clinic_enabled?: unknown } | undefined)?.clinic_enabled;
  return {
    isClinic: flag === true || Number(flag ?? 0) === 1,
    isLoading,
    tenant,
  };
}

export function useDrTenant() {
  return useQuery({ queryKey: drClinicKeys.tenant(), queryFn: drClinicService.tenant });
}

export function useDrSubscription() {
  return useQuery({
    queryKey: drClinicKeys.subscription(),
    queryFn: drClinicService.subscription,
  });
}

export function useDrDashboard() {
  return useQuery({ queryKey: drClinicKeys.dashboard(), queryFn: drClinicService.dashboard });
}
