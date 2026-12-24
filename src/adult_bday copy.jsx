import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  deleteInvitationDesign,
  fetchInvitationDesigns,
  saveInvitationDesign,
  fetchUserPurchases,
  confirmTemplatePurchase,
} from "./designApi.js";
import {
  Sparkles,
  Check,
  X,
  ChevronDown,
  ArrowUp,
  ArrowLeft,
  RotateCcw,
  Calendar,
  Clock,
  MapPin,
  Plus,
  Play,
  Pause,
  Eye,
  Trash2,
  SlidersHorizontal,
  Lock,
  Download,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Upload,
} from "lucide-react";

/**
 * ============================================================================
 * LOCAL DEMO PURCHASE STORAGE HELPER
 * ============================================================================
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
 * PIXEL-ACCURATE DOM-TO-PNG EXPORTER (MATCHES LIVE INVITATION ARTWORK)
 * ============================================================================
 * Renders the full-resolution invitation DOM to a downloadable PNG.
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

async function exportLiveCardToPng(element, filename) {
  if (!element) {
    throw new Error("The invitation artwork is not ready to export.");
  }

  const rect = element.getBoundingClientRect();
  const width = Math.max(360, Math.round(rect.width) || 450);
  const height = Math.max(480, Math.round(rect.height) || 600);
  const { default: html2canvas } = await import("html2canvas");
  const canvas = await html2canvas(element, {
    allowTaint: false,
    backgroundColor: null,
    height,
    logging: false,
    onclone: (_document, clonedElement) => {
      clonedElement.style.position = "fixed";
      clonedElement.style.left = "0";
      clonedElement.style.top = "0";
      clonedElement.style.width = `${width}px`;
      clonedElement.style.height = `${height}px`;
      clonedElement.style.margin = "0";
      clonedElement.style.transform = "none";
    },
    scale: 2.4,
    useCORS: true,
    width,
  });

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) {
        resolve(result);
      } else {
        reject(new Error("The browser could not create the PNG file."));
      }
    }, "image/png");
  });
  triggerBlobDownload(blob, filename);
}

/**
 * ============================================================================
 * HOLIDAY THEME CONFIGURATIONS — NOEL & CO. EDITORIAL SUITE
 * ============================================================================
 */
const HOLIDAY_THEMES = {
  christmas: {
    id: "christmas",
    label: "Christmas",
    badge: "Winter Edition",
    title: "A Candlelit Christmas Soirée",
    subtitle: "AN INTIMATE EVENING OF WINTER WARMTH & REVELRY",
    hostNote:
      "As winter settles softly over the city, Noel & Co. warmly invites you to gather by candlelight for seasonal tasting courses, aged vintages, and fireside conversation.",
    date: "December 20, 2026",
    time: "7:30 PM until Midnight",
    location: "The Conservatory, 14 Mercer St.",
    dressCode: "Black Tie & Velvet Accents",
    colors: {
      pageBg: "#FAF7F2",
      pageText: "#1C1917",
      mutedText: "#4A5D58",
      primary: "#1B3B2B",
      secondary: "#8B2635",
      accent: "#C5A059",
      accentLight: "#E6D2A6",
      envelopeBody: "#1B3B2B",
      envelopeFlap: "#234B37",
      envelopePocket: "#142D20",
      waxSeal: "#8B2635",
      cardBg: "#FFFDF9",
      cardBorder: "#C5A059",
      particleColors: ["#FFFFFF", "#F3E5C2", "#C5A059"],
    },
    particleMode: "snow",
    crestSymbol: "✦",
  },
  nye: {
    id: "nye",
    label: "New Year's Eve",
    badge: "Midnight Edition",
    title: "Midnight Champagne Gala",
    subtitle: "RINGING IN A NEW CHAPTER IN BRUSHED GOLD & STARLIGHT",
    hostNote:
      "Join Noel & Co. above the skyline as the final hours of the year slip away. Expect vintage cuvées, live chamber strings, and a midnight toast beneath the glass atrium.",
    date: "December 31, 2026",
    time: "9:00 PM — Midnight Toast",
    location: "The Astral Penthouse, Fifth Ave.",
    dressCode: "Midnight Formal & Metallic Foil",
    colors: {
      pageBg: "#F6F4EF",
      pageText: "#1C1917",
      mutedText: "#4B5262",
      primary: "#141822",
      secondary: "#2A3042",
      accent: "#C5A059",
      accentLight: "#E5D3A8",
      envelopeBody: "#141822",
      envelopeFlap: "#1E2433",
      envelopePocket: "#0E1118",
      waxSeal: "#9E7B34",
      cardBg: "#FFFDF8",
      cardBorder: "#C5A059",
      particleColors: ["#C5A059", "#E2E8F0", "#FDE68A"],
    },
    particleMode: "sparkle",
    crestSymbol: "✧",
  },
  diwali: {
    id: "diwali",
    label: "Diwali",
    badge: "Festival of Lights",
    title: "Festival of Lights Celebration",
    subtitle: "AN EVENING OF GOLDEN LAMPS, SPICE & RADIANT HARMONY",
    hostNote:
      "In celebration of light triumphing over shadow, Noel & Co. welcomes you to a courtyard illuminated by a thousand hand-poured diyas, artisanal sweets, and celebratory music.",
    date: "November 8, 2026",
    time: "7:00 PM onwards",
    location: "The Lotus Courtyard, Heritage Quarter",
    dressCode: "Festive Silk & Royal Jewel Tones",
    colors: {
      pageBg: "#FDF8F1",
      pageText: "#1C1917",
      mutedText: "#5E3A58",
      primary: "#2D132C",
      secondary: "#B45309",
      accent: "#C5A059",
      accentLight: "#F3D899",
      envelopeBody: "#2D132C",
      envelopeFlap: "#3D1A3B",
      envelopePocket: "#220E21",
      waxSeal: "#8B2635",
      cardBg: "#FFFDF9",
      cardBorder: "#C5A059",
      particleColors: ["#F59E0B", "#FDE68A", "#FB923C"],
    },
    particleMode: "diya",
    crestSymbol: "❖",
  },
  autumn: {
    id: "autumn",
    label: "Autumn Harvest",
    badge: "Harvest Table",
    title: "The Harvest Table Gathering",
    subtitle: "A SEASONAL FEAST OF GRATITUDE, HEARTH & OAK",
    hostNote:
      "Gathered around a single long cedar table dressed in linen and heirloom botanicals, Noel & Co. invites you to share an unhurried evening of harvest fare and warm fellowship.",
    date: "November 26, 2026",
    time: "5:30 PM — Fireside Supper",
    location: "Meadowbrook Orchard House",
    dressCode: "Autumnal Tailored & Cashmere",
    colors: {
      pageBg: "#FAF6F0",
      pageText: "#1C1917",
      mutedText: "#5C4D45",
      primary: "#6E2B19",
      secondary: "#8B2635",
      accent: "#C5A059",
      accentLight: "#E5CFA3",
      envelopeBody: "#6E2B19",
      envelopeFlap: "#82341F",
      envelopePocket: "#582113",
      waxSeal: "#1B3B2B",
      cardBg: "#FFFDF9",
      cardBorder: "#C5A059",
      particleColors: ["#C26D38", "#D4A03E", "#9A4624"],
    },
    particleMode: "leaves",
    crestSymbol: "❦",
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
    eyebrow: "STATIONERY & DIGITAL ATELIER • NOEL & CO.",
    heading: "All Invitation Templates",
    subtitle:
      "Explore our living 3D envelope collection across Holiday, Kids Birthday, Adult Birthday, and Wedding suites. Open any card to customize live and download in high resolution.",
    defaultTags: "Holiday, Celebration",
  },
  holiday: {
    id: "holiday",
    label: "Holiday",
    eyebrow: "SEASONAL & FESTIVE COLLECTION • NOEL & CO.",
    heading: "Holiday Invitations",
    subtitle:
      "Tactile candlelit stationery crafted for Christmas soirées, New Year’s Eve midnight toasts, Diwali festivals of light, and Autumn Harvest gatherings.",
    defaultTags: "Christmas, New Year's Eve, Diwali",
  },
  "kids-bday": {
    id: "kids-bday",
    label: "Kids Bday",
    eyebrow: "WHIMSICAL MILESTONES & PARTIES • NOEL & CO.",
    heading: "Kids Birthday Invitations",
    subtitle:
      "Playful keepsake cards bursting with pastel balloons, golden birthday crowns, festive bunting, and joyful confetti—open to customize and download.",
    defaultTags: "Kids Birthday, Milestone Party",
  },
  "adult-bday": {
    id: "adult-bday",
    label: "Adult Bday",
    eyebrow: "COCKTAIL HOURS & MILESTONE TOASTS • NOEL & CO.",
    heading: "Adult Birthday Invitations",
    subtitle:
      "Editorial illustrated stationery and spirited cocktail-hour suites designed for milestone birthdays, rooftop dinners, and late-night toasts.",
    defaultTags: "Milestone Birthday, Cocktail Soirée",
  },
  wedding: {
    id: "wedding",
    label: "Wedding",
    eyebrow: "FINE STATIONERY & BRIDAL SUITE • NOEL & CO.",
    heading: "Wedding Invitations",
    subtitle:
      "Architectural cotton-paper suites, debossed portrait cameos, and heirloom monogrammed envelopes curated for timeless ceremonies and receptions.",
    defaultTags: "Classic Wedding, Reception",
  },
};

/**
 * ============================================================================
 * LIVE INVITATION CATALOG (3 CURATED LIVE TEMPLATES PER CATEGORY)
 * ============================================================================
 */
const INITIAL_INVITATION_TEMPLATES = [
  // --- KIDS BIRTHDAY CATEGORY ---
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
      "Living pastel envelope with striped liner and golden star seal revealing scalloped ivory cardstock with balloons, crown, and tiered cake.",
    tags: ["Kids Birthday", "5th Birthday", "Live + PNG"],
    themeColor: "#1f4e78",
    accentColor: "#f4b942",
    sealColor: "#f4b942",
    defaultKidsColorway: "sunny",
    defaultKidsName: "Leo",
    defaultKidsAge: "5",
    defaultKidsHeadline: "LEO TURNS 5!",
    defaultKidsSubtitle: "You're invited to a birthday bash!",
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
      "Rosy pastel envelope opening to a strawberry-pink birthday card with golden crown, festive bunting, and customizable child details.",
    tags: ["1st Birthday", "Berry Sorbet", "Live + PNG"],
    themeColor: "#7a2048",
    accentColor: "#f4b942",
    sealColor: "#eab338",
    defaultKidsColorway: "berry",
    defaultKidsName: "Maya",
    defaultKidsAge: "1",
    defaultKidsHeadline: "MAYA TURNS 1!",
    defaultKidsSubtitle: "Join us for cake & giggles!",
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
      "Botanical mint envelope with golden star seal revealing a cheerful outdoor garden birthday card ready to customize and download.",
    tags: ["Kids Party", "Garden Bash", "Live + PNG"],
    themeColor: "#1c523c",
    accentColor: "#ffb703",
    sealColor: "#eab338",
    defaultKidsColorway: "mint",
    defaultKidsName: "Aarav",
    defaultKidsAge: "7",
    defaultKidsHeadline: "AARAV TURNS 7!",
    defaultKidsSubtitle: "Let's celebrate in the garden!",
    defaultKidsDate: "SATURDAY, OCTOBER 18",
    defaultKidsTime: "4:00 PM",
    defaultKidsVenue: "MEADOW PARK PAVILION",
  },

  // --- HOLIDAY CATEGORY ---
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
      "Deep pine 3D envelope with crimson wax seal opening to cream-ivory Christmas stationery framed in champagne-gold filigree.",
    tags: ["Christmas", "Winter Gala", "Live + PNG"],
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
      "Midnight obsidian envelope with antique gold seal revealing a shimmering New Year’s Eve countdown invitation.",
    tags: ["New Year's Eve", "Midnight Toast", "Live + PNG"],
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
      "Royal plum 3D envelope with crimson wax seal opening to a radiant Diwali celebration card with warm gold filigree.",
    tags: ["Diwali", "Festival of Lights", "Live + PNG"],
    themeColor: "#2D132C",
    accentColor: "#C5A059",
    sealColor: "#8B2635",
    defaultHolidayId: "diwali",
  },

  // --- ADULT BIRTHDAY CATEGORY ---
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
      "Matte charcoal terrazzo backdrop with warm peach 3D envelope revealing hand-drawn ink cocktail & bottle artwork.",
    tags: ["40th Birthday", "Cocktail Soirée", "Live + PNG"],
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
      "Living peach envelope with custom '30' ink seal opening to hand-sketched champagne and wine tray stationery.",
    tags: ["30th Birthday", "Dinner Party", "Live + PNG"],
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
      "Interactive 3D envelope reveal with hand-drawn '50' vintage bottle art and customizable party details.",
    tags: ["50th Birthday", "Vintage Toast", "Live + PNG"],
    themeColor: "#222220",
    accentColor: "#edc6a8",
    sealColor: "#181818",
    defaultBdayHonoree: "Julian's 50th",
    defaultBdayAge: "50",
    defaultBdayDate: "November 14th",
    defaultBdayTime: "7:30 p.m.",
    defaultBdayVenue: "The Cellar Room\nBalthazar,\nLondon",
  },

  // --- WEDDING CATEGORY ---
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
      "Champagne-lined 3D envelope with monogram seal opening to scalloped cotton cardstock and an oval couple portrait cameo.",
    tags: ["Classic Wedding", "Ivory Linen", "Live + PNG"],
    themeColor: "#2c2a27",
    accentColor: "#C5A059",
    sealColor: "#e2dacb",
    defaultWeddingColorway: "ivory",
    defaultWedCouple: "RENÉE & GÉRARD",
    defaultWedInviteLine: "invite you to celebrate their marriage",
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
      "Dramatic midnight-charcoal scalloped stationery with champagne-gold debossing and custom portrait upload.",
    tags: ["Evening Wedding", "Noir Velvet", "Live + PNG"],
    themeColor: "#1c1c1a",
    accentColor: "#C5A059",
    sealColor: "#2e2c28",
    defaultWeddingColorway: "noir",
    defaultWedCouple: "CLAIRE & JULIAN",
    defaultWedInviteLine: "request the pleasure of your company",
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
      "Botanical sage-green die-cut wedding envelope and cameo portrait card crafted for garden ceremonies.",
    tags: ["Garden Wedding", "Sage Mist", "Live + PNG"],
    themeColor: "#3e4d3b",
    accentColor: "#C5A059",
    sealColor: "#b8c6b2",
    defaultWeddingColorway: "sage",
    defaultWedCouple: "SOPHIE & LIAM",
    defaultWedInviteLine: "invite you to celebrate their marriage",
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
 * MATTE CHARCOAL TERRAZZO BACKDROP SVG PATTERN
 * ============================================================================
 */
