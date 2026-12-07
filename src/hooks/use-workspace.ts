"use client";

import { usePlatformAdmin } from "@/hooks/use-platform-admin";
import { useIsClinicTenant } from "@/features/dr-clinic/hooks/use-dr-clinic";
import { workspaceFor, workspaceHome, type Workspace } from "@/lib/workspace";

/** The signed-in user's workspace (see src/lib/workspace.ts). */
export function useWorkspace(): {
  workspace: Workspace;
  homeHref: string;
  ready: boolean;
  isPlatformAdmin: boolean;
  isClinic: boolean;
} {
  const { ready: authReady, isPlatformAdmin } = usePlatformAdmin();
  const { isClinic, isLoading } = useIsClinicTenant();
  const workspace = workspaceFor(isPlatformAdmin, isClinic);

  return {
    workspace,
    homeHref: workspaceHome(workspace),
    ready: authReady && !isLoading,
    isPlatformAdmin,
    isClinic,
  };
}
