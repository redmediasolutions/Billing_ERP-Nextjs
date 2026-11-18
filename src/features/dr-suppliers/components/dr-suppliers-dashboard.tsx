"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Archive, Edit3, MoreHorizontal, Phone, Plus, ShoppingCart, Truck } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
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
import { Sheet } from "@/components/ui/sheet";
import { ResizableSheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/resizable-sheet-content";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrErrorBox,
  DrInlineError,
  DrKpiCard,
  DrLoading,
  DrPageHeader,
  DrSearch,
  DrStatusBadge,
} from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, formatDate, matches, num, rupees } from "@/features/dr-clinic/lib/dr-format";

import { DrSupplierFormSheet } from "../addform/dr-supplier-form-sheet";
import { useArchiveDrSupplier, useDrSupplierDetail, useDrSuppliers } from "../hooks/use-dr-suppliers";
import type { DrSupplier } from "../types";

export function DrSuppliersDashboard() {
  const { data: suppliers = [], isLoading, error } = useDrSuppliers();
  const archive = useArchiveDrSupplier();
  const [search, setSearch] = useState("");
  const [sheet, setSheet] = useState<{ open: boolean; supplier: DrSupplier | null }>({ open: false, supplier: null });
  const [viewing, setViewing] = useState<number | null>(null);
  const [archiving, setArchiving] = useState<DrSupplier | null>(null);
  const [actionError, setActionError] = useState("");

  const active = suppliers.filter((s) => Number(s.is_active ?? 1) === 1);
  const rows = useMemo(
    () => active.filter((s) => matches(search, [s.name, s.phone, s.email, s.gst_number])),
    [active, search]
  );
  const outstanding = active.reduce((s, x) => s + num(x.outstanding), 0);

  return (
    <>
      <DrPageHeader
        title="Suppliers"
        description="Pharma distributors and vendors the clinic buys from."
        actions={
          <Button className="gap-2" onClick={() => setSheet({ open: true, supplier: null })}>
            <Plus className="h-4 w-4" /> Add supplier
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DrKpiCard title="Suppliers" value={active.length} icon={Truck} />
        <DrKpiCard title="Outstanding" value={rupees(outstanding)} icon={ShoppingCart} tone={outstanding > 0 ? "red" : "green"} />
      </div>
      <DrSearch value={search} onChange={setSearch} placeholder="Search name, phone, GST..." />
      <DrInlineError message={actionError} />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading suppliers..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load suppliers." />
          ) : rows.length === 0 ? (
            <EmptyState icon={Truck} title="No suppliers" description="Add a supplier to record purchases and payments." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>GST</TableHead>
                  <TableHead className="text-right">Outstanding</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>
                      <button type="button" className="text-left font-medium hover:underline" onClick={() => setViewing(s.id)}>{s.name}</button>
                      {s.address ? <p className="max-w-[280px] truncate text-xs text-muted-foreground">{s.address}</p> : null}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {s.phone ? <p className="flex items-center gap-1"><Phone className="h-3 w-3" /> {s.phone}</p> : null}
                      {s.email ? <p>{s.email}</p> : null}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{s.gst_number || "—"}</TableCell>
                    <TableCell className="text-right font-semibold">
                      <span className={num(s.outstanding) > 0 ? "text-destructive" : ""}>{rupees(s.outstanding)}</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label="Actions"><MoreHorizontal className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setViewing(s.id)}><ShoppingCart className="mr-2 h-4 w-4" /> Purchases & dues</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setSheet({ open: true, supplier: s })}><Edit3 className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => setArchiving(s)}><Archive className="mr-2 h-4 w-4" /> Archive</DropdownMenuItem>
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

      <DrSupplierFormSheet open={sheet.open} supplier={sheet.supplier} onClose={() => setSheet({ open: false, supplier: null })} />
      <SupplierDetailSheet id={viewing} onClose={() => setViewing(null)} />
      <ConfirmDialog
        open={Boolean(archiving)}
        title="Archive supplier?"
        description={`${archiving?.name || ""} will be hidden. Purchases are kept.`}
        confirmLabel="Archive"
        pending={archive.isPending}
        onCancel={() => setArchiving(null)}
        onConfirm={async () => {
          if (!archiving) return;
          try {
            setActionError("");
            await archive.mutateAsync(archiving.id);
          } catch (err) {
            setActionError(errorMessage(err, "Unable to archive supplier."));
          }
          setArchiving(null);
        }}
      />
    </>
  );
}

function SupplierDetailSheet({ id, onClose }: { id: number | null; onClose: () => void }) {
  const { data, isLoading, error } = useDrSupplierDetail(id);
  return (
    <Sheet open={Boolean(id)} onOpenChange={(v) => !v && onClose()}>
      <ResizableSheetContent defaultWidth={620} storageKey="dr-supplier-detail" className="flex w-full flex-col gap-0 p-0">
        <SheetHeader className="border-b border-border p-6 pb-4">
          <SheetTitle>{data?.supplier.name || "Supplier"}</SheetTitle>
          <SheetDescription>{data?.supplier.gst_number ? `GST ${data.supplier.gst_number}` : "Purchases and dues"}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {isLoading ? (
            <DrLoading />
          ) : error || !data ? (
            <DrErrorBox error={error} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Purchases" value={String(data.summary.total_purchases)} />
                <Stat label="Amount" value={rupees(data.summary.total_purchase_amount)} />
                <Stat label="Paid" value={rupees(data.summary.total_paid)} />
                <Stat label="Due" value={rupees(data.summary.total_due)} danger={num(data.summary.total_due) > 0} />
              </div>
              {num(data.summary.overdue_amount) > 0 ? (
                <p className="text-sm text-destructive">
                  {data.summary.overdue_count} overdue · {rupees(data.summary.overdue_amount)}
                </p>
              ) : null}
              <div className="space-y-2">
                {data.purchases.length === 0 ? <p className="text-sm text-muted-foreground">No purchases.</p> : null}
                {data.purchases.map((p) => (
                  <Link
                    key={p.id}
                    href={`/dashboard/clinic/purchases?open=${p.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm hover:bg-muted/50"
                  >
                    <div>
                      <p className="font-medium">{p.invoice_number || `Purchase #${p.id}`}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(p.purchase_date)}{p.due_date ? ` · due ${formatDate(p.due_date)}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{rupees(p.total_amount)}</p>
                      <DrStatusBadge status={Number(p.is_overdue) === 1 && p.status !== "paid" ? "unpaid" : p.status} label={Number(p.is_overdue) === 1 && p.status !== "paid" ? "Overdue" : undefined} />
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </ResizableSheetContent>
    </Sheet>
  );
}

function Stat({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`text-sm font-semibold ${danger ? "text-destructive" : ""}`}>{value}</p>
    </div>
  );
}
