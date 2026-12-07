"use client";

import { FormEvent, useState } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { nativeSelectClass } from "@/lib/form-styles";
import { Textarea } from "@/components/ui/textarea";

import type { Employee } from "@/features/employees/types";

type TransactionType = "loan" | "deduction";

type TransactionFormData = {
  employeeId: number;
  amount: number;
  date: string;
  title: string;
  notes: string;
};

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function TransactionFormModal({
  type,
  employees,
  onClose,
  onSubmit,
}: {
  type: TransactionType;
  employees: Employee[];
  onClose: () => void;
  onSubmit: (data: TransactionFormData) => Promise<void>;
}) {
  const [employeeId, setEmployeeId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isLoan = type === "loan";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!employeeId) {
      setError("Please select an employee.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Enter a valid amount.");
      return;
    }

    if (!title.trim()) {
      setError(
        isLoan
          ? "Loan reason is required."
          : "Deduction source is required."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      await onSubmit({
        employeeId: Number(employeeId),
        amount: Number(amount),
        date,
        title: title.trim(),
        notes: notes.trim(),
      });

      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save transaction."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isLoan ? "Add Employee Loan" : "Add Deduction"}
          </DialogTitle>
</DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Employee *">
            <select
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
              disabled={employees.length === 0 || saving}
              className={nativeSelectClass}
            >
              <option value="">
                {employees.length === 0
                  ? "No employees available"
                  : "Select employee"}
              </option>

              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.full_name}
                  {employee.empId ? ` (${employee.empId})` : ""}
                </option>
              ))}
            </select>

            {employees.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Add an employee before creating a loan or deduction.
              </p>
            ) : null}
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Amount (₹) *">
              <Input
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                disabled={saving}
              />
            </Field>

            <Field label="Date *">
              <Input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                disabled={saving}
              />
            </Field>
          </div>

          <Field label={isLoan ? "Loan Reason *" : "Deduction Source *"}>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              disabled={saving}
              placeholder={
                isLoan
                  ? "e.g. Personal emergency loan"
                  : "e.g. Salary advance recovery"
              }
            />
          </Field>

          {!isLoan ? (
            <Field label="Notes">
              <Textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                disabled={saving}
                placeholder="Optional deduction notes..."
              />
            </Field>
          ) : null}

          {error ? <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm font-medium text-destructive">{error}</p> : null}

          <div className="sticky -bottom-4 z-10 -mx-4 -mb-4 flex flex-col-reverse gap-2 border-t border-border bg-popover px-4 py-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={onClose}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={saving || employees.length === 0}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}

              {isLoan ? "Add Loan" : "Add Deduction"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label className="text-sm font-medium">{label}</Label>
      {children}
    </div>
  );
}