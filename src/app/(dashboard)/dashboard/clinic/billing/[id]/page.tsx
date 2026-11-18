import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrInvoiceDetail } from "@/features/dr-billing/components/dr-invoice-detail";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrInvoiceDetail billId={Number(id)} />
      </DrPage>
    </Suspense>
  );
}
