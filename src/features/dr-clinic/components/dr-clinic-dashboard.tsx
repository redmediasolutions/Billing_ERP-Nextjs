"use client";

import Link from "next/link";
import {
  CalendarDays,
  CalendarPlus,
  IndianRupee,
  PhoneCall,
  Pill,
  ReceiptText,
  Stethoscope,
  TrendingDown,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDrAppointments } from "@/features/dr-appointments/hooks/use-dr-appointments";
import { useDrInvoices } from "@/features/dr-billing/hooks/use-dr-billing";
import { useDrEnquiries } from "@/features/dr-enquiries/hooks/use-dr-enquiries";
import { useDrMedicines } from "@/features/dr-medicines/hooks/use-dr-medicines";
import { useDrPurchaseSummary } from "@/features/dr-purchases/hooks/use-dr-purchases";

import { useDrDashboard, useDrTenant } from "../hooks/use-dr-clinic";
import { formatDate, formatTime, num, rupees, toDateInput, todayInput } from "../lib/dr-format";
import { DrErrorBox, DrKpiCard, DrLoading, DrPageHeader, DrStatusBadge } from "./dr-ui";

export function DrClinicDashboard() {
  const { data: dash, isLoading, error } = useDrDashboard();
  const { data: tenant } = useDrTenant();
  const { data: today = [] } = useDrAppointments("today");
  const { data: invoices = [] } = useDrInvoices();
  const { data: medicines = [] } = useDrMedicines();
  const { data: purchases } = useDrPurchaseSummary();
  const { data: enquiries = [] } = useDrEnquiries();

  if (isLoading) return <DrLoading label="Loading clinic..." />;
  if (error || !dash) return <DrErrorBox error={error} title="Unable to load the clinic dashboard." />;

  const unpaid = invoices.filter((i) => !i.is_archived && i.status !== "paid");
  const lowStock = medicines.filter((m) => m.stock <= 5).length;
  const dueEnquiries = enquiries.filter(
    (e) => (e.status === "new" || e.status === "followup") && e.next_followup_at && toDateInput(e.next_followup_at) <= todayInput()
  ).length;
  const net = dash.kpi.income_month - dash.expenses.month;

  return (
    <>
      <DrPageHeader
        eyebrow={tenant?.dr_name || "Clinic"}
        title={tenant?.name || "Clinic"}
        description="Today at the clinic"
        actions={
          <>
            <Button variant="outline" className="gap-2" asChild>
              <Link href="/dashboard/clinic/appointments?book=0"><CalendarPlus className="h-4 w-4" /> Book</Link>
            </Button>
            <Button variant="outline" className="gap-2" asChild>
              <Link href="/dashboard/clinic/consultations"><Stethoscope className="h-4 w-4" /> Consult</Link>
            </Button>
            <Button className="gap-2" asChild>
              <Link href="/dashboard/clinic/billing/new"><ReceiptText className="h-4 w-4" /> New bill</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DrKpiCard title="Collected today" value={rupees(dash.kpi.income_today)} hint={`Week ${rupees(dash.kpi.income_week)}`} icon={IndianRupee} tone="green" />
        <DrKpiCard title="This month" value={rupees(dash.kpi.income_month)} hint={`Expenses ${rupees(dash.expenses.month)}`} icon={TrendingUp} />
        <DrKpiCard
          title="Net this month"
          value={rupees(net)}
          hint={`Today's expenses ${rupees(dash.expenses.today)}`}
          icon={net >= 0 ? Wallet : TrendingDown}
          tone={net >= 0 ? "blue" : "red"}
        />
        <DrKpiCard title="Patients" value={dash.kpi.patients_this_month} hint={`${dash.kpi.patients_this_week} this week`} icon={Users} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base"><CalendarDays className="h-4 w-4" /> Today&apos;s appointments</CardTitle>
            <Button variant="ghost" size="sm" asChild><Link href="/dashboard/clinic/appointments">View all</Link></Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {today.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No appointments today.</p>
            ) : (
              today.map((a) => (
                <div key={a.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                  <div className="w-16 shrink-0 text-sm font-semibold">{formatTime(a.appointment_datetime)}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{a.patient_name}</p>
                    <p className="truncate text-xs text-muted-foreground">{a.reason || a.doctor_name || ""}</p>
                  </div>
                  <DrStatusBadge status={a.status} />
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Needs attention</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              <Attention href="/dashboard/clinic/billing" icon={ReceiptText} label="Unpaid / partial bills" value={String(unpaid.length)} sub={rupees(unpaid.reduce((s, i) => s + num(i.final_amount), 0)) + " billed"} />
              <Attention href="/dashboard/clinic/medicines" icon={Pill} label="Low or out of stock" value={String(lowStock)} />
              <Attention href="/dashboard/clinic/purchases" icon={Wallet} label="Due to suppliers" value={rupees(purchases?.total_due)} />
              <Attention href="/dashboard/clinic/enquiries" icon={PhoneCall} label="Enquiry follow-ups due" value={String(dueEnquiries)} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-base">Recent bills</CardTitle>
              <Button variant="ghost" size="sm" asChild><Link href="/dashboard/clinic/patients"><UserPlus className="mr-1 h-3.5 w-3.5" /> Patients</Link></Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {invoices.slice(0, 5).map((i) => (
                <Link key={i.bill_id} href={`/dashboard/clinic/billing/${i.bill_id}`} className="flex items-center justify-between gap-3 rounded-lg p-2 text-sm hover:bg-muted/50">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{i.patient_name}</p>
                    <p className="text-xs text-muted-foreground">{i.invoice_number} · {formatDate(i.bill_date)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{rupees(i.final_amount)}</p>
                    <DrStatusBadge status={i.status} />
                  </div>
                </Link>
              ))}
              {invoices.length === 0 ? <p className="text-sm text-muted-foreground">No bills yet.</p> : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}

function Attention({
  href,
  icon: Icon,
  label,
  value,
  sub,
}: {
  href: string;
  icon: typeof Pill;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <Link href={href} className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted/50">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm">{label}</p>
        {sub ? <p className="text-xs text-muted-foreground">{sub}</p> : null}
      </div>
      <p className="font-semibold">{value}</p>
    </Link>
  );
}
