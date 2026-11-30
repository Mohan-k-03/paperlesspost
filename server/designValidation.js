const CUSTOM_DESIGN_SLOTS = {
  "holiday-02": "holiday",
  "holiday-03": "holiday",
  "kids-02": "kids-bday",
  "kids-03": "kids-bday",
  "adult-02": "adult-bday",
  "adult-03": "adult-bday",
  "wedding-02": "wedding",
  "wedding-03": "wedding",
};

const HEX_COLOR = /^#[\da-f]{6}$/i;

export function isCustomDesignSlot(slotId) {
  return Object.hasOwn(CUSTOM_DESIGN_SLOTS, slotId);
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

export function validateDesign(slotId, body) {
  if (!isCustomDesignSlot(slotId)) {
    return { error: "Unknown custom invitation slot." };
  }
  const category = CUSTOM_DESIGN_SLOTS[slotId];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "The design must be a JSON object." };
  }

  if (body.category !== category) {
    return { error: "The design category does not match the selected slot." };
  }

  if (!isText(body.title, 120)) {
    return { error: "Title is required and must be 120 characters or fewer." };
  }
  if (!isText(body.editionLabel, 80)) {
    return {
      error: "Edition label is required and must be 80 characters or fewer.",
    };
  }
  if (!isText(body.description, 1000, { allowEmpty: true })) {
    return { error: "Description must be 1000 characters or fewer." };
  }
  if (
    !Array.isArray(body.tags) ||
    body.tags.length === 0 ||
    body.tags.length > 20 ||
    body.tags.some((tag) => !isText(tag, 50))
  ) {
    return { error: "Provide between 1 and 20 tags of 50 characters or fewer." };
  }
  if (
    !HEX_COLOR.test(body.themeColor) ||
    !HEX_COLOR.test(body.accentColor) ||
    !HEX_COLOR.test(body.sealColor)
  ) {
    return { error: "Theme, accent, and seal colors must be hex colors." };
  }
  if (!isText(body.videoSrc, 2048, { allowEmpty: true })) {
    return { error: "Video URL must be 2048 characters or fewer." };
  }
  if (!isHttpUrlOrEmpty(body.videoSrc.trim())) {
    return { error: "Video URL must use http or https." };
  }

  return {
    value: {
      category,
      title: body.title.trim(),
      editionLabel: body.editionLabel.trim(),
      description: body.description.trim(),
      tags: body.tags.map((tag) => tag.trim()),
      themeColor: body.themeColor,
      accentColor: body.accentColor,
      sealColor: body.sealColor,
      videoSrc: body.videoSrc.trim(),
    },
  };
}
