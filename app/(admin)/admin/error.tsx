"use client";

import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div>
      <h1 className="heading text-title">This screen did not load</h1>
      <p className="mt-2 mb-6 text-mute">Your content is safe. The database may be waking up, which takes a few seconds.</p>
      <Button onClick={reset}>Load it again</Button>
    </div>
  );
}
