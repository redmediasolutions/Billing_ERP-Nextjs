import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrInvoicesDashboard } from "@/features/dr-billing/components/dr-invoices-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrInvoicesDashboard />
      </DrPage>
    </Suspense>
  );
}
