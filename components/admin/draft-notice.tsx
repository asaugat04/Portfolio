"use client";

import { useEffect, useState } from "react";
import { useWatch, type Control } from "react-hook-form";
import type { Inputs } from "./record-form";

type Draft = { at: number; inputs: Inputs };

function readDraft(key: string): Draft | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

const time = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

/** Copies unsaved text to this browser while you type, and offers it back on the next visit. */
export function DraftNotice({ storageKey, control, isDirty, saved, onRestore }: {
  storageKey: string;
  control: Control<Inputs>;
  isDirty: boolean;
  saved: Inputs;
  onRestore: (inputs: Inputs) => void;
}) {
  const inputs = useWatch({ control }) as Inputs;
  const [found, setFound] = useState<Draft | null>(null);

  useEffect(() => {
    const draft = readDraft(storageKey);
    const isNews = draft && Object.keys(saved).some((name) => name in draft.inputs && draft.inputs[name] !== saved[name]);
    const timer = setTimeout(() => setFound(isNews ? draft : null));
    return () => clearTimeout(timer);
  }, [storageKey, saved]);

  useEffect(() => {
    // The older text is safe until you decide about it.
    if (!isDirty || found) return;
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ at: Date.now(), inputs } satisfies Draft));
      } catch {
        // Storage can be full or blocked. The form itself still works.
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [storageKey, inputs, isDirty, found]);

  if (!found) return null;
  return (
    <div role="status" className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-1 rounded-key bg-panel px-5 py-3">
      <p className="mr-auto">You have text from {time.format(found.at)} that was never saved.</p>
      <button type="button" className="min-h-11 font-semibold underline underline-offset-4" onClick={() => { onRestore(found.inputs); setFound(null); }}>Bring it back</button>
      <button type="button" className="min-h-11 font-semibold underline-offset-4 hover:underline" onClick={() => { localStorage.removeItem(storageKey); setFound(null); }}>Discard it</button>
    </div>
  );
}
