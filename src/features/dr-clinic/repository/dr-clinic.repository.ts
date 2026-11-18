import { drGet, drSend } from "../lib/dr-api";
import type { DrDashboard, DrSubscription, DrTenant } from "../types";

export const drClinicRepository = {
  tenant: () => drGet<{ tenant: DrTenant }>("/tenant"),
  subscription: () => drGet<{ subscription: DrSubscription }>("/subscription"),
  dashboard: () => drGet<DrDashboard>("/dashboard"),
  /** Signed S3 url to open an uploaded file (purchase / consultation) */
  viewUrl: (fileKey: string) =>
    drSend<{ viewUrl: string }>("POST", "/files/view-url", { fileKey }),
};
