"use client";

import { Button } from "@/components/ui/button";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="bg-field text-on-field">
      <div className="shell band">
        <h1 className="display text-display">This page did not load</h1>
        <p className="mt-5 mb-9 max-w-[44ch] text-lead">Something failed on the server. Loading it again usually fixes it.</p>
        <Button tone="field" onClick={reset}>Load it again</Button>
      </div>
    </div>
  );
}
