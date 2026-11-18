import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrClinicDashboard } from "@/features/dr-clinic/components/dr-clinic-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrClinicDashboard />
      </DrPage>
    </Suspense>
  );
}
