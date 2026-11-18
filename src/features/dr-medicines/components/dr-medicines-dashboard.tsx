"use client";

import { Fragment, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ChevronDown, ChevronRight, Edit3, Minus, PackagePlus, Pill, Plus, Timer } from "lucide-react";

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
import { formatDate, matches, rupees, todayInput, toDateInput } from "@/features/dr-clinic/lib/dr-format";

import { DrBatchFormSheet, DrMedicineFormSheet } from "../addform/dr-medicine-form-sheet";
import { DrStockAdjustDialog } from "../addform/dr-stock-adjust-dialog";
import { useDrMedicines } from "../hooks/use-dr-medicines";
import type { DrBatch, DrMedicine } from "../types";

const LOW_STOCK = 5;

function daysTo(date?: string | null) {
  const d = toDateInput(date);
  if (!d) return Infinity;
  return Math.round((new Date(d).getTime() - new Date(todayInput()).getTime()) / 86400000);
}

type Filter = "all" | "low" | "expiring" | "out";

export function DrMedicinesDashboard() {
  const params = useSearchParams();
  const { data: medicines = [], isLoading, error } = useDrMedicines();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState(params.get("search") || "");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [batchSheet, setBatchSheet] = useState<{ medicine: DrMedicine; batch: DrBatch | null } | null>(null);
  const [adjusting, setAdjusting] = useState<{ medicine: DrMedicine; batch: DrBatch; type: "add" | "deduct" } | null>(null);

  const isLow = (m: DrMedicine) => m.stock > 0 && m.stock <= LOW_STOCK;
  const isExpiring = (m: DrMedicine) => m.batches.some((b) => b.quantity > 0 && daysTo(b.expiry_date) <= 90);
  const test = (f: Filter, m: DrMedicine) =>
    f === "all" || (f === "low" && isLow(m)) || (f === "expiring" && isExpiring(m)) || (f === "out" && m.stock === 0);

  const rows = useMemo(
    () => medicines.filter((m) => test(filter, m) && matches(search, [m.name, m.category, m.manufacturer, ...m.batches.map((b) => b.batch_no)])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [medicines, filter, search]
  );

  const stockValue = medicines.reduce(
    (s, m) => s + m.batches.reduce((x, b) => x + b.quantity * Number(b.selling_price || 0), 0),
    0
  );

  function quickAdjust(medicine: DrMedicine, batch: DrBatch, type: "add" | "deduct") {
    setAdjusting({ medicine, batch, type });
  }

  return (
    <>
      <DrPageHeader
        title="Medicines"
        description="Clinic medicine stock by batch. Bills take stock from the batch you pick."
        actions={
          <Button className="gap-2" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> Add medicine
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <DrKpiCard title="Medicines" value={medicines.length} icon={Pill} />
        <DrKpiCard title="Stock value" value={rupees(stockValue)} hint="at selling price" icon={PackagePlus} />
        <DrKpiCard title="Low stock" value={medicines.filter(isLow).length} icon={AlertTriangle} tone="amber" />
        <DrKpiCard title="Expiring ≤ 90 days" value={medicines.filter(isExpiring).length} icon={Timer} tone="red" />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search medicine, category, batch..." />
        <DrTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "low", label: "Low stock" },
            { value: "expiring", label: "Expiring" },
            { value: "out", label: "Out of stock" },
          ]}
        />
      </div>


      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading medicines..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load medicines." />
          ) : rows.length === 0 ? (
            <EmptyState icon={Pill} title="No medicines here" description="Add a medicine and its batch to start billing it." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8" />
                  <TableHead>Medicine</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Nearest expiry</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((m) => {
                  const open = expanded === m.id;
                  return (
                    <Fragment key={m.id}>
                      <TableRow className="cursor-pointer" onClick={() => setExpanded(open ? null : m.id)}>
                        <TableCell>{open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}</TableCell>
                        <TableCell>
                          <p className="font-medium">{m.name}</p>
                          <p className="text-xs text-muted-foreground">{m.manufacturer || ""} · {m.batches.length} batch{m.batches.length === 1 ? "" : "es"}</p>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{m.category || "—"}</TableCell>
                        <TableCell className="text-sm">
                          {m.nearest_expiry ? (
                            <span className={daysTo(m.nearest_expiry) <= 90 ? "font-medium text-destructive" : ""}>{formatDate(m.nearest_expiry)}</span>
                          ) : "—"}
                        </TableCell>
                        <TableCell className="text-right text-sm">{m.price_from !== null ? rupees(m.price_from) : "—"}</TableCell>
                        <TableCell className="text-right">
                          {m.stock === 0 ? <DrStatusBadge tone="red" label="Out" /> : isLow(m) ? <DrStatusBadge tone="amber" label={String(m.stock)} /> : <span className="font-semibold">{m.stock}</span>}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setBatchSheet({ medicine: m, batch: null });
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Batch
                          </Button>
                        </TableCell>
                      </TableRow>
                      {open
                        ? m.batches.map((b) => (
                            <TableRow key={`b${b.id}`} className="bg-muted/30">
                              <TableCell />
                              <TableCell className="text-sm">Batch <span className="font-medium">{b.batch_no || "—"}</span></TableCell>
                              <TableCell className="text-xs text-muted-foreground">Buy {rupees(b.purchase_price)}</TableCell>
                              <TableCell className="text-sm">{formatDate(b.expiry_date)}</TableCell>
                              <TableCell className="text-right text-sm">{rupees(b.selling_price)}</TableCell>
                              <TableCell className="text-right font-medium">{b.quantity}</TableCell>
                              <TableCell className="space-x-1 text-right">
                                <Button variant="ghost" size="icon-sm" aria-label="Add units" onClick={() => quickAdjust(m, b, "add")}><Plus className="h-3.5 w-3.5" /></Button>
                                <Button variant="ghost" size="icon-sm" aria-label="Remove units" onClick={() => quickAdjust(m, b, "deduct")}><Minus className="h-3.5 w-3.5" /></Button>
                                <Button variant="ghost" size="icon-sm" aria-label="Edit batch" onClick={() => setBatchSheet({ medicine: m, batch: b })}><Edit3 className="h-3.5 w-3.5" /></Button>
                              </TableCell>
                            </TableRow>
                          ))
                        : null}
                      {open && m.batches.length === 0 ? (
                        <TableRow className="bg-muted/30">
                          <TableCell />
                          <TableCell colSpan={6} className="text-sm text-muted-foreground">No batches yet.</TableCell>
                        </TableRow>
                      ) : null}
                    </Fragment>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DrMedicineFormSheet open={adding} onClose={() => setAdding(false)} />
      <DrStockAdjustDialog
        batch={adjusting?.batch ?? null}
        type={adjusting?.type ?? "add"}
        medicineName={adjusting?.medicine.name ?? ""}
        onClose={() => setAdjusting(null)}
      />
      {batchSheet ? (
        <DrBatchFormSheet
          open
          medicineId={batchSheet.medicine.id}
          medicineName={batchSheet.medicine.name}
          batch={batchSheet.batch}
          onClose={() => setBatchSheet(null)}
        />
      ) : null}
    </>
  );
}
