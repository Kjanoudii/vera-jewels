export function mediaUrl(key) {
  if (!key) return null;
  if (key.startsWith("http") || key.startsWith("blob:")) return key;
  if (key.startsWith("/")) return key;
  return `${process.env.NEXT_PUBLIC_MEDIA_URL}/${key}`;
}
