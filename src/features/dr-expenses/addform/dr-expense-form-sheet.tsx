"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField, DrSelect } from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, num, toDateInput, todayInput } from "@/features/dr-clinic/lib/dr-format";

import { useAddDrExpenseCategory, useDrExpenseCategories, useSaveDrExpense } from "../hooks/use-dr-expenses";
import type { DrExpense, DrExpenseInput } from "../types";

export function DrExpenseFormSheet({ open, expense, onClose }: { open: boolean; expense: DrExpense | null; onClose: () => void }) {
  const { data: categories = [] } = useDrExpenseCategories();
  const save = useSaveDrExpense();
  const addCategory = useAddDrExpenseCategory();
  const [form, setForm] = useState<DrExpenseInput>({ title: "", amount: 0, category_id: null, expense_date: todayInput(), notes: "" });
  const [newCategory, setNewCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setNewCategory("");
    setForm(
      expense
        ? {
            title: expense.title,
            amount: num(expense.amount),
            category_id: expense.category_id,
            expense_date: toDateInput(expense.expense_date),
            notes: expense.notes || "",
          }
        : { title: "", amount: 0, category_id: null, expense_date: todayInput(), notes: "" }
    );
  }, [open, expense]);

  async function submit() {
    if (!form.title.trim()) return setError("Enter what the expense was for.");
    if (form.amount <= 0) return setError("Enter the amount.");
    const ok = await runSave(setSaving, setError, () => save.mutateAsync({ id: expense?.id ?? null, input: form }), "Unable to save expense.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet
      open={open}
      title={expense ? `Edit ${expense.expense_number || "expense"}` : "Add expense"}
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      storageKey="dr-expense-sheet"
      width={460}
    >
      <DrField label="Title *">
        <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Justdial listing" />
      </DrField>
      <div className="grid grid-cols-2 gap-4">
        <DrField label="Amount (₹) *">
          <Input type="number" min={0} step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: num(e.target.value) })} />
        </DrField>
        <DrField label="Date">
          <Input type="date" value={form.expense_date} onChange={(e) => setForm({ ...form, expense_date: e.target.value })} />
        </DrField>
      </div>
      <DrField label="Category">
        <DrSelect
          value={form.category_id ? String(form.category_id) : ""}
          onChange={(v) => setForm({ ...form, category_id: v ? Number(v) : null })}
          placeholder="No category"
          options={categories.map((c) => ({ value: String(c.id), label: c.name }))}
        />
      </DrField>
      <div className="flex gap-2">
        <Input placeholder="New category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
        <Button
          type="button"
          variant="outline"
          className="gap-1.5"
          disabled={!newCategory.trim() || addCategory.isPending}
          onClick={async () => {
            try {
              setError("");
              await addCategory.mutateAsync(newCategory);
              setNewCategory("");
            } catch (err) {
              setError(errorMessage(err, "Unable to add category."));
            }
          }}
        >
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>
      <DrField label="Notes">
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      </DrField>
    </DrFormSheet>
  );
}
