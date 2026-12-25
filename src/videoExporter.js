/**
 * Browser-side animated video invitation exporter for Noel & Co.
 * Reuses the same 3-layer static asset architecture (background image +
 * optional photo cameo + percentage-positioned text zones) with a time axis.
 *
 * Uses native MediaRecorder MP4 (H.264) when available in the browser
 * (Chrome 126+, Edge, Safari), and gracefully falls back to WebM (VP9/VP8).
 */

export const VIDEO_ASPECT_PRESETS = {
  "3:4": { id: "3:4", label: "3:4 Card", width: 1080, height: 1440 },
  "9:16": { id: "9:16", label: "9:16 Reels", width: 1080, height: 1920 },
};

export function easeOutCubic(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Computes opacity and vertical slide offset for a single text zone.
 */
export function computeZoneAnimation(timeSec, index, totalZones = 1) {
  const maxStaggerSpan = Math.min(1.6, Math.max(0.4, (totalZones - 1) * 0.28));
  const step = totalZones > 1 ? maxStaggerSpan / (totalZones - 1) : 0;
  const startSec = 0.28 + index * step;
  const animDuration = 0.65;
  const progress = easeOutCubic((timeSec - startSec) / animDuration);
  return {
    opacity: progress,
    offsetYRatio: (1 - progress) * 0.025, // slides up ~2.5% of card height
  };
}

export function getSupportedVideoCandidates() {
  if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) {
    return [{ mimeType: "", ext: "webm", isNativeMp4: false }];
  }

  const allCandidates = [
    { mimeType: "video/mp4;codecs=avc1.42E01E", ext: "mp4", isNativeMp4: true },
    { mimeType: "video/mp4;codecs=avc1", ext: "mp4", isNativeMp4: true },
    { mimeType: "video/mp4", ext: "mp4", isNativeMp4: true },
    { mimeType: "video/webm;codecs=vp9", ext: "webm", isNativeMp4: false },
    { mimeType: "video/webm;codecs=vp8", ext: "webm", isNativeMp4: false },
    { mimeType: "video/webm", ext: "webm", isNativeMp4: false },
  ];

  const supported = allCandidates.filter((c) =>
    MediaRecorder.isTypeSupported(c.mimeType),
  );
  supported.push({ mimeType: "", ext: "webm", isNativeMp4: false });
  return supported;
}

export function getBestSupportedVideoMime() {
  return getSupportedVideoCandidates()[0];
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error("Missing image source"));
      return;
    }
    const img = new Image();
    const isInlineOrLocalBlob =
      src.startsWith("data:") || src.startsWith("blob:");
    if (!isInlineOrLocalBlob) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawWrappedText(
  ctx,
  text,
  centerX,
  centerY,
  maxWidthPx,
  lineHeightPx,
) {
  const rawLines = String(text || "").split("\n");
  const wrappedLines = [];

  for (const rawLine of rawLines) {
    const words = rawLine.split(" ");
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidthPx && current) {
        wrappedLines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) wrappedLines.push(current);
  }

  const totalHeight = wrappedLines.length * lineHeightPx;
  let startY = centerY - totalHeight / 2 + lineHeightPx / 2;
  for (const line of wrappedLines) {
    ctx.fillText(line, centerX, startY);
    startY += lineHeightPx;
  }
}

function drawCoverImage(ctx, img, x, y, w, h, zoom = 1) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawW = h * imgRatio;
  } else {
    drawH = w / imgRatio;
  }
  drawW *= zoom;
  drawH *= zoom;
  const offsetX = x + (w - drawW) / 2;
  const offsetY = y + (h - drawH) / 2;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  // Keep URL alive long enough for Chrome/Edge download managers
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

