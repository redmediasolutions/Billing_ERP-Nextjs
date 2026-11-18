import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrConsultationsDashboard } from "@/features/dr-consultations/components/dr-consultations-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrConsultationsDashboard />
      </DrPage>
    </Suspense>
  );
}
