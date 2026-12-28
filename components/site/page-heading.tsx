import type { ReactNode } from "react";

export function PageHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="bg-field text-on-field">
      <div className="shell pt-10 pb-12 md:pt-20 md:pb-20">
        <h1 className="display max-w-[16ch] text-display">{title}</h1>
        {children && <div className="mt-6 max-w-[58ch] text-lead">{children}</div>}
      </div>
    </div>
  );
}
