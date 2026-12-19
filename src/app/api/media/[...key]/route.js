import { s3, BUCKET } from "@/lib/minio";
import { GetObjectCommand } from "@aws-sdk/client-s3";

export async function GET(request, { params }) {
  const { key: keyParts } = await params;
  const key = keyParts.join("/");

  try {
    const result = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: key }));
    const body = result.Body;
    const contentType = result.ContentType || "application/octet-stream";

    return new Response(body, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
