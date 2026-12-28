import { getProfile } from "@/lib/content/queries";
import { privateDocumentUrl } from "@/lib/media/cloudinary";

/** One lasting address for the resume, whichever file is behind it. */
export async function GET(request: Request) {
  // The signed link below is only valid for a minute, so this always runs per request.
  void request.headers.get("accept");
  const { name, resumePublicId } = await getProfile();
  if (!resumePublicId) return new Response("No resume has been added yet.", { status: 404 });

  const file = await fetch(privateDocumentUrl(resumePublicId));
  if (!file.ok || !file.body) return new Response("The resume could not be loaded. Try again soon.", { status: 502 });

  const filename = `${name.replace(/[^A-Za-z0-9]+/g, "-")}-Resume.pdf`;
  return new Response(file.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, max-age=0, s-maxage=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
