import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  deleteInvitationDesign,
  fetchInvitationDesigns,
  saveInvitationDesign,
  fetchUserPurchases,
  confirmTemplatePurchase,
} from "./designApi.js";
import {
  Check,
  X,
  Plus,
  Upload,
  Trash2,
  SlidersHorizontal,
  Lock,
  Download,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Layers,
} from "lucide-react";

/**
 * ============================================================================
 * LOCAL DEMO PURCHASE STORAGE HELPER
 * ============================================================================
 * Persists unlocked templates in localStorage alongside MongoDB so demo
 * checkout works smoothly even when running frontend-only.
 */
const LOCAL_PURCHASES_KEY = "noel_co_demo_purchases_v1";

function readLocalPurchases(email) {
  if (!email || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_PURCHASES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return Array.isArray(parsed[email.toLowerCase()])
      ? parsed[email.toLowerCase()]
      : [];
  } catch {
    return [];
  }
}

function writeLocalPurchase(email, record) {
  if (!email || typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(LOCAL_PURCHASES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const key = email.toLowerCase();
    const existing = Array.isArray(parsed[key]) ? parsed[key] : [];
    const filtered = existing.filter(
      (item) => item.templateId !== record.templateId,
    );
    parsed[key] = [record, ...filtered];
    window.localStorage.setItem(LOCAL_PURCHASES_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * ============================================================================
 * HIGH-RESOLUTION PNG EXPORTER (1080 x 1440 PRINT RATIO)
 * ============================================================================
 */
function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function renderFallbackCanvasPng(meta, filename) {
  const width = 1080;
  const height = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Card background
  ctx.fillStyle = meta.bgColor || "#FFFDF9";
  ctx.fillRect(0, 0, width, height);

  // Outer & Inner Ornamental Frame
  ctx.strokeStyle = meta.borderColor || "#C5A059";
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.lineWidth = 3;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Header Brand
  ctx.fillStyle = meta.accentColor || "#C5A059";
  ctx.font = "600 26px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("NOEL & CO. ATELIER", width / 2, 185);

  // Edition Subtitle
  ctx.fillStyle = meta.mutedColor || "#5C4D45";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(
    String(meta.subtitle || "INVITATION").toUpperCase(),
    width / 2,
    250,
  );

  // Main Headline (word-wrapped)
  ctx.fillStyle = meta.textColor || "#1C1917";
  ctx.font = "bold 74px Georgia, serif";
  const words = String(meta.title || "You're Invited").split(" ");
  const lines = [];
  let currentLine = "";
  for (const word of words) {
    const test = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(test).width > width - 220 && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = test;
    }
  }
  if (currentLine) lines.push(currentLine);

  let y = 520;
  lines.forEach((line) => {
    ctx.fillText(line, width / 2, y);
    y += 92;
  });

  // Divider Rule
  ctx.strokeStyle = meta.borderColor || "#C5A059";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 140, y + 30);
  ctx.lineTo(width / 2 + 140, y + 30);
  ctx.stroke();

  // Event Date, Time & Venue
  ctx.fillStyle = meta.textColor || "#1C1917";
  ctx.font = "600 34px Georgia, serif";
  ctx.fillText(meta.date || "", width / 2, y + 130);

  ctx.font = "400 30px Georgia, serif";
  ctx.fillText(meta.time || "", width / 2, y + 185);

  ctx.fillStyle = meta.mutedColor || "#4A5D58";
  ctx.font = "600 28px sans-serif";
  ctx.fillText(String(meta.venue || "").toUpperCase(), width / 2, y + 275);

  // Footer Signature
  ctx.fillStyle = meta.accentColor || "#C5A059";
  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText("Crafted with Noel & Co.", width / 2, height - 115);

  canvas.toBlob((blob) => {
    if (blob) triggerBlobDownload(blob, filename);
  }, "image/png");
}

async function exportStaticCardToPng(element, filename, fallbackMeta) {
  if (!element) {
    renderFallbackCanvasPng(fallbackMeta, filename);
    return;
  }

  try {
    const rect = element.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width));
    const h = Math.max(400, Math.round(rect.height));
    const scale = 3;

    const clone = element.cloneNode(true);
    clone.style.width = `${w}px`;
    clone.style.height = `${h}px`;
    clone.style.margin = "0";

    const serialized = new XMLSerializer().serializeToString(clone);
    const svgMarkup = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">
        <foreignObject width="100%" height="100%">
          <div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;font-family:Georgia,serif;">
            ${serialized}
          </div>
        </foreignObject>
      </svg>
    `;

    const svgBlob = new Blob([svgMarkup], {
      type: "image/svg+xml;charset=utf-8",
    });
    const svgUrl = URL.createObjectURL(svgBlob);

    await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = w * scale;
          canvas.height = h * scale;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          URL.revokeObjectURL(svgUrl);
          canvas.toBlob((blob) => {
            if (blob) {
              triggerBlobDownload(blob, filename);
              resolve();
            } else {
              reject(new Error("Empty PNG blob"));
            }
          }, "image/png");
        } catch (err) {
          URL.revokeObjectURL(svgUrl);
          reject(err);
        }
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(svgUrl);
        reject(err);
      };
      img.src = svgUrl;
    });
  } catch {
    renderFallbackCanvasPng(fallbackMeta, filename);
  }
}

/**
 * ============================================================================
 * HOLIDAY STATIC CARD PRESETS
 * ============================================================================
 */
const HOLIDAY_THEMES = {
  christmas: {
    id: "christmas",
    label: "Christmas",
    badge: "Winter Edition",
    title: "A Candlelit Christmas Soirée",
    subtitle: "AN INTIMATE EVENING OF WINTER WARMTH",
    hostNote:
      "Gather by candlelight for seasonal tasting courses, aged vintages, and fireside conversation.",
    date: "December 20, 2026",
    time: "7:30 PM until Midnight",
    location: "The Conservatory, 14 Mercer St.",
    colors: {
      pageBg: "#FAF7F2",
      pageText: "#1C1917",
      mutedText: "#4A5D58",
      primary: "#1B3B2B",
      secondary: "#8B2635",
      accent: "#C5A059",
      cardBg: "#FFFDF9",
      cardBorder: "#C5A059",
    },
    crestSymbol: "✦",
  },
  nye: {
    id: "nye",
    label: "New Year's Eve",
    badge: "Midnight Edition",
    title: "Midnight Champagne Gala",
    subtitle: "RINGING IN A NEW CHAPTER IN STARLIGHT",
    hostNote:
      "Join us above the skyline for vintage cuvées, chamber strings, and a midnight toast.",
    date: "December 31, 2026",
    time: "9:00 PM — Midnight Toast",
    location: "The Astral Penthouse, Fifth Ave.",
    colors: {
      pageBg: "#F6F4EF",
      pageText: "#1C1917",
      mutedText: "#4B5262",
      primary: "#141822",
      secondary: "#2A3042",
      accent: "#C5A059",
      cardBg: "#FFFDF8",
      cardBorder: "#C5A059",
    },
    crestSymbol: "✧",
  },
  diwali: {
    id: "diwali",
    label: "Diwali",
    badge: "Festival of Lights",
    title: "Festival of Lights Celebration",
    subtitle: "GOLDEN LAMPS, SPICE & RADIANT HARMONY",
    hostNote:
      "Welcome to a courtyard illuminated by hand-poured diyas, artisanal sweets, and music.",
    date: "November 8, 2026",
    time: "7:00 PM onwards",
    location: "The Lotus Courtyard, Heritage Quarter",
    colors: {
      pageBg: "#FDF8F1",
      pageText: "#1C1917",
      mutedText: "#5E3A58",
      primary: "#2D132C",
      secondary: "#B45309",
      accent: "#C5A059",
      cardBg: "#FFFDF9",
      cardBorder: "#C5A059",
    },
    crestSymbol: "❖",
  },
};

/**
 * ============================================================================
 * CATEGORY METADATA & HERO HEADINGS
 * ============================================================================
 */
const CATEGORY_META = {
  all: {
    id: "all",
    label: "All Templates",
    eyebrow: "PRINT-READY STATIONERY ATELIER • NOEL & CO.",
    heading: "All Static Invitation Templates",
    subtitle:
      "Browse our complete static invitation collection across Holiday, Kids Birthday, Adult Birthday, and Wedding suites. Sign in and unlock any design for high-resolution download.",
    defaultTags: "Holiday, Print PNG",
  },
  holiday: {
    id: "holiday",
    label: "Holiday",
    eyebrow: "SEASONAL & FESTIVE STATIC SUITE • NOEL & CO.",
    heading: "Holiday Invitations",
    subtitle:
      "Print-ready static stationery crafted for Christmas soirées, New Year’s Eve midnight toasts, and Diwali festivals of light.",
    defaultTags: "Christmas, New Year's Eve, Diwali",
  },
  "kids-bday": {
    id: "kids-bday",
    label: "Kids Bday",
    eyebrow: "WHIMSICAL MILESTONE CARDS • NOEL & CO.",
    heading: "Kids Birthday Invitations",
    subtitle:
      "Cheerful static birthday cards bursting with pastel balloons, golden birthday crowns, festive bunting, and tiered cakes—customize and download in seconds.",
    defaultTags: "Kids Birthday, Milestone Party",
  },
  "adult-bday": {
    id: "adult-bday",
    label: "Adult Bday",
    eyebrow: "COCKTAIL HOURS & MILESTONE TOASTS • NOEL & CO.",
    heading: "Adult Birthday Invitations",
    subtitle:
      "Editorial hand-illustrated static invitations designed for milestone birthdays, rooftop dinners, and late-night cocktail toasts.",
    defaultTags: "Milestone Birthday, Cocktail Soirée",
  },
  wedding: {
    id: "wedding",
    label: "Wedding",
    eyebrow: "FINE STATIONERY & BRIDAL SUITE • NOEL & CO.",
    heading: "Wedding Invitations",
    subtitle:
      "Architectural cotton-paper static suites and debossed portrait cameos curated for timeless ceremonies and receptions.",
    defaultTags: "Classic Wedding, Reception",
  },
};

/**
 * ============================================================================
 * STATIC INVITATION CATALOG (3 CURATED STATIC CARDS PER CATEGORY)
 * ============================================================================
 */
const INITIAL_INVITATION_TEMPLATES = [
  // --- KIDS BIRTHDAY CATEGORY (3 STATIC INVITATIONS) ---
  {
    id: "kids-01",
    category: "kids-bday",
    slotNumber: "01",
    status: "active",
    isBuiltIn: true,
    templateType: "kids-bday",
    price: 149,
    title: "Balloon & Crown 5th Birthday",
    editionLabel: "Sunny Sky Edition",
    description:
      "Scalloped ivory cardstock adorned with pastel bunting flags, helium balloons, golden crown, and tiered birthday cake.",
    tags: ["Kids Birthday", "5th Birthday", "Print PNG"],
    themeColor: "#1f4e78",
    accentColor: "#f4b942",
    sealColor: "#f4b942",
    defaultKidsColorway: "sunny",
    defaultKidsName: "Leo",
    defaultKidsAge: "5",
    defaultKidsHeadline: "LEO TURNS 5!",
    defaultKidsDate: "SATURDAY, JUNE 14",
    defaultKidsTime: "2:00 PM",
    defaultKidsVenue: "SUNSHINE GARDEN PAVILION",
  },
  {
    id: "kids-02",
    category: "kids-bday",
    slotNumber: "02",
    status: "active",
    isBuiltIn: true,
    templateType: "kids-bday",
    price: 149,
    title: "Berry Sorbet Sweet One",
    editionLabel: "Berry Sorbet Edition",
    description:
      "Rosy pastel birthday suite with strawberry-pink frosting cake, golden star crown, and playful handwritten typography.",
    tags: ["1st Birthday", "Berry Sorbet", "Print PNG"],
    themeColor: "#7a2048",
    accentColor: "#f4b942",
    sealColor: "#ff6f91",
    defaultKidsColorway: "berry",
    defaultKidsName: "Maya",
    defaultKidsAge: "1",
    defaultKidsHeadline: "MAYA TURNS 1!",
    defaultKidsDate: "SUNDAY, AUGUST 10",
    defaultKidsTime: "3:30 PM",
    defaultKidsVenue: "ROSEWATER CONSERVATORY",
  },
  {
    id: "kids-03",
    category: "kids-bday",
    slotNumber: "03",
    status: "active",
    isBuiltIn: true,
    templateType: "kids-bday",
    price: 149,
    title: "Mint Safari Adventure Bash",
    editionLabel: "Mint Safari Edition",
    description:
      "Fresh botanical mint and golden-yellow birthday card ideal for outdoor garden parties and park celebrations.",
    tags: ["Kids Party", "Garden Bash", "Print PNG"],
    themeColor: "#1c523c",
    accentColor: "#ffb703",
    sealColor: "#52b788",
    defaultKidsColorway: "mint",
    defaultKidsName: "Aarav",
    defaultKidsAge: "7",
    defaultKidsHeadline: "AARAV TURNS 7!",
    defaultKidsDate: "SATURDAY, OCTOBER 18",
    defaultKidsTime: "4:00 PM",
    defaultKidsVenue: "MEADOW PARK PAVILION",
  },

  // --- HOLIDAY CATEGORY (3 STATIC INVITATIONS) ---
  {
    id: "holiday-01",
    category: "holiday",
    slotNumber: "01",
    status: "active",
    isBuiltIn: true,
    templateType: "holiday",
    price: 149,
    title: "Candlelit Christmas Soirée",
    editionLabel: "Winter Pine Edition",
    description:
      "Cream-ivory stationery with champagne-gold corner filigree and classic serif typography for Christmas Eve dinners.",
    tags: ["Christmas", "Winter Gala", "Print PNG"],
    themeColor: "#1B3B2B",
    accentColor: "#C5A059",
    sealColor: "#8B2635",
    defaultHolidayId: "christmas",
  },
  {
    id: "holiday-02",
    category: "holiday",
    slotNumber: "02",
    status: "active",
    isBuiltIn: true,
    templateType: "holiday",
    price: 149,
    title: "Midnight Champagne Gala",
    editionLabel: "New Year's Eve Edition",
    description:
      "Editorial countdown invitation framed in antique gold filigree for rooftop New Year’s Eve toasts.",
    tags: ["New Year's Eve", "Midnight Toast", "Print PNG"],
    themeColor: "#141822",
    accentColor: "#C5A059",
    sealColor: "#9E7B34",
    defaultHolidayId: "nye",
  },
  {
    id: "holiday-03",
    category: "holiday",
    slotNumber: "03",
    status: "active",
    isBuiltIn: true,
    templateType: "holiday",
    price: 149,
    title: "Festival of Lights Soirée",
    editionLabel: "Diwali Edition",
    description:
      "Warm royal-plum and marigold-gold stationery crafted for Diwali courtyard gatherings and festive dinners.",
    tags: ["Diwali", "Festival of Lights", "Print PNG"],
    themeColor: "#2D132C",
    accentColor: "#C5A059",
    sealColor: "#B45309",
    defaultHolidayId: "diwali",
  },

  // --- ADULT BIRTHDAY CATEGORY (3 STATIC INVITATIONS) ---
  {
    id: "adult-01",
    category: "adult-bday",
    slotNumber: "01",
    status: "active",
    isBuiltIn: true,
    templateType: "birthday",
    price: 199,
    title: "Another Round — 40th Milestone",
    editionLabel: "Pulp Ink Edition",
    description:
      "Hand-drawn ink bottle & cocktail illustration on warm peach cardstock for milestone birthday cocktail soirées.",
    tags: ["40th Birthday", "Cocktail Soirée", "Print PNG"],
    themeColor: "#222220",
    accentColor: "#edc6a8",
    sealColor: "#181818",
    defaultBdayHonoree: "Sarah's Birthday",
    defaultBdayAge: "40",
    defaultBdayDate: "June 25th",
    defaultBdayTime: "7 p.m.",
    defaultBdayVenue: "12th Knot\nSea Containers,\nLondon",
  },
  {
    id: "adult-02",
    category: "adult-bday",
    slotNumber: "02",
    status: "active",
    isBuiltIn: true,
    templateType: "birthday",
    price: 199,
    title: "Thirty & Thriving — Rooftop Toast",
    editionLabel: "30th Milestone Edition",
    description:
      "Artisanal hand-sketched champagne and wine tray stationery customized for 30th birthday dinner parties.",
    tags: ["30th Birthday", "Dinner Party", "Print PNG"],
    themeColor: "#222220",
    accentColor: "#edc6a8",
    sealColor: "#181818",
    defaultBdayHonoree: "Elena's 30th",
    defaultBdayAge: "30",
    defaultBdayDate: "September 12th",
    defaultBdayTime: "8 p.m.",
    defaultBdayVenue: "The Terrace\n14 Mercer St.,\nNew York",
  },
  {
    id: "adult-03",
    category: "adult-bday",
    slotNumber: "03",
    status: "active",
    isBuiltIn: true,
    templateType: "birthday",
    price: 199,
    title: "Golden 50th — Vintage Cuvée",
    editionLabel: "50th Jubilee Edition",
    description:
      "Warm peach cotton cardstock with custom bottle age stamp for 50th birthday celebrations.",
    tags: ["50th Birthday", "Vintage Toast", "Print PNG"],
    themeColor: "#222220",
    accentColor: "#edc6a8",
    sealColor: "#181818",
    defaultBdayHonoree: "Julian's 50th",
    defaultBdayAge: "50",
    defaultBdayDate: "November 14th",
    defaultBdayTime: "7:30 p.m.",
    defaultBdayVenue: "The Cellar Room\nBalthazar,\nLondon",
  },

  // --- WEDDING CATEGORY (3 STATIC INVITATIONS) ---
  {
    id: "wedding-01",
    category: "wedding",
    slotNumber: "01",
    status: "active",
    isBuiltIn: true,
    templateType: "wedding",
    price: 249,
    title: "Glimpse Into Forever — Ivory Linen",
    editionLabel: "Ivory Linen Cameo",
    description:
      "Scalloped-corner cotton cardstock with double-stepped debossed frame and oval couple portrait cameo.",
    tags: ["Classic Wedding", "Ivory Linen", "Print PNG"],
    themeColor: "#2c2a27",
    accentColor: "#C5A059",
    sealColor: "#dcd3c3",
    defaultWeddingColorway: "ivory",
    defaultWedCouple: "RENÉE & GÉRARD",
    defaultWedDate: "TUESDAY, JULY 21, 2026",
    defaultWedTime: "AT FOUR IN THE AFTERNOON",
    defaultWedVenue: "ANSONIA HOTEL",
  },
  {
    id: "wedding-02",
    category: "wedding",
    slotNumber: "02",
    status: "active",
    isBuiltIn: true,
    templateType: "wedding",
    price: 249,
    title: "Glimpse Into Forever — Noir Velvet",
    editionLabel: "Noir Velvet Cameo",
    description:
      "Dramatic midnight-charcoal scalloped stationery with champagne-gold debossing for evening black-tie weddings.",
    tags: ["Evening Wedding", "Noir Velvet", "Print PNG"],
    themeColor: "#1c1c1a",
    accentColor: "#C5A059",
    sealColor: "#2e2c28",
    defaultWeddingColorway: "noir",
    defaultWedCouple: "CLAIRE & JULIAN",
    defaultWedDate: "SATURDAY, OCTOBER 10, 2026",
    defaultWedTime: "AT SIX IN THE EVENING",
    defaultWedVenue: "THE ASTORIA CONSERVATORY",
  },
  {
    id: "wedding-03",
    category: "wedding",
    slotNumber: "03",
    status: "active",
    isBuiltIn: true,
    templateType: "wedding",
    price: 249,
    title: "Glimpse Into Forever — Sage Mist",
    editionLabel: "Sage Mist Cameo",
    description:
      "Botanical sage-green die-cut wedding card crafted for garden ceremonies and vineyard receptions.",
    tags: ["Garden Wedding", "Sage Mist", "Print PNG"],
    themeColor: "#3e4d3b",
    accentColor: "#C5A059",
    sealColor: "#b8c6b2",
    defaultWeddingColorway: "sage",
    defaultWedCouple: "SOPHIE & LIAM",
    defaultWedDate: "SUNDAY, MAY 17, 2026",
    defaultWedTime: "AT THREE IN THE AFTERNOON",
    defaultWedVenue: "MEADOWBROOK VINEYARD",
  },
];

const STUDIO_SWATCHES = [
  { name: "Deep Pine Green", value: "#1B3B2B", seal: "#8B2635" },
  { name: "Festive Crimson", value: "#8B2635", seal: "#1B3B2B" },
  { name: "Crisp Charcoal", value: "#1C1917", seal: "#8B2635" },
  { name: "Royal Plum", value: "#2D132C", seal: "#C5A059" },
  { name: "Autumn Terracotta", value: "#6E2B19", seal: "#1B3B2B" },
];

/**
 * ============================================================================
 * ORNATE CORNER FILIGREE SVG COMPONENT
 * ============================================================================
 */
const CornerFiligree = ({ color = "#C5A059", positionClass = "" }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`nc-filigree ${positionClass}`}
    aria-hidden="true"
  >
    <path
      d="M4 60V16C4 9.37258 9.37258 4 16 4H60"
      stroke={color}
      strokeWidth="1.2"
      strokeOpacity="0.85"
    />
    <path
      d="M10 52V20C10 14.4772 14.4772 10 20 10H52"
      stroke={color}
      strokeWidth="0.75"
      strokeOpacity="0.55"
    />
    <circle cx="16" cy="16" r="2.2" fill={color} fillOpacity="0.85" />
    <path
      d="M22 10C22 14.5 18.5 18 14 18"
      stroke={color}
      strokeWidth="0.9"
      strokeOpacity="0.75"
    />
  </svg>
);

/**
 * ============================================================================
 * STATIC HOLIDAY CARD ARTWORK
 * ============================================================================
 */
const HolidayStaticCardArtwork = ({
  holidayId = "christmas",
  customTitle = "",
  customDate = "",
  customTime = "",
  customLocation = "",
  customNote = "",
}) => {
  const theme = HOLIDAY_THEMES[holidayId] || HOLIDAY_THEMES.christmas;
  const displayTitle = customTitle.trim() || theme.title;
  const displayDate = customDate.trim() || theme.date;
  const displayTime = customTime.trim() || theme.time;
  const displayLocation = customLocation.trim() || theme.location;
  const displayNote = customNote.trim() || theme.hostNote;

  return (
    <div
      className="position-relative w-100 h-100 d-flex flex-column align-items-center justify-content-between text-center overflow-hidden nc-no-select"
      style={{
        backgroundColor: theme.colors.cardBg,
        color: theme.colors.pageText,
        border: `1.5px solid ${theme.colors.cardBorder}`,
        padding: "11% 10% 9%",
      }}
    >
      <div
        className="position-absolute nc-no-pointer"
        style={{
          inset: "8px",
          border: `1px solid ${theme.colors.accent}55`,
          borderRadius: "6px",
        }}
      />
      <CornerFiligree
        color={theme.colors.accent}
        positionClass="nc-filigree-tl-sm"
      />
      <CornerFiligree
        color={theme.colors.accent}
        positionClass="nc-filigree-tr-sm nc-rotate-90"
      />
      <CornerFiligree
        color={theme.colors.accent}
        positionClass="nc-filigree-bl-sm nc-rotate-n90"
      />
      <CornerFiligree
        color={theme.colors.accent}
        positionClass="nc-filigree-br-sm nc-rotate-180"
      />

      <div className="position-relative z-1">
        <span
          className="nc-font-serif text-uppercase fw-semibold d-block"
          style={{
            color: theme.colors.accent,
            fontSize: "0.58rem",
            letterSpacing: "0.24em",
          }}
        >
          Noel &amp; Co.
        </span>
        <span
          className="text-uppercase fw-semibold d-block mt-1"
          style={{
            color: theme.colors.mutedText,
            fontSize: "0.42rem",
            letterSpacing: "0.18em",
          }}
        >
          {theme.subtitle}
        </span>
      </div>

      <div className="position-relative z-1 my-auto px-1">
        <h4
          className="nc-font-serif fw-semibold mb-2"
          style={{
            color: theme.colors.pageText,
            fontSize: "1.18rem",
            lineHeight: 1.15,
          }}
        >
          {displayTitle}
        </h4>

        <div
          className="mx-auto my-2"
          style={{
            width: "36px",
            height: "1px",
            backgroundColor: theme.colors.accent,
          }}
        />

        <p
          className="nc-font-serif fst-italic mb-0"
          style={{
            color: theme.colors.mutedText,
            fontSize: "0.7rem",
            lineHeight: 1.35,
          }}
        >
          &ldquo;{displayNote}&rdquo;
        </p>
      </div>

      <div
        className="position-relative z-1 w-100 pt-2 border-top"
        style={{ borderColor: `${theme.colors.accent}45` }}
      >
        <p
          className="nc-font-serif fw-semibold mb-0"
          style={{ fontSize: "0.72rem", color: theme.colors.pageText }}
        >
          {displayDate}
        </p>
        <p
          className="mb-1"
          style={{ fontSize: "0.56rem", color: theme.colors.mutedText }}
        >
          {displayTime}
        </p>
        <p
          className="text-uppercase fw-semibold mb-0"
          style={{
            fontSize: "0.48rem",
            letterSpacing: "0.16em",
            color: theme.colors.primary,
          }}
        >
          {displayLocation}
        </p>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * HAND-DRAWN INK ILLUSTRATION SVG ("ANOTHER ROUND" COCKTAIL & BOTTLE ART)
 * ============================================================================
 */
const AnotherRoundInkIllustration = ({ milestoneAge = "40" }) => (
  <svg
    viewBox="0 0 360 390"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-100 h-auto nc-no-select"
    aria-label={`Hand-drawn ink illustration of a serving tray with drinks and bottle labeled ${milestoneAge}`}
  >
    <g stroke="#181818" strokeWidth="1.5" strokeLinecap="round">
      <path d="M52 178L52 190M46 184L58 184M48 180L56 188M56 180L48 188" />
      <path d="M312 198L312 212M305 205L319 205M307 200L317 210M317 200L307 210" />
      <circle cx="282" cy="96" r="1.4" fill="#181818" />
      <circle cx="294" cy="88" r="1.8" fill="#181818" />
      <circle cx="275" cy="84" r="1.2" fill="#181818" />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M167 16C174 14.5 186 14.5 193 16C194.5 19 193.5 22.5 191.5 24C185 25 175 25 168.5 24C166.5 22.5 165.5 19 167 16Z"
        strokeWidth="2.1"
      />
      <path d="M169 20C176 21 184 21 191 20" strokeWidth="1.3" />
      <path d="M169.5 24C169 48 168 72 165.5 92" strokeWidth="2.2" />
      <path d="M171.5 26C171 50 170 72 167.5 92" strokeWidth="1.1" />
      <path d="M190.5 24C191 48 192 72 194.5 92" strokeWidth="2.2" />
      <path d="M188.5 26C189 50 190 72 192.5 92" strokeWidth="1.1" />
      <path d="M168.5 48C176 50 184 50 191.5 48" strokeWidth="1.8" />
      <path d="M168 53C176 55 184 55 192 53" strokeWidth="1.3" />
      <path d="M172 25L171 47M177 25L176 48M185 25L186 48" strokeWidth="1.1" />
      <path
        d="M165.5 92C151 103 145 118 145.5 142L147 238C147.2 243 151 245 156 245H204C209 245 212.8 243 213 238L214.5 142C215 118 209 103 194.5 92"
        strokeWidth="2.4"
      />
      <path
        d="M163 96C152 107 148 122 148.5 145L149.5 236"
        strokeWidth="1.15"
      />
      <path
        d="M197 96C208 107 212 122 211.5 145L210.5 236"
        strokeWidth="1.15"
      />
      <path
        d="M153 111C157 104 162 99 167 96M150 120C153 114 157 109 162 105M205 112C201 105 196 100 191 97"
        strokeWidth="1.2"
      />
      <path
        d="M152 136C168 134.5 192 134.5 208 136L207.5 196C191 197.5 169 197.5 152.5 196Z"
        strokeWidth="1.9"
      />
      <path d="M155 140C170 139 190 139 205 140" strokeWidth="1" />
      <path d="M155 192C170 193 190 193 205 192" strokeWidth="1" />
      <text
        x="180"
        y="175"
        textAnchor="middle"
        fill="#181818"
        stroke="#181818"
        strokeWidth="0.6"
        style={{
          fontFamily: "'Caveat', cursive",
          fontSize:
            milestoneAge && String(milestoneAge).length > 2 ? "30px" : "36px",
          fontWeight: 700,
          letterSpacing: "0.02em",
        }}
      >
        {milestoneAge || "40"}
      </text>
      <path
        d="M150 228C168 230 192 230 210 228M151 235C169 237 191 237 209 235M154 240L159 230M162 241L166 231M198 241L194 231M205 240L201 230"
        strokeWidth="1.2"
      />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="98" cy="108" rx="23" ry="4.5" strokeWidth="1.8" />
      <path
        d="M75 108C72 132 76 164 98 168C120 164 124 132 121 108"
        strokeWidth="2.1"
      />
      <path d="M77 112C75 134 79 161 98 165" strokeWidth="1" />
      <path d="M76 131C87 134 109 134 120 131" strokeWidth="1.8" />
      <path
        d="M76 135L119 137M77 140L118 142M79 145L117 147M81 150L115 152M84 155L112 156M88 160L108 161"
        strokeWidth="1.55"
      />
      <path
        d="M82 132L95 164M89 132L103 164M96 132L109 161M104 132L114 155M112 132L86 160M105 132L81 153M97 132L77 146"
        strokeWidth="1.35"
      />
      <path d="M97 168L96.5 234M99.5 168L99 234" strokeWidth="1.9" />
      <path
        d="M78 242C84 235 112 235 118 242C110 245 86 245 78 242Z"
        strokeWidth="1.9"
      />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <path
        d="M114 218C115 232 122 238 132 238C142 238 149 232 150 218Z"
        strokeWidth="1.8"
      />
      <path d="M122 238L120 243H144L142 238" strokeWidth="1.6" />
      <circle cx="123" cy="214" r="4.2" strokeWidth="1.6" />
      <circle cx="132" cy="212" r="4.5" strokeWidth="1.6" />
      <circle cx="141" cy="215" r="4" strokeWidth="1.6" />
      <circle cx="128" cy="206" r="3.8" strokeWidth="1.5" />
      <circle cx="136" cy="207" r="3.6" strokeWidth="1.5" />
      <path
        d="M144 212C151 206 156 207 158 210C153 213 148 213 144 212Z"
        strokeWidth="1.3"
      />
      <circle cx="163" cy="240" r="3.2" strokeWidth="1.4" />
      <circle cx="170" cy="241" r="3.4" strokeWidth="1.4" />
      <circle cx="177" cy="240" r="3" strokeWidth="1.4" />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="236" cy="160" rx="22" ry="4" strokeWidth="1.7" />
      <path
        d="M214 160C215 178 224 188 236 189C248 188 257 178 258 160"
        strokeWidth="1.9"
      />
      <path d="M217 169C228 171 244 171 255 169" strokeWidth="1.3" />
      <path d="M222 175C230 176.5 242 176.5 250 175" strokeWidth="1" />
      <path d="M235 189L235 235M237.5 189L237.5 235" strokeWidth="1.8" />
      <path
        d="M220 242C225 236 247 236 252 242C245 244.5 227 244.5 220 242Z"
        strokeWidth="1.8"
      />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="277" cy="112" rx="12" ry="3" strokeWidth="1.7" />
      <path
        d="M265 112C264 142 266 172 277 178C288 172 290 142 289 112"
        strokeWidth="1.9"
      />
      <path d="M266 130C273 131.5 281 131.5 288 130" strokeWidth="1.3" />
      <circle cx="275" cy="142" r="1.3" fill="#181818" />
      <circle cx="280" cy="150" r="1.1" fill="#181818" />
      <circle cx="276" cy="160" r="1.2" fill="#181818" />
      <circle cx="278" cy="122" r="1.2" fill="#181818" />
      <circle cx="273" cy="105" r="1.2" fill="#181818" />
      <path d="M276 178L276 235M278.5 178L278.5 235" strokeWidth="1.8" />
      <path
        d="M263 242C267 236 287 236 291 242C285 244.5 269 244.5 263 242Z"
        strokeWidth="1.8"
      />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <path d="M44 242C96 244 264 244 316 242" strokeWidth="2.3" />
      <path d="M48 247C102 250 258 250 312 247" strokeWidth="2" />
      <path d="M44 242C44 245 46 246.5 48 247" strokeWidth="1.8" />
      <path d="M316 242C316 245 314 246.5 312 247" strokeWidth="1.8" />
    </g>

    <g stroke="#181818" strokeLinecap="round" strokeLinejoin="round">
      <path d="M118 250C114 254 118 259 126 259L164 259" strokeWidth="1.9" />
      <path d="M124 259C120 264 124 269 133 269L166 268" strokeWidth="1.9" />
      <path d="M132 269C129 274 134 278 142 278L170 277" strokeWidth="1.9" />
      <path d="M142 278C141 283 146 287 154 286L176 285" strokeWidth="1.8" />
      <path
        d="M174 250C184 253 194 258 202 266C210 274 216 286 222 300"
        strokeWidth="2.1"
      />
      <path d="M168 286C176 293 184 302 190 313" strokeWidth="2.1" />
      <path
        d="M166 263C176 265 184 269 190 275M172 273C180 275 187 279 192 284"
        strokeWidth="1.15"
      />
      <path
        d="M185 315L226 297L244 338L202 357Z"
        fill="#181818"
        stroke="#181818"
        strokeWidth="2.2"
      />
      <path d="M182 311L224 293" stroke="#181818" strokeWidth="2.2" />
      <path
        d="M204 356L216 382M242 338L255 372M214 352L224 378M226 346L236 374M234 342L245 370"
        strokeWidth="1.8"
      />
    </g>
  </svg>
);

/**
 * ============================================================================
 * WARM PEACH CARDSTOCK ARTWORK ("ANOTHER ROUND" ADULT BIRTHDAY CARD)
 * ============================================================================
 */
const AnotherRoundCardArtwork = ({
  honoreeTitle = "Sarah's Birthday",
  milestoneAge = "40",
  eventDate = "June 25th",
  eventTime = "7 p.m.",
  venueText = "12th Knot\nSea Containers,\nLondon",
}) => {
  const titleLines = String(honoreeTitle || "Sarah's Birthday")
    .split("\n")
    .filter(Boolean);
  const venueLines = String(venueText || "12th Knot\nSea Containers,\nLondon")
    .split("\n")
    .filter(Boolean);

  return (
    <div className="position-relative w-100 h-100 overflow-hidden nc-no-select nc-peach-paper">
      <div className="position-absolute top-0 start-0 end-0 bottom-0 nc-no-pointer nc-paper-grain" />

      <div className="position-absolute z-2 text-start nc-bday-title-card">
        {titleLines.length > 1 ? (
          titleLines.map((line, idx) => (
            <p
              key={idx}
              className="nc-font-handwritten fw-semibold mb-0 nc-ink-text nc-bday-card-h"
            >
              {line}
            </p>
          ))
        ) : (
          <p className="nc-font-handwritten fw-semibold mb-0 nc-ink-text nc-bday-card-h nc-bday-heading-wrap">
            {honoreeTitle}
          </p>
        )}
      </div>

      <div className="position-relative z-1 mx-auto d-flex align-items-center justify-content-center nc-bday-art-card">
        <AnotherRoundInkIllustration milestoneAge={milestoneAge} />
      </div>

      <div className="position-absolute z-2 text-start nc-bday-venue-card">
        {venueLines.map((line, i) => (
          <p
            key={i}
            className="nc-font-handwritten fw-medium mb-0 nc-ink-text nc-bday-card-sub"
          >
            {line}
          </p>
        ))}
      </div>

      <div className="position-absolute z-2 text-start nc-bday-date-card">
        <p className="nc-font-handwritten fw-medium mb-0 nc-ink-text nc-bday-card-sub">
          {eventDate}
        </p>
        <p className="nc-font-handwritten fw-medium mb-0 nc-ink-text nc-bday-card-sub">
          {eventTime}
        </p>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * PAPER COLORWAY PRESETS ("GLIMPSE INTO FOREVER" CLASSIC WEDDING)
 * ============================================================================
 */
const WEDDING_COLORWAYS = {
  ivory: {
    id: "ivory",
    label: "Ivory Linen",
    swatchBg: "#f6f4ee",
    cardBg: "#f6f4ee",
    inkColor: "#232220",
    mutedInk: "#4d4a44",
    debossOuter: "rgba(130, 122, 108, 0.34)",
    debossInner: "rgba(165, 156, 140, 0.28)",
    debossHighlight: "rgba(255, 255, 255, 0.85)",
  },
  noir: {
    id: "noir",
    label: "Noir Velvet",
    swatchBg: "#1c1c1a",
    cardBg: "#1c1c1a",
    inkColor: "#f3efe6",
    mutedInk: "#c8c1b4",
    debossOuter: "rgba(243, 239, 230, 0.28)",
    debossInner: "rgba(197, 160, 89, 0.34)",
    debossHighlight: "rgba(255, 255, 255, 0.08)",
  },
  sage: {
    id: "sage",
    label: "Sage Mist",
    swatchBg: "#cbd7c6",
    cardBg: "#cbd7c6",
    inkColor: "#1e261d",
    mutedInk: "#3d493b",
    debossOuter: "rgba(42, 56, 40, 0.3)",
    debossInner: "rgba(62, 77, 59, 0.24)",
    debossHighlight: "rgba(255, 255, 255, 0.55)",
  },
};

const WeddingCoupleCameoIllustration = ({ uniqueId = "cameo-art" }) => (
  <svg
    viewBox="0 0 220 290"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-100 h-100 nc-cameo-svg"
    aria-label="Monochrome editorial portrait of couple embracing outdoors"
  >
    <defs>
      <linearGradient id={`${uniqueId}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#d9d9d7" />
        <stop offset="58%" stopColor="#ededeb" />
        <stop offset="72%" stopColor="#c9c9c6" />
        <stop offset="100%" stopColor="#7c7c79" />
      </linearGradient>
      <linearGradient id={`${uniqueId}-dress`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#f5f5f3" />
        <stop offset="55%" stopColor="#dcdcd9" />
        <stop offset="100%" stopColor="#a8a8a4" />
      </linearGradient>
      <linearGradient id={`${uniqueId}-denim`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#353534" />
        <stop offset="55%" stopColor="#525250" />
        <stop offset="100%" stopColor="#262625" />
      </linearGradient>
    </defs>

    <rect width="220" height="290" fill={`url(#${uniqueId}-sky)`} />
    <path
      d="M0 192 Q58 184 115 190 T220 186 L220 290 L0 290 Z"
      fill="#8b8b88"
      opacity="0.72"
    />
    <path
      d="M0 206 Q80 198 155 205 T220 202 L220 290 L0 290 Z"
      fill="#6f6f6c"
      opacity="0.82"
    />
    <path
      d="M112 132 C136 122 174 114 202 124 C214 129 216 144 204 152 C186 163 166 166 154 176 C168 202 176 244 178 290 L108 290 L106 164 Z"
      fill={`url(#${uniqueId}-dress)`}
    />
    <path
      d="M54 134 C50 156 52 182 58 204 L112 204 C116 180 116 154 110 132 Z"
      fill="#474745"
    />
    <path
      d="M58 202 L112 202 L116 290 L55 290 Z"
      fill={`url(#${uniqueId}-denim)`}
    />
    <rect x="57" y="199" width="56" height="6" rx="2" fill="#1e1e1d" />
    <path
      d="M116 92 C128 84 148 88 158 104 C168 120 176 144 186 160 C174 166 158 164 148 154 C140 166 128 172 118 166 Z"
      fill="#262625"
    />
    <path
      d="M114 96 C124 94 133 101 134 112 C135 122 128 130 119 131 C111 131 106 124 106 114 C106 104 109 98 114 96 Z"
      fill="#d6d6d3"
    />
    <path
      d="M74 92 C86 90 100 96 103 108 C105 118 99 127 89 128 C79 128 72 120 72 108 Z"
      fill="#c9c9c5"
    />
    <path
      d="M52 84 C54 64 64 56 76 57 C82 58 86 60 92 58 C100 56 106 65 106 82 Z"
      fill="#4c4c49"
    />
    <path
      d="M32 86 C46 77 78 75 114 82 C121 84 123 88 116 90 C84 92 52 94 33 91 C29 90 29 88 32 86 Z"
      fill="#5e5e5b"
    />
    <path
      d="M66 146 C82 156 102 162 122 160 C127 160 129 166 123 168 C100 171 78 166 60 156 Z"
      fill="#c7c7c3"
    />
  </svg>
);

const GlimpseIntoForeverCardArtwork = ({
  coupleNames = "RENÉE & GÉRARD",
  invitationLine = "invite you to celebrate their marriage",
  eventDate = "TUESDAY, JULY 21, 2026",
  eventTime = "AT FOUR IN THE AFTERNOON",
  venueName = "ANSONIA HOTEL",
  colorwayId = "ivory",
  photoUrl = "",
  bwFilter = true,
  instanceId = "full",
}) => {
  const palette = WEDDING_COLORWAYS[colorwayId] || WEDDING_COLORWAYS.ivory;
  const clipId = `nc-scallop-clip-${instanceId}`;

  const outerSvgPath =
    "M 34 0 L 326 0 A 34 34 0 0 0 360 34 L 360 476 A 34 34 0 0 0 326 510 L 34 510 A 34 34 0 0 0 0 476 L 0 34 A 34 34 0 0 0 34 0 Z";
  const frameStep1Path =
    "M 39 10 L 321 10 A 29 29 0 0 0 350 39 L 350 471 A 29 29 0 0 0 321 500 L 39 500 A 29 29 0 0 0 10 471 L 10 39 A 29 29 0 0 0 39 10 Z";
  const frameStep2Path =
    "M 42 16 L 318 16 A 26 26 0 0 0 344 42 L 344 468 A 26 26 0 0 0 318 494 L 42 494 A 26 26 0 0 0 16 468 L 16 42 A 26 26 0 0 0 42 16 Z";

  return (
    <div className="position-relative w-100 h-100 nc-no-select">
      <svg width="0" height="0" className="position-absolute" aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path transform="scale(0.00277778, 0.00196078)" d={outerSvgPath} />
          </clipPath>
        </defs>
      </svg>

      <div
        className="position-relative w-100 h-100 d-flex flex-column align-items-center justify-content-between overflow-hidden"
        style={{
          backgroundColor: palette.cardBg,
          color: palette.inkColor,
          clipPath: `url(#${clipId})`,
          padding: "9.5% 11% 8.5%",
        }}
      >
        <div className="position-absolute top-0 start-0 end-0 bottom-0 nc-no-pointer nc-paper-grain" />

        <svg
          viewBox="0 0 360 510"
          preserveAspectRatio="none"
          className="position-absolute top-0 start-0 w-100 h-100 nc-no-pointer"
          aria-hidden="true"
        >
          <path
            d={frameStep1Path}
            fill="none"
            stroke={palette.debossHighlight}
            strokeWidth="1.6"
            transform="translate(0.7, 0.8)"
          />
          <path
            d={frameStep1Path}
            fill="none"
            stroke={palette.debossOuter}
            strokeWidth="1.15"
          />
          <path
            d={frameStep2Path}
            fill="none"
            stroke={palette.debossInner}
            strokeWidth="1"
          />
        </svg>

        <div className="position-relative z-1 w-100 text-center pt-1">
          <p
            className="mb-0 text-uppercase fw-medium"
            style={{
              color: palette.inkColor,
              fontSize: "0.62rem",
              letterSpacing: "0.24em",
              paddingLeft: "0.24em",
            }}
          >
            {coupleNames || "RENÉE & GÉRARD"}
          </p>
        </div>

        <div
          className="position-relative z-1 my-auto d-flex align-items-center justify-content-center"
          style={{
            width: "45%",
            aspectRatio: "3 / 4.05",
            borderRadius: "50%",
            padding: "3px",
            border: `1px solid ${palette.debossOuter}`,
            backgroundColor: palette.cardBg,
          }}
        >
          <div
            className="w-100 h-100 overflow-hidden position-relative"
            style={{
              borderRadius: "50%",
              border: `1px solid ${palette.debossInner}`,
            }}
          >
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={coupleNames}
                className="w-100 h-100"
                style={{
                  objectFit: "cover",
                  filter: bwFilter ? "grayscale(100%) contrast(1.08)" : "none",
                }}
              />
            ) : (
              <div
                className="w-100 h-100"
                style={{
                  filter: bwFilter
                    ? "grayscale(100%) contrast(1.04)"
                    : "sepia(18%)",
                }}
              >
                <WeddingCoupleCameoIllustration uniqueId={instanceId} />
              </div>
            )}
          </div>
        </div>

        <div className="position-relative z-1 w-100 text-center pb-1">
          <p
            className="nc-font-serif fst-italic mb-1"
            style={{
              color: palette.inkColor,
              fontSize: "0.78rem",
              lineHeight: 1.2,
            }}
          >
            {invitationLine || "invite you to celebrate their marriage"}
          </p>

          <p
            className="mb-0 text-uppercase fw-medium"
            style={{
              color: palette.inkColor,
              fontSize: "0.46rem",
              letterSpacing: "0.18em",
              lineHeight: 1.5,
            }}
          >
            {eventDate || "TUESDAY, JULY 21, 2026"}
          </p>
          <p
            className="mb-0 text-uppercase fw-medium"
            style={{
              color: palette.inkColor,
              fontSize: "0.46rem",
              letterSpacing: "0.18em",
              lineHeight: 1.5,
            }}
          >
            {eventTime || "AT FOUR IN THE AFTERNOON"}
          </p>

          <p
            className="mb-0 text-uppercase fw-semibold"
            style={{
              color: palette.mutedInk,
              marginTop: "6px",
              fontSize: "0.44rem",
              letterSpacing: "0.22em",
            }}
          >
            {venueName || "ANSONIA HOTEL"}
          </p>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * KIDS BIRTHDAY COLORWAY PRESETS ("BALLOON & CROWN JAMBOREE")
 * ============================================================================
 */
const KIDS_BDAY_COLORWAYS = {
  sunny: {
    id: "sunny",
    label: "Sunny Sky",
    swatchBg: "#bfe3f7",
    cardBg: "#fffdf8",
    scallopBorder: "#7ec4e8",
    innerBorder: "#f4b942",
    headlineColor: "#1f4e78",
    subtitleColor: "#e06d3b",
    metaColor: "#365875",
    buntingColors: ["#ff7b7b", "#ffd166", "#6ec6ff", "#8ce0a8", "#c89bff"],
    balloonColors: ["#ff7b7b", "#6ec6ff", "#ffd166"],
    cakeFrosting: "#ff9eb5",
    cakeBase: "#ffe39f",
    confettiColors: ["#ff7b7b", "#ffd166", "#6ec6ff", "#8ce0a8", "#c89bff"],
  },
  berry: {
    id: "berry",
    label: "Berry Sorbet",
    swatchBg: "#f9c5d5",
    cardBg: "#fffdf9",
    scallopBorder: "#f29cb8",
    innerBorder: "#f4b942",
    headlineColor: "#7a2048",
    subtitleColor: "#d94e78",
    metaColor: "#69344c",
    buntingColors: ["#ff6f91", "#ffc75f", "#ff9671", "#d65db1", "#845ec2"],
    balloonColors: ["#ff6f91", "#ffc75f", "#d65db1"],
    cakeFrosting: "#ff7597",
    cakeBase: "#ffd6e0",
    confettiColors: ["#ff6f91", "#ffc75f", "#ff9671", "#d65db1", "#845ec2"],
  },
  mint: {
    id: "mint",
    label: "Mint Safari",
    swatchBg: "#bce8d3",
    cardBg: "#fffef9",
    scallopBorder: "#7ccca6",
    innerBorder: "#f4b942",
    headlineColor: "#1c523c",
    subtitleColor: "#e07a35",
    metaColor: "#355c4b",
    buntingColors: ["#52b788", "#ffb703", "#fb8500", "#4ea8de", "#9b5de5"],
    balloonColors: ["#52b788", "#ffb703", "#4ea8de"],
    cakeFrosting: "#74c69d",
    cakeBase: "#ffe8a3",
    confettiColors: ["#52b788", "#ffb703", "#fb8500", "#4ea8de", "#9b5de5"],
  },
};

const KidsBirthdayCardArtwork = ({
  childName = "Leo",
  age = "5",
  headline = "LEO TURNS 5!",
  subtitle = "You're invited to a birthday bash!",
  eventDate = "SATURDAY, JUNE 14",
  eventTime = "2:00 PM",
  venueName = "SUNSHINE GARDEN PAVILION",
  colorwayId = "sunny",
}) => {
  const palette = KIDS_BDAY_COLORWAYS[colorwayId] || KIDS_BDAY_COLORWAYS.sunny;
  const displayHeadline =
    headline && headline.trim()
      ? headline
      : `${String(childName || "LEO").toUpperCase()} TURNS ${age || "5"}!`;

  return (
    <div
      className="position-relative w-100 h-100 overflow-hidden nc-no-select d-flex flex-column align-items-center justify-content-between"
      style={{
        backgroundColor: palette.cardBg,
        borderRadius: "16px",
        padding: "7% 7.5% 6%",
        border: `2px solid ${palette.scallopBorder}`,
      }}
    >
      <svg
        viewBox="0 0 360 480"
        preserveAspectRatio="none"
        className="position-absolute top-0 start-0 w-100 h-100 nc-no-pointer"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="10"
          width="340"
          height="460"
          rx="14"
          fill="none"
          stroke={palette.innerBorder}
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        <circle cx="34" cy="86" r="3.5" fill={palette.confettiColors[0]} />
        <circle cx="326" cy="92" r="3.5" fill={palette.confettiColors[1]} />
        <circle cx="42" cy="240" r="3" fill={palette.confettiColors[2]} />
        <circle cx="318" cy="250" r="3.5" fill={palette.confettiColors[3]} />
        <circle cx="52" cy="395" r="3" fill={palette.confettiColors[4]} />
        <circle cx="308" cy="390" r="3" fill={palette.confettiColors[0]} />
      </svg>

      {/* Top Bunting Flags */}
      <div className="position-relative z-1 w-100">
        <svg
          viewBox="0 0 320 52"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-100 h-auto"
          aria-hidden="true"
        >
          <path
            d="M4 6 Q160 32 316 6"
            stroke="#94a3b8"
            strokeWidth="1.5"
            fill="none"
          />
          <polygon points="22,11 48,15 32,34" fill={palette.buntingColors[0]} />
          <polygon points="58,16 86,19 70,39" fill={palette.buntingColors[1]} />
          <polygon
            points="96,20 124,21 109,42"
            fill={palette.buntingColors[2]}
          />
          <polygon
            points="146,22 174,22 160,44"
            fill={palette.buntingColors[3]}
          />
          <polygon
            points="196,21 224,20 211,42"
            fill={palette.buntingColors[4]}
          />
          <polygon
            points="234,19 262,16 250,39"
            fill={palette.buntingColors[0]}
          />
          <polygon
            points="272,15 298,11 288,34"
            fill={palette.buntingColors[1]}
          />
        </svg>
      </div>

      {/* Golden Crown + Headline + Balloons & Tiered Cake */}
      <div className="position-relative z-1 w-100 my-auto d-flex flex-column align-items-center text-center">
        <svg
          viewBox="0 0 64 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "34px", height: "auto", marginBottom: "4px" }}
          aria-hidden="true"
        >
          <path
            d="M8 32L4 12L19 21L32 7L45 21L60 12L56 32H8Z"
            fill="#f4b942"
            stroke="#d48c1c"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect x="8" y="32" width="48" height="5" rx="2.5" fill="#e59e24" />
          <circle cx="4" cy="10" r="2.5" fill="#ff7b7b" />
          <circle cx="32" cy="5" r="3" fill="#6ec6ff" />
          <circle cx="60" cy="10" r="2.5" fill="#8ce0a8" />
        </svg>

        <h4
          className="nc-font-fredoka fw-bold mb-1 text-uppercase"
          style={{
            color: palette.headlineColor,
            fontSize: "1.18rem",
            lineHeight: 1.08,
            letterSpacing: "0.03em",
          }}
        >
          {displayHeadline}
        </h4>

        <p
          className="nc-font-handwritten fw-semibold mb-1"
          style={{
            color: palette.subtitleColor,
            fontSize: "0.95rem",
            lineHeight: 1.1,
          }}
        >
          {subtitle || "You're invited to a birthday bash!"}
        </p>

        <svg
          viewBox="0 0 280 145"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: "80%", height: "auto", marginTop: "4px" }}
          aria-label="Festive birthday balloons and tiered birthday cake"
        >
          <path
            d="M46 66 Q38 98 50 132"
            stroke="#94a3b8"
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M68 54 Q62 92 52 132"
            stroke="#94a3b8"
            strokeWidth="1.4"
            fill="none"
          />
          <ellipse
            cx="44"
            cy="44"
            rx="18"
            ry="22"
            fill={palette.balloonColors[0]}
          />
          <polygon points="44,66 40,71 48,71" fill={palette.balloonColors[0]} />

          <ellipse
            cx="68"
            cy="32"
            rx="19"
            ry="23"
            fill={palette.balloonColors[1]}
          />
          <polygon points="68,55 64,60 72,60" fill={palette.balloonColors[1]} />

          <path
            d="M234 66 Q242 98 230 132"
            stroke="#94a3b8"
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M212 54 Q218 92 228 132"
            stroke="#94a3b8"
            strokeWidth="1.4"
            fill="none"
          />
          <ellipse
            cx="236"
            cy="44"
            rx="18"
            ry="22"
            fill={palette.balloonColors[2]}
          />
          <polygon
            points="236,66 232,71 240,71"
            fill={palette.balloonColors[2]}
          />

          <ellipse
            cx="212"
            cy="32"
            rx="19"
            ry="23"
            fill={palette.balloonColors[0]}
          />
          <polygon
            points="212,55 208,60 216,60"
            fill={palette.balloonColors[0]}
          />

          <rect x="92" y="128" width="96" height="6" rx="3" fill="#cbd5e1" />
          <path d="M128 134H152L158 142H122L128 134Z" fill="#94a3b8" />

          <rect
            x="98"
            y="96"
            width="84"
            height="32"
            rx="8"
            fill={palette.cakeBase}
          />
          <path
            d="M98 104 Q108 113 119 104 Q130 113 140 104 Q150 113 161 104 Q172 113 182 104 V98 C182 95 179 94 176 94 H104 C101 94 98 95 98 98 Z"
            fill={palette.cakeFrosting}
          />

          <rect x="112" y="68" width="56" height="28" rx="7" fill="#fff3d6" />
          <path
            d="M112 75 Q121 83 131 75 Q140 83 149 75 Q159 83 168 75 V70 C168 67 165 66 162 66 H118 C115 66 112 67 112 70 Z"
            fill={palette.balloonColors[1]}
          />

          <rect x="124" y="48" width="5" height="18" rx="2" fill="#ff7b7b" />
          <rect x="137.5" y="45" width="5" height="21" rx="2" fill="#f4b942" />
          <rect x="151" y="48" width="5" height="18" rx="2" fill="#8ce0a8" />

          <path
            d="M126.5 38 Q130 43 126.5 47 Q123 43 126.5 38 Z"
            fill="#ff9f1c"
          />
          <path
            d="M140 35 Q143.5 40 140 44 Q136.5 40 140 35 Z"
            fill="#ff9f1c"
          />
          <path
            d="M153.5 38 Q157 43 153.5 47 Q150 43 153.5 38 Z"
            fill="#ff9f1c"
          />
        </svg>
      </div>

      {/* Bottom Event Date, Time & Venue */}
      <div className="position-relative z-1 w-100 text-center pt-1">
        <p
          className="nc-font-fredoka fw-semibold mb-0 text-uppercase"
          style={{
            color: palette.headlineColor,
            fontSize: "0.56rem",
            letterSpacing: "0.1em",
          }}
        >
          {eventDate || "SATURDAY, JUNE 14"} &bull; {eventTime || "2:00 PM"}
        </p>
        <p
          className="mb-0 text-uppercase fw-semibold"
          style={{
            color: palette.metaColor,
            marginTop: "2px",
            fontSize: "0.48rem",
            letterSpacing: "0.14em",
          }}
        >
          {venueName || "SUNSHINE GARDEN PAVILION"}
        </p>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * STATIC INVITATION CARD COMPONENT (BOOTSTRAP 5 + GATED DOWNLOAD)
 * ============================================================================
 */
const StaticInvitationGridCard = ({
  template,
  showCategoryBadge = false,
  user,
  isPurchased,
  onRequireLogin,
  onOpenPaymentModal,
  onClearCustomSlot,
}) => {
  const cardArtRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Per-card customization state
  const [holidayId, setHolidayId] = useState(
    template.defaultHolidayId || "christmas",
  );
  const [customHolidayTitle, setCustomHolidayTitle] = useState(
    template.title || "",
  );
  const [customHolidayDate, setCustomHolidayDate] = useState("");
  const [customHolidayTime, setCustomHolidayTime] = useState("");
  const [customHolidayLocation, setCustomHolidayLocation] = useState("");

  const [kidsColorwayId, setKidsColorwayId] = useState(
    template.defaultKidsColorway || "sunny",
  );
  const [kidsName, setKidsName] = useState(template.defaultKidsName || "Leo");
  const [kidsAge, setKidsAge] = useState(template.defaultKidsAge || "5");
  const [kidsHeadline, setKidsHeadline] = useState(
    template.defaultKidsHeadline || "LEO TURNS 5!",
  );
  const [kidsDate, setKidsDate] = useState(
    template.defaultKidsDate || "SATURDAY, JUNE 14",
  );
  const [kidsTime, setKidsTime] = useState(
    template.defaultKidsTime || "2:00 PM",
  );
  const [kidsVenue, setKidsVenue] = useState(
    template.defaultKidsVenue || "SUNSHINE GARDEN PAVILION",
  );

  const [bdayHonoree, setBdayHonoree] = useState(
    template.defaultBdayHonoree || "Sarah's Birthday",
  );
  const [bdayAge, setBdayAge] = useState(template.defaultBdayAge || "40");
  const [bdayDate, setBdayDate] = useState(
    template.defaultBdayDate || "June 25th",
  );
  const [bdayTime, setBdayTime] = useState(template.defaultBdayTime || "7 p.m.");
  const [bdayVenue, setBdayVenue] = useState(
    template.defaultBdayVenue || "12th Knot\nSea Containers,\nLondon",
  );

  const [wedColorwayId, setWedColorwayId] = useState(
    template.defaultWeddingColorway || "ivory",
  );
  const [wedCouple, setWedCouple] = useState(
    template.defaultWedCouple || "RENÉE & GÉRARD",
  );
  const [wedDate, setWedDate] = useState(
    template.defaultWedDate || "TUESDAY, JULY 21, 2026",
  );
  const [wedTime, setWedTime] = useState(
    template.defaultWedTime || "AT FOUR IN THE AFTERNOON",
  );
  const [wedVenue, setWedVenue] = useState(
    template.defaultWedVenue || "ANSONIA HOTEL",
  );
  const [wedPhotoUrl, setWedPhotoUrl] = useState("");

  const categoryInfo = CATEGORY_META[template.category];
  const price = Number(template.price ?? 149);

  const triggerPngDownload = useCallback(async () => {
    setIsExporting(true);
    const slug = String(template.title || "noel-invitation")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    await exportStaticCardToPng(cardArtRef.current, `${slug}.png`, {
      title:
        template.templateType === "kids-bday"
          ? kidsHeadline
          : template.templateType === "birthday"
            ? bdayHonoree
            : template.templateType === "wedding"
              ? wedCouple
              : customHolidayTitle || template.title,
      subtitle: template.editionLabel,
      date:
        template.templateType === "kids-bday"
          ? kidsDate
          : template.templateType === "birthday"
            ? bdayDate
            : template.templateType === "wedding"
              ? wedDate
              : customHolidayDate || "December 20, 2026",
      time:
        template.templateType === "kids-bday"
          ? kidsTime
          : template.templateType === "birthday"
            ? bdayTime
            : template.templateType === "wedding"
              ? wedTime
              : customHolidayTime || "7:30 PM",
      venue:
        template.templateType === "kids-bday"
          ? kidsVenue
          : template.templateType === "birthday"
            ? bdayVenue.replace(/\n/g, ", ")
            : template.templateType === "wedding"
              ? wedVenue
              : customHolidayLocation || "The Conservatory",
      bgColor:
        template.templateType === "birthday"
          ? "#f1ccb0"
          : template.templateType === "kids-bday"
            ? "#fffdf8"
            : "#FFFDF9",
      borderColor: template.accentColor || "#C5A059",
      textColor: "#1C1917",
    });

    setIsExporting(false);
  }, [
    template,
    kidsHeadline,
    kidsDate,
    kidsTime,
    kidsVenue,
    bdayHonoree,
    bdayDate,
    bdayTime,
    bdayVenue,
    wedCouple,
    wedDate,
    wedTime,
    wedVenue,
    customHolidayTitle,
    customHolidayDate,
    customHolidayTime,
    customHolidayLocation,
  ]);

  const handleDownloadAction = () => {
    if (!user) {
      onRequireLogin(template, triggerPngDownload);
      return;
    }
    if (!isPurchased && price > 0) {
      onOpenPaymentModal(template, triggerPngDownload);
      return;
    }
    triggerPngDownload();
  };

  return (
    <article className="card h-100 rounded-4 shadow-sm overflow-hidden nc-template-card">
      {/* Top Static Invitation Preview Stage */}
      <div
        className="position-relative p-3 p-sm-4 border-bottom d-flex flex-column align-items-center justify-content-center"
        style={{
          backgroundColor:
            template.templateType === "birthday"
              ? "#252523"
              : template.templateType === "kids-bday"
                ? "#fffaf0"
                : template.templateType === "wedding"
                  ? "#eceae4"
                  : "#F3EDE2",
          borderColor: "rgba(197, 160, 89, 0.35)",
        }}
      >
        {/* Top Row: Price / Unlocked Badge & Customize Toggle */}
        <div className="w-100 d-flex align-items-center justify-content-between gap-2 mb-3">
          {isPurchased ? (
            <span className="badge rounded-pill bg-success d-inline-flex align-items-center gap-1 px-3 py-2 nc-badge-micro">
              <CheckCircle2 size={12} />
              <span>Unlocked &bull; Paid</span>
            </span>
          ) : (
            <span
              className="badge rounded-pill d-inline-flex align-items-center gap-1 px-3 py-2 nc-badge-micro"
              style={{
                backgroundColor: "#1B3B2B",
                color: "#FAF7F2",
                border: "1px solid #C5A059",
              }}
            >
              <span>₹{price} &bull; Static PNG</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => setShowCustomForm((prev) => !prev)}
            className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 nc-video-toggle-btn"
          >
            <SlidersHorizontal size={12} style={{ color: "#8B2635" }} />
            <span>{showCustomForm ? "Done" : "Customize"}</span>
          </button>
        </div>

        {/* Static Flat Invitation Card (3:4 Print Aspect Ratio) */}
        <div
          ref={cardArtRef}
          className="w-100 shadow rounded-3 overflow-hidden"
          style={{ maxWidth: "272px", aspectRatio: "3 / 4" }}
        >
          {template.templateType === "kids-bday" ? (
            <KidsBirthdayCardArtwork
              childName={kidsName}
              age={kidsAge}
              headline={kidsHeadline}
              eventDate={kidsDate}
              eventTime={kidsTime}
              venueName={kidsVenue}
              colorwayId={kidsColorwayId}
            />
          ) : template.templateType === "birthday" ? (
            <AnotherRoundCardArtwork
              honoreeTitle={bdayHonoree}
              milestoneAge={bdayAge}
              eventDate={bdayDate}
              eventTime={bdayTime}
              venueText={bdayVenue}
            />
          ) : template.templateType === "wedding" ? (
            <GlimpseIntoForeverCardArtwork
              coupleNames={wedCouple}
              eventDate={wedDate}
              eventTime={wedTime}
              venueName={wedVenue}
              colorwayId={wedColorwayId}
              photoUrl={wedPhotoUrl}
              instanceId={template.id}
            />
          ) : (
            <HolidayStaticCardArtwork
              holidayId={holidayId}
              customTitle={customHolidayTitle}
              customDate={customHolidayDate}
              customTime={customHolidayTime}
              customLocation={customHolidayLocation}
              customNote={template.isBuiltIn ? "" : template.description}
            />
          )}
        </div>

        {/* Inline Live Customizer Drawer */}
        {showCustomForm && (
          <div className="w-100 mt-3 p-3 rounded-3 bg-white border shadow-sm text-start nc-fade-in-up">
            {template.templateType === "kids-bday" && (
              <>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="nc-micro-label text-dark">
                    Customize Kids Card
                  </span>
                  <div className="d-flex gap-1">
                    {Object.values(KIDS_BDAY_COLORWAYS).map((cw) => (
                      <button
                        key={cw.id}
                        type="button"
                        onClick={() => setKidsColorwayId(cw.id)}
                        title={cw.label}
                        className="btn p-0 rounded-circle nc-colorway-dot"
                        style={{
                          backgroundColor: cw.swatchBg,
                          border:
                            kidsColorwayId === cw.id
                              ? "2px solid #1f4e78"
                              : "1px solid #ccc",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="row g-2">
                  <div className="col-8">
                    <input
                      type="text"
                      value={kidsName}
                      onChange={(e) => {
                        setKidsName(e.target.value);
                        setKidsHeadline(
                          `${String(e.target.value || "LEO").toUpperCase()} TURNS ${kidsAge || "5"}!`,
                        );
                      }}
                      placeholder="Child Name"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-4">
                    <input
                      type="text"
                      maxLength={3}
                      value={kidsAge}
                      onChange={(e) => {
                        setKidsAge(e.target.value);
                        setKidsHeadline(
                          `${String(kidsName || "LEO").toUpperCase()} TURNS ${e.target.value || "5"}!`,
                        );
                      }}
                      placeholder="Age"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={kidsDate}
                      onChange={(e) => setKidsDate(e.target.value)}
                      placeholder="Date"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={kidsTime}
                      onChange={(e) => setKidsTime(e.target.value)}
                      placeholder="Time"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-12">
                    <input
                      type="text"
                      value={kidsVenue}
                      onChange={(e) => setKidsVenue(e.target.value)}
                      placeholder="Venue"
                      className="form-control form-control-sm"
                    />
                  </div>
                </div>
              </>
            )}

            {template.templateType === "birthday" && (
              <>
                <span className="nc-micro-label text-dark d-block mb-2">
                  Customize Adult Birthday
                </span>
                <div className="row g-2">
                  <div className="col-8">
                    <input
                      type="text"
                      value={bdayHonoree}
                      onChange={(e) => setBdayHonoree(e.target.value)}
                      placeholder="Honoree Title"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-4">
                    <input
                      type="text"
                      maxLength={3}
                      value={bdayAge}
                      onChange={(e) => setBdayAge(e.target.value)}
                      placeholder="Age"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={bdayDate}
                      onChange={(e) => setBdayDate(e.target.value)}
                      placeholder="Date"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={bdayTime}
                      onChange={(e) => setBdayTime(e.target.value)}
                      placeholder="Time"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-12">
                    <input
                      type="text"
                      value={bdayVenue}
                      onChange={(e) => setBdayVenue(e.target.value)}
                      placeholder="Venue"
                      className="form-control form-control-sm"
                    />
                  </div>
                </div>
              </>
            )}

            {template.templateType === "wedding" && (
              <>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="nc-micro-label text-dark">
                    Customize Wedding Card
                  </span>
                  <div className="d-flex gap-1">
                    {Object.values(WEDDING_COLORWAYS).map((cw) => (
                      <button
                        key={cw.id}
                        type="button"
                        onClick={() => setWedColorwayId(cw.id)}
                        title={cw.label}
                        className="btn p-0 rounded-circle nc-colorway-dot"
                        style={{
                          backgroundColor: cw.swatchBg,
                          border:
                            wedColorwayId === cw.id
                              ? "2px solid #C5A059"
                              : "1px solid #ccc",
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="row g-2">
                  <div className="col-12">
                    <input
                      type="text"
                      value={wedCouple}
                      onChange={(e) => setWedCouple(e.target.value)}
                      placeholder="Couple Names"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={wedDate}
                      onChange={(e) => setWedDate(e.target.value)}
                      placeholder="Wedding Date"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={wedVenue}
                      onChange={(e) => setWedVenue(e.target.value)}
                      placeholder="Venue"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-12">
                    <label className="btn btn-sm w-100 nc-btn-outline-pine mb-0">
                      <Upload size={12} className="me-1" />
                      {wedPhotoUrl ? "Change Portrait" : "Upload Couple Photo"}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setWedPhotoUrl(URL.createObjectURL(f));
                        }}
                        className="d-none"
                      />
                    </label>
                  </div>
                </div>
              </>
            )}

            {template.templateType === "holiday" && (
              <>
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="nc-micro-label text-dark">
                    Customize Holiday Card
                  </span>
                  <select
                    value={holidayId}
                    onChange={(e) => setHolidayId(e.target.value)}
                    className="form-select form-select-sm w-auto"
                  >
                    {Object.values(HOLIDAY_THEMES).map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="row g-2">
                  <div className="col-12">
                    <input
                      type="text"
                      value={customHolidayTitle}
                      onChange={(e) => setCustomHolidayTitle(e.target.value)}
                      placeholder="Event Title"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={customHolidayDate}
                      onChange={(e) => setCustomHolidayDate(e.target.value)}
                      placeholder="Date (e.g., Dec 24)"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-6">
                    <input
                      type="text"
                      value={customHolidayTime}
                      onChange={(e) => setCustomHolidayTime(e.target.value)}
                      placeholder="Time (e.g., 7:30 PM)"
                      className="form-control form-control-sm"
                    />
                  </div>
                  <div className="col-12">
                    <input
                      type="text"
                      value={customHolidayLocation}
                      onChange={(e) => setCustomHolidayLocation(e.target.value)}
                      placeholder="Venue Address"
                      className="form-control form-control-sm"
                    />
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Card Body & Gated Download Button */}
      <div className="card-body p-4 d-flex flex-column justify-content-between">
        <div>
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span className="nc-micro-label" style={{ color: "#C5A059" }}>
              {template.editionLabel || "Static Print Edition"}
            </span>

            <div className="d-flex align-items-center gap-2">
              {showCategoryBadge && categoryInfo && (
                <span className="badge rounded-pill nc-category-chip">
                  {categoryInfo.label}
                </span>
              )}

              {!template.isBuiltIn && onClearCustomSlot && (
                <button
                  type="button"
                  onClick={() => onClearCustomSlot(template.id)}
                  className="btn btn-sm p-0 border-0 d-inline-flex align-items-center gap-1 nc-reset-slot-btn"
                >
                  <Trash2 size={12} />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>

          <h3 className="nc-font-serif fs-4 fw-semibold text-dark mb-2 lh-sm">
            {template.title}
          </h3>

          <p className="small mb-3 nc-muted-copy">{template.description}</p>

          {template.tags && template.tags.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mb-4">
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="badge rounded-pill fw-medium nc-tag-pill"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Gated Download CTA: Checks Login -> Checks Payment -> Exports PNG */}
        <button
          type="button"
          onClick={handleDownloadAction}
          disabled={isExporting}
          className="btn w-100 py-2 px-3 rounded-3 d-inline-flex align-items-center justify-content-center gap-2 nc-launch-card-btn"
          style={{
            backgroundColor: isPurchased
              ? "#1B3B2B"
              : !user
                ? "#23140E"
                : "#8B2635",
            color: "#FAF7F2",
            borderColor: "#C5A059",
          }}
        >
          {!user ? (
            <Lock size={15} style={{ color: "#C5A059" }} />
          ) : isPurchased ? (
            <Download size={15} style={{ color: "#C5A059" }} />
          ) : (
            <CreditCard size={15} style={{ color: "#C5A059" }} />
          )}

          <span>
            {isExporting
              ? "Exporting High-Res PNG..."
              : !user
                ? "Login to Download"
                : isPurchased
                  ? "Download Static Card (PNG)"
                  : `Pay ₹${price} & Download`}
          </span>
        </button>
      </div>
    </article>
  );
};

/**
 * ============================================================================
 * DEMO PAYMENT CHECKOUT MODAL (BOOTSTRAP 5)
 * ============================================================================
 */
const DemoPaymentModal = ({
  isOpen,
  template,
  user,
  onClose,
  onConfirmDemoPayment,
}) => {
  const [paymentMethod, setPaymentMethod] = useState("UPI Instant Demo");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen || !template || !user) return null;

  const price = Number(template.price ?? 149);

  const handlePayClick = async () => {
    setIsProcessing(true);
    try {
      await onConfirmDemoPayment(template, paymentMethod);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3 nc-modal-overlay nc-fade-in-up"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-checkout-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card w-100 rounded-4 p-4 p-sm-5 shadow-lg position-relative nc-builder-modal-card"
      >
        <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
          <div>
            <span className="nc-micro-label" style={{ color: "#8B2635" }}>
              Noel &amp; Co. Demo Checkout
            </span>
            <h2
              id="demo-checkout-title"
              className="nc-font-serif fs-2 fw-semibold text-dark mt-1 mb-0"
            >
              Unlock Static Invitation
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center nc-icon-circle-btn"
            aria-label="Close checkout modal"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-3 rounded-3 bg-white border mb-3">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <span className="fw-semibold text-dark">{template.title}</span>
            <span className="fw-bold fs-5" style={{ color: "#1B3B2B" }}>
              ₹{price}
            </span>
          </div>
          <div className="small text-muted">
            1080 &times; 1440 px Print-Ready PNG &bull; Unlimited Re-downloads
          </div>
          <div className="small mt-2 pt-2 border-top text-muted">
            Licensed to: <strong>{user.name}</strong> ({user.email})
          </div>
        </div>

        <div className="mb-4">
          <label className="form-label nc-micro-label text-dark">
            Select Demo Payment Method
          </label>
          <div className="d-flex flex-column gap-2">
            {[
              "UPI Instant Demo (noel@okaxis)",
              "Demo Card •••• 4242",
              "NetBanking Demo",
            ].map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`btn text-start d-flex align-items-center justify-content-between px-3 py-2 rounded-3 nc-swatch-btn ${
                  paymentMethod === method ? "nc-swatch-selected" : ""
                }`}
              >
                <span className="small fw-medium text-dark">{method}</span>
                {paymentMethod === method && (
                  <Check size={15} style={{ color: "#1B3B2B" }} />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 small text-muted mb-3">
          <ShieldCheck size={16} style={{ color: "#1B3B2B" }} />
          <span>
            Demo mode enabled — no real money is charged. Download begins
            automatically after payment.
          </span>
        </div>

        <div className="d-flex align-items-center justify-content-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="btn px-4 py-2 rounded-3 nc-btn-outline-gold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePayClick}
            disabled={isProcessing}
            className="btn px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2 nc-btn-pine"
          >
            <CreditCard size={15} style={{ color: "#C5A059" }} />
            <span>
              {isProcessing
                ? "Processing Payment..."
                : `Pay ₹${price} & Download (Demo)`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * STANDALONE FALLBACK LOGIN MODAL (WHEN RENDERED OUTSIDE App.jsx)
 * ============================================================================
 */
const StandaloneDemoLoginModal = ({ isOpen, onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState("clara.vance@noelandco.com");
  const [name, setName] = useState("Clara Vance");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onLoginSuccess({
      name: name.trim() || "Clara Vance",
      email: email.trim() || "clara.vance@noelandco.com",
      tier: "Atelier Member",
      savedCount: 1,
    });
  };

  return (
    <div
      className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3 nc-modal-overlay nc-fade-in-up"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card w-100 rounded-4 p-4 shadow-lg nc-builder-modal-card"
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="nc-font-serif fs-3 fw-semibold mb-0">
            Sign In to Download
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm rounded-circle nc-icon-circle-btn"
          >
            <X size={15} />
          </button>
        </div>
        <p className="small text-muted mb-3">
          Please sign in to unlock and download static invitation cards.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="form-control nc-input-ivory"
            />
          </div>
          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-control nc-input-ivory"
            />
          </div>
          <button
            type="submit"
            className="btn w-100 py-2 rounded-3 nc-btn-pine"
          >
            Continue to Payment &amp; Download
          </button>
        </form>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * MODAL: "+ ADD NEW STATIC DESIGN" BUILDER (BOOTSTRAP 5)
 * ============================================================================
 */
const AddDesignModal = ({
  isOpen,
  defaultCategory = "holiday",
  onClose,
  onSaveDesign,
}) => {
  const [category, setCategory] = useState(
    defaultCategory === "all" ? "holiday" : defaultCategory,
  );
  const [title, setTitle] = useState("");
  const [occasionInput, setOccasionInput] = useState("Print PNG, Custom");
  const [selectedSwatch, setSelectedSwatch] = useState(STUDIO_SWATCHES[0]);
  const [price, setPrice] = useState("149");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCategory(defaultCategory === "all" ? "holiday" : defaultCategory);
    setTitle("");
    setOccasionInput("Print PNG, Custom Edition");
    setSelectedSwatch(STUDIO_SWATCHES[0]);
    setPrice("149");
    setDescription("");
    setErrorMsg("");
    setIsSaving(false);
  }, [isOpen, defaultCategory]);

  if (!isOpen) return null;

  const templateTypeByCategory = {
    holiday: "holiday",
    "kids-bday": "kids-bday",
    "adult-bday": "birthday",
    wedding: "wedding",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg("Please enter a static invitation title.");
      return;
    }

    const parsedTags = occasionInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setIsSaving(true);
    try {
      await onSaveDesign({
        category,
        templateType: templateTypeByCategory[category] || "holiday",
        price: Math.max(0, Number(price) || 149),
        title: cleanTitle,
        editionLabel: `${parsedTags[0] || "Custom"} Edition`,
        description:
          description.trim() ||
          "Bespoke Noel & Co. static invitation card ready for customization and high-resolution download.",
        tags: parsedTags.length > 0 ? parsedTags : ["Print PNG"],
        themeColor: selectedSwatch.value,
        accentColor: "#C5A059",
        sealColor: selectedSwatch.seal,
      });
      onClose();
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Could not add static design.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 end-0 bottom-0 d-flex align-items-center justify-content-center p-3 nc-modal-overlay nc-fade-in-up"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-design-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card w-100 rounded-4 p-4 p-sm-5 shadow-lg position-relative overflow-auto nc-builder-modal-card"
      >
        <div className="d-flex align-items-start justify-content-between gap-3 mb-4">
          <div>
            <span className="nc-micro-label" style={{ color: "#C5A059" }}>
              Noel &amp; Co. Static Studio
            </span>
            <h2
              id="add-design-modal-title"
              className="nc-font-serif fs-2 fw-semibold text-dark mt-1 mb-0"
            >
              Add Static Invitation Card
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="btn btn-sm rounded-circle d-flex align-items-center justify-content-center nc-icon-circle-btn"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="row g-3 mb-3">
            <div className="col-8">
              <label className="form-label nc-micro-label text-dark">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-select rounded-3 nc-input-ivory"
              >
                <option value="holiday">Holiday</option>
                <option value="kids-bday">Kids Bday</option>
                <option value="adult-bday">Adult Bday</option>
                <option value="wedding">Wedding</option>
              </select>
            </div>
            <div className="col-4">
              <label className="form-label nc-micro-label text-dark">
                Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="form-control rounded-3 nc-input-ivory"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Invitation Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
              placeholder="e.g., Pastel Unicorn 4th Birthday"
              className="form-control rounded-3 nc-input-ivory"
            />
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={occasionInput}
              onChange={(e) => setOccasionInput(e.target.value)}
              className="form-control rounded-3 nc-input-ivory"
            />
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Card Summary
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description displayed below the static card..."
              className="form-control rounded-3 nc-input-ivory nc-no-resize"
            />
          </div>

          {errorMsg && (
            <div className="alert alert-danger py-2 px-3 small mb-3">
              {errorMsg}
            </div>
          )}

          <div className="pt-2 d-flex align-items-center justify-content-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn px-4 py-2 rounded-3 nc-btn-outline-gold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn px-4 py-2 rounded-3 d-inline-flex align-items-center gap-2 nc-btn-pine"
            >
              <Check size={14} style={{ color: "#C5A059" }} />
              <span>Add to Grid</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SHARED HOOK: BOOTSTRAP 5.3.3 & GOOGLE FONTS INJECTION
 * ============================================================================
 */
function useNoelAssets() {
  useEffect(() => {
    const existingBootstrap = document.querySelector(
      'link[data-nc-bootstrap="true"], link[href*="bootstrap"]',
    );
    if (!existingBootstrap) {
      const linkEl = document.createElement("link");
      linkEl.rel = "stylesheet";
      linkEl.href =
        "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
      linkEl.integrity =
        "sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH";
      linkEl.crossOrigin = "anonymous";
      linkEl.setAttribute("data-nc-bootstrap", "true");
      document.head.appendChild(linkEl);
    }

    const existingFonts = document.querySelector(
      'link[data-nc-fonts="true"], link[href*="Cormorant+Garamond"]',
    );
    if (!existingFonts) {
      const fontLink = document.createElement("link");
      fontLink.rel = "stylesheet";
      fontLink.href =
        "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap";
      fontLink.setAttribute("data-nc-fonts", "true");
      document.head.appendChild(fontLink);
    }
  }, []);
}

/**
 * ============================================================================
 * SHARED SCOPED STYLES FOR ALL STATIC INVITATION PAGES (BOOTSTRAP 5)
 * ============================================================================
 */
const NoelScopedStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Fredoka:wght@500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');

    .nc-app-root {
      background-color: #FAF7F2;
      color: #1C1917;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .nc-font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
    .nc-font-handwritten { font-family: 'Caveat', cursive; }
    .nc-font-fredoka { font-family: 'Fredoka', 'Plus Jakarta Sans', sans-serif; }
    .nc-no-select { user-select: none; }
    .nc-no-pointer { pointer-events: none; }
    .nc-no-resize { resize: none; }

    .nc-micro-label {
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-weight: 600;
    }

    .nc-badge-micro {
      font-size: 0.66rem;
      letter-spacing: 0.08em;
    }

    .nc-atelier-overline {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.28em;
      font-weight: 600;
      color: #C5A059;
    }

    .nc-main-wordmark {
      letter-spacing: 0.14em;
      color: #1C1917;
    }

    .nc-subtitle-bar {
      font-size: 0.92rem;
      color: #4A5D58;
      max-width: 660px;
      line-height: 1.65;
    }

    .nc-muted-copy {
      color: #4A5D58;
      line-height: 1.6;
    }

    .nc-gold-line-sm {
      display: inline-block;
      height: 1px;
      width: 44px;
      background-color: #C5A059;
    }

    .nc-category-chip {
      background-color: #FAF7F2;
      border: 1px solid rgba(197, 160, 89, 0.6);
      color: #8B2635;
      font-size: 0.62rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .nc-studio-header {
      border-bottom: 1px solid rgba(197, 160, 89, 0.35);
      background-color: rgba(255, 253, 249, 0.85);
    }

    .nc-header-divider {
      border-top: 1px solid rgba(197, 160, 89, 0.28);
    }

    .nc-filter-tabs {
      background-color: #FAF7F2;
      border-color: rgba(197, 160, 89, 0.48) !important;
    }

    .nc-filter-pill {
      font-size: 0.78rem;
      font-weight: 500;
      border: none;
      transition: all 0.25s ease;
    }

    .nc-btn-pine {
      background-color: #1B3B2B;
      color: #FAF7F2;
      border: 1px solid #C5A059;
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-weight: 600;
    }

    .nc-btn-pine:hover:not(:disabled) {
      background-color: #142D20;
      color: #FAF7F2;
      border-color: #C5A059;
    }

    .nc-btn-outline-gold {
      background-color: #FAF7F2;
      color: #1C1917;
      border: 1px solid rgba(197, 160, 89, 0.65);
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-weight: 600;
    }

    .nc-btn-outline-pine {
      background-color: #FFFDF9;
      color: #1B3B2B;
      border: 1px solid rgba(27, 59, 43, 0.35);
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-weight: 600;
    }

    .nc-template-card {
      background-color: #FFFDF9;
      border: 1px solid rgba(197, 160, 89, 0.55);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .nc-template-card:hover {
      transform: translateY(-3px);
      box-shadow: 0 1rem 2rem rgba(28, 25, 23, 0.12) !important;
    }

    .nc-tag-pill {
      background-color: #FAF7F2;
      border: 1px solid rgba(197, 160, 89, 0.45);
      color: #1B3B2B;
      font-size: 0.7rem;
      padding: 0.35em 0.75em;
    }

    .nc-launch-card-btn {
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-weight: 600;
      border-width: 1px;
      border-style: solid;
    }

    .nc-reset-slot-btn {
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #8B2635;
    }

    .nc-video-toggle-btn {
      background-color: rgba(255, 253, 249, 0.94);
      border: 1px solid rgba(197, 160, 89, 0.65);
      color: #1C1917;
      font-size: 0.64rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      font-weight: 600;
    }

    .nc-colorway-dot {
      width: 18px;
      height: 18px;
    }

    .nc-icon-circle-btn {
      width: 30px;
      height: 30px;
      background-color: #FFFDF9;
      border: 1px solid rgba(197, 160, 89, 0.55);
      color: #1C1917;
    }

    .nc-input-ivory {
      background-color: #FFFDF9;
      border-color: rgba(197, 160, 89, 0.65);
      color: #1C1917;
    }

    /* Holiday Static Card Filigree */
    .nc-filigree {
      width: 28px;
      height: 28px;
      position: absolute;
      pointer-events: none;
    }
    .nc-filigree-tl-sm { top: 10px; left: 10px; }
    .nc-filigree-tr-sm { top: 10px; right: 10px; }
    .nc-filigree-bl-sm { bottom: 10px; left: 10px; }
    .nc-filigree-br-sm { bottom: 10px; right: 10px; }
    .nc-rotate-90 { transform: rotate(90deg); }
    .nc-rotate-n90 { transform: rotate(-90deg); }
    .nc-rotate-180 { transform: rotate(180deg); }

    /* Another Round Peach Cardstock */
    .nc-peach-paper {
      background-color: #f1ccb0;
      background-image:
        radial-gradient(circle at 25% 20%, rgba(255, 245, 235, 0.35) 0%, transparent 55%),
        linear-gradient(165deg, rgba(255,255,255,0.18) 0%, rgba(198,148,112,0.16) 100%);
    }

    .nc-paper-grain {
      opacity: 0.06;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperGrain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperGrain)'/%3E%3C/svg%3E");
    }

    .nc-ink-text { color: #181818; }
    .nc-bday-title-card { top: 12px; left: 14px; transform: rotate(-3.5deg); }
    .nc-bday-card-h { font-size: 1.05rem; line-height: 0.95; }
    .nc-bday-heading-wrap { max-width: 115px; }
    .nc-bday-art-card { width: 80%; padding-top: 8px; }
    .nc-bday-venue-card { bottom: 12px; left: 14px; transform: rotate(-2deg); }
    .nc-bday-date-card { bottom: 16px; right: 14px; transform: rotate(-2.5deg); }
    .nc-bday-card-sub { font-size: 0.72rem; line-height: 1.02; }

    .nc-cameo-svg { display: block; object-fit: cover; }

    .nc-modal-overlay {
      z-index: 1080;
      background-color: rgba(28, 25, 23, 0.65);
      backdrop-filter: blur(4px);
    }

    .nc-builder-modal-card {
      max-width: 520px;
      max-height: 92vh;
      background-color: #FAF7F2;
      border: 1px solid #C5A059;
    }

    .nc-swatch-btn {
      background-color: rgba(255, 253, 249, 0.85);
      border: 1px solid rgba(197, 160, 89, 0.45);
    }

    .nc-swatch-selected {
      background-color: #FFFDF9;
      border-color: #1B3B2B;
      box-shadow: 0 2px 8px rgba(27, 59, 43, 0.15);
    }

    .nc-footer-rule {
      width: 128px;
      height: 1px;
      background-color: rgba(197, 160, 89, 0.45);
    }

    @keyframes ncFadeInUp {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .nc-fade-in-up {
      animation: ncFadeInUp 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `}</style>
);

/**
 * ============================================================================
 * REUSABLE ROUTE PAGE SHELL — STATIC INVITATION CARDS + LOGIN & PAYMENT GATE
 * ============================================================================
 */
function CategoryTemplatesPage({
  category = "all",
  user: externalUser,
  onRequireLogin: externalOnRequireLogin,
  onPurchasesChanged,
}) {
  useNoelAssets();

  const [templates, setTemplates] = useState(INITIAL_INVITATION_TEMPLATES);
  const [filterMode, setFilterMode] = useState("all");
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Standalone user fallback if rendered directly via appRoutes.jsx without App.jsx props
  const [internalUser, setInternalUser] = useState(null);
  const activeUser =
    externalUser !== undefined ? externalUser : internalUser;

  const [standaloneLoginOpen, setStandaloneLoginOpen] = useState(false);
  const [pendingActionAfterLogin, setPendingActionAfterLogin] = useState(null);

  // Payment Checkout Modal state
  const [paymentModalState, setPaymentModalState] = useState({
    isOpen: false,
    template: null,
    onSuccessDownload: null,
  });

  // Track unlocked template IDs for the active user
  const [purchasedIds, setPurchasedIds] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    setFilterMode("all");
  }, [category]);

  // Load saved custom designs from API if available
  useEffect(() => {
    const controller = new AbortController();
    fetchInvitationDesigns(controller.signal)
      .then((savedDesigns) => {
        if (!Array.isArray(savedDesigns) || savedDesigns.length === 0) return;
        setTemplates((prev) => {
          const existingIds = new Set(prev.map((t) => t.id));
          const customOnes = savedDesigns
            .filter((d) => !existingIds.has(d.slotId))
            .map((d, idx) => ({
              ...d,
              id: d.slotId,
              slotNumber: String(prev.length + idx + 1).padStart(2, "0"),
              status: "active",
              isBuiltIn: false,
              price: 149,
              templateType:
                d.category === "kids-bday"
                  ? "kids-bday"
                  : d.category === "adult-bday"
                    ? "birthday"
                    : d.category === "wedding"
                      ? "wedding"
                      : "holiday",
            }));
          return [...prev, ...customOnes];
        });
      })
      .catch(() => {
        // Built-in static templates still display if API is offline
      });

    return () => controller.abort();
  }, []);

  // Load user's unlocked/paid template IDs from localStorage + MongoDB API
  useEffect(() => {
    if (!activeUser?.email) {
      setPurchasedIds([]);
      return;
    }

    const localRecords = readLocalPurchases(activeUser.email);
    const localIds = localRecords.map((r) => r.templateId);
    setPurchasedIds(localIds);

    const controller = new AbortController();
    fetchUserPurchases(activeUser.email, controller.signal)
      .then((serverRecords) => {
        if (!Array.isArray(serverRecords)) return;
        const merged = Array.from(
          new Set([
            ...localIds,
            ...serverRecords.map((r) => r.templateId),
          ]),
        );
        setPurchasedIds(merged);
      })
      .catch(() => {
        // Keep localStorage purchases if backend API is not started
      });

    return () => controller.abort();
  }, [activeUser?.email]);

  const categoryTemplates =
    category === "all"
      ? templates
      : templates.filter((t) => t.category === category);

  const visibleTemplates = categoryTemplates.filter((t) => {
    if (filterMode === "unlocked") return purchasedIds.includes(t.id);
    if (category === "all" && filterMode !== "all") {
      return t.category === filterMode;
    }
    return true;
  });

  const currentCategoryMeta = CATEGORY_META[category] || CATEGORY_META.all;

  const handleRequireLogin = useCallback(
    (template, postDownloadFn) => {
      if (typeof externalOnRequireLogin === "function") {
        externalOnRequireLogin(template, () => {
          setPaymentModalState({
            isOpen: true,
            template,
            onSuccessDownload: postDownloadFn,
          });
        });
        return;
      }

      setPendingActionAfterLogin({ template, postDownloadFn });
      setStandaloneLoginOpen(true);
    },
    [externalOnRequireLogin],
  );

  const handleOpenPaymentModal = useCallback((template, postDownloadFn) => {
    setPaymentModalState({
      isOpen: true,
      template,
      onSuccessDownload: postDownloadFn,
    });
  }, []);

  const handleConfirmDemoPayment = async (template, paymentMethod) => {
    if (!activeUser?.email) return;

    await new Promise((r) => setTimeout(r, 550));

    const purchaseRecord = {
      userEmail: activeUser.email.toLowerCase(),
      templateId: template.id,
      templateTitle: template.title,
      category: template.category,
      amount: Number(template.price ?? 149),
      paymentMethod,
      paidAt: new Date().toISOString(),
    };

    writeLocalPurchase(activeUser.email, purchaseRecord);

    try {
      await confirmTemplatePurchase(purchaseRecord);
    } catch {
      // Already saved locally so demo checkout works even without API server
    }

    setPurchasedIds((prev) =>
      prev.includes(template.id) ? prev : [...prev, template.id],
    );

    if (typeof onPurchasesChanged === "function") {
      onPurchasesChanged();
    }

    const downloadCallback = paymentModalState.onSuccessDownload;
    setPaymentModalState({
      isOpen: false,
      template: null,
      onSuccessDownload: null,
    });

    setToastMessage(
      `Payment confirmed for "${template.title}"! Downloading your high-res PNG...`,
    );
    setTimeout(() => setToastMessage(""), 4500);

    if (typeof downloadCallback === "function") {
      await downloadCallback();
    }
  };

  const handleAddStaticDesign = async (newDesignData) => {
    const customId = `${newDesignData.category}-custom-${Date.now()}`;
    const created = {
      ...newDesignData,
      id: customId,
      slotNumber: String(templates.length + 1).padStart(2, "0"),
      status: "active",
      isBuiltIn: false,
    };

    setTemplates((prev) => [created, ...prev]);

    try {
      await saveInvitationDesign(customId, {
        ...newDesignData,
        videoSrc: "",
      });
    } catch {
      // Keep in state even if custom slot ID is outside fixed backend slots
    }
  };

  const handleDeleteCustomCard = async (id) => {
    setTemplates((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteInvitationDesign(id);
    } catch {
      // Ignore if not stored on server
    }
  };

  return (
    <div className="min-vh-100 w-100 nc-app-root">
      <NoelScopedStyles />

      {/* Category Hero Header */}
      <header className="nc-studio-header">
        <div className="container py-5">
          <div className="d-flex flex-column align-items-center text-center mb-4">
            <div className="d-flex align-items-center gap-3 mb-2">
              <span className="nc-gold-line-sm" />
              <span className="nc-atelier-overline">
                {currentCategoryMeta.eyebrow}
              </span>
              <span className="nc-gold-line-sm" />
            </div>

            <h1 className="nc-font-serif display-4 fw-semibold mb-2 nc-main-wordmark">
              {currentCategoryMeta.heading}
            </h1>

            <p className="mb-0 nc-subtitle-bar">
              {currentCategoryMeta.subtitle}
            </p>
          </div>

          {/* Filter Pills & Add Static Card CTA */}
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 pt-4 nc-header-divider">
            <div
              role="tablist"
              aria-label="Filter static invitation cards"
              className="d-inline-flex flex-wrap align-items-center justify-content-center gap-1 p-1 rounded-pill border nc-filter-tabs"
            >
              {(category === "all"
                ? [
                    { id: "all", label: `All (${categoryTemplates.length})` },
                    { id: "holiday", label: "Holiday" },
                    { id: "kids-bday", label: "Kids Bday" },
                    { id: "adult-bday", label: "Adult Bday" },
                    { id: "wedding", label: "Wedding" },
                    {
                      id: "unlocked",
                      label: `Unlocked (${purchasedIds.length})`,
                    },
                  ]
                : [
                    {
                      id: "all",
                      label: `All ${currentCategoryMeta.label} (${categoryTemplates.length})`,
                    },
                    {
                      id: "unlocked",
                      label: `Unlocked (${
                        categoryTemplates.filter((t) =>
                          purchasedIds.includes(t.id),
                        ).length
                      })`,
                    },
                  ]
              ).map((pill) => {
                const isSelected = filterMode === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setFilterMode(pill.id)}
                    className="btn btn-sm rounded-pill px-3 py-2 nc-filter-pill"
                    style={{
                      backgroundColor: isSelected ? "#1B3B2B" : "transparent",
                      color: isSelected ? "#FAF7F2" : "#1C1917",
                    }}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="d-flex align-items-center gap-2">
              {activeUser && (
                <span className="badge rounded-pill bg-white text-dark border px-3 py-2">
                  Signed in: <strong>{activeUser.name}</strong>
                </span>
              )}

              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="btn rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 shadow-sm nc-btn-pine"
              >
                <Plus size={15} style={{ color: "#C5A059" }} />
                <span>Add Static Card</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Bootstrap 5 Responsive 3-Column Static Invitation Grid */}
      <main className="container py-5">
        {toastMessage && (
          <div
            className="alert alert-success d-flex align-items-center justify-content-between rounded-3 shadow-sm mb-4"
            role="status"
          >
            <span>
              <CheckCircle2 size={16} className="me-2" />
              {toastMessage}
            </span>
            <button
              type="button"
              className="btn-close btn-sm"
              onClick={() => setToastMessage("")}
            />
          </div>
        )}

        {visibleTemplates.length === 0 ? (
          <div className="text-center py-5">
            <Layers
              size={28}
              style={{ color: "#C5A059" }}
              className="mb-2"
            />
            <h3 className="nc-font-serif fs-3">
              No unlocked invitations in this filter yet
            </h3>
            <p className="small text-muted mb-3">
              Switch back to All to browse and unlock static invitation cards.
            </p>
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className="btn rounded-pill px-4 nc-btn-pine"
            >
              Show All Cards
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {visibleTemplates.map((template) => (
              <div key={template.id} className="col-12 col-md-6 col-lg-4">
                <StaticInvitationGridCard
                  template={template}
                  showCategoryBadge={category === "all"}
                  user={activeUser}
                  isPurchased={purchasedIds.includes(template.id)}
                  onRequireLogin={handleRequireLogin}
                  onOpenPaymentModal={handleOpenPaymentModal}
                  onClearCustomSlot={handleDeleteCustomCard}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer Signature */}
      <footer className="container pb-5 pt-3 text-center">
        <div className="mx-auto mb-3 nc-footer-rule" />
        <p className="mb-0 nc-micro-label" style={{ color: "#4A5D58" }}>
          NOEL &amp; CO. &bull; Print-Ready Static Invitation Atelier
        </p>
      </footer>

      {/* Modals */}
      <AddDesignModal
        isOpen={addModalOpen}
        defaultCategory={category}
        onClose={() => setAddModalOpen(false)}
        onSaveDesign={handleAddStaticDesign}
      />

      <DemoPaymentModal
        isOpen={paymentModalState.isOpen}
        template={paymentModalState.template}
        user={activeUser}
        onClose={() =>
          setPaymentModalState({
            isOpen: false,
            template: null,
            onSuccessDownload: null,
          })
        }
        onConfirmDemoPayment={handleConfirmDemoPayment}
      />

      <StandaloneDemoLoginModal
        isOpen={standaloneLoginOpen}
        onClose={() => setStandaloneLoginOpen(false)}
        onLoginSuccess={(loggedInUser) => {
          setInternalUser(loggedInUser);
          setStandaloneLoginOpen(false);
          if (pendingActionAfterLogin?.template) {
            const { template, postDownloadFn } = pendingActionAfterLogin;
            setPendingActionAfterLogin(null);
            const alreadyPaid = readLocalPurchases(loggedInUser.email).some(
              (r) => r.templateId === template.id,
            );
            if (alreadyPaid && typeof postDownloadFn === "function") {
              postDownloadFn();
            } else {
              setPaymentModalState({
                isOpen: true,
                template,
                onSuccessDownload: postDownloadFn,
              });
            }
          }
        }}
      />
    </div>
  );
}

/**
 * ============================================================================
 * DEDICATED ROUTE PAGE COMPONENTS
 * ============================================================================
 */
export function AllTemplatesPage(props) {
  return <CategoryTemplatesPage category="all" {...props} />;
}

export function HolidayPage(props) {
  return <CategoryTemplatesPage category="holiday" {...props} />;
}

export function KidsBirthdayPage(props) {
  return <CategoryTemplatesPage category="kids-bday" {...props} />;
}

export function AdultBirthdayPage(props) {
  return <CategoryTemplatesPage category="adult-bday" {...props} />;
}

export function WeddingPage(props) {
  return <CategoryTemplatesPage category="wedding" {...props} />;
}

export default function App(props) {
  return <AllTemplatesPage {...props} />;
}