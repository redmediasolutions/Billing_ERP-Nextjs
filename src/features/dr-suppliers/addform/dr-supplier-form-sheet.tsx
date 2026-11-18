"use client";

import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField } from "@/features/dr-clinic/components/dr-ui";

import { useSaveDrSupplier } from "../hooks/use-dr-suppliers";
import type { DrSupplier, DrSupplierInput } from "../types";

const EMPTY: DrSupplierInput = { name: "", phone: "", email: "", address: "", gst_number: "", notes: "" };

export function DrSupplierFormSheet({ open, supplier, onClose }: { open: boolean; supplier: DrSupplier | null; onClose: () => void }) {
  const save = useSaveDrSupplier();
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      supplier
        ? {
            name: supplier.name,
            phone: supplier.phone || "",
            email: supplier.email || "",
            address: supplier.address || "",
            gst_number: supplier.gst_number || "",
            notes: supplier.notes || "",
          }
        : EMPTY
    );
  }, [open, supplier]);

  const set = (k: keyof DrSupplierInput, v: string) => setForm((p) => ({ ...p, [k]: v }));

  async function submit() {
    if (!form.name.trim()) return setError("Enter the supplier name.");
    const ok = await runSave(setSaving, setError, () => save.mutateAsync({ id: supplier?.id ?? null, input: form }), "Unable to save supplier.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet open={open} title={supplier ? "Edit supplier" : "Add supplier"} onClose={onClose} onSubmit={submit} saving={saving} error={error} storageKey="dr-supplier-sheet">
      <DrField label="Name *"><Input value={form.name} onChange={(e) => set("name", e.target.value)} /></DrField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Phone"><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></DrField>
        <DrField label="Email"><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></DrField>
      </div>
      <DrField label="GST number"><Input value={form.gst_number} onChange={(e) => set("gst_number", e.target.value.toUpperCase())} /></DrField>
      <DrField label="Address"><Textarea value={form.address} onChange={(e) => set("address", e.target.value)} /></DrField>
      <DrField label="Notes"><Textarea value={form.notes} onChange={(e) => set("notes", e.target.value)} /></DrField>
    </DrFormSheet>
  );
}
