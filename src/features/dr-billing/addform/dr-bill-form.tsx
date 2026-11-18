"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pill, Plus, Stethoscope, Trash2, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrBackLink,
  DrErrorBox,
  DrField,
  DrInlineError,
  DrLoading,
  DrPageHeader,
  DrSelect,
} from "@/features/dr-clinic/components/dr-ui";
import {
  dateTimeInputToIso,
  errorMessage,
  formatDate,
  nowInput,
  num,
  rupees,
  toDateTimeInput,
} from "@/features/dr-clinic/lib/dr-format";
import { useDrMedicines } from "@/features/dr-medicines/hooks/use-dr-medicines";
import { DrPatientPicker } from "@/features/dr-patients/components/dr-patient-picker";
import { useDrServices } from "@/features/dr-services/hooks/use-dr-services";

import { useDrInvoice, useDrNextInvoiceNumber, useSaveDrBill } from "../hooks/use-dr-billing";
import { billTotals, toBillInput } from "../services/dr-billing.service";
import type { DrBillLine } from "../types";

let keySeq = 0;
const nextKey = () => `l${++keySeq}`;

/** Create (billId null) or edit a clinic bill. */
export function DrBillForm({ billId, patientId }: { billId: number | null; patientId?: number | null }) {
  const router = useRouter();
  const editing = Boolean(billId);
  const { data: invoice, isLoading: loadingBill, error: billError } = useDrInvoice(billId);
  const { data: nextNumber } = useDrNextInvoiceNumber(!editing);
  const { data: medicines = [] } = useDrMedicines();
  const { data: services = [] } = useDrServices();
  const save = useSaveDrBill();

  const [patient, setPatient] = useState<number | null>(patientId ?? null);
  const [billDate, setBillDate] = useState(nowInput());
  const [lines, setLines] = useState<DrBillLine[]>([]);
  const [discount, setDiscount] = useState(0);
  const [serviceId, setServiceId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  // original quantity per batch on this bill (it is given back on edit)
  const originalQty = useMemo(() => {
    const map = new Map<number, number>();
    for (const i of invoice?.items || []) {
      if (i.type === "medicine" && i.medicine_batch_id) {
        map.set(i.medicine_batch_id, (map.get(i.medicine_batch_id) || 0) + i.quantity);
      }
    }
    return map;
  }, [invoice]);

  useEffect(() => {
    if (!editing || !invoice || loaded) return;
    setPatient(invoice.bill.patient_id);
    setBillDate(toDateTimeInput(invoice.bill.bill_date));
    setDiscount(invoice.bill.discount);
    setLines(
      invoice.items.map((i) => ({
        key: nextKey(),
        type: i.type,
        ref_id: (i.type === "medicine" ? i.medicine_batch_id : i.service_id) || 0,
        name: i.name || (i.type === "medicine" ? "Medicine" : "Service"),
        detail: "",
        qty: i.quantity,
        price: i.price,
        max: i.type === "medicine" ? i.stock + (originalQty.get(i.medicine_batch_id || 0) || 0) : undefined,
      }))
    );
    setLoaded(true);
  }, [editing, invoice, loaded, originalQty]);

  const batchOptions = useMemo(
    () =>
      medicines.flatMap((m) =>
        m.batches
          .filter((b) => b.quantity + (originalQty.get(b.id) || 0) > 0)
          .map((b) => ({
            value: String(b.id),
            label: `${m.name} · ${b.batch_no || "no batch"} · exp ${formatDate(b.expiry_date)} · ${b.quantity} in stock · ${rupees(b.selling_price)}`,
            medicine: m,
            batch: b,
          }))
      ),
    [medicines, originalQty]
  );

  const totals = billTotals(lines, discount);

  function addService() {
    const s = services.find((x) => String(x.id) === serviceId);
    if (!s) return;
    setLines((prev) => [
      ...prev,
      { key: nextKey(), type: "service", ref_id: s.id, name: s.name, detail: "Service", qty: 1, price: num(s.cost) },
    ]);
    setServiceId("");
  }

  function addMedicine() {
    const opt = batchOptions.find((o) => o.value === batchId);
    if (!opt) return;
    const existing = lines.find((l) => l.type === "medicine" && l.ref_id === opt.batch.id);
    if (existing) {
      updateLine(existing.key, { qty: existing.qty + 1 });
    } else {
      setLines((prev) => [
        ...prev,
        {
          key: nextKey(),
          type: "medicine",
          ref_id: opt.batch.id,
          name: opt.medicine.name,
          detail: `Batch ${opt.batch.batch_no || "—"} · exp ${formatDate(opt.batch.expiry_date)}`,
          qty: 1,
          price: num(opt.batch.selling_price),
          max: opt.batch.quantity + (originalQty.get(opt.batch.id) || 0),
        },
      ]);
    }
    setBatchId("");
  }

  function updateLine(key: string, patch: Partial<DrBillLine>) {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  }

  async function submit() {
    setError("");
    if (!patient) return setError("Select a patient.");
    if (lines.length === 0) return setError("Add at least one service or medicine.");
    const bad = lines.find((l) => l.qty <= 0 || (l.max !== undefined && l.qty > l.max));
    if (bad) return setError(`Check the quantity of ${bad.name}${bad.max !== undefined ? ` (max ${bad.max})` : ""}.`);
    try {
      const id = await save.mutateAsync({
        id: billId,
        input: toBillInput(patient, lines, discount, dateTimeInputToIso(billDate)),
      });
      router.push(`/dashboard/clinic/billing/${id}${editing ? "" : "?pay=1"}`);
    } catch (err) {
      setError(errorMessage(err, "Unable to save bill."));
    }
  }

  if (editing && loadingBill) return <DrLoading label="Loading bill..." />;
  if (editing && billError) return <DrErrorBox error={billError} title="Unable to load bill." />;

  return (
    <>
      <DrBackLink href={editing ? `/dashboard/clinic/billing/${billId}` : "/dashboard/clinic/billing"}>
        {editing ? "Back to bill" : "Clinic billing"}
      </DrBackLink>
      <DrPageHeader
        title={editing ? `Edit ${invoice?.bill.invoice_number || "bill"}` : "New bill"}
        description={editing ? "Stock is given back and taken again for medicine changes." : `Next invoice number: ${nextNumber || "…"}`}
      />

      {editing && invoice && invoice.summary.total_paid > 0 ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
          {rupees(invoice.summary.total_paid)} is already paid on this bill. The status is recalculated after saving.
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base"><User className="h-4 w-4" /> Patient & date</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_220px]">
              <DrPatientPicker value={patient} onChange={(id) => setPatient(id)} />
              <Input type="datetime-local" value={billDate} onChange={(e) => setBillDate(e.target.value)} aria-label="Bill date" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <DrField label="Add service / procedure">
                  <div className="flex gap-2">
                    <DrSelect
                      value={serviceId}
                      onChange={setServiceId}
                      placeholder="Select service"
                      options={services.map((s) => ({ value: String(s.id), label: `${s.name} · ${rupees(s.cost)}` }))}
                    />
                    <Button type="button" variant="outline" size="icon" onClick={addService} disabled={!serviceId} aria-label="Add service">
                      <Stethoscope className="h-4 w-4" />
                    </Button>
                  </div>
                </DrField>
                <DrField label="Add medicine (batch)">
                  <div className="flex gap-2">
                    <DrSelect value={batchId} onChange={setBatchId} placeholder="Select medicine batch" options={batchOptions} />
                    <Button type="button" variant="outline" size="icon" onClick={addMedicine} disabled={!batchId} aria-label="Add medicine">
                      <Pill className="h-4 w-4" />
                    </Button>
                  </div>
                </DrField>
              </div>

              {lines.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  <Plus className="mx-auto mb-1 h-4 w-4" /> Add a service or medicine above.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead className="w-24">Qty</TableHead>
                      <TableHead className="w-32">Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lines.map((l) => (
                      <TableRow key={l.key}>
                        <TableCell>
                          <p className="font-medium">{l.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {l.type === "medicine" ? "Medicine" : "Service"}
                            {l.detail && l.type === "medicine" ? ` · ${l.detail}` : ""}
                            {l.max !== undefined ? ` · max ${l.max}` : ""}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={1}
                            max={l.max}
                            value={l.qty}
                            onChange={(e) => updateLine(l.key, { qty: Math.max(0, Math.floor(num(e.target.value))) })}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            value={l.price}
                            onChange={(e) => updateLine(l.key, { price: num(e.target.value) })}
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium">{rupees(l.qty * l.price)}</TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setLines((prev) => prev.filter((x) => x.key !== l.key))}
                            aria-label="Remove"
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
        </div>

        <Card className="h-fit lg:sticky lg:top-20">
          <CardHeader>
            <CardTitle className="text-base">Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{rupees(totals.total)}</span>
            </div>
            <DrField label="Discount (₹)">
              <Input type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(num(e.target.value))} />
            </DrField>
            <div className="flex justify-between border-t border-border pt-3 text-lg font-bold">
              <span>Total</span>
              <span>{rupees(totals.final)}</span>
            </div>
            <DrInlineError message={error} />
            <Button className="w-full" onClick={submit} disabled={save.isPending}>
              {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {editing ? "Save changes" : "Create bill"}
            </Button>
            <Button variant="outline" className="w-full" asChild>
              <Link href={editing ? `/dashboard/clinic/billing/${billId}` : "/dashboard/clinic/billing"}>Cancel</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
