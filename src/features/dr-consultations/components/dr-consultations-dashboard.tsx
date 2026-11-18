"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, FilePen, ReceiptText, Stethoscope } from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrErrorBox,
  DrKpiCard,
  DrLoading,
  DrPageHeader,
  DrSearch,
  DrStatusBadge,
  DrTabs,
} from "@/features/dr-clinic/components/dr-ui";
import { formatDate, matches, rupees } from "@/features/dr-clinic/lib/dr-format";

import { DrStartConsultationDialog } from "../addform/dr-start-consultation-dialog";
import { useDrConsultations } from "../hooks/use-dr-consultations";

type Filter = "all" | "draft" | "completed" | "unbilled";

export function DrConsultationsDashboard() {
  const { data: rows = [], isLoading, error } = useDrConsultations();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [starting, setStarting] = useState(false);

  const test = (f: Filter, c: (typeof rows)[number]) =>
    f === "all" ||
    (f === "draft" && c.status !== "completed") ||
    (f === "completed" && c.status === "completed") ||
    (f === "unbilled" && c.status === "completed" && !c.bill_id);

  const filtered = useMemo(
    () =>
      rows.filter(
        (c) =>
          test(filter, c) &&
          matches(search, [c.consultation_number, c.patient_name, c.patient_phone, c.chief_complaint, c.diagnosis])
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, filter, search]
  );

  return (
    <>
      <DrPageHeader
        title="Consultations"
        description="Clinical notes, vitals, procedures and prescriptions per visit."
        actions={
          <Button className="gap-2" onClick={() => setStarting(true)}>
            <Stethoscope className="h-4 w-4" /> Start consultation
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="In progress" value={rows.filter((c) => test("draft", c)).length} icon={FilePen} tone="amber" />
        <DrKpiCard title="Completed" value={rows.filter((c) => test("completed", c)).length} icon={ClipboardCheck} tone="green" />
        <DrKpiCard title="Not billed" value={rows.filter((c) => test("unbilled", c)).length} icon={ReceiptText} tone="red" />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search patient, complaint, number..." />
        <DrTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "draft", label: "In progress" },
            { value: "completed", label: "Completed" },
            { value: "unbilled", label: "Not billed" },
          ]}
        />
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading consultations..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load consultations." />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="No consultations here"
              description="Start a consultation from a patient or an appointment."
              actionLabel="Start consultation"
              onAction={() => setStarting(true)}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Consultation</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Complaint / diagnosis</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Fee</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <Link href={`/dashboard/clinic/consultations/${c.id}`} className="font-medium text-primary hover:underline">
                        {c.consultation_number}
                      </Link>
                      <p className="text-xs text-muted-foreground">{formatDate(c.consultation_date)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{c.patient_name || "—"}</p>
                      <p className="text-xs text-muted-foreground">{c.patient_phone || ""}</p>
                    </TableCell>
                    <TableCell className="max-w-[260px]">
                      <p className="truncate text-sm">{c.chief_complaint || "—"}</p>
                      <p className="truncate text-xs text-muted-foreground">{c.diagnosis || ""}</p>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.doctor_name || "—"}</TableCell>
                    <TableCell className="space-x-1">
                      <DrStatusBadge status={c.status === "completed" ? "completed" : "draft"} label={c.status === "completed" ? "Completed" : "In progress"} />
                      {c.bill_id ? <DrStatusBadge status="paid" tone="blue" label="Billed" /> : null}
                    </TableCell>
                    <TableCell className="text-right">{c.consultation_fee ? rupees(c.consultation_fee) : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrStartConsultationDialog open={starting} onClose={() => setStarting(false)} />
    </>
  );
}
