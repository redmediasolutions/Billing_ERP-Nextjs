"use client";

import { useMemo, useState } from "react";
import { BellRing, CheckCircle2, PhoneCall, Plus, Sparkles, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrErrorBox,
  DrInlineError,
  DrKpiCard,
  DrLoading,
  DrPageHeader,
  DrSearch,
  DrStatusBadge,
  DrTabs,
} from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, formatDate, matches, titleCase, toDateInput, todayInput } from "@/features/dr-clinic/lib/dr-format";

import { DrEnquiryFormSheet } from "../addform/dr-enquiry-form-sheet";
import { useDeleteDrEnquiry, useDrEnquiries } from "../hooks/use-dr-enquiries";
import type { DrEnquiry } from "../types";
import { DrEnquiryDetailSheet } from "./dr-enquiry-detail-sheet";

type Filter = "open" | "due" | "converted" | "closed" | "all";

export function DrEnquiriesDashboard() {
  const { data: enquiries = [], isLoading, error } = useDrEnquiries();
  const remove = useDeleteDrEnquiry();
  const [filter, setFilter] = useState<Filter>("open");
  const [search, setSearch] = useState("");
  const [sheet, setSheet] = useState<{ open: boolean; enquiry: DrEnquiry | null }>({ open: false, enquiry: null });
  const [viewing, setViewing] = useState<DrEnquiry | null>(null);
  const [deleting, setDeleting] = useState<DrEnquiry | null>(null);
  const [actionError, setActionError] = useState("");

  const today = todayInput();
  const isOpen = (e: DrEnquiry) => e.status === "new" || e.status === "followup";
  const isDue = (e: DrEnquiry) => isOpen(e) && Boolean(e.next_followup_at) && toDateInput(e.next_followup_at) <= today;
  const test = (f: Filter, e: DrEnquiry) =>
    f === "all" || (f === "open" && isOpen(e)) || (f === "due" && isDue(e)) || (f !== "open" && f !== "due" && e.status === f);

  const rows = useMemo(
    () => enquiries.filter((e) => test(filter, e) && matches(search, [e.patient_name, e.patient_phone, e.enquiry_for, e.source])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enquiries, filter, search]
  );

  return (
    <>
      <DrPageHeader
        title="Clinic enquiries"
        description="Treatment leads from walk-ins, Instagram, WhatsApp and referrals."
        actions={
          <Button className="gap-2" onClick={() => setSheet({ open: true, enquiry: null })}>
            <Plus className="h-4 w-4" /> New enquiry
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="Open" value={enquiries.filter(isOpen).length} icon={Sparkles} tone="blue" />
        <DrKpiCard title="Follow-up due" value={enquiries.filter(isDue).length} icon={BellRing} tone="amber" />
        <DrKpiCard title="Converted" value={enquiries.filter((e) => e.status === "converted").length} icon={CheckCircle2} tone="green" />
      </div>
      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search name, phone, treatment..." />
        <DrTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "open", label: "Open" },
            { value: "due", label: "Due" },
            { value: "converted", label: "Converted" },
            { value: "closed", label: "Closed" },
            { value: "all", label: "All" },
          ]}
        />
      </div>
      <DrInlineError message={actionError} />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading enquiries..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load enquiries." />
          ) : rows.length === 0 ? (
            <EmptyState icon={PhoneCall} title="No enquiries here" description="Add a lead and follow up until they book an appointment." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Person</TableHead>
                  <TableHead>Enquiry for</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Next follow-up</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((e) => (
                  <TableRow key={e.id} className="cursor-pointer" onClick={() => setViewing(e)}>
                    <TableCell>
                      <p className="font-medium">{e.patient_name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{e.patient_phone || ""}</p>
                    </TableCell>
                    <TableCell className="max-w-[220px] truncate">{e.enquiry_for || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.source === "walkin" ? "Walk-in" : titleCase(e.source)}</TableCell>
                    <TableCell className={`text-sm ${isDue(e) ? "font-medium text-destructive" : "text-muted-foreground"}`}>{formatDate(e.next_followup_at)}</TableCell>
                    <TableCell className="space-x-1">
                      <DrStatusBadge status={e.status} />
                      {e.priority === "high" ? <DrStatusBadge status="high" /> : null}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Delete"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setDeleting(e);
                        }}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrEnquiryFormSheet open={sheet.open} enquiry={sheet.enquiry} onClose={() => setSheet({ open: false, enquiry: null })} />
      <DrEnquiryDetailSheet
        enquiry={viewing ? enquiries.find((e) => e.id === viewing.id) || viewing : null}
        onClose={() => setViewing(null)}
        onEdit={(e) => {
          setViewing(null);
          setSheet({ open: true, enquiry: e });
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete enquiry?"
        description={`The enquiry from ${deleting?.patient_name || "this person"} will be deleted.`}
        pending={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            setActionError("");
            await remove.mutateAsync(deleting.id);
          } catch (err) {
            setActionError(errorMessage(err, "Unable to delete enquiry."));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
