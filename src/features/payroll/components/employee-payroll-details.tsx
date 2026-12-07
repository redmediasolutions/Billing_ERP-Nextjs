"use client";

import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEmployeePayroll } from "../hooks/use-payroll";

function money(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function EmployeePayrollDetails({
  employeeId,
  employeeName,
  onClose,
}: {
  employeeId: number;
  employeeName: string;
  onClose: () => void;
}) {
  const { data, isLoading, error } =
    useEmployeePayroll(employeeId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{employeeName}</DialogTitle>
</DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : error || !data ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">
            Unable to load employee payroll details.
          </p>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Summary
                label="Total Loans"
                value={money(data.summary.totalLoans)}
              />

              <Summary
                label="Total Deductions"
                value={money(data.summary.totalDeductions)}
              />

              <Summary
                label="Outstanding Balance"
                value={money(data.summary.remaining)}
                highlight
              />
            </div>

            <TransactionTable
              title="Loan History"
              rows={data.loans}
              titleKey="reason"
            />

            <TransactionTable
              title="Deduction History"
              rows={data.deductions}
              titleKey="source"
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Summary({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/40 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>

      <p
        className={`mt-0.5 text-lg font-semibold tabular-nums ${
          highlight ? "text-primary" : "text-foreground"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

type TransactionRow = {
  id: number;
  date: string;
  amount: number | string;
  reason?: string | null;
  source?: string | null;
};

function TransactionTable({
  title,
  rows,
  titleKey,
}: {
  title: string;
  rows: TransactionRow[];
  titleKey: "reason" | "source";
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>

      <table className="w-full text-sm [&_td]:border-t [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-xs [&_th]:font-medium [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-muted-foreground">
        <thead>
          <tr>
            <th>Date</th>
            <th>Details</th>
            <th style={{ textAlign: "right" }}>Amount</th>
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={3} className="text-xs text-muted-foreground" style={{ textAlign: "center", padding: 24 }}>
                No records found.
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="hover:bg-muted/40">
                <td>
                  {row.date
                    ? new Date(row.date).toLocaleDateString("en-IN")
                    : "—"}
                </td>

                <td>{row[titleKey] || "—"}</td>

                <td className="text-right font-medium tabular-nums">
                  {money(Number(row.amount || 0))}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}