"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useWorkspace } from "@/hooks/use-workspace";
import { workspaceAllows } from "@/lib/workspace";

/**
 * Keeps clinic tenants inside the clinic modules and accounting tenants
 * inside the accounting modules. A page from the other side (bookmark,
 * typed URL, old link) redirects to the user's home instead of loading.
 */
export function WorkspaceGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { workspace, homeHref, ready } = useWorkspace();
  const allowed = workspaceAllows(workspace, pathname);

  useEffect(() => {
    if (ready && !allowed) router.replace(homeHref);
  }, [ready, allowed, homeHref, router]);

  if (!ready || !allowed) {
    return (
      <div className="flex h-48 items-center justify-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading...
      </div>
    );
  }

  return <>{children}</>;
}
