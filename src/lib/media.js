export function mediaUrl(key) {
  if (!key) return null;
  // Already a full URL (legacy or external) — pass through
  if (key.startsWith("http") || key.startsWith("blob:")) return key;
  // Local /uploads/ path — pass through
  if (key.startsWith("/")) return key;
  // Key only (e.g. "products/image.webp") — build full URL
  return `${process.env.NEXT_PUBLIC_MEDIA_URL}/${key}`;
}
