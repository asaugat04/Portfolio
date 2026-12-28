import type { ReactNode } from "react";
import { Stars } from "./stars";

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="relative isolate overflow-clip bg-field text-on-field">
      <Stars few />
      <div className="shell pt-10 pb-12 md:pt-20 md:pb-20">
        <h1 className="display max-w-[16ch] text-display">{title}</h1>
        {children && <div className="mt-6 max-w-[58ch] text-lead">{children}</div>}
      </div>
    </div>
  );
}