async function recordCanvasWithCandidate({
  canvas,
  drawFrame,
  candidate,
  durationSec,
  fps,
  onProgress,
}) {
  // Prefer captureStream(0) + requestFrame() so detached offscreen canvases
  // reliably push frames in Chrome, Edge, and Safari.
  const baseStream = canvas.captureStream(0);
  const videoTrack = baseStream.getVideoTracks?.()[0] || null;
  const canRequestFrame = Boolean(
    videoTrack && typeof videoTrack.requestFrame === "function",
  );
  const stream = canRequestFrame ? baseStream : canvas.captureStream(fps);
  const activeTrack = stream.getVideoTracks?.()[0] || null;

  const recorderOptions = candidate.mimeType
    ? { mimeType: candidate.mimeType, videoBitsPerSecond: 4_000_000 }
    : { videoBitsPerSecond: 4_000_000 };

  let recorder;
  try {
    recorder = new MediaRecorder(stream, recorderOptions);
  } catch {
    recorder = candidate.mimeType
      ? new MediaRecorder(stream, { mimeType: candidate.mimeType })
      : new MediaRecorder(stream);
  }

  const chunks = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };

  let recorderError = null;
  const stoppedPromise = new Promise((resolve) => {
    recorder.onstop = () => resolve();
    recorder.onerror = (event) => {
      recorderError = event?.error || new Error("MediaRecorder failed.");
      resolve();
    };
  });

  drawFrame(0);
  recorder.start(250);
  if (canRequestFrame) activeTrack.requestFrame();

  const totalFrames = Math.max(1, Math.round(durationSec * fps));
  const frameIntervalMs = 1000 / fps;

  for (let frame = 1; frame <= totalFrames; frame += 1) {
    await new Promise((resolve) => setTimeout(resolve, frameIntervalMs));
    if (recorder.state !== "recording") break;
    drawFrame(frame / fps);
    if (canRequestFrame && activeTrack.readyState === "live") {
      try {
        activeTrack.requestFrame();
      } catch {
        // Ignore single-frame request issues
      }
    }
    if (typeof onProgress === "function") {
      onProgress(Math.min(99, Math.round((frame / totalFrames) * 100)));
    }
  }

  if (recorder.state === "recording") {
    try {
      recorder.requestData();
    } catch {
      // Optional flush
    }
    recorder.stop();
  }

  await stoppedPromise;
  stream.getTracks().forEach((track) => track.stop());

  if (recorderError) {
    throw recorderError;
  }

  const finalMime = recorder.mimeType || candidate.mimeType || "video/webm";
  const blob = new Blob(chunks, { type: finalMime });
  if (!blob.size) {
    throw new Error(`Recorded empty video with ${finalMime}.`);
  }

  return { blob, mimeType: finalMime };
}

/**
 * Renders an animated invitation video in the browser and triggers download.
 */
