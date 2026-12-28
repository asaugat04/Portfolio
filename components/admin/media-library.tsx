"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, type RefObject } from "react";
import { deleteImage } from "@/app/(admin)/admin/actions";
import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/lib/admin/repository";
import { ConfirmButton } from "./confirm-button";
import { runAction } from "./run-action";
import { acceptFor } from "./upload";
import { uploadImage } from "./upload-image";

function UploadButton({ onUploaded }: { onUploaded: (item: MediaItem) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={acceptFor("image")}
        className="sr-only"
        tabIndex={-1}
        aria-label="Image file"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setIsBusy(true);
          const item = await uploadImage(file);
          setIsBusy(false);
          if (item) onUploaded(item);
        }}
      />
      <Button disabled={isBusy} onClick={() => input.current?.click()}>{isBusy ? "Uploading" : "Upload an image"}</Button>
    </>
  );
}

const describe = (item: MediaItem) => `${item.width ?? "?"} by ${item.height ?? "?"}, ${Math.max(1, Math.round(item.bytes / 1024))} KB`;

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  return (
    <>
      <div className="mb-8"><UploadButton onUploaded={() => router.refresh()} /></div>
      {items.length === 0 ? (
        <p className="text-mute">No images yet. Upload one to use it on a project or a page.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="rounded-screen bg-panel p-2">
              <Image src={item.url} alt="" width={320} height={200} sizes="(min-width: 768px) 16rem, 45vw" className="aspect-[8/5] w-full rounded-key object-cover object-top" />
              <div className="px-2 pt-2">
                <p className="truncate font-semibold" title={item.name}>{item.name}</p>
                <p className="text-small text-mute">{describe(item)}</p>
                <ConfirmButton
                  label="Delete"
                  question={`Delete ${item.name}?`}
                  detail="It is removed from Cloudinary. This cannot be undone."
                  className="-ml-1 min-h-11 px-1 font-semibold text-danger underline-offset-4 hover:underline"
                  onConfirm={async () => {
                    const result = await runAction(() => deleteImage(item.id), "Image deleted");
                    if (result.ok) router.refresh();
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** A window to choose or upload an image. Open it with showModal on the ref. */
export function ImageDialog({ ref, value, media, onChoose }: { ref: RefObject<HTMLDialogElement | null>; value?: string; media: MediaItem[]; onChoose: (item: MediaItem) => void }) {
  const titleId = useId();
  const [added, setAdded] = useState<MediaItem[]>([]);
  const items = [...added, ...media.filter((item) => !added.some((extra) => extra.id === item.id))];
  const choose = (item: MediaItem) => {
    ref.current?.close();
    onChoose(item);
  };
  return (
    <dialog ref={ref} aria-labelledby={titleId} className="m-auto max-h-[85dvh] w-[min(56rem,calc(100vw-2rem))] overflow-y-auto rounded-screen bg-paper p-5 text-ink backdrop:bg-black/60 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 id={titleId} className="heading text-title">Choose an image</h2>
        <div className="flex flex-wrap gap-4">
          <UploadButton onUploaded={(item) => { setAdded((current) => [item, ...current]); choose(item); }} />
          <Button tone="plain" onClick={() => ref.current?.close()}>Close</Button>
        </div>
      </div>
      {items.length === 0 && <p className="text-mute">No images yet. Upload the first one.</p>}
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" aria-pressed={item.url === value} onClick={() => choose(item)} className="block w-full rounded-screen bg-panel p-2 text-left aria-pressed:bg-brand aria-pressed:text-on-brand">
              <Image src={item.url} alt="" width={320} height={200} className="aspect-[8/5] w-full rounded-key object-cover object-top" />
              <span className="block truncate px-1 pt-2 text-small font-semibold">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}

/** The image field in forms: what is chosen now, and a window to choose another. */
export function ImagePicker({ id, label, value, media, onChange }: { id: string; label: string; value: string; media: MediaItem[]; onChange: (url: string) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="flex flex-wrap items-center gap-5">
      {value && <Image src={value} alt="Chosen image" width={240} height={150} className="aspect-[8/5] w-48 rounded-key bg-panel object-cover object-top" />}
      <div className="flex flex-wrap items-center gap-4">
        <Button id={id} aria-label={`${value ? "Change image" : "Choose an image"}, ${label}`} tone="plain" onClick={() => dialog.current?.showModal()}>{value ? "Change image" : "Choose an image"}</Button>
        {value && <button type="button" onClick={() => onChange("")} className="min-h-11 px-2 font-semibold underline-offset-4 hover:underline">Remove</button>}
      </div>
      <ImageDialog ref={dialog} value={value} media={media} onChoose={(item) => onChange(item.url)} />
    </div>
  );
}
