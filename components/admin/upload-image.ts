"use client";

import { toast } from "sonner";
import { registerImage } from "@/app/(admin)/admin/actions";
import type { MediaItem } from "@/lib/admin/repository";
import { runAction } from "./run-action";
import { uploadFile } from "./upload";

/** Uploads one image and adds it to the media library. Says what went wrong and returns null if it fails. */
export async function uploadImage(file: File): Promise<MediaItem | null> {
  try {
    const publicId = await uploadFile("image", file);
    const result = await runAction(() => registerImage({ publicId, name: file.name }), "Image uploaded");
    return result.ok ? result.data : null;
  } catch (error) {
    toast.error(error instanceof Error ? error.message : "The upload failed. Try again.");
    return null;
  }
}
