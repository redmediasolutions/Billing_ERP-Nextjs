"use client";

import { useMemo, useState } from "react";
import { Check, Phone, UserPlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { initials, matches } from "@/features/dr-clinic/lib/dr-format";
import { cn } from "@/lib/utils";

import { DrPatientFormSheet } from "../addform/dr-patient-form-sheet";
import { useDrActivePatients } from "../hooks/use-dr-patients";

/** Search-and-pick a patient, with quick registration. */
export function DrPatientPicker({
  value,
  onChange,
  disabled,
}: {
  value: number | null;
  onChange: (patientId: number | null, name?: string) => void;
  disabled?: boolean;
}) {
  const { data: patients, isLoading } = useDrActivePatients();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [registering, setRegistering] = useState(false);

  const selected = patients.find((p) => p.id === value) || null;
  const results = useMemo(
    () => patients.filter((p) => matches(search, [p.name, p.phone])).slice(0, 8),
    [patients, search]
  );

  if (selected) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-border p-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
          {initials(selected.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{selected.name}</p>
          <p className="truncate text-xs text-muted-foreground">{selected.phone || "No phone"}</p>
        </div>
        {!disabled ? (
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => onChange(null)} aria-label="Change patient">
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex gap-2">
        <Input
          value={search}
          disabled={disabled}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => {
            setSearch(e.target.value);
            setOpen(true);
          }}
          placeholder={isLoading ? "Loading patients..." : "Search patient by name or phone"}
        />
        <Button type="button" variant="outline" className="gap-1.5" onClick={() => setRegistering(true)} disabled={disabled}>
          <UserPlus className="h-4 w-4" /> New
        </Button>
      </div>

      {open && results.length > 0 ? (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
          {results.map((p) => (
            <button
              key={p.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(p.id, p.name);
                setSearch("");
                setOpen(false);
              }}
              className={cn("flex w-full items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted")}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                {initials(p.name)}
              </span>
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              {p.phone ? (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="h-3 w-3" /> {p.phone}
                </span>
              ) : null}
              {value === p.id ? <Check className="h-4 w-4 text-primary" /> : null}
            </button>
          ))}
        </div>
      ) : null}
      {open && search && results.length === 0 && !isLoading ? (
        <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-popover p-3 text-xs text-muted-foreground shadow-lg">
          No patient found. Use “New” to register.
        </div>
      ) : null}

      <DrPatientFormSheet
        open={registering}
        patient={null}
        initialName={search}
        onClose={() => setRegistering(false)}
        onSaved={(id) => {
          if (id) onChange(id);
          setSearch("");
        }}
      />
    </div>
  );
}
