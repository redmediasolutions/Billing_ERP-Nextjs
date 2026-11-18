"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { IndianRupee, Plus, ShoppingCart, Trash2, Wallet } from "lucide-react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { errorMessage, formatDate, isPast, matches, num, rupees } from "@/features/dr-clinic/lib/dr-format";

import { DrPurchaseFormSheet } from "../addform/dr-purchase-form-sheet";
import { useDeleteDrPurchase, useDrPurchases, useDrPurchaseSummary } from "../hooks/use-dr-purchases";
import type { DrPurchase } from "../types";
import { DrPurchaseDetailSheet } from "./dr-purchase-detail-sheet";

type Filter = "all" | "due" | "overdue" | "paid";

export function DrPurchasesDashboard() {
  const params = useSearchParams();
  const { data: purchases = [], isLoading, error } = useDrPurchases();
  const { data: summary } = useDrPurchaseSummary();
  const remove = useDeleteDrPurchase();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [sheet, setSheet] = useState<{ open: boolean; purchase: DrPurchase | null }>({ open: false, purchase: null });
  const [viewing, setViewing] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<DrPurchase | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    const open = Number(params.get("open"));
    if (open > 0) setViewing(open);
  }, [params]);

  const overdue = (p: DrPurchase) => p.status !== "paid" && Boolean(p.due_date) && isPast(p.due_date);
  const test = (f: Filter, p: DrPurchase) =>
    f === "all" || (f === "due" && p.status !== "paid") || (f === "overdue" && overdue(p)) || (f === "paid" && p.status === "paid");

  const rows = useMemo(
    () => purchases.filter((p) => test(filter, p) && matches(search, [p.invoice_number, p.supplier_name, p.notes])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [purchases, filter, search]
  );

  return (
    <>
      <DrPageHeader
        title="Purchases"
        description="Supplier invoices, payments and dues."
        actions={
          <Button className="gap-2" onClick={() => setSheet({ open: true, purchase: null })}>
            <Plus className="h-4 w-4" /> Record purchase
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <DrKpiCard title="Purchased" value={rupees(summary?.total_amount)} hint={`${summary?.total_purchases ?? 0} invoices`} icon={ShoppingCart} />
        <DrKpiCard title="Paid" value={rupees(summary?.total_paid)} icon={Wallet} tone="green" />
        <DrKpiCard title="Due" value={rupees(summary?.total_due)} icon={IndianRupee} tone={num(summary?.total_due) > 0 ? "red" : "muted"} />
      </div>

      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DrSearch value={search} onChange={setSearch} placeholder="Search invoice no. or supplier..." />
        <DrTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "due", label: "Due" },
            { value: "overdue", label: "Overdue", count: purchases.filter(overdue).length },
            { value: "paid", label: "Paid" },
          ]}
        />
      </div>
      <DrInlineError message={actionError} />

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <DrLoading label="Loading purchases..." />
          ) : error ? (
            <DrErrorBox error={error} title="Unable to load purchases." />
          ) : rows.length === 0 ? (
            <EmptyState icon={ShoppingCart} title="No purchases" description="Record supplier invoices to track what is due." />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Date / due</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((p) => (
                  <TableRow key={p.id} className="cursor-pointer" onClick={() => setViewing(p.id)}>
                    <TableCell className="font-medium text-primary">{p.invoice_number || `#${p.id}`}</TableCell>
                    <TableCell>{p.supplier_name || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(p.purchase_date)}
                      {p.due_date ? <p className={`text-xs ${overdue(p) ? "text-destructive" : ""}`}>due {formatDate(p.due_date)}</p> : null}
                    </TableCell>
                    <TableCell><DrStatusBadge status={overdue(p) ? "unpaid" : p.status} label={overdue(p) ? "Overdue" : undefined} /></TableCell>
                    <TableCell className="text-right">{rupees(p.total_amount)}</TableCell>
                    <TableCell className="text-right font-semibold">{rupees(p.balance_amount)}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleting(p);
                        }}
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

      <DrPurchaseFormSheet
        open={sheet.open}
        purchase={sheet.purchase}
        onClose={() => setSheet({ open: false, purchase: null })}
        onCreated={(id) => setViewing(id)}
      />
      <DrPurchaseDetailSheet
        id={viewing}
        onClose={() => setViewing(null)}
        onEdit={(p) => {
          setViewing(null);
          setSheet({ open: true, purchase: p });
        }}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete purchase?"
        description={`${deleting?.invoice_number || "This purchase"} and its payments will be deleted.`}
        pending={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={async () => {
          if (!deleting) return;
          try {
            setActionError("");
            await remove.mutateAsync(deleting.id);
          } catch (err) {
            setActionError(errorMessage(err, "Unable to delete purchase."));
          }
          setDeleting(null);
        }}
      />
    </>
  );
}
