"use client";

import { useEffect, useState } from "react";
import { CalendarClock, User } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField, DrSectionTitle, DrSelect } from "@/features/dr-clinic/components/dr-ui";
import { useDrTenant } from "@/features/dr-clinic/hooks/use-dr-clinic";
import { nextSlotInput } from "@/features/dr-clinic/lib/dr-format";
import { DrPatientPicker } from "@/features/dr-patients/components/dr-patient-picker";

import { useCreateDrAppointment } from "../hooks/use-dr-appointments";
import type { DrAppointmentInput } from "../types";

export function DrAppointmentFormSheet({
  open,
  patientId,
  onClose,
}: {
  open: boolean;
  patientId?: number | null;
  onClose: () => void;
}) {
  const { data: tenant } = useDrTenant();
  const create = useCreateDrAppointment();
  const [form, setForm] = useState<DrAppointmentInput>({
    patient_id: null,
    doctor_name: "",
    appointment_datetime: "",
    reason: "",
    notes: "",
    appointment_type: "consultation",
    consultation_id: null,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm({
      patient_id: patientId ?? null,
      doctor_name: tenant?.dr_name || "",
      appointment_datetime: nextSlotInput(),
      reason: "",
      notes: "",
      appointment_type: "consultation",
      consultation_id: null,
    });
  }, [open, patientId, tenant?.dr_name]);

  const set = <K extends keyof DrAppointmentInput>(k: K, v: DrAppointmentInput[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  async function submit() {
    if (!form.patient_id) return setError("Select a patient.");
    if (!form.appointment_datetime) return setError("Pick the date and time.");
    const ok = await runSave(setSaving, setError, () => create.mutateAsync(form), "Unable to book appointment.");
    if (ok) onClose();
  }

  return (
    <DrFormSheet
      open={open}
      title="Book appointment"
      description="The patient gets WhatsApp reminders once the appointment is confirmed."
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      submitLabel="Book"
      storageKey="dr-appointment-sheet"
    >
      <DrSectionTitle icon={User}>Patient</DrSectionTitle>
      <DrPatientPicker value={form.patient_id} onChange={(id) => set("patient_id", id)} />

      <DrSectionTitle icon={CalendarClock}>Visit</DrSectionTitle>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Date & time *" htmlFor="dr_a_dt">
          <Input
            id="dr_a_dt"
            type="datetime-local"
            value={form.appointment_datetime}
            onChange={(e) => set("appointment_datetime", e.target.value)}
          />
        </DrField>
        <DrField label="Type" htmlFor="dr_a_type">
          <DrSelect
            id="dr_a_type"
            value={form.appointment_type}
            onChange={(v) => set("appointment_type", v)}
            options={[
              { value: "consultation", label: "Consultation" },
              { value: "procedure", label: "Procedure" },
              { value: "followup", label: "Follow-up" },
            ]}
          />
        </DrField>
      </div>
      <DrField label="Doctor" htmlFor="dr_a_doc">
        <Input id="dr_a_doc" value={form.doctor_name} onChange={(e) => set("doctor_name", e.target.value)} />
      </DrField>
      <DrField label="Reason" htmlFor="dr_a_reason">
        <Input id="dr_a_reason" value={form.reason} onChange={(e) => set("reason", e.target.value)} placeholder="e.g. Acne review" />
      </DrField>
      <DrField label="Notes" htmlFor="dr_a_notes">
        <Textarea id="dr_a_notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
      </DrField>
    </DrFormSheet>
  );
}
