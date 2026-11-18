import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrAppointmentsDashboard } from "@/features/dr-appointments/components/dr-appointments-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrAppointmentsDashboard />
      </DrPage>
    </Suspense>
  );
}
