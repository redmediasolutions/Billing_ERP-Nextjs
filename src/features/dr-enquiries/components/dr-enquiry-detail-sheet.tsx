"use client";

import { useEffect, useState } from "react";
import { CalendarCheck, Edit3, Loader2, MessageSquarePlus, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { ResizableSheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/resizable-sheet-content";
import { Textarea } from "@/components/ui/textarea";
import { DrField, DrInlineError, DrSectionTitle, DrSelect, DrStatusBadge } from "@/features/dr-clinic/components/dr-ui";
import { useDrTenant } from "@/features/dr-clinic/hooks/use-dr-clinic";
import { errorMessage, formatDate, formatDateTime, nextSlotInput, rupees, titleCase, todayInput } from "@/features/dr-clinic/lib/dr-format";

import { useAddDrEnquiryFollowup, useConvertDrEnquiry, useDrEnquiryFollowups } from "../hooks/use-dr-enquiries";
import { DR_ENQUIRY_STATUSES, type DrEnquiry } from "../types";

export function DrEnquiryDetailSheet({
  enquiry,
  onClose,
  onEdit,
}: {
  enquiry: DrEnquiry | null;
  onClose: () => void;
  onEdit: (e: DrEnquiry) => void;
}) {
  const id = enquiry?.id ?? null;
  const { data: followups = [], isLoading } = useDrEnquiryFollowups(id);
  const { data: tenant } = useDrTenant();
  const addFollowup = useAddDrEnquiryFollowup();
  const convert = useConvertDrEnquiry();
  const [note, setNote] = useState({ notes: "", status: "followup", next_followup_at: "" });
  const [booking, setBooking] = useState({ appointment_datetime: "", doctor_name: "", reason: "" });
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    if (!enquiry) return;
    setMsg("");
    setOk("");
    setNote({ notes: "", status: enquiry.status === "new" ? "followup" : enquiry.status, next_followup_at: "" });
    setBooking({ appointment_datetime: nextSlotInput(60 * 24), doctor_name: tenant?.dr_name || "", reason: enquiry.enquiry_for || "" });
  }, [enquiry, tenant?.dr_name]);

  async function run(fn: () => Promise<unknown>, done: string, fallback: string) {
    try {
      setMsg("");
      setOk("");
      await fn();
      setOk(done);
      return true;
    } catch (err) {
      setMsg(errorMessage(err, fallback));
      return false;
    }
  }

  const converted = enquiry?.status === "converted";

  return (
    <Sheet open={Boolean(enquiry)} onOpenChange={(v) => !v && onClose()}>
      <ResizableSheetContent defaultWidth={560} storageKey="dr-enquiry-detail" className="flex w-full flex-col gap-0 p-0">
        <SheetHeader className="border-b border-border p-6 pb-4">
          <SheetTitle>{enquiry?.patient_name || "Enquiry"}</SheetTitle>
          <SheetDescription>{enquiry?.enquiry_for || ""}</SheetDescription>
        </SheetHeader>
        {enquiry ? (
          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 text-sm">
                {enquiry.patient_phone ? <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {enquiry.patient_phone}</p> : null}
                <p className="text-xs text-muted-foreground">
                  {enquiry.source === "walkin" ? "Walk-in" : titleCase(enquiry.source)} · added {formatDate(enquiry.created_at)}
                  {enquiry.created_by_name ? ` by ${enquiry.created_by_name}` : ""}
                </p>
                {enquiry.estimated_value && Number(enquiry.estimated_value) > 0 ? <p className="text-xs">Est. {rupees(enquiry.estimated_value)}</p> : null}
              </div>
              <div className="flex items-center gap-2">
                <DrStatusBadge status={enquiry.priority} />
                <DrStatusBadge status={enquiry.status} />
                <Button variant="outline" size="sm" className="gap-1" onClick={() => onEdit(enquiry)}><Edit3 className="h-3.5 w-3.5" /> Edit</Button>
              </div>
            </div>
            {enquiry.notes ? <p className="rounded-lg bg-muted/50 p-3 text-sm">{enquiry.notes}</p> : null}

            {!converted ? (
              <div className="space-y-3 rounded-lg border border-border p-4">
                <DrSectionTitle icon={CalendarCheck}>Convert to appointment</DrSectionTitle>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Input type="datetime-local" value={booking.appointment_datetime} onChange={(e) => setBooking({ ...booking, appointment_datetime: e.target.value })} />
                  <Input placeholder="Doctor" value={booking.doctor_name} onChange={(e) => setBooking({ ...booking, doctor_name: e.target.value })} />
                </div>
                <div className="flex gap-2">
                  <Input placeholder="Reason" value={booking.reason} onChange={(e) => setBooking({ ...booking, reason: e.target.value })} />
                  <Button
                    disabled={!booking.appointment_datetime || convert.isPending}
                    onClick={async () => {
                      const done = await run(() => convert.mutateAsync({ id: enquiry.id, input: booking }), "Appointment booked and enquiry converted.", "Unable to convert.");
                      if (done) onClose();
                    }}
                  >
                    {convert.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Book
                  </Button>
                </div>
              </div>
            ) : null}

            <div className="space-y-3">
              <DrSectionTitle icon={MessageSquarePlus}>Follow-ups</DrSectionTitle>
              <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
                <Textarea placeholder="What happened on this call / visit?" value={note.notes} onChange={(e) => setNote({ ...note, notes: e.target.value })} />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <DrField label="Status">
                    <DrSelect value={note.status} onChange={(v) => setNote({ ...note, status: v })} options={DR_ENQUIRY_STATUSES.filter((s) => s !== "converted").map((s) => ({ value: s, label: titleCase(s) }))} />
                  </DrField>
                  <DrField label="Next follow-up">
                    <Input type="date" min={todayInput()} value={note.next_followup_at} onChange={(e) => setNote({ ...note, next_followup_at: e.target.value })} />
                  </DrField>
                  <Button
                    className="self-end"
                    variant="outline"
                    disabled={!note.notes.trim() || addFollowup.isPending}
                    onClick={async () => {
                      const done = await run(
                        () => addFollowup.mutateAsync({ id: enquiry.id, input: { ...note, followup_date: todayInput() } }),
                        "Follow-up saved.",
                        "Unable to save follow-up."
                      );
                      if (done) setNote({ ...note, notes: "", next_followup_at: "" });
                    }}
                  >
                    Save
                  </Button>
                </div>
              </div>
              {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : null}
              {!isLoading && followups.length === 0 ? <p className="text-sm text-muted-foreground">No follow-ups yet.</p> : null}
              {followups.map((f) => (
                <div key={f.id} className="border-l-2 border-primary/30 pl-3 text-sm">
                  <p className="text-xs text-muted-foreground">
                    {formatDateTime(f.created_at || f.followup_date)}
                    {f.status ? ` · ${titleCase(f.status)}` : ""}
                    {f.next_followup_at ? ` · next ${formatDate(f.next_followup_at)}` : ""}
                  </p>
                  <p>{f.notes || (f as { note?: string }).note || "—"}</p>
                </div>
              ))}
            </div>
            {ok ? <p className="text-sm font-medium text-emerald-600">{ok}</p> : null}
            <DrInlineError message={msg} />
          </div>
        ) : null}
      </ResizableSheetContent>
    </Sheet>
  );
}
