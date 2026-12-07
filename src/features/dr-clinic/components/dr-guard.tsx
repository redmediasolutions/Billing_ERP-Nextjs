"use client";

import type { ReactNode } from "react";
import { HeartPulse } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { usePlatformAdmin } from "@/hooks/use-platform-admin";

import { useIsClinicTenant } from "../hooks/use-dr-clinic";
import { DrLoading } from "./dr-ui";

/**
 * Anwy Med clinic screens are only for tenants with tenants.clinic_enabled = 1
 * (the API refuses other tenants with CLINIC_NOT_ENABLED).
 */
export function DrGuard({ children }: { children: ReactNode }) {
  const { isClinic, isLoading } = useIsClinicTenant();
  const { ready, isPlatformAdmin } = usePlatformAdmin();

  if (isLoading || !ready) return <DrLoading />;
  // Clinic tenants, and the platform admin (sees every module)
  if (isClinic || isPlatformAdmin) return <>{children}</>;

  return (
    <Card className="mx-auto max-w-xl">
      <CardContent className="space-y-4 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <HeartPulse className="h-7 w-7" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl font-semibold">Clinic is not enabled</h1>
          <p className="text-sm text-muted-foreground">
            Patients, appointments, consultations, clinic billing, medicines and
            purchases are part of Anwy Med. Ask the platform admin to switch the
            clinic on for this business.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

/** Page wrapper: guard + the standard page width */
export function DrPage({ children }: { children: ReactNode }) {
  return (
    <DrGuard>
      <section className="w-full space-y-6 text-left">{children}</section>
    </DrGuard>
  );
}
