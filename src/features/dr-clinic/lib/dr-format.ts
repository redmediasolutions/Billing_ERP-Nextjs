// Shared helpers for the Anwy Med clinic screens.
//
// Dates: sir's API returns DATE / DATETIME columns as UTC ISO strings
// ("2026-07-29T17:00:00.000Z"), because its MariaDB pool runs at +05:30.
// They are always shown in the clinic's time zone (Asia/Kolkata), whatever
// the browser's zone is, exactly like the Anwy Med app.
//
// Writing: DATE fields are sent as "YYYY-MM-DD" and DATETIME fields as the
// clinic wall-clock "YYYY-MM-DD HH:mm:00" (that is what the app sends).

export const CLINIC_TZ = "Asia/Kolkata";

export const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function num(value: unknown) {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function rupees(value: unknown) {
  return money.format(num(value));
}

function toDate(value?: string | Date | null) {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: CLINIC_TZ,
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  timeZone: CLINIC_TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const partsFmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: CLINIC_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function istParts(d: Date) {
  const p: Record<string, string> = {};
  for (const part of partsFmt.formatToParts(d)) p[part.type] = part.value;
  return p;
}

export function formatDate(value?: string | null) {
  const d = toDate(value);
  return d ? dateFmt.format(d) : "—";
}

export function formatTime(value?: string | null) {
  const d = toDate(value);
  return d ? timeFmt.format(d) : "";
}

export function formatDateTime(value?: string | null) {
  const d = toDate(value);
  return d ? `${dateFmt.format(d)}, ${timeFmt.format(d)}` : "—";
}

/** API value -> "YYYY-MM-DD" in clinic time (for <input type="date">) */
export function toDateInput(value?: string | null) {
  const d = toDate(value);
  if (!d) return "";
  const p = istParts(d);
  return `${p.year}-${p.month}-${p.day}`;
}

/** API value -> "YYYY-MM-DDTHH:mm" in clinic time (for datetime-local) */
export function toDateTimeInput(value?: string | null) {
  const d = toDate(value);
  if (!d) return "";
  const p = istParts(d);
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** datetime-local value -> clinic wall-clock "YYYY-MM-DD HH:mm:00" */
export function fromDateTimeInput(value: string) {
  if (!value) return null;
  const text = value.replace("T", " ");
  return text.length === 16 ? `${text}:00` : text;
}

/** datetime-local value -> ISO with the clinic offset (for bill_date) */
export function dateTimeInputToIso(value: string) {
  if (!value) return null;
  return `${value.length === 16 ? `${value}:00` : value}+05:30`;
}

export function todayInput() {
  return toDateInput(new Date().toISOString());
}

export function nowInput() {
  return toDateTimeInput(new Date().toISOString());
}

/** Next quarter hour in clinic time, as a datetime-local value */
export function nextSlotInput(minutesAhead = 15) {
  const d = new Date(Date.now() + minutesAhead * 60000);
  const p = istParts(d);
  let minute = Math.ceil(Number(p.minute) / 15) * 15;
  let hour = Number(p.hour);
  if (minute === 60) {
    minute = 0;
    hour = Math.min(hour + 1, 23);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${p.month}-${p.day}T${pad(hour)}:${pad(minute)}`;
}

export function isTodayIst(value?: string | null) {
  return Boolean(value) && toDateInput(value) === todayInput();
}

export function isPast(value?: string | null) {
  const d = toDate(value);
  return Boolean(d && d.getTime() < Date.now());
}

/** "YYYY-MM" of a value in clinic time */
export function monthKey(value?: string | null) {
  return toDateInput(value).slice(0, 7);
}

export function ageFrom(dob?: string | null) {
  const text = toDateInput(dob);
  if (!text) return null;
  const [y, m, d] = text.split("-").map(Number);
  const [ty, tm, td] = todayInput().split("-").map(Number);
  let age = ty - y;
  if (tm < m || (tm === m && td < d)) age -= 1;
  return age >= 0 && age < 150 ? age : null;
}

export function initials(name?: string | null) {
  const text = (name || "?").trim();
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return text.slice(0, 2).toUpperCase();
}

export function titleCase(value?: string | null) {
  return String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error && err.message ? err.message : fallback;
}

export function matches(search: string, values: unknown[]) {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  return values.some((v) => String(v ?? "").toLowerCase().includes(term));
}

export const toneClass = {
  green:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400",
  amber:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-400",
  blue:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-400",
  red:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-400",
  violet:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-400",
  muted: "border-border bg-muted text-muted-foreground",
} as const;

export type Tone = keyof typeof toneClass;

const STATUS_TONES: Record<string, Tone> = {
  // appointments
  scheduled: "blue",
  confirmed: "violet",
  completed: "green",
  cancelled: "red",
  no_show: "amber",
  // bills / purchases
  paid: "green",
  partial: "amber",
  unpaid: "red",
  // consultations
  draft: "amber",
  in_progress: "amber",
  // enquiries
  new: "blue",
  followup: "amber",
  converted: "green",
  closed: "muted",
  // priority
  high: "red",
  medium: "amber",
  low: "muted",
};

export function statusTone(status?: string | null): Tone {
  return STATUS_TONES[String(status || "").toLowerCase()] || "muted";
}
