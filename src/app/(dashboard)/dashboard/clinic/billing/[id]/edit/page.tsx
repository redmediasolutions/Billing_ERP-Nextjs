import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrBillForm } from "@/features/dr-billing/addform/dr-bill-form";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrBillForm billId={Number(id)} />
      </DrPage>
    </Suspense>
  );
}
