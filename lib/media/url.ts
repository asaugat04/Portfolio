import { imageHosts } from "@/config/security";

export const isLibraryImage = (src: string) => URL.canParse(src) && (imageHosts as readonly string[]).includes(new URL(src).hostname);

/** Asks Cloudinary for a resized or lighter copy of an uploaded image. */
export const imageVariant = (url: string, change: string) => url.replace("/image/upload/", `/image/upload/${change}/`);
