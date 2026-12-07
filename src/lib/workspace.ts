/**
 * Which part of the app a signed-in user works in.
 *
 *  - "all"        platform admin (NEXT_PUBLIC_PLATFORM_ADMIN_EMAILS):
 *                 accounting + clinic + platform modules
 *  - "clinic"     tenant with tenants.clinic_enabled = 1:
 *                 only the Anwy Med clinic modules
 *  - "accounting" every other tenant: only the ERP accounting modules
 *
 * The backend applies the same rule (middleware/auth.js verifyToken and
 * Modules/anwymed attachTenant), so typing a URL by hand changes nothing.
 */
export type Workspace = "all" | "clinic" | "accounting";

export function workspaceFor(isPlatformAdmin: boolean, isClinic: boolean): Workspace {
  if (isPlatformAdmin) return "all";
  return isClinic ? "clinic" : "accounting";
}

export const CLINIC_HOME = "/dashboard/clinic";
export const ACCOUNTING_HOME = "/dashboard";

export function workspaceHome(workspace: Workspace) {
  return workspace === "clinic" ? CLINIC_HOME : ACCOUNTING_HOME;
}

// Pages every workspace can open (licence / billing of the ERP itself).
const SHARED_PREFIXES = ["/dashboard/subscription", "/dashboard/platform"];

function under(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Can this workspace open this page? */
export function workspaceAllows(workspace: Workspace, pathname: string) {
  if (workspace === "all") return true;
  if (SHARED_PREFIXES.some((p) => under(pathname, p))) return true;
  const isClinicPage = under(pathname, CLINIC_HOME);
  return workspace === "clinic" ? isClinicPage : !isClinicPage;
}
