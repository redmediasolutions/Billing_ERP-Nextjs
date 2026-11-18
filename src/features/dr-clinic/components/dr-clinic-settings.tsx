"use client";

import { Building2, CreditCard, Mail, MapPin, Phone, Stethoscope } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { useDrSubscription, useDrTenant } from "../hooks/use-dr-clinic";
import { formatDate, titleCase } from "../lib/dr-format";
import { DrErrorBox, DrLoading, DrPageHeader, DrStatusBadge } from "./dr-ui";

/** Clinic profile (from the ERP business settings) and Anwy Med plan. */
export function DrClinicSettings() {
  const { data: tenant, isLoading, error } = useDrTenant();
  const { data: sub } = useDrSubscription();

  if (isLoading) return <DrLoading />;
  if (error || !tenant) return <DrErrorBox error={error} title="Unable to load clinic details." />;

  const rows = [
    { icon: Building2, label: "Clinic", value: tenant.name },
    { icon: Stethoscope, label: "Doctor", value: tenant.dr_name },
    { icon: Phone, label: "Phone", value: tenant.phone },
    { icon: Mail, label: "Email", value: tenant.email },
    { icon: MapPin, label: "Address", value: tenant.address },
  ];

  return (
    <>
      <DrPageHeader title="Clinic settings" description="Shown on invoices, prescriptions and WhatsApp messages." />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center gap-4">
            {tenant.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tenant.logo} alt="" className="h-14 w-14 rounded-xl border border-border object-contain" />
            ) : null}
            <CardTitle className="text-base">Clinic profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {rows.map((r) => (
              <div key={r.label} className="flex gap-3 text-sm">
                <r.icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">{r.label}</p>
                  <p className="whitespace-pre-line">{r.value || "—"}</p>
                </div>
              </div>
            ))}
            <p className="pt-2 text-xs text-muted-foreground">
              The clinic profile is created from the business settings the first time the clinic is opened.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><CreditCard className="h-4 w-4" /> Anwy Med plan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {sub ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <DrStatusBadge status={sub.subscription_status} tone={sub.subscription_status === "active" ? "green" : "amber"} />
                </div>
                <div className="flex justify-between"><span className="text-muted-foreground">Plan</span><span>{titleCase(sub.plan_type) || "—"}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Started</span><span>{formatDate(sub.subscription_start_date)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Ends</span><span>{formatDate(sub.subscription_end_date)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Renewal due</span><span>{formatDate(sub.renewal_due_date)}</span></div>
              </>
            ) : (
              <p className="text-muted-foreground">No plan details.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
