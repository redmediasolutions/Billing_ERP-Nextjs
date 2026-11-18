"use client";

import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField, DrSelect } from "@/features/dr-clinic/components/dr-ui";
import { num, toDateInput, todayInput } from "@/features/dr-clinic/lib/dr-format";
import { useDrSuppliers } from "@/features/dr-suppliers/hooks/use-dr-suppliers";

import { useSaveDrPurchase } from "../hooks/use-dr-purchases";
import type { DrPurchase, DrPurchaseInput } from "../types";

export function DrPurchaseFormSheet({
  open,
  purchase,
  onClose,
  onCreated,
}: {
  open: boolean;
  purchase: DrPurchase | null;
  onClose: () => void;
  onCreated?: (id: number) => void;
}) {
  const { data: suppliers = [] } = useDrSuppliers();
  const save = useSaveDrPurchase();
  const empty: DrPurchaseInput = {
    supplier_id: null,
    invoice_number: "",
    purchase_date: todayInput(),
    due_date: "",
    total_amount: 0,
    invoice_file_url: null,
    notes: "",
  };
  const [form, setForm] = useState<DrPurchaseInput>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      purchase
        ? {
            supplier_id: purchase.supplier_id,
            invoice_number: purchase.invoice_number || "",
            purchase_date: toDateInput(purchase.purchase_date),
            due_date: toDateInput(purchase.due_date),
            total_amount: num(purchase.total_amount),
            invoice_file_url: purchase.invoice_file_url,
            notes: purchase.notes || "",
          }
        : empty
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, purchase]);

  async function submit() {
    if (!form.supplier_id) return setError("Select the supplier.");
    if (form.total_amount <= 0) return setError("Enter the purchase amount.");
    let id = 0;
    const ok = await runSave(setSaving, setError, async () => {
      id = await save.mutateAsync({ id: purchase?.id ?? null, input: form });
    }, "Unable to save purchase.");
    if (ok) {
      onClose();
      if (!purchase && id) onCreated?.(id);
    }
  }

  return (
    <DrFormSheet
      open={open}
      title={purchase ? "Edit purchase" : "Record purchase"}
      description="Supplier invoice for medicines or clinic supplies."
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      storageKey="dr-purchase-sheet"
    >
      <DrField label="Supplier *">
        <DrSelect
          value={form.supplier_id ? String(form.supplier_id) : ""}
          onChange={(v) => setForm({ ...form, supplier_id: v ? Number(v) : null })}
          placeholder="Select supplier"
          options={suppliers.filter((s) => Number(s.is_active ?? 1) === 1).map((s) => ({ value: String(s.id), label: s.name }))}
        />
      </DrField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Supplier invoice no.">
          <Input value={form.invoice_number} onChange={(e) => setForm({ ...form, invoice_number: e.target.value })} />
        </DrField>
        <DrField label="Amount (₹) *">
          <Input type="number" min={0} step="0.01" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: num(e.target.value) })} />
        </DrField>
        <DrField label="Purchase date">
          <Input type="date" value={form.purchase_date} onChange={(e) => setForm({ ...form, purchase_date: e.target.value })} />
        </DrField>
        <DrField label="Due date">
          <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
        </DrField>
      </div>
      <DrField label="Notes">
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      </DrField>
      {!purchase ? <p className="text-xs text-muted-foreground">You can attach the invoice photo after saving.</p> : null}
    </DrFormSheet>
  );
}
