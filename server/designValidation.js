const VALID_CATEGORIES = new Set([
  "holiday",
  "kids-bday",
  "adult-bday",
  "wedding",
  "baby",
]);

const DESIGN_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{0,79}$/i;
const HEX_COLOR = /^#[\da-f]{6}$/i;
const MAX_ASSET_URL_LENGTH = 4_000_000;
const BLOCKED_CONTENT_TERMS = [
  "casino",
  "porn",
  "xxx",
  "viagra",
  "crypto-scam",
  "phishing",
];

export function evaluateDesignContent(design) {
  const textCorpus = [
    design.title,
    design.editionLabel,
    design.description,
    ...(design.tags || []),
    ...(design.textZones || []).map((zone) => zone.value),
  ]
    .join(" ")
    .toLowerCase();

  const flaggedTerms = BLOCKED_CONTENT_TERMS.filter((term) =>
    textCorpus.includes(term),
  );
  const hasAsset = Boolean(design.assetUrl || design.originalAssetUrl);
  const warnings = [];
  if (!hasAsset) {
    warnings.push("No custom background asset image provided.");
  }
  if (!design.rightsConfirmed && !design.isBuiltIn) {
    warnings.push("Creator rights confirmation not checked.");
  }

  return {
    passed: flaggedTerms.length === 0,
    flaggedTerms,
    warnings,
    hasAsset,
  };
}

export function isValidDesignId(slotId) {
  return typeof slotId === "string" && DESIGN_ID_PATTERN.test(slotId.trim());
}

function isText(value, maxLength, { allowEmpty = false } = {}) {
  return (
    typeof value === "string" &&
    value.trim().length <= maxLength &&
    (allowEmpty || value.trim().length > 0)
  );
}

function isHttpUrlOrEmpty(value) {
  if (value === "") return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isSafeAssetUrl(value) {
  if (value === "") return true;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  if (value.startsWith("data:image/")) return true;
  return isHttpUrlOrEmpty(value);
}

function normalizeTextZone(zone) {
  if (!zone || typeof zone !== "object" || Array.isArray(zone)) return null;
  if (!isText(zone.id, 40) || !isText(zone.label, 80)) return null;
  if (typeof zone.value !== "string" || zone.value.length > 500) return null;

  const x = Number(zone.x);
  const y = Number(zone.y);
  const maxWidth = Number(zone.maxWidth ?? 80);
  const fontSize = Number(zone.fontSize ?? 24);
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(maxWidth) ||
    !Number.isFinite(fontSize)
  ) {
    return null;
  }

  return {
    id: zone.id.trim(),
    label: zone.label.trim(),
    value: zone.value,
    x,
    y,
    maxWidth,
    fontFamily: isText(zone.fontFamily, 120)
      ? zone.fontFamily.trim()
      : "Georgia, serif",
    canvasFont: isText(zone.canvasFont, 120)
      ? zone.canvasFont.trim()
      : "600 24px Georgia, serif",
    fontSize,
    uppercase: Boolean(zone.uppercase),
    color: isText(zone.color, 40) ? zone.color.trim() : "#1C1917",
    align: ["left", "center", "right"].includes(zone.align)
      ? zone.align
      : "center",
  };
}

function normalizePhotoSlot(photoSlot) {
  if (photoSlot === undefined || photoSlot === null) {
    return { value: null };
  }
  if (typeof photoSlot !== "object" || Array.isArray(photoSlot)) {
    return { error: "photoSlot must be an object or null." };
  }

  const x = Number(photoSlot.x);
  const y = Number(photoSlot.y);
  const width = Number(photoSlot.width);
  const height = Number(photoSlot.height);
  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height)
  ) {
    return { error: "photoSlot coordinates and dimensions must be numbers." };
  }

  const defaultPhotoUrl =
    typeof photoSlot.defaultPhotoUrl === "string"
      ? photoSlot.defaultPhotoUrl.trim()
      : "";
  if (
    defaultPhotoUrl.length > MAX_ASSET_URL_LENGTH ||
    !isSafeAssetUrl(defaultPhotoUrl)
  ) {
    return {
      error: "photoSlot defaultPhotoUrl must be an image URL or data URI.",
    };
  }

  return {
    value: {
      x,
      y,
      width,
      height,
      shape: isText(photoSlot.shape, 20) ? photoSlot.shape.trim() : "oval",
      defaultPhotoUrl,
      bwFilter: Boolean(photoSlot.bwFilter),
    },
  };
}

