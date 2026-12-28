"use client";

import { useTransition } from "react";
import { refreshBlog } from "@/app/(admin)/admin/actions";
import { Button } from "@/components/ui/button";
import { runAction } from "./run-action";

export function RefreshBlogButton() {
  const [isPending, startTransition] = useTransition();
  return (
    <Button tone="plain" disabled={isPending} onClick={() => startTransition(async () => void (await runAction(() => refreshBlog(null), "New posts will show on the next visit")))}>
      {isPending ? "Checking" : "Check for new posts"}
    </Button>
  );
}
