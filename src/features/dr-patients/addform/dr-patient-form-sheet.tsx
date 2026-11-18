"use client";

import { useEffect, useMemo, useState } from "react";
import { Mail, MapPin, Phone, User } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrFormSheet, runSave } from "@/features/dr-clinic/components/dr-form-sheet";
import { DrField, DrSectionTitle, DrSelect } from "@/features/dr-clinic/components/dr-ui";
import { toDateInput } from "@/features/dr-clinic/lib/dr-format";

import { useDrPatients, useSaveDrPatient } from "../hooks/use-dr-patients";
import type { DrPatient, DrPatientInput } from "../types";

const EMPTY: DrPatientInput = { name: "", phone: "", email: "", address: "", gender: "", dob: "" };

const digits = (v?: string | null) => String(v || "").replace(/\D/g, "").slice(-10);

export function DrPatientFormSheet({
  open,
  patient,
  initialName,
  onClose,
  onSaved,
}: {
  open: boolean;
  patient: DrPatient | null;
  initialName?: string;
  onClose: () => void;
  onSaved?: (patientId: number | null) => void;
}) {
  const [form, setForm] = useState<DrPatientInput>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const save = useSaveDrPatient();
  const { data: patients = [] } = useDrPatients();

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(
      patient
        ? {
            name: patient.name || "",
            phone: patient.phone || "",
            email: patient.email || "",
            address: patient.address || "",
            gender: patient.gender || "",
            dob: toDateInput(patient.dob),
          }
        : { ...EMPTY, name: initialName || "" }
    );
  }, [open, patient, initialName]);

  const duplicate = useMemo(() => {
    const phone = digits(form.phone);
    if (phone.length < 10) return null;
    return patients.find((p) => p.id !== patient?.id && digits(p.phone) === phone) || null;
  }, [patients, form.phone, patient]);

  const set = <K extends keyof DrPatientInput>(key: K, value: DrPatientInput[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function submit() {
    if (!form.name.trim()) return setError("Enter the patient's name.");
    let newId: number | null = patient?.id ?? null;
    const ok = await runSave(setSaving, setError, async () => {
      const res = await save.mutateAsync({ id: patient?.id, input: form });
      const created = (res as { patient?: { id: number } }).patient;
      if (created?.id) newId = created.id;
    }, "Unable to save patient.");
    if (ok) {
      onSaved?.(newId);
      onClose();
    }
  }

  return (
    <DrFormSheet
      open={open}
      title={patient ? "Edit patient" : "Register patient"}
      description="Patient details used for appointments, consultations and bills."
      onClose={onClose}
      onSubmit={submit}
      saving={saving}
      error={error}
      storageKey="dr-patient-sheet"
    >
      <DrSectionTitle icon={User}>Patient</DrSectionTitle>
      <DrField label="Full name *" htmlFor="dr_p_name">
        <Input id="dr_p_name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Suma Rao" />
      </DrField>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Gender" htmlFor="dr_p_gender">
          <DrSelect
            id="dr_p_gender"
            value={form.gender}
            onChange={(v) => set("gender", v)}
            placeholder="Select"
            options={[
              { value: "female", label: "Female" },
              { value: "male", label: "Male" },
              { value: "other", label: "Other" },
            ]}
          />
        </DrField>
        <DrField label="Date of birth" htmlFor="dr_p_dob">
          <Input id="dr_p_dob" type="date" value={form.dob} onChange={(e) => set("dob", e.target.value)} />
        </DrField>
      </div>

      <DrSectionTitle icon={Phone}>Contact</DrSectionTitle>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrField label="Mobile" htmlFor="dr_p_phone" hint="Used for WhatsApp reminders and invoices.">
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="dr_p_phone" className="pl-9" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
        </DrField>
        <DrField label="Email" htmlFor="dr_p_email">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="dr_p_email" type="email" className="pl-9" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
        </DrField>
      </div>
      {duplicate ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          {duplicate.name} is already registered with this number.
        </p>
      ) : null}
      <DrField label="Address" htmlFor="dr_p_address">
        <div className="relative">
          <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Textarea id="dr_p_address" className="min-h-20 pl-9" value={form.address} onChange={(e) => set("address", e.target.value)} />
        </div>
      </DrField>
    </DrFormSheet>
  );
}
