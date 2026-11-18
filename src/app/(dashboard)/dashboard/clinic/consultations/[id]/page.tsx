import { Suspense } from "react";

import { DrPage } from "@/features/dr-clinic/components/dr-guard";
import { DrLoading } from "@/features/dr-clinic/components/dr-ui";
import { DrConsultationWorkspace } from "@/features/dr-consultations/components/dr-consultation-workspace";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <Suspense fallback={<DrLoading />}>
      <DrPage>
        <DrConsultationWorkspace consultationId={Number(id)} />
      </DrPage>
    </Suspense>
  );
}
