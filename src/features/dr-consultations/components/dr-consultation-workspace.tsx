"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, CheckCircle2, Loader2, ReceiptText } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DrBackLink,
  DrErrorBox,
  DrInlineError,
  DrLoading,
  DrPageHeader,
  DrStatusBadge,
} from "@/features/dr-clinic/components/dr-ui";
import { ageFrom, errorMessage, formatDateTime, initials, titleCase } from "@/features/dr-clinic/lib/dr-format";

import { useDrConsultation, useDrConsultationActions } from "../hooks/use-dr-consultations";
import {
  AttachmentsSection,
  FollowupsSection,
  NotesSection,
  PrescriptionsSection,
  ProceduresSection,
  VitalsSection,
} from "./dr-consultation-sections";

export function DrConsultationWorkspace({ consultationId }: { consultationId: number }) {
  const router = useRouter();
  const { data, isLoading, error } = useDrConsultation(consultationId);
  const actions = useDrConsultationActions(consultationId);
  const [actionError, setActionError] = useState("");
  const [archiving, setArchiving] = useState(false);

  if (isLoading) return <DrLoading label="Loading consultation..." />;
  if (error || !data) return <DrErrorBox error={error} title="Unable to load consultation." />;

  const c = data.consultation;
  const completed = c.status === "completed";
  const billed = Boolean(c.bill_id);
  const age = ageFrom(c.dob);

  async function run(fn: () => Promise<unknown>, fallback: string) {
    try {
      setActionError("");
      await fn();
      return true;
    } catch (err) {
      setActionError(errorMessage(err, fallback));
      return false;
    }
  }

  return (
    <>
      <DrBackLink href="/dashboard/clinic/consultations">Consultations</DrBackLink>
      <DrPageHeader
        title={c.consultation_number}
        description={`${formatDateTime(c.consultation_date)} · ${c.doctor_name || "Doctor"}`}
        actions={
          <>
            {!completed ? (
              <Button variant="outline" className="gap-2" disabled={actions.complete.isPending} onClick={() => run(() => actions.complete.mutateAsync(undefined), "Unable to complete.")}>
                {actions.complete.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                Complete
              </Button>
            ) : null}
            {billed ? (
              <Button className="gap-2" asChild>
                <Link href={`/dashboard/clinic/billing/${c.bill_id}`}><ReceiptText className="h-4 w-4" /> View bill</Link>
              </Button>
            ) : (
              <Button
                className="gap-2"
                disabled={actions.generateBill.isPending}
                onClick={async () => {
                  let id = 0;
                  const ok = await run(async () => {
                    id = (await actions.generateBill.mutateAsync()).bill_id;
                  }, "Unable to generate bill.");
                  if (ok && id) router.push(`/dashboard/clinic/billing/${id}?pay=1`);
                }}
              >
                {actions.generateBill.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ReceiptText className="h-4 w-4" />}
                Generate bill
              </Button>
            )}
            <Button variant="ghost" size="icon" aria-label="Archive" onClick={() => setArchiving(true)}>
              <Archive className="h-4 w-4" />
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="flex flex-wrap items-center gap-4 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {initials(c.patient_name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{c.patient_name}</p>
            <p className="text-xs text-muted-foreground">
              {[c.patient_phone, c.gender ? titleCase(c.gender) : null, age !== null ? `${age} yrs` : null].filter(Boolean).join(" · ")}
            </p>
          </div>
          <DrStatusBadge status={completed ? "completed" : "draft"} label={completed ? "Completed" : "In progress"} />
          {billed ? <DrStatusBadge status="paid" tone="blue" label="Billed" /> : null}
        </CardContent>
      </Card>

      {!billed ? (
        <p className="text-xs text-muted-foreground">
          Generate bill adds the clinic&apos;s “Consultation” service and the procedures below. Prescribed medicines are billed separately from Clinic billing.
        </p>
      ) : null}
      <DrInlineError message={actionError} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <NotesSection c={c} actions={actions} locked={billed} />
          <VitalsSection vitals={data.vitals} actions={actions} locked={billed} />
          <ProceduresSection procedures={data.procedures} actions={actions} locked={billed} />
          <PrescriptionsSection prescriptions={data.prescriptions} actions={actions} locked={false} />
        </div>
        <div className="space-y-6">
          <FollowupsSection c={c} actions={actions} />
          <AttachmentsSection attachments={data.attachments} actions={actions} />
        </div>
      </div>

      <ConfirmDialog
        open={archiving}
        title="Archive consultation?"
        description="It will be hidden from the consultations list."
        confirmLabel="Archive"
        pending={actions.archive.isPending}
        onCancel={() => setArchiving(false)}
        onConfirm={async () => {
          const ok = await run(() => actions.archive.mutateAsync(undefined), "Unable to archive.");
          setArchiving(false);
          if (ok) router.push("/dashboard/clinic/consultations");
        }}
      />
    </>
  );
}
