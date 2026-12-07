import type { LucideIcon } from "lucide-react";

import type { Workspace } from "@/lib/workspace";
import {
  BadgeCheck,
  BellRing,
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  HeartPulse,
  IndianRupee,
  LayoutDashboard,
  Package,
  PhoneCall,
  Pill,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  Stethoscope,
  Store,
  Truck,
  UserCog,
  Users,
  Wallet,
  Warehouse,
} from "lucide-react";

export type NavModule = {
  label: string;
  short: string;
  href: string;
  icon: LucideIcon;
  group: string;
};

export const NAV_MODULE_GROUPS = [
  "Home",
  "Clinic",
  "Sales",
  "Catalog",
  "Operations",
  "People",
  "Platform",
] as const;

export const BASE_NAV_MODULES: NavModule[] = [
  { label: "Dashboard", short: "Home", href: "/dashboard", icon: LayoutDashboard, group: "Home" },
  { label: "POS Billing", short: "POS", href: "/dashboard/pos", icon: Store, group: "Sales" },
  { label: "Invoices", short: "Invoices", href: "/dashboard/invoices", icon: ReceiptText, group: "Sales" },
  { label: "Estimates", short: "Estimates", href: "/dashboard/estimates", icon: ClipboardList, group: "Sales" },
  { label: "Customers", short: "Customers", href: "/dashboard/customers", icon: Users, group: "Sales" },
  { label: "Enquiries", short: "Enquiries", href: "/dashboard/enquiries", icon: PhoneCall, group: "Sales" },
  { label: "Bookings", short: "Bookings", href: "/dashboard/bookings", icon: CalendarDays, group: "Sales" },
  { label: "Warranty", short: "Warranty", href: "/dashboard/warranty", icon: ShieldCheck, group: "Sales" },
  { label: "Renewals", short: "Renewals", href: "/dashboard/renewals", icon: BellRing, group: "Sales" },
  { label: "Memberships", short: "Members", href: "/dashboard/memberships", icon: BadgeCheck, group: "Sales" },
  { label: "Items", short: "Items", href: "/dashboard/items", icon: Package, group: "Catalog" },
  { label: "Inventory", short: "Stock", href: "/dashboard/inventory", icon: Warehouse, group: "Catalog" },
  { label: "Vendors", short: "Vendors", href: "/dashboard/vendors", icon: Truck, group: "Operations" },
  { label: "Expenses", short: "Expenses", href: "/dashboard/expenses", icon: IndianRupee, group: "Operations" },
  { label: "Employees", short: "Staff", href: "/dashboard/employees", icon: UserCog, group: "People" },
  { label: "Payroll", short: "Payroll", href: "/dashboard/payroll", icon: Wallet, group: "People" },
  { label: "Reports", short: "Reports", href: "/dashboard/pos/reports", icon: FileText, group: "Operations" },
];

// Anwy Med clinic (sir's doctor-crm middleware, separate dr_ tables).
// Shown only to tenants with tenants.clinic_enabled = 1 (see navModulesFor).
export const CLINIC_NAV_MODULES: NavModule[] = [
  { label: "Clinic", short: "Clinic", href: "/dashboard/clinic", icon: HeartPulse, group: "Clinic" },
  { label: "Patients", short: "Patients", href: "/dashboard/clinic/patients", icon: Users, group: "Clinic" },
  { label: "Appointments", short: "Appts", href: "/dashboard/clinic/appointments", icon: CalendarDays, group: "Clinic" },
  { label: "Consultations", short: "Consults", href: "/dashboard/clinic/consultations", icon: Stethoscope, group: "Clinic" },
  { label: "Clinic Billing", short: "Bills", href: "/dashboard/clinic/billing", icon: ReceiptText, group: "Clinic" },
  { label: "Medicines", short: "Medicines", href: "/dashboard/clinic/medicines", icon: Pill, group: "Clinic" },
  { label: "Clinic Services", short: "Services", href: "/dashboard/clinic/services", icon: ClipboardList, group: "Clinic" },
  { label: "Clinic Enquiries", short: "Leads", href: "/dashboard/clinic/enquiries", icon: PhoneCall, group: "Clinic" },
  { label: "Purchases", short: "Purchases", href: "/dashboard/clinic/purchases", icon: ShoppingCart, group: "Clinic" },
  { label: "Suppliers", short: "Suppliers", href: "/dashboard/clinic/suppliers", icon: Truck, group: "Clinic" },
  { label: "Clinic Expenses", short: "Expenses", href: "/dashboard/clinic/expenses", icon: IndianRupee, group: "Clinic" },
];

export const PLATFORM_NAV_MODULE: NavModule = {
  label: "Tenant licences",
  short: "Licences",
  href: "/dashboard/platform/licenses",
  icon: Building2,
  group: "Platform",
};

export const DEFAULT_FAVORITE_HREFS = [
  "/dashboard",
  "/dashboard/pos",
  "/dashboard/invoices",
  "/dashboard/customers",
];

export const FAVORITE_SLOT_COUNT = 4;

/**
 * Modules shown in the menu and bottom bar for a workspace
 * (src/lib/workspace.ts): clinic tenants see only Clinic, other tenants
 * only accounting, the platform admin everything.
 */
export function navModulesFor(workspace: Workspace): NavModule[] {
  if (workspace === "clinic") return CLINIC_NAV_MODULES;
  if (workspace === "accounting") return BASE_NAV_MODULES;
  return [...BASE_NAV_MODULES, ...CLINIC_NAV_MODULES, PLATFORM_NAV_MODULE];
}

export function capFavorites(
  raw: unknown,
  allowed: readonly string[]
): string[] {
  const incoming = Array.isArray(raw)
    ? raw.filter(
        (href): href is string =>
          typeof href === "string" && allowed.includes(href)
      )
    : [];

  const unique: string[] = [];
  for (const href of incoming) {
    if (!unique.includes(href)) unique.push(href);
    if (unique.length === FAVORITE_SLOT_COUNT) break;
  }

  return unique;
}

export function normalizeFavorites(
  raw: unknown,
  allowed: readonly string[]
): string[] {
  const unique = capFavorites(raw, allowed);
  const fillers = [...DEFAULT_FAVORITE_HREFS, ...allowed];

  for (const href of fillers) {
    if (unique.length === FAVORITE_SLOT_COUNT) break;
    if (allowed.includes(href) && !unique.includes(href)) unique.push(href);
  }

  return unique;
}

export function toggleFavorite(
  current: readonly string[],
  href: string,
  allowed: readonly string[]
): string[] {
  const slots = capFavorites(current, allowed);
  if (!allowed.includes(href)) return slots;

  if (slots.includes(href)) {
    return slots.filter((item) => item !== href);
  }

  if (slots.length >= FAVORITE_SLOT_COUNT) return slots;

  return [...slots, href];
}

export function moduleMatchesPath(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function favoriteIsActive(
  pathname: string,
  href: string,
  favorites: readonly string[]
) {
  if (!moduleMatchesPath(pathname, href)) return false;

  return !favorites.some(
    (other) =>
      other !== href &&
      other.length > href.length &&
      moduleMatchesPath(pathname, other)
  );
}
