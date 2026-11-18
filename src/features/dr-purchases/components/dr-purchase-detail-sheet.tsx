"use client";

import { useEffect, useRef, useState } from "react";
import { Edit3, FileUp, Loader2, Paperclip, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet } from "@/components/ui/sheet";
import { ResizableSheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/resizable-sheet-content";
import { DrErrorBox, DrField, DrInlineError, DrLoading, DrSectionTitle, DrSelect, DrStatusBadge } from "@/features/dr-clinic/components/dr-ui";
import { drClinicService } from "@/features/dr-clinic/services/dr-clinic.service";
import { errorMessage, formatDate, num, rupees, titleCase, todayInput } from "@/features/dr-clinic/lib/dr-format";

import { useDrPurchase, useDrPurchaseAttachment, useDrPurchasePayment } from "../hooks/use-dr-purchases";
import { DR_PURCHASE_PAY_METHODS, type DrPurchase, type DrPurchasePaymentInput } from "../types";

export function DrPurchaseDetailSheet({
  id,
  onClose,
  onEdit,
}: {
  id: number | null;
  onClose: () => void;
  onEdit: (p: DrPurchase) => void;
}) {
  const { data, isLoading, error } = useDrPurchase(id);
  const pay = useDrPurchasePayment();
  const attach = useDrPurchaseAttachment();
  const fileRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<DrPurchasePaymentInput>({ amount: 0, payment_method: "upi", payment_date: todayInput(), reference_number: "", remarks: "" });
  const [msg, setMsg] = useState("");

  const balance = num(data?.purchase.balance_amount);
  useEffect(() => {
    setForm((f) => ({ ...f, amount: balance, payment_date: todayInput(), reference_number: "", remarks: "" }));
    setMsg("");
  }, [id, balance]);

  async function run(fn: () => Promise<unknown>, fallback: string) {
    try {
      setMsg("");
      await fn();
      return true;
    } catch (err) {
      setMsg(errorMessage(err, fallback));
      return false;
    }
  }

  return (
    <Sheet open={Boolean(id)} onOpenChange={(v) => !v && onClose()}>
      <ResizableSheetContent defaultWidth={580} storageKey="dr-purchase-detail" className="flex w-full flex-col gap-0 p-0">
        <SheetHeader className="border-b border-border p-6 pb-4">
          <SheetTitle>{data?.purchase.invoice_number || (id ? `Purchase #${id}` : "Purchase")}</SheetTitle>
          <SheetDescription>{data?.purchase.supplier_name || ""}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {isLoading ? (
            <DrLoading />
          ) : error || !data ? (
            <DrErrorBox error={error} />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 text-sm">
                  <p>Purchased {formatDate(data.purchase.purchase_date)}{data.purchase.due_date ? ` · due ${formatDate(data.purchase.due_date)}` : ""}</p>
                  {data.purchase.notes ? <p className="text-muted-foreground">{data.purchase.notes}</p> : null}
                </div>
                <div className="flex items-center gap-2">
                  <DrStatusBadge status={data.purchase.status} />
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => onEdit(data.purchase)}><Edit3 className="h-3.5 w-3.5" /> Edit</Button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  ["Total", rupees(data.purchase.total_amount)],
                  ["Paid", rupees(data.purchase.paid_amount)],
                  ["Balance", rupees(balance)],
                ].map(([l, v]) => (
                  <div key={l} className="rounded-lg border border-border p-3">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</p>
                    <p className={`text-sm font-semibold ${l === "Balance" && balance > 0 ? "text-destructive" : ""}`}>{v}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <DrSectionTitle>Payments</DrSectionTitle>
                {data.payments.length === 0 ? <p className="text-sm text-muted-foreground">No payments yet.</p> : null}
                {data.payments.map((p) => (
                  <div key={p.id} className="flex items-start justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium">{p.payment_method === "upi" ? "UPI" : titleCase(p.payment_method)}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(p.payment_date)}{p.reference_number ? ` · ${p.reference_number}` : ""}{p.remarks ? ` · ${p.remarks}` : ""}</p>
                    </div>
                    <p className="font-semibold">{rupees(p.amount)}</p>
                  </div>
                ))}

                {balance > 0 ? (
                  <div className="space-y-3 rounded-lg border border-dashed border-border p-3">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <DrField label="Amount">
                        <Input type="number" min={0} step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: num(e.target.value) })} />
                      </DrField>
                      <DrField label="Method">
                        <DrSelect value={form.payment_method} onChange={(v) => setForm({ ...form, payment_method: v })} options={DR_PURCHASE_PAY_METHODS.map((m) => ({ value: m, label: m === "upi" ? "UPI" : titleCase(m) }))} />
                      </DrField>
                      <DrField label="Date">
                        <Input type="date" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} />
                      </DrField>
                    </div>
                    <div className="flex gap-2">
                      <Input placeholder="Reference / UTR" value={form.reference_number} onChange={(e) => setForm({ ...form, reference_number: e.target.value })} />
                      <Button
                        disabled={pay.isPending}
                        onClick={() => {
                          if (form.amount <= 0 || form.amount > balance + 0.001) return setMsg(`Enter an amount up to ${rupees(balance)}.`);
                          void run(() => pay.mutateAsync({ id: data.purchase.id, input: form }), "Unable to record payment.");
                        }}
                      >
                        {pay.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Pay
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="space-y-3">
                <DrSectionTitle icon={Paperclip}>Invoice photos / files</DrSectionTitle>
                {data.attachments.length === 0 ? <p className="text-sm text-muted-foreground">No files.</p> : null}
                {data.attachments.map((a) => (
                  <div key={a.id} className="flex items-center justify-between gap-3 text-sm">
                    <button type="button" className="min-w-0 truncate text-left text-primary hover:underline" onClick={() => run(() => drClinicService.openFile(a.file_url), "Unable to open file.")}>
                      {a.file_name || a.file_url.split("/").pop()}
                    </button>
                    <Button variant="ghost" size="icon-sm" aria-label="Delete file" onClick={() => run(() => attach.mutateAsync({ removeId: a.id }), "Unable to delete file.")}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void run(() => attach.mutateAsync({ id: data.purchase.id, file }), "Upload failed.");
                  }}
                />
                <Button variant="outline" size="sm" className="gap-1.5" disabled={attach.isPending} onClick={() => fileRef.current?.click()}>
                  {attach.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
                  Upload file
                </Button>
              </div>
              <DrInlineError message={msg} />
            </>
          )}
        </div>
      </ResizableSheetContent>
    </Sheet>
  );
}
