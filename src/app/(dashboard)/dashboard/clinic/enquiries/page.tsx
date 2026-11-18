import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrEnquiriesDashboard } from "@/features/dr-enquiries/components/dr-enquiries-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrEnquiriesDashboard />
      </DrPage>
    </Suspense>
  );
}