export function validateDesign(slotId, body) {
  if (!isValidDesignId(slotId)) {
    return {
      error:
        "Design ID must contain only letters, numbers, hyphens, or underscores.",
    };
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "The design must be a JSON object." };
  }

  const category =
    typeof body.category === "string" ? body.category.trim() : "";
  if (!VALID_CATEGORIES.has(category)) {
    return {
      error:
        "Category must be one of: holiday, kids-bday, adult-bday, wedding, baby.",
    };
  }

  if (!isText(body.title, 120)) {
    return { error: "Title is required and must be 120 characters or fewer." };
  }

  const editionLabel =
    body.editionLabel === undefined ? "Custom Static Asset" : body.editionLabel;
  if (!isText(editionLabel, 80)) {
    return {
      error: "Edition label must be 80 characters or fewer.",
    };
  }

  const description = body.description === undefined ? "" : body.description;
  if (!isText(description, 1000, { allowEmpty: true })) {
    return { error: "Description must be 1000 characters or fewer." };
  }

  const tags = body.tags === undefined ? ["Custom Asset"] : body.tags;
  if (
    !Array.isArray(tags) ||
    tags.length === 0 ||
    tags.length > 20 ||
    tags.some((tag) => !isText(tag, 50))
  ) {
    return {
      error: "Provide between 1 and 20 tags of 50 characters or fewer.",
    };
  }

  const themeColor = body.themeColor ?? "#1B3B2B";
  const accentColor = body.accentColor ?? "#C5A059";
  const sealColor = body.sealColor ?? "#8B2635";
  if (
    !HEX_COLOR.test(themeColor) ||
    !HEX_COLOR.test(accentColor) ||
    !HEX_COLOR.test(sealColor)
  ) {
    return { error: "Theme, accent, and seal colors must be hex colors." };
  }

  const videoSrc = body.videoSrc === undefined ? "" : body.videoSrc;
  if (!isText(videoSrc, 2048, { allowEmpty: true })) {
    return { error: "Video URL must be 2048 characters or fewer." };
  }
  if (!isHttpUrlOrEmpty(videoSrc.trim())) {
    return { error: "Video URL must use http or https." };
  }

  const designerName =
    body.designerName === undefined
      ? body.designer === undefined
        ? ""
        : body.designer
      : body.designerName;
  if (!isText(designerName, 80, { allowEmpty: true })) {
    return { error: "Designer name must be 80 characters or fewer." };
  }

  const cloudinaryPublicId =
    body.cloudinaryPublicId === undefined ? "" : body.cloudinaryPublicId;
  if (!isText(cloudinaryPublicId, 240, { allowEmpty: true })) {
    return { error: "Cloudinary public ID must be 240 characters or fewer." };
  }

  const price = body.price === undefined ? 149 : Number(body.price);
  if (!Number.isFinite(price) || price < 0) {
    return { error: "Price must be a non-negative number." };
  }

  const slotNumber = body.slotNumber === undefined ? "" : body.slotNumber;
  if (!isText(slotNumber, 12, { allowEmpty: true })) {
    return { error: "Slot number must be 12 characters or fewer." };
  }

  const defaultEnvelopeId =
    body.defaultEnvelopeId === undefined ? "pine" : body.defaultEnvelopeId;
  if (!isText(defaultEnvelopeId, 40)) {
    return { error: "Default envelope ID must be 40 characters or fewer." };
  }

  const defaultSealText =
    body.defaultSealText === undefined ? "N&C" : body.defaultSealText;
  if (!isText(defaultSealText, 12, { allowEmpty: true })) {
    return { error: "Default seal text must be 12 characters or fewer." };
  }

  const assetUrl = body.assetUrl === undefined ? "" : body.assetUrl;
  if (typeof assetUrl !== "string" || assetUrl.length > MAX_ASSET_URL_LENGTH) {
    return { error: "Asset URL exceeds maximum allowed size." };
  }
  if (!isSafeAssetUrl(assetUrl.trim())) {
    return {
      error: "Asset URL must be an http/https URL, relative path, or image data URI.",
    };
  }

  const originalAssetUrl =
    body.originalAssetUrl === undefined ? "" : body.originalAssetUrl;
  if (
    typeof originalAssetUrl !== "string" ||
    originalAssetUrl.length > MAX_ASSET_URL_LENGTH
  ) {
    return { error: "Original asset URL exceeds maximum allowed size." };
  }
  if (!isSafeAssetUrl(originalAssetUrl.trim())) {
    return {
      error:
        "Original asset URL must be an http/https URL, relative path, or image data URI.",
    };
  }

  const rawTextZones = body.textZones === undefined ? [] : body.textZones;
  if (!Array.isArray(rawTextZones) || rawTextZones.length > 20) {
    return { error: "textZones must be an array of at most 20 zones." };
  }
  const textZones = [];
  for (const zone of rawTextZones) {
    const normalized = normalizeTextZone(zone);
    if (!normalized) {
      return { error: "Each textZone entry must have valid text and coordinates." };
    }
    textZones.push(normalized);
  }

  const photoSlotResult = normalizePhotoSlot(body.photoSlot);
  if (photoSlotResult.error) {
    return { error: photoSlotResult.error };
  }

  return {
    value: {
      slotId: slotId.trim(),
      category,
      slotNumber: slotNumber.trim(),
      isBuiltIn: Boolean(body.isBuiltIn),
      price,
      title: body.title.trim(),
      editionLabel: editionLabel.trim(),
      description: description.trim(),
      tags: tags.map((tag) => tag.trim()),
      defaultEnvelopeId: defaultEnvelopeId.trim(),
      defaultSealText: defaultSealText.trim(),
      assetUrl: assetUrl.trim(),
      originalAssetUrl: originalAssetUrl.trim(),
      rightsConfirmed: Boolean(body.rightsConfirmed ?? body.isBuiltIn),
      textZones,
      photoSlot: photoSlotResult.value,
      themeColor,
      accentColor,
      sealColor,
      videoSrc: videoSrc.trim(),
      designerName: designerName.trim(),
      cloudinaryPublicId: cloudinaryPublicId.trim(),
    },
  };
}
