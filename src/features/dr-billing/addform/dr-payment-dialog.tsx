"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DrInlineError, DrSelect } from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, num, rupees, titleCase } from "@/features/dr-clinic/lib/dr-format";

import { useDrBillPayment } from "../hooks/use-dr-billing";
import { DR_CARD_CHARGE_PERCENT, DR_PAYMENT_METHODS, type DrPaymentMethod } from "../types";

type Row = { method: DrPaymentMethod; amount: number; ref: string };

/** Collect one or more payments (split cash/UPI/card) against a bill. */
export function DrPaymentDialog({
  open,
  billId,
  finalAmount,
  balance,
  onClose,
}: {
  open: boolean;
  billId: number;
  finalAmount: number;
  balance: number;
  onClose: () => void;
}) {
  const pay = useDrBillPayment();
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setRows([{ method: "cash", amount: balance, ref: "" }]);
      setError("");
    }
  }, [open, balance]);

  const total = rows.reduce((s, r) => s + num(r.amount), 0);
  const cardCharge = rows
    .filter((r) => r.method === "card")
    .reduce((s, r) => s + (num(r.amount) * DR_CARD_CHARGE_PERCENT) / 100, 0);

  const update = (i: number, patch: Partial<Row>) =>
    setRows((prev) => prev.map((r, n) => (n === i ? { ...r, ...patch } : r)));

  async function submit() {
    setError("");
    if (rows.some((r) => num(r.amount) <= 0)) return setError("Every payment needs an amount.");
    if (total > balance + 0.001) return setError(`Payment is more than the balance (${rupees(balance)}).`);
    try {
      await pay.mutateAsync({
        id: billId,
        total: finalAmount,
        payments: rows.map((r) => ({
          method: r.method,
          amount: num(r.amount),
          reference_no: r.ref.trim() || null,
          payment_date: null,
        })),
      });
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Unable to record payment."));
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Collect payment</DialogTitle>
          <DialogDescription>
            Balance {rupees(balance)}. Card payments add a {DR_CARD_CHARGE_PERCENT}% charge.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {rows.map((r, i) => (
            <div key={i} className="grid grid-cols-[110px_1fr_1fr_auto] items-center gap-2">
              <DrSelect
                value={r.method}
                onChange={(v) => update(i, { method: v as DrPaymentMethod })}
                options={DR_PAYMENT_METHODS.map((m) => ({ value: m, label: m === "upi" ? "UPI" : titleCase(m) }))}
              />
              <Input type="number" min={0} step="0.01" value={r.amount} onChange={(e) => update(i, { amount: num(e.target.value) })} />
              <Input placeholder="Ref (optional)" value={r.ref} onChange={(e) => update(i, { ref: e.target.value })} />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={rows.length === 1}
                onClick={() => setRows((prev) => prev.filter((_, n) => n !== i))}
                aria-label="Remove payment"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={() => setRows((prev) => [...prev, { method: "upi", amount: Math.max(balance - total, 0), ref: "" }])}
          >
            <Plus className="h-3.5 w-3.5" /> Split payment
          </Button>

          <div className="space-y-1 rounded-lg bg-muted/50 p-3 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Paying now</span><span className="font-semibold">{rupees(total)}</span></div>
            {cardCharge > 0 ? (
              <div className="flex justify-between"><span className="text-muted-foreground">Card charge (collect extra)</span><span>{rupees(cardCharge)}</span></div>
            ) : null}
            <div className="flex justify-between"><span className="text-muted-foreground">Balance after</span><span>{rupees(Math.max(balance - total, 0))}</span></div>
          </div>
          <DrInlineError message={error} />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pay.isPending}>Cancel</Button>
          <Button onClick={submit} disabled={pay.isPending}>
            {pay.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Record payment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
