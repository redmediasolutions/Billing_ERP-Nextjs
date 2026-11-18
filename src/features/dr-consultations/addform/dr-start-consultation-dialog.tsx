"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DrInlineError } from "@/features/dr-clinic/components/dr-ui";
import { errorMessage } from "@/features/dr-clinic/lib/dr-format";
import { DrPatientPicker } from "@/features/dr-patients/components/dr-patient-picker";

import { useStartDrConsultation } from "../hooks/use-dr-consultations";

export function DrStartConsultationDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const start = useStartDrConsultation();
  const [patientId, setPatientId] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setPatientId(null);
      setError("");
    }
  }, [open]);

  async function submit() {
    if (!patientId) return setError("Select a patient.");
    try {
      const c = await start.mutateAsync({ patientId });
      router.push(`/dashboard/clinic/consultations/${c.id}`);
    } catch (err) {
      setError(errorMessage(err, "Unable to start consultation."));
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Start consultation</DialogTitle>
          <DialogDescription>If the patient already has a consultation in progress, it is opened instead of starting a new one.</DialogDescription>
        </DialogHeader>
        <DrPatientPicker value={patientId} onChange={(id) => setPatientId(id)} />
        <DrInlineError message={error} />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={start.isPending}>
            {start.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Start
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
