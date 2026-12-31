/**
 * Browser-side animated video invitation exporter for Noel & Co.
 * Reuses the same 3-layer static asset architecture (background image +
 * optional photo cameo + percentage-positioned text zones) with a time axis,
 * optional animated envelope reveal, and floating sparkle/snow effects.
 *
 * Uses native MediaRecorder MP4 (H.264) when available in the browser
 * (Chrome 126+, Edge, Safari), and gracefully falls back to WebM (VP9/VP8).
 */

export const VIDEO_ASPECT_PRESETS = {
  "3:4": { id: "3:4", label: "3:4 Card", width: 1080, height: 1440 },
  "9:16": { id: "9:16", label: "9:16 Reels", width: 1080, height: 1920 },
};

export const AMBIENT_EFFECTS = [
  { id: "sparkle", label: "Sparkle" },
  { id: "snow", label: "Snow" },
  { id: "none", label: "Off" },
];

export function easeOutCubic(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export function easeInOutCubic(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
}

/**
 * Computes progress values for each stage of the animated envelope reveal.
 */
export function computeEnvelopeTimeline(timeSec) {
  const sealFade = 1 - easeOutCubic((timeSec - 0.75) / 0.55);
  const flapOpen = easeInOutCubic((timeSec - 1.0) / 0.95);
  const cardSlide = easeInOutCubic((timeSec - 1.85) / 1.15);
  const envDismiss = easeInOutCubic((timeSec - 2.65) / 0.85);
  const cardExpand = easeInOutCubic((timeSec - 2.45) / 1.05);
  return { sealFade, flapOpen, cardSlide, envDismiss, cardExpand };
}

/**
 * Computes opacity and vertical slide offset for a single text zone.
 */
export function computeZoneAnimation(
  timeSec,
  index,
  totalZones = 1,
  baseStartSec = 0.28,
) {
  const maxStaggerSpan = Math.min(1.6, Math.max(0.4, (totalZones - 1) * 0.28));
  const step = totalZones > 1 ? maxStaggerSpan / (totalZones - 1) : 0;
  const startSec = baseStartSec + index * step;
  const animDuration = 0.65;
  const progress = easeOutCubic((timeSec - startSec) / animDuration);
  return {
    opacity: progress,
    offsetYRatio: (1 - progress) * 0.025,
  };
}

/**
 * Generates deterministic sparkle or snow particles so frames never jitter.
 */
export function createAmbientParticles(count = 42, effect = "sparkle") {
  if (effect === "none" || count <= 0) return [];
  let seed = effect === "snow" ? 7331 : 2026;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  return Array.from({ length: count }, (_, idx) => ({
    id: idx,
    x: rand(),
    y: rand(),
    size: effect === "snow" ? 3 + rand() * 7 : 6 + rand() * 14,
    speed: effect === "snow" ? 0.08 + rand() * 0.14 : 0.02 + rand() * 0.04,
    drift: (rand() - 0.5) * 0.05,
    phase: rand() * Math.PI * 2,
    alpha: effect === "snow" ? 0.35 + rand() * 0.55 : 0.4 + rand() * 0.55,
  }));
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

function drawFourPointStar(ctx, x, y, radius, color, alpha) {
  const inner = radius * 0.24;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAmbientParticles(ctx, particles, effect, width, height, timeSec) {
  if (effect === "none" || !particles.length) return;
  for (const p of particles) {
    if (effect === "snow") {
      const yNorm = (p.y + timeSec * p.speed) % 1;
      const xNorm =
        (p.x + Math.sin(timeSec * 1.1 + p.phase) * 0.03 + 1) % 1;
      const px = xNorm * width;
      const py = yNorm * height;
      const twinkle = 0.78 + 0.22 * Math.sin(timeSec * 1.7 + p.phase);

      ctx.save();
      ctx.globalAlpha = p.alpha * twinkle;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, p.size * 1.8);
      glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      glow.addColorStop(0.5, "rgba(244, 248, 255, 0.55)");
      glow.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(px, py, p.size * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      const yNorm = (p.y - timeSec * p.speed + 10) % 1;
      const xNorm = (p.x + Math.sin(timeSec * 0.8 + p.phase) * 0.02 + 1) % 1;
      const px = xNorm * width;
      const py = yNorm * height;
      const pulse = 0.35 + 0.65 * Math.pow(Math.sin(timeSec * 2.4 + p.phase), 2);
      const radius = p.size * (0.65 + 0.35 * pulse);
      const color = p.id % 3 === 0 ? "#FFFDF4" : "#E6C77E";
      drawFourPointStar(ctx, px, py, radius, color, p.alpha * pulse);
    }
  }
}

function drawEnvelopeBack(ctx, ex, ey, ew, eh, preset, flapOpen) {
  ctx.save();
  // Soft grounded shadow
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = preset.body;
  ctx.beginPath();
  ctx.roundRect(ex, ey, ew, eh, 18);
  ctx.fill();
  ctx.restore();

  // Inner liner visible inside the envelope mouth once flap opens
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ex, ey, ew, eh, 18);
  ctx.clip();
  ctx.fillStyle = preset.liner || preset.flap;
  ctx.fillRect(ex, ey, ew, eh * 0.56);
  ctx.restore();

  // When flap is open (> 0.5), draw hinged open flap BEHIND the rising card
  if (flapOpen > 0.5) {
    const foldRatio = (flapOpen - 0.5) * 2; // 0 -> 1
    const apexY = ey - eh * 0.46 * foldRatio;
    ctx.save();
    ctx.fillStyle = preset.liner || preset.flap;
    ctx.beginPath();
    ctx.moveTo(ex, ey + 6);
    ctx.lineTo(ex + ew, ey + 6);
    ctx.lineTo(ex + ew / 2, apexY);
    ctx.closePath();
    ctx.fill();

    // Subtle gold hairline trim on liner flap
    ctx.strokeStyle = preset.accent || "#C5A059";
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

function drawEnvelopeFrontPocket(ctx, ex, ey, ew, eh, preset) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ex, ey, ew, eh, 18);
  ctx.clip();

  // Left side fold
  ctx.fillStyle = preset.body;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex + ew * 0.52, ey + eh * 0.52);
  ctx.lineTo(ex, ey + eh);
  ctx.closePath();
  ctx.fill();

  // Right side fold (slightly shaded for depth)
  ctx.fillStyle = preset.flap || preset.body;
  ctx.globalAlpha = 0.92;
  ctx.beginPath();
  ctx.moveTo(ex + ew, ey);
  ctx.lineTo(ex + ew * 0.48, ey + eh * 0.52);
  ctx.lineTo(ex + ew, ey + eh);
  ctx.closePath();
  ctx.fill();

  // Bottom pocket triangle
  ctx.globalAlpha = 1;
  ctx.fillStyle = preset.pocket || preset.body;
  ctx.beginPath();
  ctx.moveTo(ex, ey + eh);
  ctx.lineTo(ex + ew / 2, ey + eh * 0.44);
  ctx.lineTo(ex + ew, ey + eh);
  ctx.closePath();
  ctx.fill();

  // Crisp subtle edge highlights
  ctx.strokeStyle = "rgba(255, 250, 240, 0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ex, ey + eh);
  ctx.lineTo(ex + ew / 2, ey + eh * 0.44);
  ctx.lineTo(ex + ew, ey + eh);
  ctx.stroke();

  ctx.restore();
}

function drawEnvelopeClosedFlapAndSeal(
  ctx,
  ex,
  ey,
  ew,
  eh,
  preset,
  sealText,
  flapOpen,
  sealFade,
) {
  if (flapOpen <= 0.5) {
    const foldRatio = 1 - flapOpen * 2; // 1 -> 0
    const apexY = ey + eh * 0.54 * foldRatio;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.25)";
    ctx.shadowBlur = 18 * foldRatio;
    ctx.shadowOffsetY = 8 * foldRatio;
    ctx.fillStyle = preset.flap || preset.body;
    ctx.beginPath();
    ctx.moveTo(ex, ey + 2);
    ctx.lineTo(ex + ew, ey + 2);
    ctx.lineTo(ex + ew / 2, apexY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = preset.accent || "#C5A059";
    ctx.globalAlpha = 0.35 * foldRatio;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // Embossed circular wax seal
  if (sealFade > 0.01) {
    const sealX = ex + ew / 2;
    const sealY = ey + eh * 0.52;
    const sealR = Math.round(ew * 0.088);
    ctx.save();
    ctx.globalAlpha = sealFade;
    ctx.translate(sealX, sealY);
    ctx.scale(0.88 + 0.12 * sealFade, 0.88 + 0.12 * sealFade);

    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = preset.sealBg || "#8B2635";
    ctx.beginPath();
    ctx.arc(0, 0, sealR, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.strokeStyle = preset.sealBorder || "#C5A059";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, sealR - 7, 0, Math.PI * 2);
    ctx.stroke();

    const label = String(sealText || "N&C").slice(0, 4).toUpperCase();
    ctx.fillStyle = preset.sealText || "#F3E5C2";
    ctx.font = `700 ${Math.round(sealR * (label.length > 2 ? 0.44 : 0.56))}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, 1);
    ctx.restore();
  }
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
  includeEnvelope = true,
  envelopePreset = null,
  sealText = "N&C",
  ambientEffect = "sparkle",
  durationSec,
  fps = 24,
  filenameBase = "noel-invitation",
  envelopeColor = "#23140E",
  onProgress,
}) {
  if (typeof document === "undefined" || typeof MediaRecorder === "undefined") {
    throw new Error("Video export is not supported in this browser.");
  }

  const finalDurationSec = durationSec ?? (includeEnvelope ? 8 : 6);
  const preset = VIDEO_ASPECT_PRESETS[aspect] || VIDEO_ASPECT_PRESETS["3:4"];
  const width = preset.width;
  const height = preset.height;
  const isVertical = aspect === "9:16";

  const activeEnv = envelopePreset || {
    body: envelopeColor || "#23140E",
    flap: envelopeColor || "#3D261C",
    pocket: "#1A0E0A",
    liner: "#4A2B1D",
    sealBg: "#8B2635",
    sealText: "#F3E5C2",
    sealBorder: "#C5A059",
    accent: "#C5A059",
  };

  // Final card stage rectangle (full canvas for 3:4; framed floating card for 9:16)
  const finalCardW = isVertical ? Math.round(width * 0.86) : width;
  const finalCardH = isVertical ? Math.round(finalCardW * (4 / 3)) : height;
  const finalCardX = Math.round((width - finalCardW) / 2);
  const finalCardY = Math.round((height - finalCardH) / 2);

  // Envelope geometry
  const envW = Math.round(width * 0.78);
  const envH = Math.round(envW * 0.68);
  const envBaseX = Math.round((width - envW) / 2);
  const envBaseY = Math.round((height - envH) / 2 + (isVertical ? 80 : 40));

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
  const particles = createAmbientParticles(
    ambientEffect === "snow" ? 56 : 38,
    ambientEffect,
  );

  // Measure and wrap text lines so we can keep text safely inside the card
  const getWrappedLines = (ctx, text, maxWidthPx) => {
    const rawLines = String(text || "").split("\n");
    const wrapped = [];
    for (const rawLine of rawLines) {
      const words = rawLine.split(" ");
      let current = "";
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width > maxWidthPx && current) {
          wrapped.push(current);
          current = word;
        } else {
          current = candidate;
        }
      }
      if (current) wrapped.push(current);
    }
    return wrapped;
  };

  const drawCardAtRect = (cx, cy, cw, ch, timeSec, zoomAmount = 0) => {
    const scaleFactor = cw / 450;
    const cornerRadius = isVertical ? 22 : 0;

    // Gentle whole-card scale instead of cropping artwork/text at the edges
    const cardScale = isVertical ? 1 + Math.min(0.02, zoomAmount * 0.35) : 1;
    const centerX = cx + cw / 2;
    const centerY = cy + ch / 2;

    ctx.save();
    if (cardScale !== 1) {
      ctx.translate(centerX, centerY);
      ctx.scale(cardScale, cardScale);
      ctx.translate(-centerX, -centerY);
    }

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.48)";
    ctx.shadowBlur = includeEnvelope || isVertical ? 40 : 0;
    ctx.shadowOffsetY = includeEnvelope || isVertical ? 16 : 0;
    ctx.fillStyle = "#FFFDF9";
    ctx.beginPath();
    if (cornerRadius > 0) ctx.roundRect(cx, cy, cw, ch, cornerRadius);
    else ctx.rect(cx, cy, cw, ch);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    if (cornerRadius > 0) ctx.roundRect(cx, cy, cw, ch, cornerRadius);
    else ctx.rect(cx, cy, cw, ch);
    ctx.clip();

    if (bgImg) {
      // Never crop baked-in text on 9:16 Reels; draw crisp full artwork
      const bgZoom = isVertical ? 1 : 1 + zoomAmount;
      drawCoverImage(ctx, bgImg, cx, cy, cw, ch, bgZoom);
    } else {
      ctx.fillStyle = "#FAF6F0";
      ctx.fillRect(cx, cy, cw, ch);
    }

    const shimmerAlpha = 0.05 + 0.04 * Math.sin(timeSec * 1.4);
    const vignette = ctx.createRadialGradient(
      cx + cw / 2,
      cy + ch * 0.4,
      cw * 0.15,
      cx + cw / 2,
      cy + ch / 2,
      ch * 0.72,
    );
    vignette.addColorStop(0, `rgba(230, 199, 126, ${shimmerAlpha.toFixed(3)})`);
    vignette.addColorStop(1, "rgba(28, 15, 10, 0.12)");
    ctx.fillStyle = vignette;
    ctx.fillRect(cx, cy, cw, ch);

    if (photoSlot && photoImg) {
      const photoStart = includeEnvelope ? 2.6 : 0.18;
      const photoAlpha = easeOutCubic((timeSec - photoStart) / 0.7);
      const slotW = (photoSlot.width / 100) * cw;
      const slotH = (photoSlot.height / 100) * ch;
      const px = cx + (photoSlot.x / 100) * cw;
      const py = cy + (photoSlot.y / 100) * ch;

      ctx.save();
      ctx.globalAlpha = photoAlpha;
      ctx.beginPath();
      if (photoSlot.shape === "circle") {
        ctx.arc(px, py, Math.min(slotW, slotH) / 2, 0, Math.PI * 2);
      } else {
        ctx.ellipse(px, py, slotW / 2, slotH / 2, 0, 0, Math.PI * 2);
      }
      ctx.clip();
      if (bwFilter) {
        ctx.filter = "grayscale(100%) contrast(1.06)";
      }
      drawCoverImage(
        ctx,
        photoImg,
        px - slotW / 2,
        py - slotH / 2,
        slotW,
        slotH,
        1 + 0.04 * (1 - photoAlpha),
      );
      ctx.restore();
    }

    const textBaseStart = includeEnvelope ? 2.9 : 0.28;
    const edgePad = Math.round(ch * 0.032);
    visibleZones.forEach((zone, index) => {
      const rawText = zone.uppercase
        ? String(zone.value || "").toUpperCase()
        : String(zone.value || "");
      const { opacity, offsetYRatio } = computeZoneAnimation(
        timeSec,
        index,
        visibleZones.length,
        textBaseStart,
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

      const xPx = cx + (zone.x / 100) * cw;
      const maxWPx = ((zone.maxWidth || 80) / 100) * cw;
      const lineHeightPx = Math.round(scaledPx * 1.25);
      const lines = getWrappedLines(ctx, rawText, maxWPx);
      const halfBlockH = (lines.length * lineHeightPx) / 2;
      const rawCenterY = cy + (zone.y / 100) * ch + offsetYRatio * ch;
      const minCenterY = cy + edgePad + halfBlockH;
      const maxCenterY = cy + ch - edgePad - halfBlockH;
      const clampedCenterY =
        minCenterY <= maxCenterY
          ? Math.max(minCenterY, Math.min(maxCenterY, rawCenterY))
          : cy + ch / 2;

      let lineY = clampedCenterY - halfBlockH + lineHeightPx / 2;
      for (const line of lines) {
        ctx.fillText(line, xPx, lineY);
        lineY += lineHeightPx;
      }
      ctx.restore();
    });

    ctx.restore();

    // Draw crisp gold hairline frame OUTSIDE the card so edges never clip text
    if (isVertical) {
      ctx.save();
      ctx.strokeStyle = "rgba(230, 199, 126, 0.55)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(cx - 4, cy - 4, cw + 8, ch + 8, cornerRadius + 4);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  };

  const drawFrame = (timeSec) => {
    const t = Math.max(0, Math.min(finalDurationSec, timeSec));
    const norm = finalDurationSec > 0 ? t / finalDurationSec : 0;

    // Atmospheric background behind envelope and/or 9:16 card
    if (isVertical || includeEnvelope) {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, "#1A0E0A");
      grad.addColorStop(0.5, activeEnv.body || "#2B1811");
      grad.addColorStop(1, "#120906");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft warm glow behind center
      const halo = ctx.createRadialGradient(
        width / 2,
        height / 2,
        width * 0.05,
        width / 2,
        height / 2,
        height * 0.55,
      );
      halo.addColorStop(0, "rgba(230, 199, 126, 0.2)");
      halo.addColorStop(1, "rgba(18, 9, 6, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = "#FFFDF9";
      ctx.fillRect(0, 0, width, height);
    }

    if (includeEnvelope) {
      const { sealFade, flapOpen, cardSlide, envDismiss, cardExpand } =
        computeEnvelopeTimeline(t);

      const envAlpha = 1 - envDismiss;
      const envOffsetY = envDismiss * height * 0.34;
      const ex = envBaseX;
      const ey = envBaseY + envOffsetY;

      // 1. Envelope back + liner (+ open flap behind card)
      if (envAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = envAlpha;
        drawEnvelopeBack(ctx, ex, ey, envW, envH, activeEnv, flapOpen);
        ctx.restore();
      }

      // 2. Card inside envelope -> sliding out -> expanding to final rect
      const tuckedW = Math.round(envW * 0.88);
      const tuckedH = Math.round(tuckedW * (4 / 3));
      const tuckedX = Math.round((width - tuckedW) / 2);
      const tuckedY = Math.round(
        ey + envH * 0.16 - cardSlide * envH * 0.72,
      );

      const curW = tuckedW + (finalCardW - tuckedW) * cardExpand;
      const curH = tuckedH + (finalCardH - tuckedH) * cardExpand;
      const curX = tuckedX + (finalCardX - tuckedX) * cardExpand;
      const curY = tuckedY + (finalCardY - tuckedY) * cardExpand;

      const cardZoom =
        0.055 * easeOutCubic(Math.max(0, (t - 3.0) / (finalDurationSec - 3.0)));

      if (cardExpand < 0.05 && flapOpen < 0.35) {
        // Hidden inside sealed envelope
      } else if (envDismiss < 0.45) {
        // Clip bottom edge neatly at envelope mouth while rising
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width, ey + envH - 10);
        ctx.clip();
        drawCardAtRect(curX, curY, curW, curH, t, cardZoom);
        ctx.restore();
      } else {
        drawCardAtRect(curX, curY, curW, curH, t, cardZoom);
      }

      // 3. Envelope front pocket + closed flap + wax seal
      if (envAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = envAlpha;
        drawEnvelopeFrontPocket(ctx, ex, ey, envW, envH, activeEnv);
        drawEnvelopeClosedFlapAndSeal(
          ctx,
          ex,
          ey,
          envW,
          envH,
          activeEnv,
          sealText,
          flapOpen,
          sealFade,
        );
        ctx.restore();
      }
    } else {
      const zoom = 0.055 * easeOutCubic(norm);
      drawCardAtRect(finalCardX, finalCardY, finalCardW, finalCardH, t, zoom);
    }

    // Brand mark on 9:16 Reels/Status format
    if (isVertical) {
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.font = "600 22px 'Plus Jakarta Sans', Georgia, sans-serif";
      ctx.fillStyle = "#E6C77E";
      ctx.textAlign = "center";
      ctx.fillText("NOEL & CO. ATELIER", width / 2, height - 96);
      ctx.restore();
    }

    // Continuous floating sparkles or falling snow across the entire video
    drawAmbientParticles(ctx, particles, ambientEffect, width, height, t);
  };

  const candidates = getSupportedVideoCandidates();
  let lastError = null;
  let recorded = null;

  for (const candidate of candidates) {
    try {
      recorded = await recordCanvasWithCandidate({
        canvas,
        drawFrame,
        candidate,
        durationSec: finalDurationSec,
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
