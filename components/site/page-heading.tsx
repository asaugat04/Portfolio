import clsx from "clsx";
import type { ReactNode } from "react";
import { Stars } from "./stars";

/** `isSentence` gives a title of many words, like a post's, wider lines. */
export function PageHeading({ title, isSentence, children }: { title: string; isSentence?: boolean; children?: ReactNode }) {
  return (
    <div className="relative isolate overflow-clip bg-field text-on-field">
      <Stars few />
      <div className="shell pt-10 pb-12 md:pt-20 md:pb-20">
        <h1 className={clsx("display text-display", isSentence ? "max-w-[20ch]" : "max-w-[16ch]")}>{title}</h1>
        {children && <div className="mt-6 max-w-[58ch] text-lead">{children}</div>}
      </div>
    </div>
  );
}
