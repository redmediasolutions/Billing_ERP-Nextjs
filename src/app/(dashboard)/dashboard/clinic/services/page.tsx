import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrServicesDashboard } from "@/features/dr-services/components/dr-services-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrServicesDashboard />
      </DrPage>
    </Suspense>
  );
}
