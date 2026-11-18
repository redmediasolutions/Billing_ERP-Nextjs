import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrBillForm } from "@/features/dr-billing/addform/dr-bill-form";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ patient?: string }>;
}) {
  const { patient } = await searchParams;
  const patientId = Number(patient) > 0 ? Number(patient) : null;

  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrBillForm billId={null} patientId={patientId} />
      </DrPage>
    </Suspense>
  );
}
