"use client";

import { prepareUpload } from "@/app/(admin)/admin/actions";
import { uploadLimits, type UploadKind } from "@/config/limits";

const readable = (kind: UploadKind) => uploadLimits[kind].formats.map((format) => format.toUpperCase()).join(", ");
export const acceptFor = (kind: UploadKind) => uploadLimits[kind].formats.map((format) => `.${format}`).join(",");

/** Sends a file straight to Cloudinary with a signature from the server. Returns its id, or throws a readable reason. */
export async function uploadFile(kind: UploadKind, file: File): Promise<string> {
  const { formats, maxBytes } = uploadLimits[kind];
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(formats as readonly string[]).includes(extension)) throw new Error(`Choose a ${readable(kind)} file.`);
  if (file.size > maxBytes) throw new Error(`That file is over ${maxBytes / 1024 / 1024} MB.`);

  const ticket = await prepareUpload(kind);
  if (!ticket.ok) throw new Error(ticket.message);

  const body = new FormData();
  for (const [name, value] of Object.entries(ticket.data.fields)) body.append(name, String(value));
  body.append("file", file);
  const response = await fetch(ticket.data.url, { method: "POST", body });
  if (!response.ok) throw new Error("The upload was refused. Check that the file opens on your computer, then try again.");
  return (await response.json()).public_id;
}
