/**
 * Lightweight Cloudinary URL helpers for Noel & Co. video invitations.
 * Stores only URLs in MongoDB Atlas while Cloudinary serves and optimizes media.
 */

export function isCloudinaryVideoUrl(url) {
  if (typeof url !== "string" || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      parsed.hostname.endsWith("cloudinary.com") &&
      parsed.pathname.includes("/video/upload/")
    );
  } catch {
    return false;
  }
}

/**
 * Generates an instant JPG poster thumbnail from a Cloudinary video URL.
 */
export function getCloudinaryVideoThumbnail(videoUrl) {
  if (!isCloudinaryVideoUrl(videoUrl)) return "";
  const trimmed = videoUrl.trim();
  return trimmed
    .replace("/video/upload/", "/video/upload/so_1,f_jpg,q_auto/")
    .replace(/\.(mp4|mov|webm|m4v)(\?.*)?$/i, ".jpg$2");
}

/**
 * Adds Cloudinary's fl_attachment flag so clicking Download saves the .mp4 directly.
 */
export function getCloudinaryDownloadUrl(videoUrl) {
  if (!isCloudinaryVideoUrl(videoUrl)) return String(videoUrl || "").trim();
  const trimmed = videoUrl.trim();
  if (trimmed.includes("/fl_attachment/")) return trimmed;
  return trimmed.replace("/video/upload/", "/video/upload/fl_attachment/");
}
