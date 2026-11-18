"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Edit3, IndianRupee, Plus, Trash2, Wallet } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrErrorBox,
  DrInlineError,
  DrKpiCard,
  DrLoading,
  DrPageHeader,
  DrSearch,
  DrSelect,
} from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, formatDate, matches, monthKey, num, rupees, todayInput } from "@/features/dr-clinic/lib/dr-format";

import { DrExpenseFormSheet } from "../addform/dr-expense-form-sheet";
import { useDeleteDrExpense, useDrExpenseCategories, useDrExpenses } from "../hooks/use-dr-expenses";
import type { DrExpense } from "../types";

export function DrExpensesDashboard() {
  const { data: expenses = [], isLoading, error } = useDrExpenses();
  const { data: categories = [] } = useDrExpenseCategories();
  const remove = useDeleteDrExpense();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sheet, setSheet] = useState<{ open: boolean; expense: DrExpense | null }>({ open: false, expense: null });
  const [deleting, setDeleting] = useState<DrExpense | null>(null);
  const [actionError, setActionError] = useState("");

  const thisMonth = todayInput().slice(0, 7);
  const rows = useMemo(
    () =>
      expenses.filter(
        (e) =>
          (!category || String(e.category_id) === category) &&
          matches(search, [e.title, e.expense_number, e.category_name, e.notes])
      ),
    [expenses, search, category]
  );
  const monthTotal = expenses.filter((e) => monthKey(e.expense_date) === thisMonth).reduce((s, e) => s + num(e.amount), 0);
  const total = rows.reduce((s, e) => s + num(e.amount), 0);

  return (
    <>
      <DrPageHeader
        title="Clinic expenses"
        description="Rent, salaries, marketing and other clinic spending."
        actions={
          <Button className="gap-2" onClick={() => setSheet({ open: true, expense: null })}>
            <Plus className="h-4 w-4" /> Add expense
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="This month" value={rupees(monthTotal)} icon={CalendarDays} tone="red" />
        <DrKpiCard title="Shown total" value={rupees(total)} icon={Wallet} />
        <DrKpiCard title="Entries" value={expenses.length} icon={IndianRupee} />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search expenses..." />
        <div className="w-full sm:w-56">
          <DrSelect value={category} onChange={setCategory} placeholder="All categories" options={categories.map((c) => ({ value: String(c.id), label: c.name }))} />
        </div>
      </div>
      <DrInlineError message={actionError} />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading expenses..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load expenses." />
          ) : rows.length === 0 ? (
            <EmptyState icon={Wallet} title="No expenses" description="Record clinic spending to see it on the dashboard." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Expense</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <p className="font-medium">{e.title}</p>
                      <p className="text-xs text-muted-foreground">{e.expense_number}{e.notes ? ` · ${e.notes}` : ""}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.category_name || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(e.expense_date)}</TableCell>
                    <TableCell className="text-right font-semibold">{rupees(e.amount)}</TableCell>
                    <TableCell className="space-x-1 text-right">
                      <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => setSheet({ open: true, expense: e })}><Edit3 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={() => setDeleting(e)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrExpenseFormSheet open={sheet.open} expense={sheet.expense} onClose={() => setSheet({ open: false, expense: null })} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete expense?"
        description={`${deleting?.title || ""} (${rupees(deleting?.amount)}) will be deleted.`}
        pending={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            setActionError("");
            await remove.mutateAsync(deleting.id);
          } catch (err) {
            setActionError(errorMessage(err, "Unable to delete expense."));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
