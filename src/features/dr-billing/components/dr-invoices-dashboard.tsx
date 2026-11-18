"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { IndianRupee, Plus, ReceiptText, TrendingUp, Wallet } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrErrorBox,
  DrKpiCard,
  DrLoading,
  DrPageHeader,
  DrSearch,
  DrStatusBadge,
  DrTabs,
} from "@/features/dr-clinic/components/dr-ui";
import { useDrDashboard } from "@/features/dr-clinic/hooks/use-dr-clinic";
import { formatDate, formatTime, matches, rupees } from "@/features/dr-clinic/lib/dr-format";

import { useDrInvoices } from "../hooks/use-dr-billing";

type Filter = "all" | "unpaid" | "partial" | "paid";

export function DrInvoicesDashboard() {
  const { data: invoices = [], isLoading, error } = useDrInvoices();
  const { data: dash } = useDrDashboard();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const rows = useMemo(
    () =>
      invoices.filter(
        (i) =>
          !i.is_archived &&
          (filter === "all" || i.status === filter) &&
          matches(search, [i.invoice_number, i.patient_name])
      ),
    [invoices, filter, search]
  );

  const count = (s: Filter) => invoices.filter((i) => !i.is_archived && (s === "all" || i.status === s)).length;

  return (
    <>
      <DrPageHeader
        title="Clinic billing"
        description="Bills for consultations, procedures and medicines."
        actions={
          <Button className="gap-2" asChild>
            <Link href="/dashboard/clinic/billing/new">
              <Plus className="h-4 w-4" /> New bill
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="Collected today" value={rupees(dash?.kpi.income_today)} icon={IndianRupee} tone="green" />
        <DrKpiCard title="This week" value={rupees(dash?.kpi.income_week)} icon={TrendingUp} />
        <DrKpiCard title="This month" value={rupees(dash?.kpi.income_month)} icon={Wallet} />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search invoice no. or patient..." />
        <DrTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All", count: count("all") },
            { value: "unpaid", label: "Unpaid", count: count("unpaid") },
            { value: "partial", label: "Partial", count: count("partial") },
            { value: "paid", label: "Paid", count: count("paid") },
          ]}
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading bills..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load bills." />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={ReceiptText}
              title={search ? "No bills match" : "No bills here"}
              description="Create a bill for a patient's visit, procedure or medicines."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((i) => (
                  <TableRow key={i.bill_id} className="cursor-pointer">
                    <TableCell>
                      <Link href={`/dashboard/clinic/billing/${i.bill_id}`} className="font-medium text-primary hover:underline">
                        {i.invoice_number}
                      </Link>
                    </TableCell>
                    <TableCell>{i.patient_name || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(i.bill_date)} <span className="text-xs">{formatTime(i.bill_date)}</span>
                    </TableCell>
                    <TableCell>
                      <DrStatusBadge status={i.status} />
                    </TableCell>
                    <TableCell className="text-right font-semibold">{rupees(i.final_amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </>
  );
}
