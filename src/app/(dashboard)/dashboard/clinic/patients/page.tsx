import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrPatientsDashboard } from "@/features/dr-patients/components/dr-patients-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrPatientsDashboard />
      </DrPage>
    </Suspense>
  );
}
