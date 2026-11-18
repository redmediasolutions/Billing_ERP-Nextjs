"use client";

import { useMemo, useState } from "react";
import { ClipboardList, Edit3, Plus, Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DrErrorBox, DrInlineError, DrLoading, DrPageHeader, DrSearch } from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, matches, rupees } from "@/features/dr-clinic/lib/dr-format";

import { DrServiceFormSheet } from "../addform/dr-service-form-sheet";
import { useDeleteDrService, useDrServices } from "../hooks/use-dr-services";
import type { DrService } from "../types";

export function DrServicesDashboard() {
  const { data: services = [], isLoading, error } = useDrServices();
  const remove = useDeleteDrService();
  const [search, setSearch] = useState("");
  const [sheet, setSheet] = useState<{ open: boolean; service: DrService | null }>({ open: false, service: null });
  const [deleting, setDeleting] = useState<DrService | null>(null);
  const [actionError, setActionError] = useState("");

  const rows = useMemo(() => services.filter((s) => matches(search, [s.name, s.description])), [services, search]);

  return (
    <>
      <DrPageHeader
        title="Services"
        description="Consultation, procedure and treatment price list."
        actions={
          <Button className="gap-2" onClick={() => setSheet({ open: true, service: null })}>
            <Plus className="h-4 w-4" /> Add service
          </Button>
        }
      />
      <DrSearch value={search} onChange={setSearch} placeholder="Search services..." />
      <DrInlineError message={actionError} />
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading services..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load services." />
          ) : rows.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No services" description="Add consultations and procedures with their prices." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <p className="font-medium">{s.name}</p>
                      {s.description ? <p className="text-xs text-muted-foreground">{s.description}</p> : null}
                    </TableCell>
                    <TableCell className="text-right font-semibold">{rupees(s.cost)}</TableCell>
                    <TableCell className="space-x-1 text-right">
                      <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => setSheet({ open: true, service: s })}><Edit3 className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={() => setDeleting(s)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrServiceFormSheet open={sheet.open} service={sheet.service} onClose={() => setSheet({ open: false, service: null })} />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete service?"
        description={`${deleting?.name || ""} will be removed from the price list. Old bills keep their items.`}
        pending={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            setActionError("");
            await remove.mutateAsync(deleting.id);
          } catch (err) {
            setActionError(errorMessage(err, "Unable to delete service."));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