const TerrazzoBackdrop = ({
  patternId = "noel-terrazzo-pattern",
  className = "",
}) => (
  <svg
    className={`nc-no-pointer ${className}`}
    width="100%"
    height="100%"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <pattern
        id={patternId}
        width="320"
        height="320"
        patternUnits="userSpaceOnUse"
      >
        <rect width="320" height="320" fill="#222220" />
        <polygon points="24,18 46,12 54,29 33,38 19,31" fill="#f3f0e8" />
        <polygon points="108,26 126,19 135,34 118,44" fill="#e8c3a5" />
        <polygon points="196,14 222,22 214,42 190,35" fill="#8c8e8a" />
        <polygon points="274,28 298,20 306,41 285,49 268,39" fill="#f3f0e8" />
        <polygon points="62,68 79,61 86,77 68,84" fill="#3c3c3a" />
        <polygon points="148,64 174,58 180,79 156,88 143,76" fill="#f3f0e8" />
        <polygon points="236,72 254,66 260,84 240,91" fill="#b5ada2" />
        <polygon points="18,116 42,108 50,129 27,139 14,128" fill="#8c8e8a" />
        <polygon
          points="94,112 119,104 128,124 106,134 91,123"
          fill="#f3f0e8"
        />
        <polygon points="186,118 205,110 212,128 192,135" fill="#e8c3a5" />
        <polygon
          points="268,114 294,108 302,131 276,140 262,127"
          fill="#3c3c3a"
        />
        <polygon points="54,168 76,160 84,179 62,188" fill="#e8c3a5" />
        <polygon
          points="134,164 162,156 170,178 146,189 129,176"
          fill="#b5ada2"
        />
        <polygon points="218,168 244,161 251,182 226,190" fill="#f3f0e8" />
        <polygon points="292,174 312,167 316,186 296,192" fill="#8c8e8a" />
        <polygon points="22,224 48,216 55,238 30,247 16,236" fill="#f3f0e8" />
        <polygon points="104,220 124,213 132,231 112,240" fill="#3c3c3a" />
        <polygon
          points="178,226 206,218 214,241 188,250 173,238"
          fill="#f3f0e8"
        />
        <polygon points="262,224 286,216 293,237 269,246" fill="#e8c3a5" />
        <polygon points="66,274 92,266 99,288 74,297 60,285" fill="#b5ada2" />
        <polygon points="146,276 168,269 175,289 152,296" fill="#e8c3a5" />
        <polygon
          points="224,272 252,265 259,287 233,296 218,284"
          fill="#8c8e8a"
        />
        <polygon points="294,278 313,272 318,290 298,296" fill="#f3f0e8" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${patternId})`} />
  </svg>
);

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
  compact = false,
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

      <div
        className={`position-absolute z-2 text-start ${
          compact ? "nc-bday-title-compact" : "nc-bday-title-full"
        }`}
      >
        {titleLines.length > 1 ? (
          titleLines.map((line, idx) => (
            <p
              key={idx}
              className={`nc-font-handwritten fw-semibold mb-0 nc-ink-text ${
                compact ? "nc-bday-text-xs" : "nc-bday-heading"
              }`}
            >
              {line}
            </p>
          ))
        ) : (
          <p
            className={`nc-font-handwritten fw-semibold mb-0 nc-ink-text ${
              compact
                ? "nc-bday-text-xs"
                : "nc-bday-heading nc-bday-heading-wrap"
            }`}
          >
            {honoreeTitle}
          </p>
        )}
      </div>

      <div
        className={`position-relative z-1 mx-auto d-flex align-items-center justify-content-center ${
          compact ? "nc-bday-art-compact" : "nc-bday-art-full"
        }`}
      >
        <AnotherRoundInkIllustration milestoneAge={milestoneAge} />
      </div>

      <div
        className={`position-absolute z-2 text-start ${
          compact ? "nc-bday-venue-compact" : "nc-bday-venue-full"
        }`}
      >
        {venueLines.map((line, i) => (
          <p
            key={i}
            className={`nc-font-handwritten fw-medium mb-0 nc-ink-text ${
              compact ? "nc-bday-sub-xs" : "nc-bday-subtext"
            }`}
          >
            {line}
          </p>
        ))}
      </div>

      <div
        className={`position-absolute z-2 text-start ${
          compact ? "nc-bday-date-compact" : "nc-bday-date-full"
        }`}
      >
        <p
          className={`nc-font-handwritten fw-medium mb-0 nc-ink-text ${
            compact ? "nc-bday-sub-xs" : "nc-bday-subtext"
          }`}
        >
          {eventDate}
        </p>
        <p
          className={`nc-font-handwritten fw-medium mb-0 nc-ink-text ${
            compact ? "nc-bday-sub-xs" : "nc-bday-subtext"
          }`}
        >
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
    backdropBg: "#eceae4",
    cardBg: "#f6f4ee",
    inkColor: "#232220",
    mutedInk: "#4d4a44",
    debossOuter: "rgba(130, 122, 108, 0.34)",
    debossInner: "rgba(165, 156, 140, 0.28)",
    debossHighlight: "rgba(255, 255, 255, 0.85)",
    envelopeBody: "#f4f1e8",
    envelopeFlap: "#ebe6d9",
    envelopePocket: "#e5dfd0",
    envelopeLiner: "#dcd3c3",
    sealBg: "#e2dacb",
    sealText: "#3b3731",
    sealBorder: "#c5b9a5",
    isDark: false,
  },
  noir: {
    id: "noir",
    label: "Noir Velvet",
    swatchBg: "#1c1c1a",
    backdropBg: "#141413",
    cardBg: "#1c1c1a",
    inkColor: "#f3efe6",
    mutedInk: "#c8c1b4",
    debossOuter: "rgba(243, 239, 230, 0.28)",
    debossInner: "rgba(197, 160, 89, 0.34)",
    debossHighlight: "rgba(255, 255, 255, 0.08)",
    envelopeBody: "#222220",
    envelopeFlap: "#2a2a27",
    envelopePocket: "#191917",
    envelopeLiner: "#383530",
    sealBg: "#2e2c28",
    sealText: "#e6d2a6",
    sealBorder: "#c5a059",
    isDark: true,
  },
  sage: {
    id: "sage",
    label: "Sage Mist",
    swatchBg: "#cbd7c6",
    backdropBg: "#dde4da",
    cardBg: "#cbd7c6",
    inkColor: "#1e261d",
    mutedInk: "#3d493b",
    debossOuter: "rgba(42, 56, 40, 0.3)",
    debossInner: "rgba(62, 77, 59, 0.24)",
    debossHighlight: "rgba(255, 255, 255, 0.55)",
    envelopeBody: "#c5d2bf",
    envelopeFlap: "#bccab6",
    envelopePocket: "#b3c2ad",
    envelopeLiner: "#e4ebe1",
    sealBg: "#b8c6b2",
    sealText: "#1e261d",
    sealBorder: "#7d8e77",
    isDark: false,
  },
};

const getCoupleMonogram = (coupleNames = "RENÉE & GÉRARD") => {
  const parts = String(coupleNames)
    .split(/&|\+|and/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0].toUpperCase()} & ${parts[1][0].toUpperCase()}`;
  }
  return "R & G";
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
  compact = false,
  instanceId = "full",
}) => {
  const palette = WEDDING_COLORWAYS[colorwayId] || WEDDING_COLORWAYS.ivory;

  const outerSvgPath =
    "M 34 0 L 326 0 A 34 34 0 0 0 360 34 L 360 476 A 34 34 0 0 0 326 510 L 34 510 A 34 34 0 0 0 0 476 L 0 34 A 34 34 0 0 0 34 0 Z";
  const frameStep1Path =
    "M 39 10 L 321 10 A 29 29 0 0 0 350 39 L 350 471 A 29 29 0 0 0 321 500 L 39 500 A 29 29 0 0 0 10 471 L 10 39 A 29 29 0 0 0 39 10 Z";
  const frameStep2Path =
    "M 42 16 L 318 16 A 26 26 0 0 0 344 42 L 344 468 A 26 26 0 0 0 318 494 L 42 494 A 26 26 0 0 0 16 468 L 16 42 A 26 26 0 0 0 42 16 Z";

  return (
    <div
      className="position-relative w-100 h-100 nc-no-select"
      style={{
        filter: compact
          ? "drop-shadow(0 4px 10px rgba(0,0,0,0.12))"
          : "drop-shadow(0 22px 42px rgba(24, 22, 18, 0.22))",
      }}
    >
      <div
        className="position-relative w-100 h-100 d-flex flex-column align-items-center justify-content-between overflow-hidden"
        style={{
          color: palette.inkColor,
          padding: compact ? "10% 10% 8%" : "9.5% 11% 8.5%",
        }}
      >
        {/* Self-contained Scalloped Card Surface & Double-Stepped Debossed Frame */}
        <svg
          viewBox="0 0 360 510"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
          className="position-absolute top-0 start-0 w-100 h-100 nc-no-pointer"
          aria-hidden="true"
        >
          <path d={outerSvgPath} fill={palette.cardBg} />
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

        {/* Top Wide-Tracked Uppercase Couple Header */}
        <div className="position-relative z-1 w-100 text-center pt-1">
          <p
            className="mb-0 text-uppercase fw-medium"
            style={{
              color: palette.inkColor,
              fontSize: compact ? "0.42rem" : "clamp(0.72rem, 1.8vw, 0.92rem)",
              letterSpacing: "0.26em",
              paddingLeft: "0.26em",
            }}
          >
            {coupleNames || "RENÉE & GÉRARD"}
          </p>
        </div>

        {/* Centerpiece Vertical Oval Portrait Cameo Frame */}
        <div
          className="position-relative z-1 my-auto d-flex align-items-center justify-content-center"
          style={{
            width: compact ? "44%" : "45.5%",
            aspectRatio: "3 / 4.05",
            borderRadius: "50%",
            padding: compact ? "2px" : "4px",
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
                <WeddingCoupleCameoIllustration
                  uniqueId={`${instanceId}-${compact ? "c" : "f"}`}
                />
              </div>
            )}
          </div>
        </div>

        {/* Lower Invitation Typography & Venue */}
        <div className="position-relative z-1 w-100 text-center pb-1">
          <p
            className="nc-font-serif fst-italic mb-1"
            style={{
              color: palette.inkColor,
              fontSize: compact ? "0.46rem" : "clamp(0.95rem, 2.3vw, 1.2rem)",
              lineHeight: 1.2,
            }}
          >
            {invitationLine || "invite you to celebrate their marriage"}
          </p>

          <p
            className="mb-0 text-uppercase fw-medium"
            style={{
              color: palette.inkColor,
              fontSize: compact ? "0.32rem" : "clamp(0.56rem, 1.35vw, 0.68rem)",
              letterSpacing: "0.2em",
              paddingLeft: "0.2em",
              lineHeight: 1.55,
            }}
          >
            {eventDate || "TUESDAY, JULY 21, 2026"}
          </p>
          <p
            className="mb-0 text-uppercase fw-medium"
            style={{
              color: palette.inkColor,
              fontSize: compact ? "0.32rem" : "clamp(0.56rem, 1.35vw, 0.68rem)",
              letterSpacing: "0.2em",
              paddingLeft: "0.2em",
              lineHeight: 1.55,
            }}
          >
            {eventTime || "AT FOUR IN THE AFTERNOON"}
          </p>

          <p
            className="mb-0 text-uppercase fw-semibold"
            style={{
              color: palette.mutedInk,
              marginTop: compact ? "4px" : "14px",
              fontSize: compact ? "0.28rem" : "clamp(0.5rem, 1.2vw, 0.6rem)",
              letterSpacing: "0.24em",
              paddingLeft: "0.24em",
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
 * KIDS BIRTHDAY COLORWAY PRESETS & CARD ARTWORK ("BALLOON & CROWN JAMBOREE")
 * ============================================================================
 */
const KIDS_BDAY_COLORWAYS = {
  sunny: {
    id: "sunny",
    label: "Sunny Sky",
    swatchBg: "#bfe3f7",
    backdropBg: "#fffaf0",
    cardBg: "#fffdf8",
    scallopBorder: "#7ec4e8",
    innerBorder: "#f4b942",
    headlineColor: "#1f4e78",
    subtitleColor: "#e06d3b",
    metaColor: "#365875",
    envelopeBody: "#bfe3f7",
    envelopeFlap: "#add7f0",
    envelopePocket: "#a2d0ec",
    sealBg: "#f4b942",
    sealBorder: "#ffe28a",
    sealText: "#4a2e00",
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
    backdropBg: "#fff7fa",
    cardBg: "#fffdf9",
    scallopBorder: "#f29cb8",
    innerBorder: "#f4b942",
    headlineColor: "#7a2048",
    subtitleColor: "#d94e78",
    metaColor: "#69344c",
    envelopeBody: "#f9c5d5",
    envelopeFlap: "#f4b3c7",
    envelopePocket: "#efa4bc",
    sealBg: "#eab338",
    sealBorder: "#ffe599",
    sealText: "#4a2500",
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
    backdropBg: "#f7fcf9",
    cardBg: "#fffef9",
    scallopBorder: "#7ccca6",
    innerBorder: "#f4b942",
    headlineColor: "#1c523c",
    subtitleColor: "#e07a35",
    metaColor: "#355c4b",
    envelopeBody: "#bce8d3",
    envelopeFlap: "#a9dec5",
    envelopePocket: "#9ad5b9",
    sealBg: "#eab338",
    sealBorder: "#fce39c",
    sealText: "#3b2800",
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
  compact = false,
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
        borderRadius: compact ? "10px" : "22px",
        padding: compact ? "7% 7% 6%" : "7.5% 8% 6.5%",
        border: `${compact ? "1.5px" : "2.5px"} solid ${palette.scallopBorder}`,
      }}
    >
      <svg
        viewBox="0 0 360 480"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        className="position-absolute top-0 start-0 w-100 h-100 nc-no-pointer"
        aria-hidden="true"
      >
        <rect
          x="10"
          y="10"
          width="340"
          height="460"
          rx="18"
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
          viewBox="0 0 320 56"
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
          style={{
            width: compact ? "22px" : "44px",
            height: "auto",
            marginBottom: compact ? "2px" : "6px",
          }}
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

        <h2
          className="nc-font-fredoka fw-bold mb-1 text-uppercase"
          style={{
            color: palette.headlineColor,
            fontSize: compact ? "0.68rem" : "clamp(1.45rem, 3.8vw, 2.05rem)",
            lineHeight: 1.08,
            letterSpacing: "0.03em",
          }}
        >
          {displayHeadline}
        </h2>

        <p
          className="nc-font-handwritten fw-semibold mb-1"
          style={{
            color: palette.subtitleColor,
            fontSize: compact ? "0.52rem" : "clamp(1.1rem, 2.7vw, 1.45rem)",
            lineHeight: 1.1,
          }}
        >
          {subtitle || "You're invited to a birthday bash!"}
        </p>

        <svg
          viewBox="0 0 280 145"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            width: compact ? "78%" : "84%",
            height: "auto",
            marginTop: compact ? "2px" : "6px",
          }}
          aria-label="Festive birthday balloons and tiered birthday cake with lit candles"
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
            fontSize: compact ? "0.35rem" : "clamp(0.68rem, 1.6vw, 0.85rem)",
            letterSpacing: "0.12em",
          }}
        >
          {eventDate || "SATURDAY, JUNE 14"} &bull; {eventTime || "2:00 PM"}
        </p>
        <p
          className="mb-0 text-uppercase fw-semibold"
          style={{
            color: palette.metaColor,
            marginTop: compact ? "1px" : "4px",
            fontSize: compact ? "0.3rem" : "clamp(0.56rem, 1.3vw, 0.72rem)",
            letterSpacing: "0.16em",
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
 * ORNATE HOLIDAY INVITATION CARD ARTWORK
 * ============================================================================
 */
const HolidayCardArtwork = ({
  theme,
  customTitle = "",
  customHostNote = "",
  customDate = "",
  customTime = "",
  customLocation = "",
  customDressCode = "",
  onSealEnvelope,
  showSealButton = false,
}) => (
  <div
    className="card rounded-4 p-4 p-sm-5 shadow-lg border overflow-hidden position-relative nc-holiday-card w-100 h-100"
    style={{
      backgroundColor: theme.colors.cardBg,
      borderColor: `${theme.colors.cardBorder}80`,
    }}
  >
    <div
      className="position-absolute rounded-3 nc-no-pointer nc-card-inner-frame"
      style={{ borderColor: `${theme.colors.accent}45` }}
    />
    <CornerFiligree
      color={theme.colors.accent}
      positionClass="nc-filigree-tl"
    />
    <CornerFiligree
      color={theme.colors.accent}
      positionClass="nc-filigree-tr nc-rotate-90"
    />
    <CornerFiligree
      color={theme.colors.accent}
      positionClass="nc-filigree-bl nc-rotate-n90"
    />
    <CornerFiligree
      color={theme.colors.accent}
      positionClass="nc-filigree-br nc-rotate-180"
    />

    {showSealButton && onSealEnvelope && (
      <div className="position-relative z-1 d-flex justify-content-end mb-2">
        <button
          type="button"
          onClick={onSealEnvelope}
          className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 nc-seal-replay-btn"
          style={{
            borderColor: `${theme.colors.accent}55`,
            color: theme.colors.mutedText,
            backgroundColor: `${theme.colors.pageBg}90`,
          }}
        >
          <RotateCcw size={12} style={{ color: theme.colors.accent }} />
          <span>Seal Envelope</span>
        </button>
      </div>
    )}

    <div className="position-relative z-1 d-flex flex-column align-items-center text-center px-2 px-sm-4 pt-1 pb-2 my-auto">
      <div className="d-flex align-items-center gap-3 mb-3">
        <span
          className="nc-crest-line"
          style={{ backgroundColor: theme.colors.accent }}
        />
        <span
          className="nc-font-serif fs-6 text-uppercase fw-semibold nc-crest-brand"
          style={{ color: theme.colors.accent }}
        >
          Noel &amp; Co.
        </span>
        <span
          className="nc-crest-line"
          style={{ backgroundColor: theme.colors.accent }}
        />
      </div>

      <p
        className="mb-3 nc-micro-label"
        style={{ color: theme.colors.mutedText }}
      >
        {theme.subtitle}
      </p>

      <h1
        className="nc-font-serif display-6 fw-semibold mb-3 lh-sm"
        style={{ color: theme.colors.pageText }}
      >
        {customTitle.trim() || theme.title}
      </h1>

      <div className="d-flex align-items-center gap-2 my-2">
        <span
          className="nc-crest-line"
          style={{ backgroundColor: `${theme.colors.accent}70` }}
        />
        <span className="small" style={{ color: theme.colors.accent }}>
          {theme.crestSymbol}
        </span>
        <span
          className="nc-crest-line"
          style={{ backgroundColor: `${theme.colors.accent}70` }}
        />
      </div>

      <p
        className="nc-font-serif fst-italic fs-5 lh-base mt-2 mb-4 nc-host-note"
        style={{ color: theme.colors.mutedText }}
      >
        &ldquo;{customHostNote.trim() || theme.hostNote}&rdquo;
      </p>

      <div
        className="w-100 row g-3 pt-4 border-top text-start"
        style={{ borderColor: `${theme.colors.accent}40` }}
      >
        <div className="col-12 col-sm-6">
          <div className="d-flex align-items-start gap-2">
            <Calendar
              size={16}
              className="mt-1 flex-shrink-0"
              style={{ color: theme.colors.accent }}
            />
            <div>
              <p
                className="mb-0 nc-micro-label"
                style={{ color: theme.colors.mutedText }}
              >
                Date
              </p>
              <p
                className="nc-font-serif fs-5 fw-semibold mb-0"
                style={{ color: theme.colors.pageText }}
              >
                {customDate.trim() || theme.date}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <div className="d-flex align-items-start gap-2">
            <Clock
              size={16}
              className="mt-1 flex-shrink-0"
              style={{ color: theme.colors.accent }}
            />
            <div>
              <p
                className="mb-0 nc-micro-label"
                style={{ color: theme.colors.mutedText }}
              >
                Time
              </p>
              <p
                className="nc-font-serif fs-5 fw-semibold mb-0"
                style={{ color: theme.colors.pageText }}
              >
                {customTime.trim() || theme.time}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <div className="d-flex align-items-start gap-2">
            <MapPin
              size={16}
              className="mt-1 flex-shrink-0"
              style={{ color: theme.colors.accent }}
            />
            <div>
              <p
                className="mb-0 nc-micro-label"
                style={{ color: theme.colors.mutedText }}
              >
                Location
              </p>
              <p
                className="nc-font-serif fs-5 fw-semibold mb-0"
                style={{ color: theme.colors.pageText }}
              >
                {customLocation.trim() || theme.location}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6">
          <div className="d-flex align-items-start gap-2">
            <Sparkles
              size={16}
              className="mt-1 flex-shrink-0"
              style={{ color: theme.colors.accent }}
            />
            <div>
              <p
                className="mb-0 nc-micro-label"
                style={{ color: theme.colors.mutedText }}
              >
                Attire
              </p>
              <p
                className="nc-font-serif fs-5 fw-semibold mb-0"
                style={{ color: theme.colors.pageText }}
              >
                {customDressCode.trim() || theme.dressCode}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

/**
 * ============================================================================
 * LIVE 3D ENVELOPE PREVIEW STAGE (FOR OUTER CATEGORY GRID CARDS)
 * ============================================================================
 */
const LiveEnvelopeGridPreview = ({
  template,
  isPurchased,
  onOpenInteractive,
}) => {
  const [isPlayingLoop, setIsPlayingLoop] = useState(true);
  const [loopOpenState, setLoopOpenState] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!isPlayingLoop) return;
    const initialTimer = setTimeout(() => setLoopOpenState(true), 700);
    const interval = setInterval(() => setLoopOpenState((p) => !p), 3200);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [isPlayingLoop]);

  const effectiveOpen = isHovered ? true : loopOpenState;
  const isBirthday = template.templateType === "birthday";
  const isKidsBday = template.templateType === "kids-bday";
  const isWedding = template.templateType === "wedding";

  const kidsCw =
    KIDS_BDAY_COLORWAYS[template.defaultKidsColorway] ||
    KIDS_BDAY_COLORWAYS.sunny;
  const wedCw =
    WEDDING_COLORWAYS[template.defaultWeddingColorway] ||
    WEDDING_COLORWAYS.ivory;

  const envelopeColor = isBirthday
    ? "#edc6a8"
    : isKidsBday
      ? kidsCw.envelopeBody
      : isWedding
        ? wedCw.envelopeBody
        : template.themeColor || "#1B3B2B";

  const sealColor = isBirthday
    ? "#181818"
    : isKidsBday
      ? kidsCw.sealBg
      : isWedding
        ? wedCw.sealBg
        : template.sealColor || "#8B2635";

  const goldColor = isBirthday
    ? "#edc6a8"
    : isKidsBday
      ? "#f4b942"
      : isWedding
        ? "#c5b9a5"
        : template.accentColor || "#C5A059";

  const price = Number(template.price ?? 149);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="position-relative w-100 overflow-hidden border-bottom nc-no-select nc-preview-stage"
      style={{
        backgroundColor: isBirthday
          ? "#222220"
          : isKidsBday
            ? kidsCw.backdropBg
            : isWedding
              ? wedCw.backdropBg
              : "#F3EDE2",
        borderColor: "rgba(197, 160, 89, 0.35)",
      }}
    >
      {isBirthday ? (
        <TerrazzoBackdrop
          patternId={`preview-terrazzo-${template.id}`}
          className="position-absolute top-0 start-0 w-100 h-100"
        />
      ) : isKidsBday ? (
        <div className="position-absolute top-0 start-0 end-0 bottom-0 nc-no-pointer nc-kids-confetti-bg" />
      ) : isWedding ? (
        <div
          className="position-absolute top-0 start-0 end-0 bottom-0 nc-no-pointer nc-linen-texture"
          style={{ opacity: wedCw.isDark ? 0.2 : 0.9 }}
        />
      ) : (
        <div className="position-absolute top-0 start-0 end-0 bottom-0 nc-no-pointer nc-warm-spotlight" />
      )}

      {/* Top Status & Price / Unlocked Badges */}
      <div className="position-absolute top-0 start-0 end-0 p-3 z-3 d-flex align-items-center justify-content-between gap-2">
        <span className="badge rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-stage-badge">
          <span
            className="nc-pulse-dot"
            style={{ backgroundColor: "#8B2635" }}
          />
          Live Preview
        </span>

        <div className="d-flex align-items-center gap-2">
          {isPurchased ? (
            <span className="badge rounded-pill bg-success d-inline-flex align-items-center gap-1 px-3 py-2 nc-badge-micro">
              <CheckCircle2 size={12} />
              <span>Unlocked</span>
            </span>
          ) : (
            <span
              className="badge rounded-pill px-3 py-2 nc-badge-micro"
              style={{
                backgroundColor: "#1B3B2B",
                color: "#FAF7F2",
                border: "1px solid #C5A059",
              }}
            >
              ₹{price}
            </span>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsPlayingLoop((p) => !p);
            }}
            className="btn btn-sm rounded-circle d-inline-flex align-items-center justify-content-center nc-icon-circle-btn"
            title={
              isPlayingLoop ? "Pause live motion" : "Play live envelope motion"
            }
          >
            {isPlayingLoop ? <Pause size={12} /> : <Play size={12} />}
          </button>
        </div>
      </div>

      {/* Living 3D Envelope Assembly */}
      <div
        onClick={onOpenInteractive}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenInteractive();
          }
        }}
        aria-label={`Open live invitation ${template.title}`}
        className="position-relative w-100 h-100 d-flex align-items-center justify-content-center pt-4 nc-pointer nc-perspective-900"
      >
        <div className="position-relative nc-mini-envelope">
          <div
            className="nc-mini-shadow"
            style={{
              backgroundColor: isWedding
                ? "#3b3731"
                : isKidsBday
                  ? "#1f4e78"
                  : envelopeColor,
            }}
          />

          <div
            className={`position-absolute top-0 start-0 end-0 bottom-0 rounded-3 shadow border ${
              isKidsBday ? "nc-kids-striped-liner" : ""
            }`}
            style={{
              backgroundColor: isBirthday
                ? "#f5f2e9"
                : isWedding
                  ? wedCw.envelopeLiner
                  : envelopeColor,
              borderColor: `${goldColor}60`,
            }}
          />

          {/* Rising Miniature Invitation Card */}
          <div
            className="position-absolute rounded-2 overflow-hidden nc-mini-card"
            style={{
              backgroundColor: isBirthday
                ? "#f1ccb0"
                : isKidsBday || isWedding
                  ? "transparent"
                  : "#FFFDF9",
              border:
                isWedding || isKidsBday
                  ? "none"
                  : `1px solid ${isBirthday ? "#d8ae8e" : goldColor}`,
              transform: effectiveOpen ? "translateY(-44%)" : "translateY(0%)",
              zIndex: effectiveOpen ? 15 : 2,
            }}
          >
            {isBirthday ? (
              <AnotherRoundCardArtwork
                honoreeTitle={template.defaultBdayHonoree}
                milestoneAge={template.defaultBdayAge}
                eventDate={template.defaultBdayDate}
                eventTime={template.defaultBdayTime}
                venueText={template.defaultBdayVenue}
                compact
              />
            ) : isKidsBday ? (
              <KidsBirthdayCardArtwork
                childName={template.defaultKidsName}
                age={template.defaultKidsAge}
                headline={template.defaultKidsHeadline}
                subtitle={template.defaultKidsSubtitle}
                eventDate={template.defaultKidsDate}
                eventTime={template.defaultKidsTime}
                venueName={template.defaultKidsVenue}
                colorwayId={template.defaultKidsColorway}
                compact
              />
            ) : isWedding ? (
              <GlimpseIntoForeverCardArtwork
                coupleNames={template.defaultWedCouple}
                invitationLine={template.defaultWedInviteLine}
                eventDate={template.defaultWedDate}
                eventTime={template.defaultWedTime}
                venueName={template.defaultWedVenue}
                colorwayId={template.defaultWeddingColorway}
                compact
                instanceId={template.id}
              />
            ) : (
              <div className="px-2 pt-2 text-center">
                <p
                  className="mb-0 fw-semibold text-uppercase nc-mini-brand"
                  style={{ color: goldColor }}
                >
                  Noel &amp; Co.
                </p>
                <p className="nc-font-serif fw-semibold mb-1 nc-mini-title">
                  {template.title}
                </p>
                <div
                  className="mx-auto my-1 nc-mini-rule"
                  style={{ backgroundColor: goldColor }}
                />
                <p className="mb-0 text-uppercase nc-mini-loc">
                  {template.editionLabel}
                </p>
              </div>
            )}
          </div>

          {/* Envelope Front Pocket */}
          <div
            className="position-absolute top-0 start-0 end-0 bottom-0 rounded-3 overflow-hidden nc-no-pointer"
            style={{ zIndex: 10 }}
          >
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-left"
              style={{
                backgroundColor: envelopeColor,
                filter: "brightness(0.92)",
              }}
            />
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-right"
              style={{
                backgroundColor: envelopeColor,
                filter: "brightness(0.92)",
              }}
            />
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-bottom"
              style={{ backgroundColor: envelopeColor }}
            />
          </div>

          {/* Top Hinged Flap */}
          <div
            className="position-absolute top-0 start-0 end-0 nc-mini-flap nc-no-pointer"
            style={{
              zIndex: effectiveOpen ? 1 : 20,
              transform: effectiveOpen ? "rotateX(180deg)" : "rotateX(0deg)",
            }}
          >
            <div
              className="w-100 h-100 rounded-top-3 nc-flap-triangle"
              style={{
                backgroundColor: envelopeColor,
                filter: "brightness(1.06)",
              }}
            />
          </div>

          {/* Embossed Seal */}
          <div
            className={`position-absolute nc-mini-seal-wrap ${
              effectiveOpen ? "nc-seal-hidden" : "nc-seal-visible"
            }`}
            style={{ zIndex: 30 }}
          >
            <div
              className="rounded-circle d-flex align-items-center justify-content-center shadow border nc-mini-seal"
              style={{
                backgroundColor: sealColor,
                borderColor: goldColor,
              }}
            >
              <span
                className={`${
                  isBirthday
                    ? "nc-font-handwritten fs-6"
                    : isKidsBday
                      ? "nc-font-fredoka nc-mini-seal-text"
                      : "nc-font-serif nc-mini-seal-text"
                } fw-semibold`}
                style={{
                  color: isBirthday
                    ? "#f1ccb0"
                    : isKidsBday
                      ? "#4a2e00"
                      : isWedding
                        ? wedCw.sealText
                        : "#F3E5C2",
                }}
              >
                {isBirthday
                  ? template.defaultBdayAge || "40"
                  : isKidsBday
                    ? `★ ${template.defaultKidsAge || "5"}`
                    : isWedding
                      ? getCoupleMonogram(template.defaultWedCouple)
                      : "N&C"}
              </span>
            </div>
          </div>
        </div>

        <span
          className="position-absolute bottom-0 mb-2 px-3 py-1 rounded-pill nc-stage-caption"
          style={{
            color: isBirthday
              ? "#f3f0e8"
              : isKidsBday
                ? kidsCw.headlineColor
                : isWedding
                  ? wedCw.inkColor
                  : "#4A5D58",
            backgroundColor: isBirthday
              ? "rgba(34, 34, 32, 0.78)"
              : "rgba(255, 253, 248, 0.88)",
          }}
        >
          Click to Open, Customize &amp; Download
        </span>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * GRID CARD COMPONENT: LIVE PREVIEW + OPEN / DOWNLOAD ACTIONS
 * ============================================================================
 */
