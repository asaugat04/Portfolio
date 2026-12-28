"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

/** Deleting cannot be undone, so it asks once and names what goes. */
export function ConfirmButton({ label, question, detail, className, onConfirm }: {
  label: string;
  question: string;
  detail: string;
  className?: string;
  onConfirm: () => Promise<unknown>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [isBusy, setIsBusy] = useState(false);
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className ?? "min-h-11 px-2 font-semibold text-danger underline-offset-4 hover:underline"}>
        {label}
      </button>
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-screen bg-panel p-6 text-ink backdrop:bg-black/60 sm:p-8">
        <h2 id={titleId} className="heading text-lead">{question}</h2>
        <p className="mt-2 text-mute">{detail}</p>
        <div className="mt-8 flex flex-wrap gap-x-4 gap-y-5">
          <Button
            tone="danger"
            disabled={isBusy}
            onClick={async () => {
              setIsBusy(true);
              await onConfirm();
              setIsBusy(false);
              dialog.current?.close();
            }}
          >
            {label}
          </Button>
          <Button tone="plain" onClick={() => dialog.current?.close()}>Keep it</Button>
        </div>
      </dialog>
    </>
  );
}
