"use client";

import type { FormEvent, ReactNode } from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import {
  ResizableSheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/resizable-sheet-content";

import { DrInlineError } from "./dr-ui";

/** Side sheet with a form, used by every clinic add/edit screen. */
export function DrFormSheet({
  open,
  title,
  description,
  onClose,
  onSubmit,
  saving,
  error,
  submitLabel = "Save",
  storageKey = "dr-sheet-width",
  width = 520,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  saving?: boolean;
  error?: string;
  submitLabel?: string;
  storageKey?: string;
  width?: number;
  children: ReactNode;
}) {
  function handle(event: FormEvent) {
    event.preventDefault();
    void onSubmit();
  }

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <ResizableSheetContent
        defaultWidth={width}
        minWidth={380}
        maxWidth={960}
        storageKey={storageKey}
        className="flex w-full flex-col gap-0 p-0"
      >
        <SheetHeader className="border-b border-border p-6 pb-4">
          <SheetTitle>{title}</SheetTitle>
          {description ? <SheetDescription>{description}</SheetDescription> : null}
        </SheetHeader>

        <form onSubmit={handle} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto p-6">{children}</div>
          <SheetFooter className="flex-row items-center justify-between gap-3 border-t border-border p-4">
            <div className="min-w-0 flex-1">
              <DrInlineError message={error} />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {submitLabel}
              </Button>
            </div>
          </SheetFooter>
        </form>
      </ResizableSheetContent>
    </Sheet>
  );
}

/** Runs a save and turns errors into a message (shared by the sheets). */
export async function runSave(
  setSaving: (v: boolean) => void,
  setError: (v: string) => void,
  fn: () => Promise<unknown>,
  fallback = "Unable to save."
) {
  try {
    setSaving(true);
    setError("");
    await fn();
    return true;
  } catch (err) {
    setError(err instanceof Error && err.message ? err.message : fallback);
    return false;
  } finally {
    setSaving(false);
  }
}