const LiveInvitationGridCard = ({
  template,
  showCategoryBadge = false,
  user,
  isPurchased,
  onOpenInteractive,
  onQuickDownloadClick,
  onDeleteCustomCard,
}) => {
  const categoryInfo = CATEGORY_META[template.category];
  const price = Number(template.price ?? 149);

  return (
    <article className="card h-100 rounded-4 shadow-sm overflow-hidden nc-template-card">
      <LiveEnvelopeGridPreview
        template={template}
        isPurchased={isPurchased}
        onOpenInteractive={() => onOpenInteractive(template)}
      />

      <div className="card-body p-4 d-flex flex-column justify-content-between">
        <div>
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span className="nc-micro-label" style={{ color: "#C5A059" }}>
              {template.editionLabel || "Bespoke Edition"}
            </span>

            <div className="d-flex align-items-center gap-2">
              {showCategoryBadge && categoryInfo && (
                <span className="badge rounded-pill nc-category-chip">
                  {categoryInfo.label}
                </span>
              )}

              {!template.isBuiltIn && onDeleteCustomCard && (
                <button
                  type="button"
                  onClick={() => onDeleteCustomCard(template.id)}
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

        {/* Two Clear Actions: 1. Open Live & Customize  2. Gated Download */}
        <div className="d-grid gap-2">
          <button
            type="button"
            onClick={() => onOpenInteractive(template)}
            className="btn w-100 py-2 px-3 rounded-3 d-inline-flex align-items-center justify-content-center gap-2 nc-launch-card-btn"
            style={{
              backgroundColor: template.themeColor || "#1B3B2B",
              color: "#FAF7F2",
              borderColor: "#C5A059",
            }}
          >
            <Eye size={15} style={{ color: "#C5A059" }} />
            <span>Open Live &amp; Customize</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickDownloadClick(template)}
            className="btn w-100 py-2 px-3 rounded-3 d-inline-flex align-items-center justify-content-center gap-2 nc-btn-outline-gold"
          >
            {!user ? (
              <Lock size={14} style={{ color: "#8B2635" }} />
            ) : isPurchased ? (
              <Download size={14} style={{ color: "#1B3B2B" }} />
            ) : (
              <CreditCard size={14} style={{ color: "#8B2635" }} />
            )}
            <span>
              {!user
                ? "Login to Download"
                : isPurchased
                  ? "Download Matching PNG"
                  : `Pay ₹${price} & Download`}
            </span>
          </button>
        </div>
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
              Unlock &amp; Download Invitation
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
            High-Resolution PNG (Exact Live Artwork) &bull; Unlimited
            Re-downloads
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
            Demo mode enabled — no real money is charged. Your customized PNG
            downloads automatically after payment.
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
 * FULL INTERACTIVE LIVE INVITATION MODAL (OPENED VIEW WITH CUSTOMIZE + DOWNLOAD)
 * ============================================================================
 */
const FullInteractivePreviewModal = ({
  template,
  categoryHeading = "Invitation Templates",
  user,
  isPurchased,
  onRequireLogin,
  onOpenPaymentModal,
  onClose,
}) => {
  const isBirthday = template?.templateType === "birthday";
  const isKidsBday = template?.templateType === "kids-bday";
  const isWedding = template?.templateType === "wedding";

  const [activeHolidayId, setActiveHolidayId] = useState(
    template?.defaultHolidayId || "christmas",
  );
  const [customHolTitle, setCustomHolTitle] = useState("");
  const [customHolHostNote, setCustomHolHostNote] = useState("");
  const [customHolDate, setCustomHolDate] = useState("");
  const [customHolTime, setCustomHolTime] = useState("");
  const [customHolLocation, setCustomHolLocation] = useState("");

  // Living 3D Envelope & Scroll states
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [cardElevated, setCardElevated] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [guestName, setGuestName] = useState("");
  const [savedName, setSavedName] = useState("");
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  // Kids Birthday Customizer State
  const [kidsColorwayId, setKidsColorwayId] = useState(
    template?.defaultKidsColorway || "sunny",
  );
  const [kidsChildName, setKidsChildName] = useState(
    template?.defaultKidsName || "Leo",
  );
  const [kidsAge, setKidsAge] = useState(template?.defaultKidsAge || "5");
  const [kidsHeadline, setKidsHeadline] = useState(
    template?.defaultKidsHeadline || "LEO TURNS 5!",
  );
  const [kidsSubtitle, setKidsSubtitle] = useState(
    template?.defaultKidsSubtitle || "You're invited to a birthday bash!",
  );
  const [kidsDate, setKidsDate] = useState(
    template?.defaultKidsDate || "SATURDAY, JUNE 14",
  );
  const [kidsTime, setKidsTime] = useState(
    template?.defaultKidsTime || "2:00 PM",
  );
  const [kidsVenue, setKidsVenue] = useState(
    template?.defaultKidsVenue || "SUNSHINE GARDEN PAVILION",
  );

  // Adult Birthday Customizer State
  const [bdayHonoree, setBdayHonoree] = useState(
    template?.defaultBdayHonoree || "Sarah's Birthday",
  );
  const [bdayAge, setBdayAge] = useState(template?.defaultBdayAge || "40");
  const [bdayDate, setBdayDate] = useState(
    template?.defaultBdayDate || "June 25th",
  );
  const [bdayTime, setBdayTime] = useState(
    template?.defaultBdayTime || "7 p.m.",
  );
  const [bdayVenue, setBdayVenue] = useState(
    template?.defaultBdayVenue || "12th Knot\nSea Containers,\nLondon",
  );

  // Classic Wedding Customizer State
  const [weddingColorwayId, setWeddingColorwayId] = useState(
    template?.defaultWeddingColorway || "ivory",
  );
  const [wedCouple, setWedCouple] = useState(
    template?.defaultWedCouple || "RENÉE & GÉRARD",
  );
  const [wedInviteLine, setWedInviteLine] = useState(
    template?.defaultWedInviteLine || "invite you to celebrate their marriage",
  );
  const [wedDate, setWedDate] = useState(
    template?.defaultWedDate || "TUESDAY, JULY 21, 1925",
  );
  const [wedTime, setWedTime] = useState(
    template?.defaultWedTime || "AT FOUR IN THE AFTERNOON",
  );
  const [wedVenue, setWedVenue] = useState(
    template?.defaultWedVenue || "ANSONIA HOTEL",
  );
  const [wedPhotoUrl, setWedPhotoUrl] = useState("");
  const [wedBwFilter, setWedBwFilter] = useState(true);

  // Ref pointing to the full-size clean card export target so downloads match 100%
  const cleanExportCardRef = useRef(null);
  const rsvpSectionRef = useRef(null);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    let timer;
    if (isEnvelopeOpen) {
      timer = setTimeout(() => setCardElevated(true), 360);
    } else {
      setCardElevated(false);
    }
    return () => clearTimeout(timer);
  }, [isEnvelopeOpen]);

  const wedPalette =
    WEDDING_COLORWAYS[weddingColorwayId] || WEDDING_COLORWAYS.ivory;
  const kidsPalette =
    KIDS_BDAY_COLORWAYS[kidsColorwayId] || KIDS_BDAY_COLORWAYS.sunny;
  const coupleMonogram = getCoupleMonogram(wedCouple);

  const baseTheme = HOLIDAY_THEMES[activeHolidayId] || HOLIDAY_THEMES.christmas;
  const theme = isBirthday
    ? {
        id: "birthday",
        label: "Milestone Birthday",
        badge: "Another Round Edition",
        title: bdayHonoree || "Sarah's Birthday",
        colors: {
          pageBg: "#222220",
          pageText: "#f3f0e8",
          mutedText: "#d6cfc4",
          primary: "#edc6a8",
          secondary: "#8B2635",
          accent: "#C5A059",
          accentLight: "#f5f2e9",
          envelopeBody: "#edc6a8",
          envelopeFlap: "#e5ba99",
          envelopePocket: "#e2b593",
          waxSeal: "#181818",
          cardBg: "#f1ccb0",
          cardBorder: "#edc6a8",
        },
      }
    : isKidsBday
      ? {
          id: "kids-bday",
          label: "Kids Birthday",
          badge: "Balloon & Crown Jamboree",
          title: kidsHeadline,
          colors: {
            pageBg: kidsPalette.backdropBg,
            pageText: kidsPalette.headlineColor,
            mutedText: kidsPalette.metaColor,
            primary: kidsPalette.headlineColor,
            secondary: "#e06d3b",
            accent: "#f4b942",
            accentLight: "#fffdf8",
            envelopeBody: kidsPalette.envelopeBody,
            envelopeFlap: kidsPalette.envelopeFlap,
            envelopePocket: kidsPalette.envelopePocket,
            waxSeal: kidsPalette.sealBg,
            cardBg: kidsPalette.cardBg,
            cardBorder: kidsPalette.scallopBorder,
          },
        }
      : isWedding
        ? {
            id: "wedding",
            label: "Classic Wedding",
            badge: "Glimpse Into Forever",
            title: wedCouple,
            colors: {
              pageBg: wedPalette.backdropBg,
              pageText: wedPalette.inkColor,
              mutedText: wedPalette.mutedInk,
              primary: wedPalette.isDark ? "#e6d2a6" : "#2c2a27",
              secondary: "#8B2635",
              accent: "#C5A059",
              accentLight: "#f6f4ee",
              envelopeBody: wedPalette.envelopeBody,
              envelopeFlap: wedPalette.envelopeFlap,
              envelopePocket: wedPalette.envelopePocket,
              waxSeal: wedPalette.sealBg,
              cardBg: wedPalette.cardBg,
              cardBorder: wedPalette.sealBorder,
            },
          }
        : template?.isBuiltIn
          ? baseTheme
          : {
              ...baseTheme,
              title: template?.title || baseTheme.title,
              hostNote: template?.description || baseTheme.hostNote,
            };

  const triggerExactLiveDownload = useCallback(async () => {
    if (!cleanExportCardRef.current) {
      setExportError("The invitation artwork is not ready to export.");
      return;
    }
    setIsExporting(true);
    setExportError("");
    const slug = String(template?.title || "noel-invitation")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    try {
      await exportLiveCardToPng(cleanExportCardRef.current, `${slug}.png`);
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "The PNG could not be created.",
      );
    } finally {
      setIsExporting(false);
    }
  }, [template?.title]);

  const price = Number(template?.price ?? 149);

  const handleDownloadButtonClick = () => {
    if (!user) {
      onRequireLogin(template, triggerExactLiveDownload);
      return;
    }
    if (!isPurchased && price > 0) {
      onOpenPaymentModal(template, triggerExactLiveDownload);
      return;
    }
    triggerExactLiveDownload();
  };

  const handleMouseMove = (e) => {
    if (isEnvelopeOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 8, rotateY: x * 10 });
  };

  return (
    <div
      ref={scrollContainerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive Preview: ${template?.title}`}
      className="position-fixed top-0 start-0 end-0 bottom-0 overflow-auto nc-interactive-modal"
      style={{
        backgroundColor: theme.colors.pageBg,
        color: theme.colors.pageText,
      }}
    >
      {/* Offscreen Full-Resolution Clean Card Target (Always ready so Download matches the live card 100%) */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          width: "450px",
          height: isBirthday ? "608px" : isWedding ? "638px" : "600px",
          pointerEvents: "none",
        }}
      >
        <div ref={cleanExportCardRef} className="w-100 h-100">
          {isBirthday ? (
            <AnotherRoundCardArtwork
              honoreeTitle={bdayHonoree}
              milestoneAge={bdayAge}
              eventDate={bdayDate}
              eventTime={bdayTime}
              venueText={bdayVenue}
            />
          ) : isKidsBday ? (
            <KidsBirthdayCardArtwork
              childName={kidsChildName}
              age={kidsAge}
              headline={kidsHeadline}
              subtitle={kidsSubtitle}
              eventDate={kidsDate}
              eventTime={kidsTime}
              venueName={kidsVenue}
              colorwayId={kidsColorwayId}
            />
          ) : isWedding ? (
            <GlimpseIntoForeverCardArtwork
              coupleNames={wedCouple}
              invitationLine={wedInviteLine}
              eventDate={wedDate}
              eventTime={wedTime}
              venueName={wedVenue}
              colorwayId={weddingColorwayId}
              photoUrl={wedPhotoUrl}
              bwFilter={wedBwFilter}
              instanceId="clean-export"
            />
          ) : (
            <HolidayCardArtwork
              theme={theme}
              customTitle={customHolTitle}
              customHostNote={customHolHostNote}
              customDate={customHolDate}
              customTime={customHolTime}
              customLocation={customHolLocation}
            />
          )}
        </div>
      </div>

      {/* Terrazzo or Linen Fixed Background */}
      {isBirthday && (
        <div className="position-fixed top-0 start-0 end-0 bottom-0 nc-no-pointer nc-z-0">
          <TerrazzoBackdrop
            patternId="fullscreen-terrazzo-pattern"
            className="w-100 h-100"
          />
          <div className="position-absolute top-0 start-0 end-0 bottom-0 nc-terrazzo-vignette" />
        </div>
      )}

      {isWedding && (
        <div
          className="position-fixed top-0 start-0 end-0 bottom-0 nc-no-pointer nc-z-0 nc-linen-texture"
          style={{ opacity: wedPalette.isDark ? 0.25 : 0.9 }}
        />
      )}

      {/* Sticky Top Control Bar: Back + Customize + Download */}
      <header
        className="position-sticky top-0 w-100 px-3 py-3 border-bottom nc-sticky-topbar"
        style={{
          backgroundColor: isBirthday
            ? "rgba(28, 28, 26, 0.94)"
            : isKidsBday
              ? "rgba(255, 250, 240, 0.95)"
              : isWedding && wedPalette.isDark
                ? "rgba(20, 20, 19, 0.94)"
                : "rgba(250, 247, 242, 0.95)",
          borderColor: "rgba(197, 160, 89, 0.45)",
        }}
      >
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
            style={{
              backgroundColor:
                isBirthday || (isWedding && wedPalette.isDark)
                  ? "#2c2c29"
                  : "#FFFDF9",
              borderColor: "rgba(197, 160, 89, 0.6)",
              color:
                isBirthday || (isWedding && wedPalette.isDark)
                  ? "#f3f0e8"
                  : "#1C1917",
            }}
          >
            <ArrowLeft size={14} style={{ color: "#8B2635" }} />
            <span>Back to {categoryHeading}</span>
          </button>

          {/* Right Controls: Customize + Gated Download */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            {/* Palette Swatches for Kids Bday & Wedding */}
            {isKidsBday && (
              <div className="d-none d-md-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill border bg-white">
                {Object.values(KIDS_BDAY_COLORWAYS).map((cw) => (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => setKidsColorwayId(cw.id)}
                    title={cw.label}
                    className="btn p-0 rounded-circle nc-colorway-dot"
                    style={{
                      backgroundColor: cw.swatchBg,
                      boxShadow:
                        kidsColorwayId === cw.id
                          ? "0 0 0 2px #fff, 0 0 0 3.5px #f4b942"
                          : "inset 0 0 0 1px rgba(0,0,0,0.18)",
                    }}
                  />
                ))}
              </div>
            )}

            {isWedding && (
              <div className="d-none d-md-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill border bg-white">
                {Object.values(WEDDING_COLORWAYS).map((cw) => (
                  <button
                    key={cw.id}
                    type="button"
                    onClick={() => setWeddingColorwayId(cw.id)}
                    title={cw.label}
                    className="btn p-0 rounded-circle nc-colorway-dot"
                    style={{
                      backgroundColor: cw.swatchBg,
                      boxShadow:
                        weddingColorwayId === cw.id
                          ? "0 0 0 2px #fff, 0 0 0 3.5px #C5A059"
                          : "inset 0 0 0 1px rgba(0,0,0,0.22)",
                    }}
                  />
                ))}
              </div>
            )}

            {/* Customize Button */}
            <button
              type="button"
              onClick={() => {
                setShowCustomizer((prev) => !prev);
                setIsEnvelopeOpen(true);
              }}
              className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
              style={{
                backgroundColor: showCustomizer ? "#C5A059" : "#FFFDF9",
                borderColor: "#C5A059",
                color: "#1C1917",
              }}
            >
              <SlidersHorizontal size={14} style={{ color: "#8B2635" }} />
              <span>{showCustomizer ? "Done Customizing" : "Customize"}</span>
            </button>

            {/* Gated Download Button */}
            <button
              type="button"
              onClick={handleDownloadButtonClick}
              disabled={isExporting}
              className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
              style={{
                backgroundColor: isPurchased
                  ? "#1B3B2B"
                  : !user
                    ? "#23140E"
                    : "#8B2635",
                borderColor: "#C5A059",
                color: "#FAF7F2",
              }}
            >
              {!user ? (
                <Lock size={14} style={{ color: "#C5A059" }} />
              ) : isPurchased ? (
                <Download size={14} style={{ color: "#C5A059" }} />
              ) : (
                <CreditCard size={14} style={{ color: "#C5A059" }} />
              )}
              <span>
                {isExporting
                  ? "Exporting PNG..."
                  : !user
                    ? "Login to Download"
                    : isPurchased
                      ? "Download PNG"
                      : `Pay ₹${price} & Download`}
              </span>
            </button>
          </div>
        </div>

        {/* Live Customizer Drawer */}
        {showCustomizer && (
          <div className="container mt-3 pt-3 border-top border-secondary nc-fade-in-up">
            {isKidsBday && (
              <div className="row g-3 text-start">
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Child Name &amp; Age
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      value={kidsChildName}
                      onChange={(e) => {
                        setKidsChildName(e.target.value);
                        setKidsHeadline(
                          `${String(e.target.value || "LEO").toUpperCase()} TURNS ${kidsAge || "5"}!`,
                        );
                      }}
                      className="form-control form-control-sm w-75 nc-input-ivory"
                    />
                    <input
                      type="text"
                      maxLength={3}
                      value={kidsAge}
                      onChange={(e) => {
                        setKidsAge(e.target.value);
                        setKidsHeadline(
                          `${String(kidsChildName || "LEO").toUpperCase()} TURNS ${e.target.value || "5"}!`,
                        );
                      }}
                      className="form-control form-control-sm w-25 nc-input-ivory"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Headline &amp; Note
                  </label>
                  <input
                    type="text"
                    value={kidsHeadline}
                    onChange={(e) => setKidsHeadline(e.target.value)}
                    className="form-control form-control-sm mb-1 nc-input-ivory"
                  />
                  <input
                    type="text"
                    value={kidsSubtitle}
                    onChange={(e) => setKidsSubtitle(e.target.value)}
                    className="form-control form-control-sm nc-input-ivory"
                  />
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Date &amp; Time
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      value={kidsDate}
                      onChange={(e) => setKidsDate(e.target.value)}
                      className="form-control form-control-sm w-50 nc-input-ivory"
                    />
                    <input
                      type="text"
                      value={kidsTime}
                      onChange={(e) => setKidsTime(e.target.value)}
                      className="form-control form-control-sm w-50 nc-input-ivory"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Party Venue
                  </label>
                  <input
                    type="text"
                    value={kidsVenue}
                    onChange={(e) => setKidsVenue(e.target.value)}
                    className="form-control form-control-sm nc-input-ivory"
                  />
                </div>
              </div>
            )}

            {isBirthday && (
              <div className="row g-3 text-start">
                <div className="col-12 col-sm-6 col-lg-3">
                  <label
                    className="form-label nc-micro-label mb-1"
                    style={{ color: "#edc6a8" }}
                  >
                    Honoree Title
                  </label>
                  <input
                    type="text"
                    value={bdayHonoree}
                    onChange={(e) => setBdayHonoree(e.target.value)}
                    className="form-control form-control-sm nc-input-dark"
                  />
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label
                    className="form-label nc-micro-label mb-1"
                    style={{ color: "#edc6a8" }}
                  >
                    Bottle Age
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={bdayAge}
                    onChange={(e) => setBdayAge(e.target.value)}
                    className="form-control form-control-sm nc-input-dark"
                  />
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label
                    className="form-label nc-micro-label mb-1"
                    style={{ color: "#edc6a8" }}
                  >
                    Date &amp; Time
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      value={bdayDate}
                      onChange={(e) => setBdayDate(e.target.value)}
                      className="form-control form-control-sm w-50 nc-input-dark"
                    />
                    <input
                      type="text"
                      value={bdayTime}
                      onChange={(e) => setBdayTime(e.target.value)}
                      className="form-control form-control-sm w-50 nc-input-dark"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label
                    className="form-label nc-micro-label mb-1"
                    style={{ color: "#edc6a8" }}
                  >
                    Venue
                  </label>
                  <textarea
                    rows={2}
                    value={bdayVenue}
                    onChange={(e) => setBdayVenue(e.target.value)}
                    className="form-control form-control-sm nc-input-dark nc-no-resize"
                  />
                </div>
              </div>
            )}

            {isWedding && (
              <div className="row g-3 text-start">
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Couple Names
                  </label>
                  <input
                    type="text"
                    value={wedCouple}
                    onChange={(e) => setWedCouple(e.target.value)}
                    className="form-control form-control-sm nc-input-ivory"
                  />
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Invitation Line
                  </label>
                  <input
                    type="text"
                    value={wedInviteLine}
                    onChange={(e) => setWedInviteLine(e.target.value)}
                    className="form-control form-control-sm nc-input-ivory"
                  />
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Date &amp; Time
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      value={wedDate}
                      onChange={(e) => setWedDate(e.target.value)}
                      className="form-control form-control-sm w-50 nc-input-ivory"
                    />
                    <input
                      type="text"
                      value={wedTime}
                      onChange={(e) => setWedTime(e.target.value)}
                      className="form-control form-control-sm w-50 nc-input-ivory"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Venue &amp; Portrait
                  </label>
                  <input
                    type="text"
                    value={wedVenue}
                    onChange={(e) => setWedVenue(e.target.value)}
                    className="form-control form-control-sm mb-1 nc-input-ivory"
                  />
                  <div className="d-flex gap-2">
                    <label className="btn btn-sm rounded-2 nc-btn-outline-pine mb-0">
                      <Upload size={12} className="me-1" />
                      {wedPhotoUrl ? "Change Photo" : "
                      
                      
                      
                      
                      
                      
                      
                      
                      
                       Photo"}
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
                    <button
                      type="button"
                      onClick={() => setWedBwFilter((p) => !p)}
                      className="btn btn-sm rounded-2 nc-btn-outline-gold"
                    >
                      {wedBwFilter ? "B&W: On" : "B&W: Off"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {!isKidsBday && !isBirthday && !isWedding && (
              <div className="row g-3 text-start">
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Holiday Theme
                  </label>
                  <select
                    value={activeHolidayId}
                    onChange={(e) => setActiveHolidayId(e.target.value)}
                    className="form-select form-select-sm nc-input-ivory"
                  >
                    {Object.values(HOLIDAY_THEMES).map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Event Title
                  </label>
                  <input
                    type="text"
                    value={customHolTitle}
                    onChange={(e) => setCustomHolTitle(e.target.value)}
                    placeholder={theme.title}
                    className="form-control form-control-sm nc-input-ivory"
                  />
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Date &amp; Time
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      value={customHolDate}
                      onChange={(e) => setCustomHolDate(e.target.value)}
                      placeholder={theme.date}
                      className="form-control form-control-sm w-50 nc-input-ivory"
                    />
                    <input
                      type="text"
                      value={customHolTime}
                      onChange={(e) => setCustomHolTime(e.target.value)}
                      placeholder={theme.time}
                      className="form-control form-control-sm w-50 nc-input-ivory"
                    />
                  </div>
                </div>
                <div className="col-12 col-sm-6 col-lg-3">
                  <label className="form-label nc-micro-label mb-1">
                    Venue Location
                  </label>
                  <input
                    type="text"
                    value={customHolLocation}
                    onChange={(e) => setCustomHolLocation(e.target.value)}
                    placeholder={theme.location}
                    className="form-control form-control-sm nc-input-ivory"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </header>

      {exportError && (
        <div className="alert alert-danger rounded-0 mb-0" role="alert">
          PNG download failed: {exportError}
        </div>
      )}

      {/* STAGE 0: LIVING 3D INBOX ENVELOPE & EXPANDING INVITATION CARD */}
      <section className="position-relative w-100 d-flex flex-column align-items-center justify-content-between pt-4 pb-5 px-3 nc-stage-hero nc-z-2">
        <div
          className="badge rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 border nc-delivery-pill"
          style={{
            borderColor: `${theme.colors.accent}60`,
            color: isBirthday ? "#f3f0e8" : theme.colors.mutedText,
            backgroundColor: isBirthday
              ? "rgba(34, 34, 32, 0.82)"
              : "rgba(255,253,249,0.9)",
          }}
        >
          <span
            className="nc-pulse-dot"
            style={{ backgroundColor: theme.colors.accent }}
          />
          <span>
            {isEnvelopeOpen
              ? `${template.title} • Customize or Download Above`
              : "Tap the Seal or Envelope to Open Live Invitation"}
          </span>
        </div>

        <div className="position-relative w-100 d-flex align-items-center justify-content-center my-auto py-4 nc-hero-stage-box">
          {/* STATE A: SEALED / OPENING 3D ENVELOPE */}
          <div
            className={`w-100 d-flex flex-column align-items-center nc-envelope-state ${
              cardElevated
                ? "nc-state-hidden position-absolute"
                : "nc-state-visible position-relative"
            }`}
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsEnvelopeOpen(true)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setIsEnvelopeOpen(true);
                }
              }}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
              className={`position-relative nc-pointer nc-no-select nc-hero-envelope ${
                !isEnvelopeOpen ? "nc-animate-float" : ""
              }`}
            >
              <div
                className="position-relative w-100 h-100 rounded-4 nc-preserve-3d nc-tilt-transition"
                style={{
                  transform: isEnvelopeOpen
                    ? "rotateX(0deg) rotateY(0deg)"
                    : `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                }}
              >
                <div
                  className={`position-absolute top-0 start-0 end-0 bottom-0 rounded-4 shadow-lg border ${
                    isKidsBday ? "nc-kids-striped-liner" : ""
                  }`}
                  style={{
                    backgroundColor: isBirthday
                      ? "#f5f2e9"
                      : isWedding
                        ? wedPalette.envelopeLiner
                        : theme.colors.envelopeBody,
                    borderColor: `${theme.colors.accent}65`,
                  }}
                />

                {/* Rising Preview Card */}
                <div
                  className="position-absolute rounded-3 overflow-hidden nc-hero-rising-card"
                  style={{
                    backgroundColor:
                      isWedding || isKidsBday
                        ? "transparent"
                        : theme.colors.cardBg,
                    transform: isEnvelopeOpen
                      ? "translateY(-44%)"
                      : "translateY(0%)",
                    zIndex: isEnvelopeOpen ? 15 : 2,
                  }}
                >
                  {isBirthday ? (
                    <AnotherRoundCardArtwork
                      honoreeTitle={bdayHonoree}
                      milestoneAge={bdayAge}
                      eventDate={bdayDate}
                      eventTime={bdayTime}
                      venueText={bdayVenue}
                      compact
                    />
                  ) : isKidsBday ? (
                    <KidsBirthdayCardArtwork
                      childName={kidsChildName}
                      age={kidsAge}
                      headline={kidsHeadline}
                      subtitle={kidsSubtitle}
                      eventDate={kidsDate}
                      eventTime={kidsTime}
                      venueName={kidsVenue}
                      colorwayId={kidsColorwayId}
                      compact
                    />
                  ) : isWedding ? (
                    <GlimpseIntoForeverCardArtwork
                      coupleNames={wedCouple}
                      invitationLine={wedInviteLine}
                      eventDate={wedDate}
                      eventTime={wedTime}
                      venueName={wedVenue}
                      colorwayId={weddingColorwayId}
                      photoUrl={wedPhotoUrl}
                      bwFilter={wedBwFilter}
                      compact
                      instanceId="hero-rising"
                    />
                  ) : (
                    <div className="d-flex flex-column align-items-center justify-content-start pt-4 px-3 text-center">
                      <span
                        className="nc-micro-label"
                        style={{ color: theme.colors.accent }}
                      >
                        Noel &amp; Co.
                      </span>
                      <p
                        className="nc-font-serif fs-4 mt-1 mb-0 fw-semibold"
                        style={{ color: theme.colors.pageText }}
                      >
                        {customHolTitle.trim() || theme.title}
                      </p>
                    </div>
                  )}
                </div>

                {/* Front Pocket */}
                <div
                  className="position-absolute top-0 start-0 end-0 bottom-0 rounded-4 overflow-hidden nc-no-pointer"
                  style={{ zIndex: 10 }}
                >
                  <div
                    className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-left"
                    style={{ backgroundColor: theme.colors.envelopePocket }}
                  />
                  <div
                    className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-right"
                    style={{ backgroundColor: theme.colors.envelopePocket }}
                  />
                  <div
                    className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-bottom"
                    style={{ backgroundColor: theme.colors.envelopeBody }}
                  />
                </div>

                {/* Top Flap */}
                <div
                  className="position-absolute top-0 start-0 end-0 nc-hero-flap nc-no-pointer"
                  style={{
                    zIndex: isEnvelopeOpen ? 1 : 20,
                    transform: isEnvelopeOpen
                      ? "rotateX(180deg)"
                      : "rotateX(0deg)",
                  }}
                >
                  <div
                    className="w-100 h-100 rounded-top-4 nc-flap-triangle"
                    style={{ backgroundColor: theme.colors.envelopeFlap }}
                  />
                </div>

                {/* Seal */}
                <div
                  className={`position-absolute nc-hero-seal-wrap ${
                    isEnvelopeOpen
                      ? "nc-seal-hidden nc-no-pointer"
                      : "nc-seal-visible"
                  }`}
                  style={{ zIndex: 30 }}
                >
                  <div
                    className="position-relative rounded-circle d-flex align-items-center justify-content-center shadow-lg nc-hero-seal"
                    style={{
                      backgroundColor: theme.colors.waxSeal,
                      borderColor: theme.colors.accent,
                    }}
                  >
                    <span
                      className="fw-semibold"
                      style={{
                        color: isBirthday
                          ? "#f1ccb0"
                          : isKidsBday
                            ? kidsPalette.sealText
                            : isWedding
                              ? wedPalette.sealText
                              : "#F3E5C2",
                      }}
                    >
                      {isBirthday
                        ? bdayAge || "40"
                        : isKidsBday
                          ? `★ ${kidsAge || "5"}`
                          : isWedding
                            ? coupleMonogram
                            : "N&C"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEnvelopeOpen(true)}
              className="btn btn-sm mt-4 rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-seal-prompt-btn"
              style={{
                color: isBirthday ? "#f3f0e8" : theme.colors.mutedText,
                backgroundColor: isBirthday
                  ? "rgba(34, 34, 32, 0.78)"
                  : "transparent",
              }}
            >
              <Sparkles size={14} style={{ color: theme.colors.accent }} />
              <span>Tap seal to open invitation</span>
            </button>
          </div>

          {/* STATE B: OPENED LIVE INVITATION CARD */}
          <article
            aria-live="polite"
            className={`w-100 nc-expanded-card-wrap ${
              cardElevated
                ? "nc-card-shown position-relative"
                : "nc-card-hidden position-absolute nc-no-pointer"
            }`}
          >
            {isBirthday ? (
              <div className="d-flex flex-column align-items-center">
                <div className="w-100 d-flex align-items-center justify-content-between mb-3 px-1 nc-bday-topbar">
                  <span className="nc-micro-label" style={{ color: "#edc6a8" }}>
                    Another Round &bull; Pulp Edition
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEnvelopeOpen(false)}
                    className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 nc-seal-replay-btn"
                    style={{
                      borderColor: "rgba(237, 198, 168, 0.5)",
                      color: "#f3f0e8",
                      backgroundColor: "rgba(28, 28, 26, 0.85)",
                    }}
                  >
                    <RotateCcw size={12} style={{ color: "#edc6a8" }} />
                    <span>Seal Envelope</span>
                  </button>
                </div>

                <div className="position-relative w-100 rounded-2 overflow-hidden nc-bday-card">
                  <AnotherRoundCardArtwork
                    honoreeTitle={bdayHonoree}
                    milestoneAge={bdayAge}
                    eventDate={bdayDate}
                    eventTime={bdayTime}
                    venueText={bdayVenue}
                  />
                </div>
              </div>
            ) : isKidsBday ? (
              <div className="d-flex flex-column align-items-center">
                <div className="w-100 d-flex align-items-center justify-content-between mb-3 px-1 nc-kids-topbar">
                  <span
                    className="nc-micro-label"
                    style={{ color: kidsPalette.headlineColor }}
                  >
                    Balloon &amp; Crown &bull; {kidsPalette.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEnvelopeOpen(false)}
                    className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 nc-seal-replay-btn"
                    style={{
                      borderColor: kidsPalette.scallopBorder,
                      color: kidsPalette.headlineColor,
                      backgroundColor: "rgba(255, 253, 248, 0.94)",
                    }}
                  >
                    <RotateCcw size={12} style={{ color: "#f4b942" }} />
                    <span>Seal Envelope</span>
                  </button>
                </div>

                <div className="position-relative w-100 nc-kids-card-box">
                  <KidsBirthdayCardArtwork
                    childName={kidsChildName}
                    age={kidsAge}
                    headline={kidsHeadline}
                    subtitle={kidsSubtitle}
                    eventDate={kidsDate}
                    eventTime={kidsTime}
                    venueName={kidsVenue}
                    colorwayId={kidsColorwayId}
                  />
                </div>
              </div>
            ) : isWedding ? (
              <div className="d-flex flex-column align-items-center">
                <div className="w-100 d-flex align-items-center justify-content-between mb-3 px-1 nc-wed-topbar">
                  <span
                    className="nc-micro-label"
                    style={{ color: wedPalette.mutedInk }}
                  >
                    Glimpse Into Forever &bull; {wedPalette.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEnvelopeOpen(false)}
                    className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 nc-seal-replay-btn"
                    style={{
                      borderColor: "rgba(197, 160, 89, 0.55)",
                      color: wedPalette.inkColor,
                      backgroundColor: "rgba(255, 253, 249, 0.88)",
                    }}
                  >
                    <RotateCcw size={12} style={{ color: "#C5A059" }} />
                    <span>Seal Envelope</span>
                  </button>
                </div>

                <div className="position-relative w-100 nc-wed-card-box">
                  <GlimpseIntoForeverCardArtwork
                    coupleNames={wedCouple}
                    invitationLine={wedInviteLine}
                    eventDate={wedDate}
                    eventTime={wedTime}
                    venueName={wedVenue}
                    colorwayId={weddingColorwayId}
                    photoUrl={wedPhotoUrl}
                    bwFilter={wedBwFilter}
                    instanceId="expanded-modal"
                  />
                </div>
              </div>
            ) : (
              <HolidayCardArtwork
                theme={theme}
                customTitle={customHolTitle}
                customHostNote={customHolHostNote}
                customDate={customHolDate}
                customTime={customHolTime}
                customLocation={customHolLocation}
                showSealButton
                onSealEnvelope={() => setIsEnvelopeOpen(false)}
              />
            )}
          </article>
        </div>

        {/* Scroll Prompt */}
        <button
          type="button"
          onClick={() =>
            rsvpSectionRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            })
          }
          className="btn btn-sm d-flex flex-column align-items-center gap-1 pt-2 pb-1 text-center border-0"
        >
          {/* <span
            className="px-3 py-1 rounded-pill nc-micro-label"
            style={{ color: isBirthday ? "#f3f0e8" : theme.colors.mutedText }}
          >
            Scroll down to respond ↓
          </span> */}
          {/* <ChevronDown
            size={18}
            className="nc-bounce"
            style={{ color: theme.colors.accent }}
          /> */}
        </button>
      </section>

      {/* STAGE 1: COMPACT TWO-BUTTON RSVP */}
      {/* <section
        ref={rsvpSectionRef}
        aria-label="RSVP Response"
        className="position-relative w-100 d-flex flex-column align-items-center justify-content-center px-3 py-5 nc-stage-rsvp nc-z-2"
      >
        <div
          className="w-100 d-flex flex-column align-items-center text-center rounded-4 p-4 p-sm-5 nc-rsvp-box"
          style={{
            backgroundColor: isBirthday
              ? "rgba(28, 28, 26, 0.88)"
              : "transparent",
          }}
        >
          <span
            className="nc-micro-label mb-2"
            style={{ color: theme.colors.accent }}
          >
            Kindly Respond
          </span>

          <h2
            className="nc-font-serif fs-2 fw-semibold mb-4"
            style={{ color: theme.colors.pageText }}
          >
            Will you join us?
          </h2>

          <div className="d-inline-flex flex-wrap align-items-center justify-content-center gap-3">
            <button
              type="button"
              onClick={() => setRsvpStatus("yes")}
              className="btn rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 nc-rsvp-btn"
              style={{
                backgroundColor:
                  rsvpStatus === "yes"
                    ? isBirthday
                      ? "#f1ccb0"
                      : theme.colors.primary
                    : "rgba(255, 253, 249, 0.92)",
                color:
                  rsvpStatus === "yes"
                    ? isBirthday
                      ? "#181818"
                      : "#FAF7F2"
                    : "#1C1917",
                borderColor: theme.colors.accent,
              }}
            >
              <Check size={15} />
              <span>I&apos;ll Come</span>
            </button>

            <button
              type="button"
              onClick={() => setRsvpStatus("no")}
              className="btn rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 nc-rsvp-btn"
              style={{
                backgroundColor:
                  rsvpStatus === "no"
                    ? theme.colors.secondary
                    : "rgba(255, 253, 249, 0.92)",
                color: rsvpStatus === "no" ? "#FAF7F2" : "#4A5D58",
                borderColor: theme.colors.accent,
              }}
            >
              <X size={15} />
              <span>I Won&apos;t Come</span>
            </button>
          </div>

          {rsvpStatus === "yes" && (
            <div
              className="card w-100 rounded-4 p-4 border shadow-sm mt-4 nc-fade-in-up"
              style={{ backgroundColor: theme.colors.cardBg }}
            >
              <p
                className="nc-font-serif fst-italic fs-5 mb-2"
                style={{ color: "#1C1917" }}
              >
                Delighted to have you join us!
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (guestName.trim()) setSavedName(guestName.trim());
                }}
                className="d-flex gap-2"
              >
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your name (optional)"
                  className="form-control form-control-sm"
                />
                <button
                  type="submit"
                  className="btn btn-sm nc-btn-pine px-3"
                >
                  Save
                </button>
              </form>
              {savedName && (
                <p className="mt-2 mb-0 small fw-semibold text-success">
                  Reserved for {savedName} ✦
                </p>
              )}
            </div>
          )}

          {rsvpStatus === "no" && (
            <div
              className="card w-100 rounded-4 p-4 border shadow-sm mt-4 nc-fade-in-up"
              style={{ backgroundColor: theme.colors.cardBg }}
            >
              <p
                className="nc-font-serif fst-italic fs-5 mb-0"
                style={{ color: "#1C1917" }}
              >
                You will be warmly missed — we&apos;ll raise a glass in your
                honor.
              </p>
            </div>
          )}
        </div>
      </section> */}

      {/* STAGE 2: EDITORIAL WEBSITE BRAND REVEAL ("NOEL & CO.") */}
      <footer
        aria-label="Noel and Co. Brand Signature"
        className="position-relative w-100 d-flex flex-column align-items-center justify-content-center px-3 py-5 overflow-hidden nc-stage-brand nc-z-2"
      >
        <div className="container d-flex flex-column align-items-center text-center rounded-4 px-4 py-5 nc-brand-reveal-card">
          <h2
            className="nc-font-serif fw-medium text-uppercase nc-no-select mb-3 nc-brand-title"
            style={{ color: theme.colors.pageText }}
          >
            NOEL &amp; CO.
          </h2>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <button
              type="button"
              onClick={() =>
                scrollContainerRef.current?.scrollTo({
                  top: 0,
                  behavior: "smooth",
                })
              }
              className="btn btn-sm rounded-pill border px-4 py-2 d-inline-flex align-items-center gap-2 nc-micro-label"
              style={{
                borderColor: theme.colors.accent,
                color: theme.colors.pageText,
              }}
            >
              <ArrowUp size={14} />
              <span>Return to Top</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 nc-btn-pine"
            >
              <ArrowLeft size={14} />
              <span>Back to {categoryHeading}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

