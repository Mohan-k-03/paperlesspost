/**
 * Lightweight Cloudinary URL & direct upload helpers for Noel & Co.
 * Raw photos and videos are stored in Cloudinary; only lightweight metadata
 * and URLs are saved in MongoDB Atlas.
 */

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB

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

/**
 * Normalizes a comma-separated tag input string into unique trimmed tags.
 */
export function parseTagInput(raw, { maxTags = 8, maxLength = 50 } = {}) {
  const seen = new Set();
  const result = [];
  for (const part of String(raw || "").split(",")) {
    const clean = part.trim().slice(0, maxLength);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= maxTags) break;
  }
  return result;
}

/**
 * Uploads an image or video File directly from browser to Cloudinary.
 * Uses signed server signature when available, falling back to unsigned preset.
 */
export async function uploadMediaToCloudinary(
  file,
  { category = "general", requestSignature } = {},
) {
  if (!file) throw new Error("Please select a photo or video file.");

  const isVideo = file.type?.startsWith("video/");
  const isImage = file.type?.startsWith("image/");
  if (!isVideo && !isImage) {
    throw new Error("Only image (.png/.jpg/.webp) and video (.mp4/.webm/.mov) files are allowed.");
  }

  const maxBytes = isVideo ? MAX_VIDEO_UPLOAD_BYTES : MAX_IMAGE_UPLOAD_BYTES;
  if (file.size > maxBytes) {
    throw new Error(
      isVideo
        ? "Video must be 100 MB or smaller."
        : "Image must be 10 MB or smaller.",
    );
  }

  const resourceType = isVideo ? "video" : "image";
  const formData = new FormData();
  formData.append("file", file);

  let cloudName = "";
  let usedSigned = false;

  if (typeof requestSignature === "function") {
    try {
      const sig = await requestSignature({ category, resourceType });
      if (sig?.cloudName && sig?.apiKey && sig?.signature && sig?.timestamp) {
        cloudName = sig.cloudName;
        formData.append("api_key", sig.apiKey);
        formData.append("timestamp", String(sig.timestamp));
        formData.append("signature", sig.signature);
        formData.append("folder", sig.folder);
        usedSigned = true;
      }
    } catch {
      // Fall through to unsigned preset if configured
    }
  }

  if (!usedSigned) {
    const unsignedCloud = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || "").trim();
    const unsignedPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || "").trim();
    if (!unsignedCloud || !unsignedPreset) {
      throw new Error(
        "Cloudinary upload is not configured yet. Add CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET to .env (or VITE_CLOUDINARY_CLOUD_NAME & VITE_CLOUDINARY_UPLOAD_PRESET).",
      );
    }
    cloudName = unsignedCloud;
    formData.append("upload_preset", unsignedPreset);
    formData.append("folder", `noel-and-co/designs/${category || "general"}`);
  }

  const uploadEndpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;
  const res = await fetch(uploadEndpoint, {
    method: "POST",
    body: formData,
  });

  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("Cloudinary returned an invalid response.");
  }

  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id || "",
    resourceType,
    posterUrl: isVideo ? getCloudinaryVideoThumbnail(data.secure_url) : "",
    bytes: data.bytes || file.size,
  };
}
