import { auth } from "@/firebase/config";
import { ApiError } from "@/lib/api";
import { waitForAuthUser } from "@/lib/wait-for-auth";

// Anwy Med (sir's doctor-crm middleware) runs inside the ERP backend under
// /api/v1, separate from the ERP modules. Its responses are NOT the ERP
// { success, data } envelope - each route returns its own keys
// ({ success, patients: [...] }, { success, bill, items, ... }), so the ERP
// apiRequest cannot be used here.
export const DR_API = "/api/v1";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export type DrBody = { success: boolean; message?: string; code?: string };

export class DrApiError extends ApiError {
  constructor(
    message: string,
    status: number,
    public code?: string
  ) {
    super(message, status);
    this.name = "DrApiError";
  }
}

async function token() {
  const user = (await waitForAuthUser()) ?? auth.currentUser;
  if (!user) throw new DrApiError("Please sign in again.", 401);
  return user.getIdToken();
}

/** Calls an Anwy Med route and returns the whole JSON body. */
export async function drRequest<T extends object = DrBody>(
  path: string,
  options: RequestInit = {}
): Promise<T & DrBody> {
  if (!API_BASE_URL) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is missing in .env.local");
  }

  const response = await fetch(`${API_BASE_URL}${DR_API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${await token()}`,
      ...options.headers,
    },
    cache: "no-store",
  });

  const body = (await response.json().catch(() => null)) as (T & DrBody) | null;

  if (!response.ok || !body?.success) {
    throw new DrApiError(
      body?.message || "Something went wrong.",
      response.status,
      body?.code
    );
  }

  return body;
}

export const drGet = <T extends object>(path: string) => drRequest<T>(path);

export const drSend = <T extends object = DrBody>(
  method: "POST" | "PUT" | "DELETE",
  path: string,
  body?: unknown
) =>
  drRequest<T>(path, {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

/**
 * Sir's routes pass every destructured body key straight to mysql2, which
 * rejects `undefined` ("Bind parameters must not contain undefined").
 * Every optional field is therefore sent as null, never left out.
 */
export function withNulls<T extends Record<string, unknown>>(input: T) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) out[key] = null;
    else if (typeof value === "string") out[key] = value.trim() === "" ? null : value.trim();
    else out[key] = value;
  }
  return out as { [K in keyof T]: Exclude<T[K], undefined> | null };
}

/** Upload a file to S3 through a presigned PUT url from the API. */
export async function uploadToSignedUrl(uploadUrl: string, file: File) {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });
  if (!res.ok) throw new Error("File upload failed.");
}
