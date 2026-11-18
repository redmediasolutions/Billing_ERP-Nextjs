import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrMedicinesDashboard } from "@/features/dr-medicines/components/dr-medicines-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrMedicinesDashboard />
      </DrPage>
    </Suspense>
  );
}
