"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { replaceResume } from "@/app/(admin)/admin/actions";
import { Button } from "@/components/ui/button";
import { uploadLimits } from "@/config/limits";
import { runAction } from "./run-action";
import { acceptFor, uploadFile } from "./upload";

export function ResumeUpload({ hasFile }: { hasFile: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={acceptFor("document")}
        className="sr-only"
        tabIndex={-1}
        aria-label="Resume PDF"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setIsBusy(true);
          try {
            const publicId = await uploadFile("document", file);
            await runAction(() => replaceResume({ publicId }), "Resume replaced");
            router.refresh();
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "The upload failed. Try again.");
          } finally {
            setIsBusy(false);
          }
        }}
      />
      <Button disabled={isBusy} onClick={() => input.current?.click()}>{isBusy ? "Uploading" : hasFile ? "Replace the PDF" : "Upload a PDF"}</Button>
      <p className="mt-4 text-small text-mute">PDF, up to {uploadLimits.document.maxBytes / 1024 / 1024} MB. The download address stays the same.</p>
    </>
  );
}
