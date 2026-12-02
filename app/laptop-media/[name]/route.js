import { loadPhoto } from "../../laptop-photos";

export async function GET(_request, { params }) {
  const { name } = await params;
  const photo = await loadPhoto(name);
  if (!photo) return new Response(null, { status: 404 });
  return new Response(photo.bytes, {
    headers: {
      "Content-Type": photo.type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