/**
 * ============================================================================
 * ADD DESIGN MODAL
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
  const [price, setPrice] = useState("149");
  const [description, setDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setCategory(defaultCategory === "all" ? "holiday" : defaultCategory);
    setTitle("");
    setPrice("149");
    setDescription("");
    setErrorMsg("");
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
    if (!title.trim()) {
      setErrorMsg("Please enter an invitation title.");
      return;
    }
    await onSaveDesign({
      category,
      templateType: templateTypeByCategory[category] || "holiday",
      price: Math.max(0, Number(price) || 149),
      title: title.trim(),
      editionLabel: "Custom Atelier Edition",
      description:
        description.trim() ||
        "Bespoke Noel & Co. living invitation with live customizer and exact-match PNG export.",
      tags: ["Live + PNG", "Custom"],
      themeColor: STUDIO_SWATCHES[0].value,
      accentColor: "#C5A059",
      sealColor: STUDIO_SWATCHES[0].seal,
    });
    onClose();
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
        className="card w-100 rounded-4 p-4 p-sm-5 shadow-lg nc-builder-modal-card"
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="nc-font-serif fs-3 fw-semibold mb-0">
            Add New Invitation
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm rounded-circle nc-icon-circle-btn"
          >
            <X size={15} />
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
                className="form-select nc-input-ivory"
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
                className="form-control nc-input-ivory"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Pastel Garden 6th Birthday"
              className="form-control nc-input-ivory"
            />
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="form-control nc-input-ivory nc-no-resize"
            />
          </div>

          {errorMsg && (
            <div className="alert alert-danger py-2 small">{errorMsg}</div>
          )}

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn nc-btn-outline-gold"
            >
              Cancel
            </button>
            <button type="submit" className="btn nc-btn-pine">
              Add to Grid
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * SHARED HOOK & SCOPED STYLES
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
    .nc-pointer { cursor: pointer; }
    .nc-no-resize { resize: none; }
    .nc-z-0 { z-index: 0; }
    .nc-z-2 { z-index: 2; }

    .nc-micro-label {
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      font-weight: 600;
    }

    .nc-badge-micro { font-size: 0.65rem; letter-spacing: 0.08em; }
    .nc-atelier-overline {
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.28em;
      font-weight: 600;
      color: #C5A059;
    }
    .nc-main-wordmark { letter-spacing: 0.14em; color: #1C1917; }
    .nc-subtitle-bar { font-size: 0.92rem; color: #4A5D58; max-width: 660px; line-height: 1.65; }
    .nc-muted-copy { color: #4A5D58; line-height: 1.6; }
    .nc-gold-line-sm { display: inline-block; height: 1px; width: 44px; background-color: #C5A059; }

    .nc-category-chip {
      background-color: #FAF7F2;
      border: 1px solid rgba(197, 160, 89, 0.6);
      color: #8B2635;
      font-size: 0.62rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .nc-kids-confetti-bg {
      background-color: #fffaf0;
      background-image:
        radial-gradient(circle at 18% 24%, rgba(255, 123, 123, 0.24) 0 4px, transparent 5px),
        radial-gradient(circle at 82% 28%, rgba(110, 198, 255, 0.26) 0 5px, transparent 6px),
        radial-gradient(circle at 26% 78%, rgba(255, 209, 102, 0.32) 0 4.5px, transparent 5.5px);
    }

    .nc-kids-striped-liner {
      background-image: repeating-linear-gradient(
        -45deg,
        rgba(255, 253, 248, 0.85) 0px,
        rgba(255, 253, 248, 0.85) 8px,
        rgba(255, 226, 138, 0.42) 8px,
        rgba(255, 226, 138, 0.42) 16px
      );
    }

    .nc-kids-topbar { max-width: 420px; }
    .nc-kids-card-box { max-width: 420px; aspect-ratio: 360 / 480; }
    .nc-wed-topbar { max-width: 420px; }
    .nc-wed-card-box { max-width: 420px; aspect-ratio: 360 / 510; }
    .nc-bday-topbar { max-width: 430px; }
    .nc-bday-card { max-width: 430px; aspect-ratio: 3 / 4.05; border: 1px solid rgba(255, 236, 220, 0.35); box-shadow: 0 28px 60px rgba(0, 0, 0, 0.65); }

    .nc-studio-header { border-bottom: 1px solid rgba(197, 160, 89, 0.35); background-color: rgba(255, 253, 249, 0.85); }
    .nc-header-divider { border-top: 1px solid rgba(197, 160, 89, 0.28); }
    .nc-filter-tabs { background-color: #FAF7F2; border-color: rgba(197, 160, 89, 0.48) !important; }
    .nc-filter-pill { font-size: 0.78rem; font-weight: 500; border: none; transition: all 0.25s ease; }

    .nc-btn-pine {
      background-color: #1B3B2B;
      color: #FAF7F2;
      border: 1px solid #C5A059;
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      font-weight: 600;
    }
    .nc-btn-pine:hover:not(:disabled) { background-color: #142D20; color: #FAF7F2; }

    .nc-btn-outline-gold {
      background-color: #FAF7F2;
      color: #1C1917;
      border: 1px solid rgba(197, 160, 89, 0.65);
      font-size: 0.72rem;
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
    .nc-template-card:hover { transform: translateY(-3px); box-shadow: 0 1rem 2rem rgba(28, 25, 23, 0.12) !important; }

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

    .nc-reset-slot-btn { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.14em; color: #8B2635; }

    /* Live Preview Stage */
    .nc-preview-stage { height: 250px; }
    .nc-warm-spotlight { background: radial-gradient(circle at 50% 42%, rgba(255, 253, 249, 0.92) 0%, rgba(243, 237, 226, 0.45) 65%, rgba(228, 218, 201, 0.68) 100%); }
    .nc-linen-texture { background-color: #eceae4; }
    .nc-stage-badge { background-color: rgba(255, 253, 249, 0.92); border: 1px solid rgba(197, 160, 89, 0.55); color: #1C1917; font-size: 0.62rem; letter-spacing: 0.16em; text-transform: uppercase; }
    .nc-pulse-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; animation: ncPulse 1.8s infinite; }
    .nc-icon-circle-btn { width: 30px; height: 30px; background-color: rgba(255, 253, 249, 0.92); border: 1px solid rgba(197, 160, 89, 0.55); color: #1C1917; }
    .nc-perspective-900 { perspective: 900px; }
    .nc-mini-envelope { width: 220px; height: 142px; transition: transform 0.4s ease; }
    .nc-mini-envelope:hover { transform: scale(1.04); }
    .nc-mini-shadow { position: absolute; bottom: -12px; left: 50%; transform: translateX(-50%); width: 82%; height: 16px; border-radius: 50%; filter: blur(8px); opacity: 0.25; }
    .nc-mini-card { left: 7%; right: 7%; bottom: 7%; height: 86%; transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
    .nc-mini-brand { font-size: 0.45rem; letter-spacing: 0.24em; }
    .nc-mini-title { font-size: 0.85rem; color: #1C1917; line-height: 1.15; }
    .nc-mini-rule { width: 32px; height: 1px; }
    .nc-mini-loc { font-size: 0.45rem; letter-spacing: 0.14em; color: #4A5D58; }
    .nc-mini-flap { height: 58%; transform-origin: top; transform-style: preserve-3d; transition: transform 0.7s ease-in-out; }
    .nc-mini-seal-wrap { left: 50%; top: 53%; transform: translate(-50%, -50%); transition: opacity 0.45s ease, transform 0.45s ease; }
    .nc-mini-seal { width: 36px; height: 36px; }
    .nc-mini-seal-text { font-size: 0.62rem; letter-spacing: 0.08em; }
    .nc-stage-caption { font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.16em; font-weight: 600; }

    .nc-pocket-left { clip-path: polygon(0 0, 52% 54%, 0 100%); opacity: 0.96; }
    .nc-pocket-right { clip-path: polygon(100% 0, 48% 54%, 100% 100%); opacity: 0.96; }
    .nc-pocket-bottom { clip-path: polygon(0 100%, 50% 44%, 100% 100%); }
    .nc-flap-triangle { clip-path: polygon(0 0, 100% 0, 50% 100%); }
    .nc-seal-visible { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    .nc-seal-hidden { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }

    /* Interactive Modal */
    .nc-interactive-modal { z-index: 1050; transition: background-color 0.6s ease, color 0.6s ease; }
    .nc-terrazzo-vignette { background: radial-gradient(circle at 50% 45%, rgba(34, 34, 32, 0.08) 0%, rgba(18, 18, 16, 0.55) 100%); }
    .nc-sticky-topbar { z-index: 1040; backdrop-filter: blur(8px); }
    .nc-topbar-back-btn { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 600; }
    .nc-colorway-dot { width: 20px; height: 20px; border: none; }
    .nc-stage-hero { min-height: 88vh; }
    .nc-delivery-pill { font-size: 0.66rem; text-transform: uppercase; letter-spacing: 0.2em; font-weight: 600; }
    .nc-hero-stage-box { max-width: 540px; }
    .nc-envelope-state { transition: opacity 0.65s ease, transform 0.65s ease; }
    .nc-state-visible { opacity: 1; transform: scale(1); }
    .nc-state-hidden { opacity: 0; transform: scale(0.95); pointer-events: none; }
    .nc-hero-envelope { width: min(90vw, 450px); aspect-ratio: 1.48 / 1; perspective: 1400px; }
    .nc-animate-float { animation: ncEnvelopeFloat 4.6s ease-in-out infinite; }
    .nc-preserve-3d { transform-style: preserve-3d; }
    .nc-tilt-transition { transition: transform 0.3s ease-out; }
    .nc-hero-rising-card { left: 6%; right: 6%; bottom: 6%; height: 86%; transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
    .nc-hero-flap { height: 58%; transform-origin: top; transform-style: preserve-3d; transition: transform 0.7s ease-in-out; }
    .nc-hero-seal-wrap { left: 50%; top: 53%; transition: opacity 0.45s ease, transform 0.45s ease; }
    .nc-hero-seal { width: 62px; height: 62px; border-width: 2px; border-style: solid; }
    .nc-seal-prompt-btn { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.2em; font-weight: 500; border: none; }
    .nc-expanded-card-wrap { transition: opacity 0.7s ease, transform 0.7s ease; }
    .nc-card-shown { opacity: 1; transform: translateY(0) scale(1); }
    .nc-card-hidden { opacity: 0; transform: translateY(28px) scale(0.95); }
    .nc-seal-replay-btn { font-size: 0.66rem; text-transform: uppercase; letter-spacing: 0.16em; }
    .nc-card-inner-frame { inset: 12px; border: 1px solid; }
    .nc-filigree { width: 44px; height: 44px; position: absolute; pointer-events: none; }
    .nc-filigree-tl { top: 14px; left: 14px; }
    .nc-filigree-tr { top: 14px; right: 14px; }
    .nc-filigree-bl { bottom: 14px; left: 14px; }
    .nc-filigree-br { bottom: 14px; right: 14px; }
    .nc-rotate-90 { transform: rotate(90deg); }
    .nc-rotate-n90 { transform: rotate(-90deg); }
    .nc-rotate-180 { transform: rotate(180deg); }
    .nc-crest-line { display: inline-block; height: 1px; width: 40px; }
    .nc-crest-brand { letter-spacing: 0.28em; }
    .nc-host-note { max-width: 440px; }

    /* Another Round Peach Cardstock */
    .nc-peach-paper {
      background-color: #f1ccb0;
      background-image:
        radial-gradient(circle at 25% 20%, rgba(255, 245, 235, 0.35) 0%, transparent 55%),
        linear-gradient(165deg, rgba(255,255,255,0.18) 0%, rgba(198,148,112,0.16) 100%);
    }
    .nc-paper-grain { opacity: 0.06; }
    .nc-ink-text { color: #181818; }
    .nc-bday-title-full { top: 22px; left: 26px; transform: rotate(-3.5deg); }
    .nc-bday-title-compact { top: 8px; left: 10px; transform: rotate(-3.5deg); }
    .nc-bday-heading { font-size: clamp(1.55rem, 4vw, 2.1rem); line-height: 0.95; }
    .nc-bday-heading-wrap { max-width: 175px; }
    .nc-bday-text-xs { font-size: 0.72rem; line-height: 0.95; }
    .nc-bday-art-full { width: 83%; padding-top: 14px; }
    .nc-bday-art-compact { width: 75%; padding-top: 4px; }
    .nc-bday-venue-full { bottom: 22px; left: 26px; transform: rotate(-2deg); }
    .nc-bday-venue-compact { bottom: 6px; left: 10px; transform: rotate(-2deg); }
    .nc-bday-date-full { bottom: 34px; right: 28px; transform: rotate(-2.5deg); }
    .nc-bday-date-compact { bottom: 8px; right: 10px; transform: rotate(-2.5deg); }
    .nc-bday-subtext { font-size: clamp(1.1rem, 3vw, 1.42rem); line-height: 1.04; }
    .nc-bday-sub-xs { font-size: 0.5rem; line-height: 1.02; }
    .nc-cameo-svg { display: block; object-fit: cover; }

    .nc-stage-rsvp { min-height: 60vh; }
    .nc-rsvp-box { max-width: 460px; }
    .nc-rsvp-btn { font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.16em; font-weight: 600; border-width: 1.5px; border-style: solid; }
    .nc-stage-brand { min-height: 60vh; }
    .nc-brand-title { font-size: clamp(2.5rem, 8vw, 5.5rem); letter-spacing: 0.22em; padding-left: 0.22em; }
    .nc-footer-rule { width: 128px; height: 1px; background-color: rgba(197, 160, 89, 0.45); }

    .nc-modal-overlay { z-index: 1080; background-color: rgba(28, 25, 23, 0.65); backdrop-filter: blur(4px); }
    .nc-builder-modal-card { max-width: 520px; max-height: 92vh; background-color: #FAF7F2; border: 1px solid #C5A059; }
    .nc-swatch-btn { background-color: rgba(255, 253, 249, 0.85); border: 1px solid rgba(197, 160, 89, 0.45); }
    .nc-swatch-selected { background-color: #FFFDF9; border-color: #1B3B2B; box-shadow: 0 2px 8px rgba(27, 59, 43, 0.15); }
    .nc-input-ivory { background-color: #FFFDF9; border-color: rgba(197, 160, 89, 0.65); color: #1C1917; }
    .nc-input-dark { background-color: #181818; border-color: rgba(237, 198, 168, 0.45); color: #f3f0e8; }

    @keyframes ncEnvelopeFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-7px); } }
    @keyframes ncFadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .nc-fade-in-up { animation: ncFadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes ncPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.85); } }
    .nc-bounce { animation: ncBounce 1.8s infinite; }
    @keyframes ncBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(5px); } }
  `}</style>
);

/**
 * ============================================================================
 * REUSABLE ROUTE PAGE SHELL — LIVE OUTSIDE + CUSTOMIZE & EXACT PNG DOWNLOAD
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
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const [internalUser, setInternalUser] = useState(null);
  const activeUser = externalUser !== undefined ? externalUser : internalUser;

  const [paymentModalState, setPaymentModalState] = useState({
    isOpen: false,
    template: null,
    onSuccessDownload: null,
  });

  const [purchasedIds, setPurchasedIds] = useState([]);
  const [toastMessage, setToastMessage] = useState("");
  const quickExportRefs = useRef({});

  useEffect(() => {
    setFilterMode("all");
    setPreviewTemplate(null);
  }, [category]);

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
      .catch(() => {});

    return () => controller.abort();
  }, []);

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
          new Set([...localIds, ...serverRecords.map((r) => r.templateId)]),
        );
        setPurchasedIds(merged);
      })
      .catch(() => {});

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

      const demoUser = {
        name: "Clara Vance",
        email: "clara.vance@noelandco.com",
        tier: "Atelier Member",
      };
      setInternalUser(demoUser);
      setPaymentModalState({
        isOpen: true,
        template,
        onSuccessDownload: postDownloadFn,
      });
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

  const handleQuickDownloadFromGrid = useCallback(
    async (template) => {
      const exportFn = async () => {
        const targetEl = quickExportRefs.current[template.id];
        try {
          if (!targetEl) {
            throw new Error("The invitation artwork is not ready to export.");
          }
          const slug = String(template.title || "noel-invitation")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");
          await exportLiveCardToPng(targetEl, `${slug}.png`);
        } catch (error) {
          setToastMessage(
            `PNG download failed: ${
              error instanceof Error
                ? error.message
                : "The PNG could not be created."
            }`,
          );
        }
      };

      const price = Number(template.price ?? 149);
      if (!activeUser) {
        handleRequireLogin(template, exportFn);
        return;
      }
      if (!purchasedIds.includes(template.id) && price > 0) {
        handleOpenPaymentModal(template, exportFn);
        return;
      }
      await exportFn();
    },
    [activeUser, purchasedIds, handleRequireLogin, handleOpenPaymentModal],
  );

  const handleConfirmDemoPayment = async (template, paymentMethod) => {
    if (!activeUser?.email) return;

    await new Promise((r) => setTimeout(r, 450));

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
      // Saved locally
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
      `Unlocked "${template.title}"! Downloading your exact-match PNG...`,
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
    } catch {}
  };

  const handleDeleteCustomCard = async (id) => {
    setTemplates((prev) => prev.filter((item) => item.id !== id));
    try {
      await deleteInvitationDesign(id);
    } catch {}
  };

  return (
    <div className="min-vh-100 w-100 nc-app-root">
      <NoelScopedStyles />

      {/* Offscreen Full-Res Card Renders for Grid Quick-Downloads */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-9999px",
          top: 0,
          pointerEvents: "none",
        }}
      >
        {visibleTemplates.map((tpl) => {
          const isBirthday = tpl.templateType === "birthday";
          const isKidsBday = tpl.templateType === "kids-bday";
          const isWedding = tpl.templateType === "wedding";
          const holTheme =
            HOLIDAY_THEMES[tpl.defaultHolidayId || "christmas"] ||
            HOLIDAY_THEMES.christmas;

          return (
            <div
              key={tpl.id}
              ref={(el) => {
                quickExportRefs.current[tpl.id] = el;
              }}
              style={{
                width: "450px",
                height: isBirthday ? "608px" : isWedding ? "638px" : "600px",
              }}
            >
              {isBirthday ? (
                <AnotherRoundCardArtwork
                  honoreeTitle={tpl.defaultBdayHonoree}
                  milestoneAge={tpl.defaultBdayAge}
                  eventDate={tpl.defaultBdayDate}
                  eventTime={tpl.defaultBdayTime}
                  venueText={tpl.defaultBdayVenue}
                />
              ) : isKidsBday ? (
                <KidsBirthdayCardArtwork
                  childName={tpl.defaultKidsName}
                  age={tpl.defaultKidsAge}
                  headline={tpl.defaultKidsHeadline}
                  subtitle={tpl.defaultKidsSubtitle}
                  eventDate={tpl.defaultKidsDate}
                  eventTime={tpl.defaultKidsTime}
                  venueName={tpl.defaultKidsVenue}
                  colorwayId={tpl.defaultKidsColorway}
                />
              ) : isWedding ? (
                <GlimpseIntoForeverCardArtwork
                  coupleNames={tpl.defaultWedCouple}
                  invitationLine={tpl.defaultWedInviteLine}
                  eventDate={tpl.defaultWedDate}
                  eventTime={tpl.defaultWedTime}
                  venueName={tpl.defaultWedVenue}
                  colorwayId={tpl.defaultWeddingColorway}
                  instanceId={`grid-export-${tpl.id}`}
                />
              ) : (
                <HolidayCardArtwork
                  theme={
                    tpl.isBuiltIn
                      ? holTheme
                      : {
                          ...holTheme,
                          title: tpl.title,
                          hostNote: tpl.description,
                        }
                  }
                />
              )}
            </div>
          );
        })}
      </div>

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

          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 pt-4 nc-header-divider">
            <div
              role="tablist"
              aria-label="Filter invitation cards"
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
                <span>Add Invitation</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Bootstrap 5 Responsive 3-Column Live Invitation Grid */}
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

        <div className="row g-4">
          {visibleTemplates.map((template) => (
            <div key={template.id} className="col-12 col-md-6 col-lg-4">
              <LiveInvitationGridCard
                template={template}
                showCategoryBadge={category === "all"}
                user={activeUser}
                isPurchased={purchasedIds.includes(template.id)}
                onOpenInteractive={(tpl) => setPreviewTemplate(tpl)}
                onQuickDownloadClick={handleQuickDownloadFromGrid}
                onDeleteCustomCard={handleDeleteCustomCard}
              />
            </div>
          ))}
        </div>
      </main>

      <footer className="container pb-5 pt-3 text-center">
        <div className="mx-auto mb-3 nc-footer-rule" />
        <p className="mb-0 nc-micro-label" style={{ color: "#4A5D58" }}>
          NOEL &amp; CO. &bull; Living &amp; Printable Invitation Atelier
        </p>
      </footer>

      {/* Modals */}
      <AddDesignModal
        isOpen={addModalOpen}
        defaultCategory={category}
        onClose={() => setAddModalOpen(false)}
        onSaveDesign={handleAddStaticDesign}
      />

      {previewTemplate && (
        <FullInteractivePreviewModal
          template={previewTemplate}
          categoryHeading={currentCategoryMeta.heading}
          user={activeUser}
          isPurchased={purchasedIds.includes(previewTemplate.id)}
          onRequireLogin={handleRequireLogin}
          onOpenPaymentModal={handleOpenPaymentModal}
          onClose={() => setPreviewTemplate(null)}
        />
      )}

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