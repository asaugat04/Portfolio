import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/config/env";
import { uploadLimits, type UploadKind } from "@/config/limits";

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

const folderFor = (kind: UploadKind) => `${uploadLimits.folder}/${kind}`;

/** The browser uploads straight to Cloudinary. The signature fixes the folder and the formats. */
export function signUpload(kind: UploadKind) {
  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder: folderFor(kind),
    allowed_formats: uploadLimits[kind].formats.join(","),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    fields: {
      ...params,
      api_key: env.CLOUDINARY_API_KEY,
      signature: cloudinary.utils.api_sign_request(params, env.CLOUDINARY_API_SECRET),
    },
  };
}

/** Asks Cloudinary what really arrived. What the browser claims is not trusted. */
export async function verifyUpload(kind: UploadKind, publicId: string) {
  if (!publicId.startsWith(`${folderFor(kind)}/`)) throw new Error("That file is not in the upload folder.");
  const asset = await cloudinary.api.resource(publicId, { resource_type: "image" });
  const limits = uploadLimits[kind];
  const formatOk = (limits.formats as readonly string[]).includes(asset.format);
  if (!formatOk || asset.bytes > limits.maxBytes) {
    await deleteAsset(publicId);
    throw new Error(
      formatOk ? `That file is over ${limits.maxBytes / 1024 / 1024} MB.` : "That file type is not allowed.",
    );
  }
  return {
    publicId: asset.public_id as string,
    url: asset.secure_url as string,
    format: asset.format as string,
    bytes: asset.bytes as number,
    width: (asset.width as number) ?? null,
    height: (asset.height as number) ?? null,
  };
}

export async function deleteAsset(publicId: string) {
  await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
}

/** A short-lived link that works even when the account blocks public PDF delivery. */
export function privateDocumentUrl(publicId: string) {
  return cloudinary.utils.private_download_url(publicId, "pdf", {
    resource_type: "image",
    type: "upload",
    expires_at: Math.round(Date.now() / 1000) + 60,
  });
}
