"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Archive,
  CalendarPlus,
  Edit3,
  MoreHorizontal,
  Phone,
  ReceiptText,
  Stethoscope,
  UserPlus,
  Users,
} from "lucide-react";

import { EmptyState } from "@/components/empty-state";
import { ConfirmDialog } from "@/components/confirm-dialog";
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
  DrTabs,
} from "@/features/dr-clinic/components/dr-ui";
import {
  ageFrom,
  errorMessage,
  formatDate,
  initials,
  matches,
  monthKey,
  titleCase,
  todayInput,
} from "@/features/dr-clinic/lib/dr-format";
import { useStartDrConsultation } from "@/features/dr-consultations/hooks/use-dr-consultations";

import { DrPatientFormSheet } from "../addform/dr-patient-form-sheet";
import { useArchiveDrPatient, useDrPatients } from "../hooks/use-dr-patients";
import type { DrPatient } from "../types";

export function DrPatientsDashboard() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: patients = [], isLoading, error } = useDrPatients();
  const archive = useArchiveDrPatient();
  const startConsultation = useStartDrConsultation();

  const [view, setView] = useState<"active" | "archived">("active");
  const [search, setSearch] = useState(params.get("search") || "");
  const [editing, setEditing] = useState<DrPatient | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [archiving, setArchiving] = useState<DrPatient | null>(null);
  const [actionError, setActionError] = useState("");

  const active = patients.filter((p) => !p.is_archived);
  const archived = patients.filter((p) => p.is_archived);
  const thisMonth = todayInput().slice(0, 7);

  const rows = useMemo(
    () =>
      (view === "active" ? active : archived).filter((p) =>
        matches(search, [p.name, p.phone, p.email, p.address])
      ),
    [active, archived, view, search]
  );

  async function consult(p: DrPatient) {
    try {
      setActionError("");
      const c = await startConsultation.mutateAsync({ patientId: p.id });
      router.push(`/dashboard/clinic/consultations/${c.id}`);
    } catch (err) {
      setActionError(errorMessage(err, "Unable to start consultation."));
    }
  }

  return (
    <>
      <DrPageHeader
        title="Patients"
        description="Patient records for appointments, consultations and clinic bills."
        actions={
          <Button className="gap-2" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <UserPlus className="h-4 w-4" /> Register patient
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="Active patients" value={active.length} icon={Users} />
        <DrKpiCard
          title="Visited this month"
          value={active.filter((p) => monthKey(p.last_visit) === thisMonth).length}
          icon={Stethoscope}
        />
        <DrKpiCard title="Archived" value={archived.length} icon={Archive} tone="muted" />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search name, phone, email..." />
        <DrTabs
          value={view}
          onChange={setView}
          options={[
            { value: "active", label: "Active", count: active.length },
            { value: "archived", label: "Archived", count: archived.length },
          ]}
        />
      </div>

      <DrInlineError message={actionError} />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading patients..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load patients." />
          ) : rows.length === 0 ? (
            <EmptyState
              icon={Users}
              title={search ? "No patients match your search" : view === "archived" ? "No archived patients" : "No patients yet"}
              description={search ? "Try a different name or phone number." : "Register a patient to book appointments and start consultations."}
              actionLabel={search || view === "archived" ? undefined : "Register first patient"}
              onAction={search || view === "archived" ? undefined : () => setFormOpen(true)}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[280px]">Patient</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Profile</TableHead>
                  <TableHead>Last visit</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => {
                  const age = ageFrom(p.dob);
                  return (
                    <TableRow key={p.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                            {initials(p.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-foreground">{p.name}</p>
                            <p className="truncate text-xs text-muted-foreground">#{p.id}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {p.phone ? (
                          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" /> {p.phone}
                          </span>
                        ) : (
                          <span className="text-xs italic text-muted-foreground">No phone</span>
                        )}
                        {p.email ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{p.email}</p> : null}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {[p.gender ? titleCase(p.gender) : null, age !== null ? `${age} yrs` : null].filter(Boolean).join(" · ") || "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{formatDate(p.last_visit)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label="Actions">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => { setEditing(p); setFormOpen(true); }}>
                              <Edit3 className="mr-2 h-4 w-4" /> Edit
                            </DropdownMenuItem>
                            {!p.is_archived ? (
                              <>
                                <DropdownMenuItem asChild>
                                  <Link href={`/dashboard/clinic/appointments?book=${p.id}`}>
                                    <CalendarPlus className="mr-2 h-4 w-4" /> Book appointment
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => consult(p)}>
                                  <Stethoscope className="mr-2 h-4 w-4" /> Start consultation
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                  <Link href={`/dashboard/clinic/billing/new?patient=${p.id}`}>
                                    <ReceiptText className="mr-2 h-4 w-4" /> New bill
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-destructive" onClick={() => setArchiving(p)}>
                                  <Archive className="mr-2 h-4 w-4" /> Archive
                                </DropdownMenuItem>
                              </>
                            ) : null}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrPatientFormSheet open={formOpen} patient={editing} onClose={() => setFormOpen(false)} />

      <ConfirmDialog
        open={Boolean(archiving)}
        title="Archive patient?"
        description={`${archiving?.name || ""} will be hidden from patient lists. Bills and consultations are kept.`}
        confirmLabel="Archive"
        pending={archive.isPending}
        onCancel={() => setArchiving(null)}
        onConfirm={async () => {
          if (!archiving) return;
          try {
            await archive.mutateAsync(archiving.id);
            setArchiving(null);
          } catch (err) {
            setActionError(errorMessage(err, "Unable to archive patient."));
            setArchiving(null);
          }
        }}
      />
    </>
  );
}
