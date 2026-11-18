import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrExpensesDashboard } from "@/features/dr-expenses/components/dr-expenses-dashboard";

export default function Page() {
  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrExpensesDashboard />
      </DrPage>
    </Suspense>
  );
}
