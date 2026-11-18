"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, FileUp, HeartPulse, Loader2, Paperclip, Pill, Plus, Syringe, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DrField, DrInlineError, DrSelect, DrStatusBadge } from "@/features/dr-clinic/components/dr-ui";
import { drClinicService } from "@/features/dr-clinic/services/dr-clinic.service";
import { errorMessage, formatDateTime, nextSlotInput, num, rupees } from "@/features/dr-clinic/lib/dr-format";
import { useDrMedicines } from "@/features/dr-medicines/hooks/use-dr-medicines";
import { useDrServices } from "@/features/dr-services/hooks/use-dr-services";

import { useDrConsultationActions, useDrConsultationFollowups } from "../hooks/use-dr-consultations";
import type {
  DrAttachment,
  DrConsultation,
  DrConsultationUpdate,
  DrPrescription,
  DrPrescriptionInput,
  DrProcedure,
  DrVitals,
  DrVitalsInput,
} from "../types";

type Actions = ReturnType<typeof useDrConsultationActions>;

async function attempt(setError: (v: string) => void, fn: () => Promise<unknown>, fallback: string) {
  try {
    setError("");
    await fn();
    return true;
  } catch (err) {
    setError(errorMessage(err, fallback));
    return false;
  }
}

// ---------------------------------------------------------------- notes
export function NotesSection({ c, actions, locked }: { c: DrConsultation; actions: Actions; locked: boolean }) {
  const [form, setForm] = useState<DrConsultationUpdate>({
    chief_complaint: "",
    symptoms: "",
    diagnosis: "",
    notes: "",
    consultation_fee: null,
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({
      chief_complaint: c.chief_complaint || "",
      symptoms: c.symptoms || "",
      diagnosis: c.diagnosis || "",
      notes: c.notes || "",
      consultation_fee: c.consultation_fee === null || c.consultation_fee === undefined ? null : num(c.consultation_fee),
    });
  }, [c]);

  const set = <K extends keyof DrConsultationUpdate>(k: K, v: DrConsultationUpdate[K]) => {
    setSaved(false);
    setForm((p) => ({ ...p, [k]: v }));
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-base">Clinical notes</CardTitle>
        {saved ? <span className="text-xs text-emerald-600">Saved</span> : null}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DrField label="Chief complaint">
            <Input disabled={locked} value={form.chief_complaint} onChange={(e) => set("chief_complaint", e.target.value)} />
          </DrField>
          <DrField label="Diagnosis">
            <Input disabled={locked} value={form.diagnosis} onChange={(e) => set("diagnosis", e.target.value)} />
          </DrField>
        </div>
        <DrField label="Symptoms">
          <Textarea disabled={locked} value={form.symptoms} onChange={(e) => set("symptoms", e.target.value)} />
        </DrField>
        <DrField label="Notes">
          <Textarea disabled={locked} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </DrField>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <DrField label="Consultation fee (₹)" className="w-48">
            <Input
              disabled={locked}
              type="number"
              min={0}
              value={form.consultation_fee ?? ""}
              onChange={(e) => set("consultation_fee", e.target.value === "" ? null : num(e.target.value))}
            />
          </DrField>
          {!locked ? (
            <Button
              disabled={actions.update.isPending}
              onClick={async () => {
                if (await attempt(setError, () => actions.update.mutateAsync(form), "Unable to save notes.")) setSaved(true);
              }}
            >
              {actions.update.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Save notes
            </Button>
          ) : null}
        </div>
        <DrInlineError message={error} />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------- vitals
const EMPTY_VITALS: DrVitalsInput = {
  blood_pressure: "",
  pulse: "",
  temperature: "",
  oxygen_saturation: "",
  weight: "",
  height: "",
  bmi: "",
  notes: "",
};

const VITAL_FIELDS: { key: keyof DrVitalsInput; label: string; unit?: string }[] = [
  { key: "blood_pressure", label: "BP", unit: "mmHg" },
  { key: "pulse", label: "Pulse", unit: "bpm" },
  { key: "temperature", label: "Temp", unit: "°F" },
  { key: "oxygen_saturation", label: "SpO₂", unit: "%" },
  { key: "weight", label: "Weight", unit: "kg" },
  { key: "height", label: "Height", unit: "cm" },
];

export function VitalsSection({ vitals, actions, locked }: { vitals: DrVitals[]; actions: Actions; locked: boolean }) {
  const [form, setForm] = useState<DrVitalsInput>(EMPTY_VITALS);
  const [error, setError] = useState("");

  const bmi = (() => {
    const w = num(form.weight);
    const h = num(form.height) / 100;
    return w > 0 && h > 0 ? (w / (h * h)).toFixed(1) : "";
  })();

  const latest = vitals[vitals.length - 1];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><HeartPulse className="h-4 w-4" /> Vitals</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {latest ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {VITAL_FIELDS.map((f) => (
              <div key={f.key} className="rounded-lg border border-border p-2">
                <p className="text-[10px] uppercase text-muted-foreground">{f.label}</p>
                <p className="text-sm font-semibold">{(latest[f.key as keyof DrVitals] as string) || "—"}</p>
              </div>
            ))}
            {latest.bmi ? <p className="col-span-full text-xs text-muted-foreground">BMI {latest.bmi} · recorded {formatDateTime(latest.created_at)}</p> : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No vitals recorded.</p>
        )}

        {!locked ? (
          <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
              {VITAL_FIELDS.map((f) => (
                <Input
                  key={f.key}
                  placeholder={`${f.label}${f.unit ? ` (${f.unit})` : ""}`}
                  value={form[f.key]}
                  onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                />
              ))}
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">{bmi ? `BMI ${bmi}` : ""}</span>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                disabled={actions.vitals.isPending}
                onClick={async () => {
                  const ok = await attempt(setError, () => actions.vitals.mutateAsync({ ...form, bmi: bmi || form.bmi }), "Unable to save vitals.");
                  if (ok) setForm(EMPTY_VITALS);
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Record vitals
              </Button>
            </div>
          </>
        ) : null}
        <DrInlineError message={error} />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------- procedures
export function ProceduresSection({ procedures, actions, locked }: { procedures: DrProcedure[]; actions: Actions; locked: boolean }) {
  const { data: services = [] } = useDrServices();
  const [serviceId, setServiceId] = useState("");
  const [qty, setQty] = useState(1);
  const [price, setPrice] = useState(0);
  const [error, setError] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Syringe className="h-4 w-4" /> Procedures</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {procedures.length === 0 ? <p className="text-sm text-muted-foreground">No procedures.</p> : null}
        {procedures.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-2.5 text-sm">
            <div>
              <p className="font-medium">{p.procedure_name}</p>
              <p className="text-xs text-muted-foreground">{p.quantity} × {rupees(p.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{rupees(p.total)}</span>
              {!locked ? (
                <Button variant="ghost" size="icon-sm" aria-label="Remove" onClick={() => attempt(setError, () => actions.removeProcedure.mutateAsync(p.id), "Unable to remove.")}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              ) : null}
            </div>
          </div>
        ))}
        {!locked ? (
          <div className="grid grid-cols-[1fr_70px_100px_auto] gap-2">
            <DrSelect
              value={serviceId}
              onChange={(v) => {
                setServiceId(v);
                const s = services.find((x) => String(x.id) === v);
                if (s) setPrice(num(s.cost));
              }}
              placeholder="Select service"
              options={services.map((s) => ({ value: String(s.id), label: `${s.name} · ${rupees(s.cost)}` }))}
            />
            <Input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Math.floor(num(e.target.value))))} />
            <Input type="number" min={0} value={price} onChange={(e) => setPrice(num(e.target.value))} />
            <Button
              variant="outline"
              size="icon"
              aria-label="Add procedure"
              disabled={!serviceId || actions.addProcedure.isPending}
              onClick={async () => {
                const s = services.find((x) => String(x.id) === serviceId);
                if (!s) return;
                const ok = await attempt(
                  setError,
                  () =>
                    actions.addProcedure.mutateAsync({
                      service_id: s.id,
                      procedure_name: s.name,
                      quantity: qty,
                      price,
                      total: qty * price,
                      notes: "",
                    }),
                  "Unable to add procedure."
                );
                if (ok) {
                  setServiceId("");
                  setQty(1);
                  setPrice(0);
                }
              }}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : null}
        <DrInlineError message={error} />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------- prescriptions
const EMPTY_RX: DrPrescriptionInput = {
  medicine_id: null,
  medicine_name: "",
  dosage: "",
  frequency: "",
  duration: "",
  instructions: "",
};

export function PrescriptionsSection({ prescriptions, actions, locked }: { prescriptions: DrPrescription[]; actions: Actions; locked: boolean }) {
  const { data: medicines = [] } = useDrMedicines();
  const [form, setForm] = useState<DrPrescriptionInput>(EMPTY_RX);
  const [error, setError] = useState("");
  const set = <K extends keyof DrPrescriptionInput>(k: K, v: DrPrescriptionInput[K]) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Pill className="h-4 w-4" /> Prescription</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {prescriptions.length === 0 ? <p className="text-sm text-muted-foreground">No medicines prescribed.</p> : null}
        {prescriptions.map((p) => (
          <div key={p.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-2.5 text-sm">
            <div>
              <p className="font-medium">{p.medicine_name}</p>
              <p className="text-xs text-muted-foreground">
                {[p.dosage, p.frequency, p.duration].filter(Boolean).join(" · ") || "—"}
              </p>
              {p.instructions ? <p className="text-xs text-muted-foreground">{p.instructions}</p> : null}
            </div>
            {!locked ? (
              <Button variant="ghost" size="icon-sm" aria-label="Remove" onClick={() => attempt(setError, () => actions.removePrescription.mutateAsync(p.id), "Unable to remove.")}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            ) : null}
          </div>
        ))}
        {!locked ? (
          <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <DrSelect
                value={form.medicine_id ? String(form.medicine_id) : ""}
                onChange={(v) => {
                  const m = medicines.find((x) => String(x.id) === v);
                  setForm((p) => ({ ...p, medicine_id: m ? m.id : null, medicine_name: m ? m.name : p.medicine_name }));
                }}
                placeholder="From medicines (optional)"
                options={medicines.map((m) => ({ value: String(m.id), label: `${m.name}${m.stock ? ` · ${m.stock} in stock` : ""}` }))}
              />
              <Input placeholder="Medicine name *" value={form.medicine_name} onChange={(e) => set("medicine_name", e.target.value)} />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Input placeholder="Dosage" value={form.dosage} onChange={(e) => set("dosage", e.target.value)} />
              <Input placeholder="Frequency e.g. 1-0-1" value={form.frequency} onChange={(e) => set("frequency", e.target.value)} />
              <Input placeholder="Duration e.g. 5 days" value={form.duration} onChange={(e) => set("duration", e.target.value)} />
            </div>
            <div className="flex gap-2">
              <Input placeholder="Instructions" value={form.instructions} onChange={(e) => set("instructions", e.target.value)} />
              <Button
                variant="outline"
                className="gap-1.5"
                disabled={!form.medicine_name.trim() || actions.addPrescription.isPending}
                onClick={async () => {
                  if (await attempt(setError, () => actions.addPrescription.mutateAsync(form), "Unable to add medicine.")) setForm(EMPTY_RX);
                }}
              >
                <Plus className="h-4 w-4" /> Add
              </Button>
            </div>
          </div>
        ) : null}
        <DrInlineError message={error} />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------- attachments
export function AttachmentsSection({ attachments, actions }: { attachments: DrAttachment[]; actions: Actions }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Paperclip className="h-4 w-4" /> Photos & reports</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {attachments.length === 0 ? <p className="text-sm text-muted-foreground">No files.</p> : null}
        {attachments.map((a) => (
          <div key={a.id} className="flex items-center justify-between gap-3 text-sm">
            <button
              type="button"
              className="min-w-0 truncate text-left text-primary hover:underline"
              onClick={() => attempt(setError, () => drClinicService.openFile(a.file_key), "Unable to open file.")}
            >
              {a.title || a.file_key.split("/").pop()}
            </button>
            <Button variant="ghost" size="icon-sm" aria-label="Delete file" onClick={() => attempt(setError, () => actions.removeAttachment.mutateAsync(a.id), "Unable to delete.")}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
        <div className="flex gap-2">
          <Input placeholder="Title (optional)" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input
            ref={fileRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (await attempt(setError, () => actions.attach.mutateAsync({ file, title }), "Upload failed.")) setTitle("");
            }}
          />
          <Button variant="outline" className="gap-1.5" disabled={actions.attach.isPending} onClick={() => fileRef.current?.click()}>
            {actions.attach.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
            Upload
          </Button>
        </div>
        <DrInlineError message={error} />
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------- follow-ups
export function FollowupsSection({ c, actions }: { c: DrConsultation; actions: Actions }) {
  const { data: followups = [] } = useDrConsultationFollowups(c.id);
  const [when, setWhen] = useState(nextSlotInput(60 * 24 * 7));
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><CalendarPlus className="h-4 w-4" /> Follow-up</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {followups.length === 0 ? <p className="text-sm text-muted-foreground">No follow-up booked.</p> : null}
        {followups.map((f) => (
          <div key={f.id} className="flex items-center justify-between gap-3 text-sm">
            <div>
              <p className="font-medium">{formatDateTime(f.appointment_datetime)}</p>
              {f.notes ? <p className="text-xs text-muted-foreground">{f.notes}</p> : null}
            </div>
            <DrStatusBadge status={f.status} />
          </div>
        ))}
        <div className="space-y-2">
          <Input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          <div className="flex gap-2">
            <Input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            <Button
              variant="outline"
              disabled={!when || actions.followup.isPending}
              onClick={async () => {
                const ok = await attempt(setError, () => actions.followup.mutateAsync({ consultation: c, datetime: when, notes }), "Unable to book follow-up.");
                if (ok) setNotes("");
              }}
            >
              Book
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Booked as an appointment linked to this consultation.</p>
        </div>
        <DrInlineError message={error} />
      </CardContent>
    </Card>
  );
}
