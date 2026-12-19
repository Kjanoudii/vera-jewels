import { NextResponse } from "next/server";
import path from "path";
import sharp from "sharp";
import { requireAdmin } from "@/lib/auth";
import { s3, BUCKET } from "@/lib/minio";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

function randomSuffix() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function toThumbKey(key) {
  return key.replace(/\.webp$/, "_thumb.webp");
}

export async function DELETE(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { url } = await request.json();
  if (!url) return NextResponse.json({ error: "Invalid url" }, { status: 400 });

  // Legacy: file on disk
  if (url.startsWith("/uploads/")) {
    const { unlink } = await import("fs/promises");
    const filepath = path.join(process.cwd(), "public", url);
    await unlink(filepath).catch(() => {});
    return NextResponse.json({ ok: true });
  }

  // Delete full image + thumb (best-effort on both)
  const thumbUrl = url.endsWith(".webp") ? toThumbKey(url) : null;
  await Promise.all([
    s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: url })).catch(() => {}),
    thumbUrl
      ? s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: thumbUrl })).catch(() => {})
      : Promise.resolve(),
  ]);

  return NextResponse.json({ ok: true });
}

export async function POST(request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const formData = await request.formData();
  const files = formData.getAll("files");

  if (!files || files.length === 0) {
    return NextResponse.json({ error: "No files provided" }, { status: 400 });
  }

  const urls = [];

  for (const file of files) {
    const inputBuffer = Buffer.from(await file.arrayBuffer());

    // Non-image: upload as-is
    if (!file.type?.startsWith("image/")) {
      const ext = file.name.split(".").pop().toLowerCase() || "bin";
      const key = `products/${randomSuffix()}.${ext}`;
      await s3.send(new PutObjectCommand({
        Bucket: BUCKET, Key: key, Body: inputBuffer,
        ContentType: file.type || "application/octet-stream",
      }));
      urls.push(key);
      continue;
    }

    const suffix = randomSuffix();
    const fullKey  = `products/${suffix}.webp`;
    const thumbKey = `products/${suffix}_thumb.webp`;

    try {
      // Generate full (max 1600px) and thumb (400×400 cover) in parallel
      const [fullBuffer, thumbBuffer] = await Promise.all([
        sharp(inputBuffer)
          .rotate()                                      // honour EXIF orientation
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 85 })
          .toBuffer(),
        sharp(inputBuffer)
          .rotate()
          .resize({ width: 400, height: 400, fit: "cover" })
          .webp({ quality: 70 })
          .toBuffer(),
      ]);

      await Promise.all([
        s3.send(new PutObjectCommand({
          Bucket: BUCKET, Key: fullKey,  Body: fullBuffer,  ContentType: "image/webp",
        })),
        s3.send(new PutObjectCommand({
          Bucket: BUCKET, Key: thumbKey, Body: thumbBuffer, ContentType: "image/webp",
        })),
      ]);

      urls.push(fullKey);
    } catch (err) {
      console.error("Sharp processing failed:", err.message);
      // Fallback: upload original without processing
      try {
        const ext = file.name.split(".").pop().toLowerCase() || "jpg";
        const fbKey = `products/${randomSuffix()}.${ext}`;
        await s3.send(new PutObjectCommand({
          Bucket: BUCKET, Key: fbKey, Body: inputBuffer,
          ContentType: file.type || "image/jpeg",
        }));
        urls.push(fbKey);
      } catch (fbErr) {
        console.error("Fallback upload failed:", fbErr.message);
        return NextResponse.json({ error: `Upload failed: ${fbErr.message}` }, { status: 502 });
      }
    }
  }

  return NextResponse.json({ urls });
}
