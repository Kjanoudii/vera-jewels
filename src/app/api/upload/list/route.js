import { requireAdmin } from "@/lib/auth";
import { s3, BUCKET, PUBLIC_URL } from "@/lib/minio";
import { ListObjectsV2Command } from "@aws-sdk/client-s3";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // ── 1. Collect all S3 keys across pages ───────────────────────────────
        const allObjects = [];
        let continuationToken;
        do {
          const result = await s3.send(
            new ListObjectsV2Command({
              Bucket: BUCKET,
              MaxKeys: 1000,
              ContinuationToken: continuationToken,
            })
          );
          for (const obj of result.Contents || []) {
            if (obj.Key && !obj.Key.endsWith("/")) allObjects.push(obj);
          }
          continuationToken = result.NextContinuationToken;
        } while (continuationToken);

        // ── 2. Build a set of thumb keys for O(1) lookup ─────────────────────
        const thumbKeys = new Set(
          allObjects
            .filter(o => o.Key.endsWith("_thumb.webp"))
            .map(o => o.Key)
        );

        // ── 3. Stream full (non-thumb) files, newest first ────────────────────
        const items = allObjects
          .filter(o => !o.Key.endsWith("_thumb.webp"))
          .map(o => {
            const candidateThumb = o.Key.replace(/\.[^.]+$/, "_thumb.webp");
            const hasThumb = thumbKeys.has(candidateThumb);
            return {
              name: o.Key.split("/").pop(),
              url: `${PUBLIC_URL}/${o.Key}`,
              thumbUrl: hasThumb
                ? `${PUBLIC_URL}/${candidateThumb}`
                : `${PUBLIC_URL}/${o.Key}`,   // fall back to full for old images
              size: o.Size ?? 0,
              createdAt: o.LastModified?.toISOString() ?? new Date(0).toISOString(),
            };
          })
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        for (const item of items) {
          controller.enqueue(encoder.encode(JSON.stringify(item) + "\n"));
        }
      } catch (err) {
        console.error("Failed to list storage:", err.message);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson" },
  });
}
