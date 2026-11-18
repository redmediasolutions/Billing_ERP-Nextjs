"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  MoreHorizontal,
  Phone,
  Stethoscope,
  UserX,
  XCircle,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { errorMessage, formatDate, formatTime, matches } from "@/features/dr-clinic/lib/dr-format";
import { useStartDrConsultation } from "@/features/dr-consultations/hooks/use-dr-consultations";
import { useDrPatients } from "@/features/dr-patients/hooks/use-dr-patients";

import { DrAppointmentFormSheet } from "../addform/dr-appointment-form-sheet";
import {
  useArchiveDrAppointment,
  useDrAppointments,
  useDrAppointmentStatus,
} from "../hooks/use-dr-appointments";
import type { DrAppointmentView } from "../services/dr-appointments.service";
import type { DrAppointment } from "../types";

export function DrAppointmentsDashboard() {
  const router = useRouter();
  const params = useSearchParams();
  const [view, setView] = useState<DrAppointmentView>("today");
  const [search, setSearch] = useState("");
  const [booking, setBooking] = useState<{ open: boolean; patientId: number | null }>({ open: false, patientId: null });
  const [actionError, setActionError] = useState("");

  const { data: rows = [], isLoading, error } = useDrAppointments(view);
  const { data: today = [] } = useDrAppointments("today");
  const { data: upcoming = [] } = useDrAppointments("upcoming");
  const { data: patients = [] } = useDrPatients();
  const setStatus = useDrAppointmentStatus();
  const archive = useArchiveDrAppointment();
  const startConsultation = useStartDrConsultation();

  useEffect(() => {
    const book = Number(params.get("book"));
    if (params.has("book")) setBooking({ open: true, patientId: book > 0 ? book : null });
  }, [params]);

  const filtered = useMemo(
    () => rows.filter((a) => matches(search, [a.patient_name, a.phone, a.doctor_name, a.reason])),
    [rows, search]
  );

  // /appointments/upcoming has no patient_id - fall back to the name
  function patientIdOf(a: DrAppointment) {
    if (a.patient_id) return a.patient_id;
    const byName = patients.filter((p) => p.name === a.patient_name);
    return byName.length === 1 ? byName[0].id : null;
  }

  async function run(fn: () => Promise<unknown>, fallback: string) {
    try {
      setActionError("");
      await fn();
    } catch (err) {
      setActionError(errorMessage(err, fallback));
    }
  }

  async function consult(a: DrAppointment) {
    const pid = patientIdOf(a);
    if (!pid) return setActionError("Open this patient from Patients to start the consultation.");
    await run(async () => {
      const c = await startConsultation.mutateAsync({ patientId: pid, appointmentId: a.id });
      router.push(`/dashboard/clinic/consultations/${c.id}`);
    }, "Unable to start consultation.");
  }

  const pendingToday = today.filter((a) => a.status === "scheduled" || a.status === "confirmed").length;

  return (
    <>
      <DrPageHeader
        title="Appointments"
        description="Today's queue, upcoming bookings and visit status."
        actions={
          <Button className="gap-2" onClick={() => setBooking({ open: true, patientId: null })}>
            <CalendarPlus className="h-4 w-4" /> Book appointment
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="Today" value={today.length} icon={CalendarDays} />
        <DrKpiCard title="Waiting today" value={pendingToday} icon={CalendarClock} tone="amber" />
        <DrKpiCard title="Upcoming" value={upcoming.length} icon={CalendarCheck} tone="blue" />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search patient, doctor, reason..." />
        <DrTabs
          value={view}
          onChange={setView}
          options={[
            { value: "today", label: "Today" },
            { value: "upcoming", label: "Upcoming" },
            { value: "all", label: "All" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </div>

      <DrInlineError message={actionError} />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading appointments..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load appointments." />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={search ? "No appointments match" : "No appointments here"}
              description="Book an appointment for a patient to see it in the queue."
              actionLabel={view === "archived" ? undefined : "Book appointment"}
              onAction={view === "archived" ? undefined : () => setBooking({ open: true, patientId: null })}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>
                      <p className="font-medium">{formatTime(a.appointment_datetime)}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(a.appointment_datetime)}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{a.patient_name || "—"}</p>
                      {a.phone ? (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" /> {a.phone}
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{a.doctor_name || "—"}</TableCell>
                    <TableCell className="max-w-[220px] truncate text-sm text-muted-foreground">{a.reason || "—"}</TableCell>
                    <TableCell>
                      <DrStatusBadge status={a.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label="Actions">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {view === "archived" ? (
                            <DropdownMenuItem
                              onClick={() => run(() => archive.mutateAsync({ id: a.id, restore: true }), "Unable to restore.")}
                            >
                              <ArchiveRestore className="mr-2 h-4 w-4" /> Restore
                            </DropdownMenuItem>
                          ) : (
                            <>
                              <DropdownMenuItem onClick={() => consult(a)}>
                                <Stethoscope className="mr-2 h-4 w-4" /> Start consultation
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {a.status !== "confirmed" ? (
                                <DropdownMenuItem
                                  onClick={() => run(() => setStatus.mutateAsync({ id: a.id, status: "confirmed" }), "Unable to update.")}
                                >
                                  <CalendarCheck className="mr-2 h-4 w-4" /> Confirm (sends WhatsApp)
                                </DropdownMenuItem>
                              ) : null}
                              <DropdownMenuItem
                                onClick={() => run(() => setStatus.mutateAsync({ id: a.id, status: "completed" }), "Unable to update.")}
                              >
                                <CheckCircle2 className="mr-2 h-4 w-4" /> Mark completed
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => run(() => setStatus.mutateAsync({ id: a.id, status: "no_show" }), "Unable to update.")}
                              >
                                <UserX className="mr-2 h-4 w-4" /> No show
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => run(() => setStatus.mutateAsync({ id: a.id, status: "cancelled" }), "Unable to update.")}
                              >
                                <XCircle className="mr-2 h-4 w-4" /> Cancel
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => run(() => archive.mutateAsync({ id: a.id }), "Unable to archive.")}
                              >
                                <Archive className="mr-2 h-4 w-4" /> Archive
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrAppointmentFormSheet
        open={booking.open}
        patientId={booking.patientId}
        onClose={() => {
          setBooking({ open: false, patientId: null });
          if (params.has("book")) router.replace("/dashboard/clinic/appointments");
        }}
      />
    </>
  );
}
