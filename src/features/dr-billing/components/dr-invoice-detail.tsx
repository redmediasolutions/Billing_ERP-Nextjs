"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Edit3, IndianRupee, MessageCircle, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  DrBackLink,
  DrErrorBox,
  DrInlineError,
  DrLoading,
  DrPageHeader,
  DrStatusBadge,
} from "@/features/dr-clinic/components/dr-ui";
import { useDrTenant } from "@/features/dr-clinic/hooks/use-dr-clinic";
import { errorMessage, formatDateTime, rupees, titleCase } from "@/features/dr-clinic/lib/dr-format";

import { DrPaymentDialog } from "../addform/dr-payment-dialog";
import { useDrInvoice, useSendDrInvoiceWhatsapp } from "../hooks/use-dr-billing";
import { printDrInvoice } from "../lib/dr-invoice-print";

export function DrInvoiceDetail({ billId }: { billId: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const { data, isLoading, error } = useDrInvoice(billId);
  const { data: tenant } = useDrTenant();
  const whatsapp = useSendDrInvoiceWhatsapp();
  const [paying, setPaying] = useState(false);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (params.get("pay") === "1" && data && data.summary.balance > 0) setPaying(true);
  }, [params, data]);

  if (isLoading) return <DrLoading label="Loading bill..." />;
  if (error || !data) return <DrErrorBox error={error} title="Unable to load bill." />;

  const { bill, items, payments, summary } = data;

  async function sendWhatsapp() {
    try {
      setActionError("");
      setNotice("");
      await whatsapp.mutateAsync(billId);
      setNotice("Invoice sent on WhatsApp.");
    } catch (err) {
      setActionError(errorMessage(err, "Unable to send on WhatsApp."));
    }
  }

  return (
    <>
      <DrBackLink href="/dashboard/clinic/billing">Clinic billing</DrBackLink>
      <DrPageHeader
        title={bill.invoice_number}
        description={`${bill.patient_name || "Patient"} · ${formatDateTime(bill.bill_date)}`}
        actions={
          <>
            <Button variant="outline" className="gap-2" onClick={() => printDrInvoice(data, tenant)}>
              <Printer className="h-4 w-4" /> Print
            </Button>
            <Button variant="outline" className="gap-2" onClick={sendWhatsapp} disabled={whatsapp.isPending}>
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </Button>
            <Button variant="outline" className="gap-2" asChild>
              <Link href={`/dashboard/clinic/billing/${billId}/edit`}>
                <Edit3 className="h-4 w-4" /> Edit
              </Link>
            </Button>
            {summary.balance > 0 ? (
              <Button className="gap-2" onClick={() => setPaying(true)}>
                <IndianRupee className="h-4 w-4" /> Collect payment
              </Button>
            ) : null}
          </>
        }
      />

      {notice ? <p className="text-sm font-medium text-emerald-600">{notice}</p> : null}
      <DrInlineError message={actionError} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Items</CardTitle>
            <DrStatusBadge status={bill.status} />
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((i) => (
                  <TableRow key={i.item_id}>
                    <TableCell>
                      <p className="font-medium">{i.name}</p>
                      <p className="text-xs text-muted-foreground">{titleCase(i.type)}</p>
                    </TableCell>
                    <TableCell className="text-right">{i.quantity}</TableCell>
                    <TableCell className="text-right">{rupees(i.price)}</TableCell>
                    <TableCell className="text-right font-medium">{rupees(i.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-base">Amount</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Row label="Subtotal" value={rupees(bill.total_amount)} />
              {bill.discount ? <Row label="Discount" value={`- ${rupees(bill.discount)}`} /> : null}
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                <span>Total</span><span>{rupees(bill.final_amount)}</span>
              </div>
              <Row label="Paid" value={rupees(summary.total_paid)} />
              <div className="flex justify-between font-semibold">
                <span>Balance</span>
                <span className={summary.balance > 0 ? "text-destructive" : "text-emerald-600"}>{rupees(summary.balance)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Payments</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {payments.length === 0 ? (
                <p className="text-sm text-muted-foreground">No payments yet.</p>
              ) : (
                payments.map((p, n) => (
                  <div key={n} className="flex items-start justify-between gap-3 text-sm">
                    <div>
                      <p className="font-medium">{p.method === "upi" ? "UPI" : titleCase(p.method)}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(p.payment_date)}{p.ref ? ` · ${p.ref}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{rupees(p.amount)}</p>
                      {p.extra ? <p className="text-xs text-muted-foreground">+{rupees(p.extra)} card</p> : null}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <DrPaymentDialog
        open={paying}
        billId={billId}
        finalAmount={bill.final_amount}
        balance={summary.balance}
        onClose={() => {
          setPaying(false);
          if (params.get("pay")) router.replace(`/dashboard/clinic/billing/${billId}`);
        }}
      />
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