export async function exportCompositeAssetToVideo({
  assetUrl,
  textZones = [],
  photoSlot = null,
  customPhotoUrl = "",
  bwFilter = true,
  aspect = "3:4",
  durationSec = 6,
  fps = 24,
  filenameBase = "noel-invitation",
  envelopeColor = "#23140E",
  onProgress,
}) {
  if (typeof document === "undefined" || typeof MediaRecorder === "undefined") {
    throw new Error("Video export is not supported in this browser.");
  }

  const preset = VIDEO_ASPECT_PRESETS[aspect] || VIDEO_ASPECT_PRESETS["3:4"];
  const width = preset.width;
  const height = preset.height;
  const isVertical = aspect === "9:16";

  const cardW = isVertical ? Math.round(width * 0.88) : width;
  const cardH = isVertical ? Math.round(cardW * (4 / 3)) : height;
  const cardX = Math.round((width - cardW) / 2);
  const cardY = Math.round((height - cardH) / 2);
  const scaleFactor = cardW / 450;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not initialize video canvas.");

  let bgImg = null;
  try {
    bgImg = await loadImage(assetUrl);
  } catch {
    bgImg = null;
  }

  let photoImg = null;
  const activePhoto = customPhotoUrl || photoSlot?.defaultPhotoUrl;
  if (photoSlot && activePhoto) {
    try {
      photoImg = await loadImage(activePhoto);
    } catch {
      photoImg = null;
    }
  }

  const visibleZones = textZones.filter((z) => String(z?.value || "").trim());

  const drawFrame = (timeSec) => {
    const t = Math.max(0, Math.min(durationSec, timeSec));
    const norm = durationSec > 0 ? t / durationSec : 0;

    if (isVertical) {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#1A0E0A");
      grad.addColorStop(0.5, envelopeColor || "#2B1811");
      grad.addColorStop(1, "#120906");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 20;
      ctx.fillStyle = "#FFFDF9";
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();
    } else {
      ctx.fillStyle = "#FFFDF9";
      ctx.fillRect(0, 0, width, height);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(cardX, cardY, cardW, cardH);
    ctx.clip();

    const zoom = 1 + 0.055 * easeOutCubic(norm);
    if (bgImg) {
      drawCoverImage(ctx, bgImg, cardX, cardY, cardW, cardH, zoom);
    } else {
      ctx.fillStyle = "#FAF6F0";
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }

    const shimmerAlpha = 0.06 + 0.04 * Math.sin(norm * Math.PI * 2);
    const vignette = ctx.createRadialGradient(
      cardX + cardW / 2,
      cardY + cardH * 0.4,
      cardW * 0.15,
      cardX + cardW / 2,
      cardY + cardH / 2,
      cardH * 0.72,
    );
    vignette.addColorStop(0, `rgba(230, 199, 126, ${shimmerAlpha.toFixed(3)})`);
    vignette.addColorStop(1, "rgba(28, 15, 10, 0.12)");
    ctx.fillStyle = vignette;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    if (photoSlot && photoImg) {
      const photoAlpha = easeOutCubic((t - 0.18) / 0.7);
      const slotW = (photoSlot.width / 100) * cardW;
      const slotH = (photoSlot.height / 100) * cardH;
      const cx = cardX + (photoSlot.x / 100) * cardW;
      const cy = cardY + (photoSlot.y / 100) * cardH;

      ctx.save();
      ctx.globalAlpha = photoAlpha;
      ctx.beginPath();
      if (photoSlot.shape === "circle") {
        ctx.arc(cx, cy, Math.min(slotW, slotH) / 2, 0, Math.PI * 2);
      } else {
        ctx.ellipse(cx, cy, slotW / 2, slotH / 2, 0, 0, Math.PI * 2);
      }
      ctx.clip();
      if (bwFilter) {
        ctx.filter = "grayscale(100%) contrast(1.06)";
      }
      drawCoverImage(
        ctx,
        photoImg,
        cx - slotW / 2,
        cy - slotH / 2,
        slotW,
        slotH,
        1 + 0.04 * (1 - photoAlpha),
      );
      ctx.restore();
    }

    visibleZones.forEach((zone, index) => {
      const rawText = zone.uppercase
        ? String(zone.value || "").toUpperCase()
        : String(zone.value || "");
      const { opacity, offsetYRatio } = computeZoneAnimation(
        t,
        index,
        visibleZones.length,
      );
      if (opacity <= 0.005) return;

      const scaledPx = Math.round((zone.fontSize || 18) * scaleFactor);
      const canvasFont = String(
        zone.canvasFont || `${scaledPx}px Georgia, serif`,
      ).replace(/(\d+(?:\.\d+)?)px/, `${scaledPx}px`);

      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.font = canvasFont;
      ctx.fillStyle = zone.color || "#1C1917";
      ctx.textAlign = zone.align || "center";
      ctx.textBaseline = "middle";

      const xPx = cardX + (zone.x / 100) * cardW;
      const yPx = cardY + (zone.y / 100) * cardH + offsetYRatio * cardH;
      const maxWPx = ((zone.maxWidth || 80) / 100) * cardW;
      const lineHeightPx = Math.round(scaledPx * 1.25);

      drawWrappedText(ctx, rawText, xPx, yPx, maxWPx, lineHeightPx);
      ctx.restore();
    });

    ctx.restore();

    if (isVertical) {
      ctx.save();
      ctx.strokeStyle = "rgba(230, 199, 126, 0.55)";
      ctx.lineWidth = 3;
      ctx.strokeRect(cardX, cardY, cardW, cardH);

      ctx.font = "600 22px 'Plus Jakarta Sans', Georgia, sans-serif";
      ctx.fillStyle = "rgba(230, 199, 126, 0.78)";
      ctx.textAlign = "center";
      ctx.fillText("NOEL & CO. ATELIER", width / 2, height - 92);
      ctx.restore();
    }
  };

  // Deduplicate by mimeType and try candidates until one records non-empty video
  const candidates = getSupportedVideoCandidates();
  let lastError = null;
  let recorded = null;

  for (const candidate of candidates) {
    try {
      recorded = await recordCanvasWithCandidate({
        canvas,
        drawFrame,
        candidate,
        durationSec,
        fps,
        onProgress,
      });
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!recorded) {
    throw (
      lastError ||
      new Error("Could not record video in this browser. Try PNG or Chrome.")
    );
  }

  const finalExt = recorded.mimeType.includes("mp4") ? "mp4" : "webm";
  const suffix = aspect === "9:16" ? "-reels" : "";
  const filename = `${filenameBase}${suffix}.${finalExt}`;

  if (typeof onProgress === "function") onProgress(100);
  triggerDownload(recorded.blob, filename);

  return {
    filename,
    mimeType: recorded.mimeType,
    ext: finalExt,
    blob: recorded.blob,
  };
}
