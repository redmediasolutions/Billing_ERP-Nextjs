"use client";

import { useEffect, useState } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField, DrSelect } from "@/features/dr-clinic/components/dr-ui";
import { num, titleCase, toDateInput } from "@/features/dr-clinic/lib/dr-format";
import { DrPatientPicker } from "@/features/dr-patients/components/dr-patient-picker";

import { useSaveDrEnquiry } from "../hooks/use-dr-enquiries";
import {
  DR_ENQUIRY_PRIORITIES,
  DR_ENQUIRY_SOURCES,
  DR_ENQUIRY_STATUSES,
  type DrEnquiry,
  type DrEnquiryInput,
} from "../types";

const EMPTY: DrEnquiryInput = {
  patient_id: null,
  enquiry_for: "",
  source: "walkin",
  status: "new",
  priority: "medium",
  notes: "",
  estimated_value: null,
  next_followup_at: "",
};

const opts = (list: readonly string[]) => list.map((v) => ({ value: v, label: v === "walkin" ? "Walk-in" : titleCase(v) }));

export function DrEnquiryFormSheet({ open, enquiry, onClose }: { open: boolean; enquiry: DrEnquiry | null; onClose: () => void }) {
  const save = useSaveDrEnquiry();
  const [form, setForm] = useState<DrEnquiryInput>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      enquiry
        ? {
            patient_id: enquiry.patient_id,
            enquiry_for: enquiry.enquiry_for || "",
            source: enquiry.source || "walkin",
            status: enquiry.status || "new",
            priority: enquiry.priority || "medium",
            notes: enquiry.notes || "",
            estimated_value: enquiry.estimated_value === null ? null : num(enquiry.estimated_value),
            next_followup_at: toDateInput(enquiry.next_followup_at),
          }
        : EMPTY
    );
  }, [open, enquiry]);

  async function submit() {
    if (!form.patient_id) return setError("Select or register the person enquiring.");
    if (!form.enquiry_for.trim()) return setError("What is the enquiry for?");
    const ok = await runSave(setSaving, setError, () => save.mutateAsync({ id: enquiry?.id ?? null, input: form }), "Unable to save enquiry.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet
      open={open}
      title={enquiry ? "Edit enquiry" : "New enquiry"}
      description="Leads for treatments, follow up until they book."
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      storageKey="dr-enquiry-sheet"
    >
      <DrField label="Person *">
        <DrPatientPicker value={form.patient_id} onChange={(id) => setForm({ ...form, patient_id: id })} disabled={Boolean(enquiry)} />
      </DrField>
      <DrField label="Enquiry for *">
        <Input value={form.enquiry_for} onChange={(e) => setForm({ ...form, enquiry_for: e.target.value })} placeholder="e.g. Laser hair removal" />
      </DrField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrField label="Source"><DrSelect value={form.source} onChange={(v) => setForm({ ...form, source: v })} options={opts(DR_ENQUIRY_SOURCES)} /></DrField>
        <DrField label="Priority"><DrSelect value={form.priority} onChange={(v) => setForm({ ...form, priority: v })} options={opts(DR_ENQUIRY_PRIORITIES)} /></DrField>
        <DrField label="Status"><DrSelect value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={opts(DR_ENQUIRY_STATUSES)} /></DrField>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Estimated value (₹)">
          <Input type="number" min={0} value={form.estimated_value ?? ""} onChange={(e) => setForm({ ...form, estimated_value: e.target.value === "" ? null : num(e.target.value) })} />
        </DrField>
        <DrField label="Next follow-up">
          <Input type="date" value={form.next_followup_at} onChange={(e) => setForm({ ...form, next_followup_at: e.target.value })} />
        </DrField>
      </div>
      <DrField label="Notes">
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      </DrField>
    </DrFormSheet>
  );
}
