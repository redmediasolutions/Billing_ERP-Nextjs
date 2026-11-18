"use client";

import { useEffect, useState } from "react";
import { Boxes, Pill } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField, DrSectionTitle } from "@/features/dr-clinic/components/dr-ui";
import { num, toDateInput } from "@/features/dr-clinic/lib/dr-format";

import { useCreateDrMedicine, useSaveDrBatch } from "../hooks/use-dr-medicines";
import type { DrBatch, DrBatchInput, DrMedicineInput } from "../types";

const EMPTY_MED: DrMedicineInput = { name: "", category: "", manufacturer: "", description: "" };
const EMPTY_BATCH: DrBatchInput = { batch_no: "", quantity: 0, purchase_price: 0, selling_price: 0, expiry_date: "" };

/** New medicine, with its first batch (optional). */
export function DrMedicineFormSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const create = useCreateDrMedicine();
  const saveBatch = useSaveDrBatch();
  const [med, setMed] = useState(EMPTY_MED);
  const [batch, setBatch] = useState(EMPTY_BATCH);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setMed(EMPTY_MED);
      setBatch(EMPTY_BATCH);
      setError("");
    }
  }, [open]);

  async function submit() {
    if (!med.name.trim()) return setError("Enter the medicine name.");
    const withBatch = batch.batch_no.trim() || batch.quantity > 0;
    if (withBatch && !batch.expiry_date) return setError("Enter the batch expiry date.");
    const ok = await runSave(setSaving, setError, async () => {
      const res = await create.mutateAsync(med);
      const medicineId = Number(res.medicine_id);
      if (withBatch && medicineId) await saveBatch.mutateAsync({ medicineId, input: batch });
    }, "Unable to save medicine.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet open={open} title="Add medicine" onClose={onClose} onSubmit={submit} saving={saving} error={error} storageKey="dr-medicine-sheet">
      <DrSectionTitle icon={Pill}>Medicine</DrSectionTitle>
      <DrField label="Name *">
        <Input value={med.name} onChange={(e) => setMed({ ...med, name: e.target.value })} />
      </DrField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Category" hint="e.g. serum, face wash, tablet">
          <Input value={med.category} onChange={(e) => setMed({ ...med, category: e.target.value })} />
        </DrField>
        <DrField label="Manufacturer">
          <Input value={med.manufacturer} onChange={(e) => setMed({ ...med, manufacturer: e.target.value })} />
        </DrField>
      </div>
      <DrField label="Description">
        <Textarea value={med.description} onChange={(e) => setMed({ ...med, description: e.target.value })} />
      </DrField>

      <DrSectionTitle icon={Boxes}>First batch (optional)</DrSectionTitle>
      <BatchFields value={batch} onChange={setBatch} />
    </DrFormSheet>
  );
}

export function BatchFields({ value, onChange }: { value: DrBatchInput; onChange: (v: DrBatchInput) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <DrField label="Batch no.">
        <Input value={value.batch_no} onChange={(e) => onChange({ ...value, batch_no: e.target.value })} />
      </DrField>
      <DrField label="Expiry date">
        <Input type="date" value={value.expiry_date} onChange={(e) => onChange({ ...value, expiry_date: e.target.value })} />
      </DrField>
      <DrField label="Quantity">
        <Input type="number" min={0} value={value.quantity} onChange={(e) => onChange({ ...value, quantity: Math.floor(num(e.target.value)) })} />
      </DrField>
      <div className="grid grid-cols-2 gap-2">
        <DrField label="Purchase ₹">
          <Input type="number" min={0} step="0.01" value={value.purchase_price} onChange={(e) => onChange({ ...value, purchase_price: num(e.target.value) })} />
        </DrField>
        <DrField label="Selling ₹">
          <Input type="number" min={0} step="0.01" value={value.selling_price} onChange={(e) => onChange({ ...value, selling_price: num(e.target.value) })} />
        </DrField>
      </div>
    </div>
  );
}

/** Add or edit one batch of a medicine. */
export function DrBatchFormSheet({
  open,
  medicineId,
  medicineName,
  batch,
  onClose,
}: {
  open: boolean;
  medicineId: number;
  medicineName: string;
  batch: DrBatch | null;
  onClose: () => void;
}) {
  const save = useSaveDrBatch();
  const [form, setForm] = useState(EMPTY_BATCH);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      batch
        ? {
            batch_no: batch.batch_no || "",
            quantity: num(batch.quantity),
            purchase_price: num(batch.purchase_price),
            selling_price: num(batch.selling_price),
            expiry_date: toDateInput(batch.expiry_date),
          }
        : EMPTY_BATCH
    );
  }, [open, batch]);

  async function submit() {
    if (!form.expiry_date) return setError("Enter the expiry date.");
    const ok = await runSave(setSaving, setError, () => save.mutateAsync({ medicineId, batchId: batch?.id, input: form }), "Unable to save batch.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet
      open={open}
      title={batch ? "Edit batch" : "Add stock (new batch)"}
      description={medicineName}
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      storageKey="dr-batch-sheet"
    >
      <BatchFields value={form} onChange={setForm} />
    </DrFormSheet>
  );
}

