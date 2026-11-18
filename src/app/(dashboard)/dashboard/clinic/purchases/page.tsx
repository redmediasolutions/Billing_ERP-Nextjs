import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrPurchasesDashboard } from "@/features/dr-purchases/components/dr-purchases-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrPurchasesDashboard />
      </DrPage>
    </Suspense>
  );
}
