"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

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
import { DrInlineError } from "@/features/dr-clinic/components/dr-ui";
import { errorMessage, num } from "@/features/dr-clinic/lib/dr-format";

import { useAdjustDrStock } from "../hooks/use-dr-medicines";
import type { DrBatch } from "../types";

export function DrStockAdjustDialog({
  batch,
  type,
  medicineName,
  onClose,
}: {
  batch: DrBatch | null;
  type: "add" | "deduct";
  medicineName: string;
  onClose: () => void;
}) {
  const adjust = useAdjustDrStock();
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    if (batch) {
      setQty(1);
      setError("");
    }
  }, [batch]);

  async function submit() {
    if (!batch || qty <= 0) return setError("Enter a quantity.");
    if (type === "deduct" && qty > batch.quantity) return setError(`Only ${batch.quantity} in stock.`);
    try {
      await adjust.mutateAsync({ batchId: batch.id, type, quantity: qty });
      onClose();
    } catch (err) {
      setError(errorMessage(err, "Unable to update stock."));
    }
  }

  return (
    <Dialog open={Boolean(batch)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{type === "add" ? "Add stock" : "Remove stock"}</DialogTitle>
          <DialogDescription>
            {medicineName} · batch {batch?.batch_no || "—"} · {batch?.quantity ?? 0} in stock
            {type === "deduct" ? ". Use for damaged or expired units." : ""}
          </DialogDescription>
        </DialogHeader>
        <Input type="number" min={1} value={qty} autoFocus onChange={(e) => setQty(Math.floor(num(e.target.value)))} />
        <DrInlineError message={error} />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={submit} disabled={adjust.isPending} variant={type === "deduct" ? "destructive" : "default"}>
            {adjust.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {type === "add" ? "Add" : "Remove"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
