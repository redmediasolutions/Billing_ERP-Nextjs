import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrClinicSettings } from "@/features/dr-clinic/components/dr-clinic-settings";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrClinicSettings />
      </DrPage>
    </Suspense>
  );
}
