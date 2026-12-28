import type { ReactNode } from "react";

export function ScreenHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-x-8 gap-y-5">
      <div>
        <h1 className="display text-title">{title}</h1>
        {description && <p className="mt-2 max-w-[60ch] text-mute">{description}</p>}
      </div>
      {action}
    </div>
  );
}
