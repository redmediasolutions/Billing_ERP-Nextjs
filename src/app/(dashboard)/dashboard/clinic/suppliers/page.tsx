import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrSuppliersDashboard } from "@/features/dr-suppliers/components/dr-suppliers-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrSuppliersDashboard />
      </DrPage>
    </Suspense>
  );
}
