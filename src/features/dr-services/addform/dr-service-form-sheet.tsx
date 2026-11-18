"use client";

import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField } from "@/features/dr-clinic/components/dr-ui";
import { num } from "@/features/dr-clinic/lib/dr-format";

import { useSaveDrService } from "../hooks/use-dr-services";
import type { DrService, DrServiceInput } from "../types";

export function DrServiceFormSheet({ open, service, onClose }: { open: boolean; service: DrService | null; onClose: () => void }) {
  const save = useSaveDrService();
  const [form, setForm] = useState<DrServiceInput>({ name: "", cost: 0, description: "", image_url: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      service
        ? { name: service.name, cost: num(service.cost), description: service.description || "", image_url: service.image_url || "" }
        : { name: "", cost: 0, description: "", image_url: "" }
    );
  }, [open, service]);

  async function submit() {
    if (!form.name.trim()) return setError("Enter the service name.");
    const ok = await runSave(setSaving, setError, () => save.mutateAsync({ id: service?.id ?? null, input: form }), "Unable to save service.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet
      open={open}
      title={service ? "Edit service" : "Add service"}
      description="Consultations and procedures billed by the clinic."
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      storageKey="dr-service-sheet"
      width={460}
    >
      <DrField label="Name *" hint='Name one service "Consultation" - Generate bill uses it for the consultation charge.'>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </DrField>
      <DrField label="Price (₹)">
        <Input type="number" min={0} step="0.01" value={form.cost} onChange={(e) => setForm({ ...form, cost: num(e.target.value) })} />
      </DrField>
      <DrField label="Description">
        <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </DrField>
    </DrFormSheet>
  );
}
