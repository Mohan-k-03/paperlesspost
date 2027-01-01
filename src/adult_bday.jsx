import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  deleteInvitationDesign,
  fetchInvitationDesigns,
  fetchMySubmittedDesigns,
  fetchOriginalDesignAsset,
  getAuthToken,
  reportDesign,
  requestCloudinarySignature,
  saveInvitationDesign,
  seedInvitationDesigns,
  fetchUserPurchases,
  confirmTemplatePurchase,
} from "./designApi.js";
import { NEW_YEAR_INVITATION_TEMPLATES } from "./newYearDesigns.js";
import { BABY_SHOWER_INVITATION_TEMPLATES } from "./babyShowerDesigns.js";
import {
  AMBIENT_EFFECTS,
  createAmbientParticles,
  exportCompositeAssetToVideo,
} from "./videoExporter.js";
import {
  getCloudinaryDownloadUrl,
  getCloudinaryVideoThumbnail,
  parseTagInput,
  uploadMediaToCloudinary,
} from "./cloudinary.js";
import {
  Sparkles,
  Check,
  X,
  ChevronDown,
  ArrowUp,
  ArrowLeft,
  RotateCcw,
  Plus,
  Play,
  Pause,
  Trash2,
  SlidersHorizontal,
  Lock,
  Download,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  Palette,
  Type,
  Eye,
  Save,
  Share2,
  Columns2,
  Film,
  Snowflake,
  Mail,
  Heart,
} from "lucide-react";

const FONT_DESIGN_PRESETS = [
  {
    id: "cormorant",
    label: "Cormorant (Editorial Serif)",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    weight: "700",
  },
  {
    id: "roman",
    label: "Times New Roman (Classic Roman)",
    fontFamily: "'Times New Roman', Georgia, serif",
    weight: "600",
  },
  {
    id: "cinzel",
    label: "Cinzel (Engraved Roman)",
    fontFamily: "'Cinzel', 'Times New Roman', serif",
    weight: "600",
  },
  {
    id: "playfair",
    label: "Playfair Display (Formal)",
    fontFamily: "'Playfair Display', Georgia, serif",
    weight: "700",
  },
  {
    id: "roboto",
    label: "Roboto (Modern Sans)",
    fontFamily: "'Roboto', sans-serif",
    weight: "500",
  },
  {
    id: "jakarta",
    label: "Plus Jakarta Sans (Geometric)",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    weight: "600",
  },
  {
    id: "fredoka",
    label: "Fredoka (Playful Rounded)",
    fontFamily: "'Fredoka', sans-serif",
    weight: "600",
  },
  {
    id: "caveat",
    label: "Caveat (Handwritten Script)",
    fontFamily: "'Caveat', cursive",
    weight: "600",
  },
  {
    id: "greatvibes",
    label: "Great Vibes (Calligraphy)",
    fontFamily: "'Great Vibes', cursive",
    weight: "400",
  },
];

const EXTRA_DETAIL_PRESETS = [
  { label: "Dress Code", value: "DRESS CODE: COCKTAIL ATTIRE" },
  { label: "RSVP By", value: "RSVP BY DEC 15 • 555-0192" },
  { label: "Hosted By", value: "Hosted with joy by The Vance Family" },
  { label: "Gift Note", value: "Your presence is the greatest gift" },
];

/**
 * ============================================================================
 * 1. DYNAMIC 3D ENVELOPE PALETTE PRESETS (LAYER 1)
 * ============================================================================
 * Users can pair ANY envelope color and custom wax seal monogram with ANY
 * static invitation template asset.
 */
const ENVELOPE_PRESETS = {
  pine: {
    id: "pine",
    label: "Deep Pine & Gold",
    body: "#1B3B2B",
    flap: "#234B37",
    pocket: "#142D20",
    liner: "#2B5640",
    sealBg: "#8B2635",
    sealText: "#F3E5C2",
    sealBorder: "#C5A059",
    accent: "#C5A059",
    pageBg: "#FAF7F2",
    pageText: "#1C1917",
    mutedText: "#4A5D58",
    isDarkPage: false,
  },
  crimson: {
    id: "crimson",
    label: "Crimson Velvet",
    body: "#7A1C24",
    flap: "#8F222C",
    pocket: "#63151C",
    liner: "#A6323C",
    sealBg: "#C5A059",
    sealText: "#1C1917",
    sealBorder: "#F3E5C2",
    accent: "#C5A059",
    pageBg: "#FAF6F0",
    pageText: "#1C1917",
    mutedText: "#5C4545",
    isDarkPage: false,
  },
  peach: {
    id: "peach",
    label: "Blush Peach & Ink",
    body: "#edc6a8",
    flap: "#e5ba99",
    pocket: "#e2b593",
    liner: "#f5f2e9",
    sealBg: "#181818",
    sealText: "#f1ccb0",
    sealBorder: "#f1ccb0",
    accent: "#edc6a8",
    pageBg: "#222220",
    pageText: "#f3f0e8",
    mutedText: "#d6cfc4",
    isDarkPage: true,
  },
  sky: {
    id: "sky",
    label: "Pastel Sky & Gold",
    body: "#bfe3f7",
    flap: "#add7f0",
    pocket: "#a2d0ec",
    liner: "#fff8de",
    sealBg: "#f4b942",
    sealText: "#4a2e00",
    sealBorder: "#ffe28a",
    accent: "#f4b942",
    pageBg: "#fffaf0",
    pageText: "#1f4e78",
    mutedText: "#365875",
    isDarkPage: false,
  },
  berry: {
    id: "berry",
    label: "Berry Sorbet",
    body: "#f9c5d5",
    flap: "#f4b3c7",
    pocket: "#efa4bc",
    liner: "#fff0f5",
    sealBg: "#eab338",
    sealText: "#4a2500",
    sealBorder: "#ffe599",
    accent: "#eab338",
    pageBg: "#fff7fa",
    pageText: "#7a2048",
    mutedText: "#69344c",
    isDarkPage: false,
  },
  mint: {
    id: "mint",
    label: "Mint Safari",
    body: "#bce8d3",
    flap: "#a9dec5",
    pocket: "#9ad5b9",
    liner: "#fefae8",
    sealBg: "#eab338",
    sealText: "#3b2800",
    sealBorder: "#fce39c",
    accent: "#eab338",
    pageBg: "#f7fcf9",
    pageText: "#1c523c",
    mutedText: "#355c4b",
    isDarkPage: false,
  },
  ivory: {
    id: "ivory",
    label: "Ivory Linen",
    body: "#f4f1e8",
    flap: "#ebe6d9",
    pocket: "#e5dfd0",
    liner: "#dcd3c3",
    sealBg: "#e2dacb",
    sealText: "#3b3731",
    sealBorder: "#c5b9a5",
    accent: "#C5A059",
    pageBg: "#eceae4",
    pageText: "#232220",
    mutedText: "#4d4a44",
    isDarkPage: false,
  },
  obsidian: {
    id: "obsidian",
    label: "Midnight Obsidian",
    body: "#181B24",
    flap: "#222633",
    pocket: "#101218",
    liner: "#2D3342",
    sealBg: "#9E7B34",
    sealText: "#FFFDF8",
    sealBorder: "#E5D3A8",
    accent: "#C5A059",
    pageBg: "#F6F4EF",
    pageText: "#1C1917",
    mutedText: "#4B5262",
    isDarkPage: false,
  },
  ivoryGold: {
    id: "ivoryGold",
    label: "Ivory & Champagne Foil",
    body: "#F4F0E6",
    flap: "#ECE6D8",
    pocket: "#E7E0D0",
    liner: "#C8A44E",
    sealBg: "#161618",
    sealText: "#F3E5B4",
    sealBorder: "#D4AF4E",
    accent: "#D4AF4E",
    pageBg: "#17171A",
    pageText: "#F6F2E8",
    mutedText: "#CEC6B4",
    isDarkPage: true,
  },
  noirGold: {
    id: "noirGold",
    label: "Matte Noir & Gold Foil",
    body: "#1E1E20",
    flap: "#28282B",
    pocket: "#151517",
    liner: "#C8A24A",
    sealBg: "#D4AF4E",
    sealText: "#151517",
    sealBorder: "#F5E4AE",
    accent: "#D4AF4E",
    pageBg: "#19191B",
    pageText: "#F6F2E8",
    mutedText: "#CEC6B4",
    isDarkPage: true,
  },
};

/**
 * ============================================================================
 * 2. BUILT-IN HIGH-RES STATIC TEMPLATE ARTWORK ASSETS (1080 x 1440 DATA URIs)
 * ============================================================================
 * These act as self-contained static background assets (just like PNGs in
 * /public/templates/*.png). Replacing `assetUrl` with any local PNG/JPG/WebP
 * file works identically!
 */
const svgToDataUri = (svgString) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;

function buildKidsStaticAsset({
  cardBg = "#fffdf8",
  border = "#7ec4e8",
  dash = "#f4b942",
  bunting = ["#ff7b7b", "#ffd166", "#6ec6ff", "#8ce0a8", "#c89bff"],
  balloons = ["#ff7b7b", "#6ec6ff", "#ffd166"],
  frosting = "#ff9eb5",
  cakeBase = "#ffe39f",
}) {
  return svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <rect width="1080" height="1440" rx="56" fill="${cardBg}"/>
      <rect x="16" y="16" width="1048" height="1408" rx="46" fill="none" stroke="${border}" stroke-width="10"/>
      <rect x="42" y="42" width="996" height="1356" rx="34" fill="none" stroke="${dash}" stroke-width="6" stroke-dasharray="18 14"/>

      <!-- Confetti Accents -->
      <circle cx="110" cy="280" r="11" fill="${bunting[0]}"/>
      <circle cx="970" cy="300" r="11" fill="${bunting[1]}"/>
      <circle cx="130" cy="720" r="9" fill="${bunting[2]}"/>
      <circle cx="950" cy="750" r="11" fill="${bunting[3]}"/>
      <circle cx="150" cy="1160" r="10" fill="${bunting[4]}"/>
      <circle cx="930" cy="1140" r="10" fill="${bunting[0]}"/>

      <!-- Top Bunting Flags -->
      <path d="M 48 54 Q 540 140 1032 54" stroke="#94a3b8" stroke-width="4" fill="none"/>
      <polygon points="90,68 175,80 125,142" fill="${bunting[0]}"/>
      <polygon points="210,84 300,94 248,158" fill="${bunting[1]}"/>
      <polygon points="335,96 425,102 375,168" fill="${bunting[2]}"/>
      <polygon points="495,103 585,103 540,172" fill="${bunting[3]}"/>
      <polygon points="655,102 745,96 705,168" fill="${bunting[4]}"/>
      <polygon points="780,94 870,84 832,158" fill="${bunting[0]}"/>
      <polygon points="905,80 990,68 955,142" fill="${bunting[1]}"/>

      <!-- Golden Birthday Crown -->
      <g transform="translate(460, 185)">
        <path d="M 20 84 L 10 32 L 50 56 L 80 18 L 110 56 L 150 32 L 140 84 Z" fill="#f4b942" stroke="#d48c1c" stroke-width="5" stroke-linejoin="round"/>
        <rect x="20" y="84" width="120" height="14" rx="7" fill="#e59e24"/>
        <circle cx="10" cy="26" r="7" fill="#ff7b7b"/>
        <circle cx="80" cy="12" r="8" fill="#6ec6ff"/>
        <circle cx="150" cy="26" r="7" fill="#8ce0a8"/>
      </g>

      <!-- Balloons & Tiered Cake Illustration (Centered Lower-Middle) -->
      <g transform="translate(120, 620)">
        <!-- Left Balloons -->
        <path d="M 135 210 Q 112 310 148 415" stroke="#94a3b8" stroke-width="4" fill="none"/>
        <path d="M 205 170 Q 186 290 154 415" stroke="#94a3b8" stroke-width="4" fill="none"/>
        <ellipse cx="130" cy="140" rx="56" ry="68" fill="${balloons[0]}"/>
        <ellipse cx="112" cy="116" rx="12" ry="22" fill="#ffffff" fill-opacity="0.45"/>
        <polygon points="130,208 118,224 142,224" fill="${balloons[0]}"/>

        <ellipse cx="205" cy="100" rx="58" ry="72" fill="${balloons[1]}"/>
        <ellipse cx="187" cy="76" rx="12" ry="22" fill="#ffffff" fill-opacity="0.45"/>
        <polygon points="205,172 193,188 217,188" fill="${balloons[1]}"/>

        <!-- Right Balloons -->
        <path d="M 705 210 Q 728 310 692 415" stroke="#94a3b8" stroke-width="4" fill="none"/>
        <path d="M 635 170 Q 654 290 686 415" stroke="#94a3b8" stroke-width="4" fill="none"/>
        <ellipse cx="710" cy="140" rx="56" ry="68" fill="${balloons[2]}"/>
        <ellipse cx="692" cy="116" rx="12" ry="22" fill="#ffffff" fill-opacity="0.45"/>
        <polygon points="710,208 698,224 722,224" fill="${balloons[2]}"/>

        <ellipse cx="635" cy="100" rx="58" ry="72" fill="${balloons[0]}"/>
        <ellipse cx="617" cy="76" rx="12" ry="22" fill="#ffffff" fill-opacity="0.45"/>
        <polygon points="635,172 623,188 647,188" fill="${balloons[0]}"/>

        <!-- Cake Stand -->
        <rect x="275" y="405" width="290" height="18" rx="9" fill="#cbd5e1"/>
        <path d="M 385 423 H 455 L 474 448 H 366 Z" fill="#94a3b8"/>

        <!-- Bottom Tier -->
        <rect x="295" y="305" width="250" height="100" rx="22" fill="${cakeBase}"/>
        <path d="M 295 330 Q 326 358 358 330 Q 389 358 420 330 Q 451 358 482 330 Q 513 358 545 330 V 312 C 545 302 538 298 528 298 H 312 C 302 298 295 302 295 312 Z" fill="${frosting}"/>

        <!-- Top Tier -->
        <rect x="336" y="216" width="168" height="88" rx="20" fill="#fff3d6"/>
        <path d="M 336 238 Q 364 264 392 238 Q 420 264 448 238 Q 476 264 504 238 V 222 C 504 212 496 208 486 208 H 354 C 344 208 336 212 336 222 Z" fill="${balloons[1]}"/>

        <!-- Candles & Flames -->
        <rect x="372" y="154" width="15" height="54" rx="6" fill="#ff7b7b"/>
        <rect x="412" y="144" width="15" height="64" rx="6" fill="#f4b942"/>
        <rect x="452" y="154" width="15" height="54" rx="6" fill="#8ce0a8"/>
        <path d="M 379.5 122 Q 390 138 379.5 150 Q 369 138 379.5 122 Z" fill="#ff9f1c"/>
        <path d="M 419.5 112 Q 430 128 419.5 140 Q 409 128 419.5 112 Z" fill="#ff9f1c"/>
        <path d="M 459.5 122 Q 470 138 459.5 150 Q 449 138 459.5 122 Z" fill="#ff9f1c"/>
      </g>
    </svg>
  `);
}

function buildHolidayStaticAsset({
  cardBg = "#FFFDF9",
  accent = "#C5A059",
  secondary = "#1B3B2B",
  crest = "✦",
}) {
  return svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <rect width="1080" height="1440" fill="${cardBg}"/>
      <rect x="36" y="36" width="1008" height="1368" rx="18" fill="none" stroke="${accent}" stroke-width="4" stroke-opacity="0.75"/>
      <rect x="54" y="54" width="972" height="1332" rx="12" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity="0.45"/>

      <!-- Ornate Corner Filigrees -->
      <path d="M 66 190 V 96 C 66 78 78 66 96 66 H 190" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="96" cy="96" r="7" fill="${accent}"/>
      <path d="M 1014 190 V 96 C 1014 78 1002 66 984 66 H 890" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="984" cy="96" r="7" fill="${accent}"/>
      <path d="M 66 1250 V 1344 C 66 1362 78 1374 96 1374 H 190" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="96" cy="1344" r="7" fill="${accent}"/>
      <path d="M 1014 1250 V 1344 C 1014 1362 1002 1374 984 1374 H 890" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="984" cy="1344" r="7" fill="${accent}"/>

      <!-- Top Crest Line & Emblem -->
      <line x1="340" y1="168" x2="465" y2="168" stroke="${accent}" stroke-width="2"/>
      <text x="540" y="178" text-anchor="middle" fill="${secondary}" font-size="34" font-family="Georgia, serif">${crest}</text>
      <line x1="615" y1="168" x2="740" y2="168" stroke="${accent}" stroke-width="2"/>

      <!-- Lower Divider Rule -->
      <line x1="220" y1="930" x2="860" y2="930" stroke="${accent}" stroke-width="2" stroke-opacity="0.65"/>
    </svg>
  `);
}

function buildAdultBdayStaticAsset({ paperBg = "#f1ccb0", ink = "#181818" }) {
  return svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <rect width="1080" height="1440" fill="${paperBg}"/>
      <rect x="28" y="28" width="1024" height="1384" fill="none" stroke="${ink}" stroke-width="2" stroke-opacity="0.14"/>

      <!-- Centered Hand-Drawn Cocktail Tray & Bottle Art (Leaves Top-Left & Bottom Corners Open) -->
      <g transform="translate(150, 210) scale(2.15)" stroke="${ink}" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <!-- Starbursts -->
        <path d="M52 178L52 190M46 184L58 184M48 180L56 188M56 180L48 188" stroke-width="1.5"/>
        <path d="M312 198L312 212M305 205L319 205M307 200L317 210M317 200L307 210" stroke-width="1.5"/>

        <!-- Central Bottle -->
        <path d="M167 16C174 14.5 186 14.5 193 16C194.5 19 193.5 22.5 191.5 24C185 25 175 25 168.5 24C166.5 22.5 165.5 19 167 16Z" stroke-width="2.1"/>
        <path d="M169.5 24C169 48 168 72 165.5 92" stroke-width="2.2"/>
        <path d="M190.5 24C191 48 192 72 194.5 92" stroke-width="2.2"/>
        <path d="M165.5 92C151 103 145 118 145.5 142L147 238C147.2 243 151 245 156 245H204C209 245 212.8 243 213 238L214.5 142C215 118 209 103 194.5 92" stroke-width="2.4"/>
        <path d="M152 136C168 134.5 192 134.5 208 136L207.5 196C191 197.5 169 197.5 152.5 196Z" stroke-width="1.9"/>

        <!-- Left Wine Glass -->
        <ellipse cx="98" cy="108" rx="23" ry="4.5" stroke-width="1.8"/>
        <path d="M75 108C72 132 76 164 98 168C120 164 124 132 121 108" stroke-width="2.1"/>
        <path d="M76 131C87 134 109 134 120 131" stroke-width="1.8"/>
        <path d="M76 135L119 137M77 140L118 142M79 145L117 147M81 150L115 152M84 155L112 156M88 160L108 161" stroke-width="1.55"/>
        <path d="M82 132L95 164M89 132L103 164M96 132L109 161M104 132L114 155M112 132L86 160M105 132L81 153M97 132L77 146" stroke-width="1.35"/>
        <path d="M97 168L96.5 234M99.5 168L99 234" stroke-width="1.9"/>
        <path d="M78 242C84 235 112 235 118 242C110 245 86 245 78 242Z" stroke-width="1.9"/>

        <!-- Olives Bowl -->
        <path d="M114 218C115 232 122 238 132 238C142 238 149 232 150 218Z" stroke-width="1.8"/>
        <circle cx="123" cy="214" r="4.2" stroke-width="1.6"/>
        <circle cx="132" cy="212" r="4.5" stroke-width="1.6"/>
        <circle cx="141" cy="215" r="4" stroke-width="1.6"/>

        <!-- Right Coupe & Flute -->
        <ellipse cx="236" cy="160" rx="22" ry="4" stroke-width="1.7"/>
        <path d="M214 160C215 178 224 188 236 189C248 188 257 178 258 160" stroke-width="1.9"/>
        <path d="M235 189L235 235M237.5 189L237.5 235" stroke-width="1.8"/>
        <path d="M220 242C225 236 247 236 252 242C245 244.5 227 244.5 220 242Z" stroke-width="1.8"/>

        <ellipse cx="277" cy="112" rx="12" ry="3" stroke-width="1.7"/>
        <path d="M265 112C264 142 266 172 277 178C288 172 290 142 289 112" stroke-width="1.9"/>
        <path d="M276 178L276 235M278.5 178L278.5 235" stroke-width="1.8"/>
        <path d="M263 242C267 236 287 236 291 242C285 244.5 269 244.5 263 242Z" stroke-width="1.8"/>

        <!-- Serving Tray & Hand -->
        <path d="M44 242C96 244 264 244 316 242" stroke-width="2.3"/>
        <path d="M48 247C102 250 258 250 312 247" stroke-width="2"/>
        <path d="M118 250C114 254 118 259 126 259L164 259" stroke-width="1.9"/>
        <path d="M124 259C120 264 124 269 133 269L166 268" stroke-width="1.9"/>
        <path d="M132 269C129 274 134 278 142 278L170 277" stroke-width="1.9"/>
        <path d="M174 250C184 253 194 258 202 266C210 274 216 286 222 300" stroke-width="2.1"/>
        <path d="M168 286C176 293 184 302 190 313" stroke-width="2.1"/>
        <path d="M185 315L226 297L244 338L202 357Z" fill="${ink}" stroke="${ink}" stroke-width="2.2"/>
        <path d="M204 356L216 382M242 338L255 372M214 352L224 378M226 346L236 374" stroke-width="1.8"/>
      </g>
    </svg>
  `);
}

function buildWeddingStaticAsset({
  cardBg = "#f6f4ee",
  debossOuter = "rgba(130, 122, 108, 0.36)",
  debossInner = "rgba(165, 156, 140, 0.3)",
}) {
  const outerSvgPath =
    "M 102 0 L 978 0 A 102 102 0 0 0 1080 102 L 1080 1338 A 102 102 0 0 0 978 1440 L 102 1440 A 102 102 0 0 0 0 1338 L 0 102 A 102 102 0 0 0 102 0 Z";
  const step1Path =
    "M 117 30 L 963 30 A 87 87 0 0 0 1050 117 L 1050 1323 A 87 87 0 0 0 963 1410 L 117 1410 A 87 87 0 0 0 30 1323 L 30 117 A 87 87 0 0 0 117 30 Z";
  const step2Path =
    "M 126 48 L 954 48 A 78 78 0 0 0 1032 126 L 1032 1314 A 78 78 0 0 0 954 1392 L 126 1392 A 78 78 0 0 0 48 1314 L 48 126 A 78 78 0 0 0 126 48 Z";

  return svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <path d="${outerSvgPath}" fill="${cardBg}"/>
      <path d="${step1Path}" fill="none" stroke="${debossOuter}" stroke-width="3.5"/>
      <path d="${step2Path}" fill="none" stroke="${debossInner}" stroke-width="2.5"/>
      <!-- Oval Portrait Cameo Frame Ring -->
      <ellipse cx="540" cy="615" rx="236" ry="304" fill="none" stroke="${debossOuter}" stroke-width="3"/>
      <ellipse cx="540" cy="615" rx="224" ry="292" fill="none" stroke="${debossInner}" stroke-width="2"/>
    </svg>
  `);
}

const DEFAULT_WEDDING_PORTRAIT_URI = svgToDataUri(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 290" width="440" height="580">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d9d9d7"/>
        <stop offset="60%" stop-color="#ededeb"/>
        <stop offset="100%" stop-color="#7c7c79"/>
      </linearGradient>
    </defs>
    <rect width="220" height="290" fill="url(#sky)"/>
    <path d="M0 192 Q58 184 115 190 T220 186 L220 290 L0 290 Z" fill="#8b8b88" opacity="0.72"/>
    <path d="M112 132 C136 122 174 114 202 124 C214 129 216 144 204 152 C186 163 166 166 154 176 C168 202 176 244 178 290 L108 290 L106 164 Z" fill="#eaeae7"/>
    <path d="M54 134 C50 156 52 182 58 204 L112 204 C116 180 116 154 110 132 Z" fill="#474745"/>
    <path d="M58 202 L112 202 L116 290 L55 290 Z" fill="#353534"/>
    <path d="M116 92 C128 84 148 88 158 104 C168 120 176 144 186 160 C174 166 158 164 148 154 C140 166 128 172 118 166 Z" fill="#262625"/>
    <circle cx="120" cy="112" r="16" fill="#d6d6d3"/>
    <circle cx="88" cy="108" r="17" fill="#c9c9c5"/>
    <path d="M32 86 C46 77 78 75 114 82 C121 84 123 88 116 90 C84 92 52 94 33 91 C29 90 29 88 32 86 Z" fill="#5e5e5b"/>
    <path d="M52 84 C54 64 64 56 76 57 C82 58 86 60 92 58 C100 56 106 65 106 82 Z" fill="#4c4c49"/>
  </svg>
`);

/**
 * ============================================================================
 * 3. DECLARATIVE TEMPLATE ASSET CATALOG (STATIC IMAGE + EDITABLE TEXT/PHOTO ZONES)
 * ============================================================================
 * Adding a new template requires ONLY a static image (`assetUrl`) and a
 * `textZones` coordinate definition—zero custom React components needed!
 */
const INITIAL_INVITATION_TEMPLATES = [
  // --- KIDS BIRTHDAY (3 STATIC ASSETS + LIVE TEXT OVERLAYS) ---
  {
    id: "kids-01",
    category: "kids-bday",
    slotNumber: "01",
    isBuiltIn: true,
    price: 149,
    title: "Balloon & Crown 5th Birthday",
    editionLabel: "Sunny Sky Asset",
    description:
      "Scalloped pastel birthday asset with rainbow bunting, golden crown, balloons, and tiered cake—customize text & envelope color live.",
    tags: ["Kids Birthday", "5th Birthday", "1080×1440 PNG"],
    defaultEnvelopeId: "sky",
    defaultSealText: "★ 5",
    assetUrl: buildKidsStaticAsset({
      cardBg: "#fffdf8",
      border: "#7ec4e8",
      dash: "#f4b942",
      bunting: ["#ff7b7b", "#ffd166", "#6ec6ff", "#8ce0a8", "#c89bff"],
      balloons: ["#ff7b7b", "#6ec6ff", "#ffd166"],
      frosting: "#ff9eb5",
      cakeBase: "#ffe39f",
    }),
    textZones: [
      {
        id: "headline",
        label: "Birthday Headline",
        value: "LEO TURNS 5!",
        x: 50,
        y: 25,
        maxWidth: 82,
        fontFamily: "'Fredoka', sans-serif",
        canvasFont: "700 32px 'Fredoka', sans-serif",
        fontSize: 32,
        uppercase: true,
        color: "#1f4e78",
        align: "center",
      },
      {
        id: "subtitle",
        label: "Party Subtitle",
        value: "You're invited to a birthday bash!",
        x: 50,
        y: 33.5,
        maxWidth: 80,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 24px 'Caveat', cursive",
        fontSize: 24,
        uppercase: false,
        color: "#e06d3b",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "SATURDAY, JUNE 14 • 2:00 PM",
        x: 50,
        y: 83,
        maxWidth: 84,
        fontFamily: "'Fredoka', sans-serif",
        canvasFont: "600 13px 'Fredoka', sans-serif",
        fontSize: 13,
        uppercase: true,
        color: "#1f4e78",
        align: "center",
      },
      {
        id: "venue",
        label: "Party Venue",
        value: "SUNSHINE GARDEN PAVILION",
        x: 50,
        y: 88.5,
        maxWidth: 84,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#365875",
        align: "center",
      },
    ],
  },
  {
    id: "kids-02",
    category: "kids-bday",
    slotNumber: "02",
    isBuiltIn: true,
    price: 149,
    title: "Berry Sorbet Sweet One",
    editionLabel: "Berry Sorbet Asset",
    description:
      "Rosy pastel 1st birthday artwork with golden crown, strawberry cake, and editable celebration wording.",
    tags: ["1st Birthday", "Berry Sorbet", "1080×1440 PNG"],
    defaultEnvelopeId: "berry",
    defaultSealText: "★ 1",
    assetUrl: buildKidsStaticAsset({
      cardBg: "#fffdf9",
      border: "#f29cb8",
      dash: "#f4b942",
      bunting: ["#ff6f91", "#ffc75f", "#ff9671", "#d65db1", "#845ec2"],
      balloons: ["#ff6f91", "#ffc75f", "#d65db1"],
      frosting: "#ff7597",
      cakeBase: "#ffd6e0",
    }),
    textZones: [
      {
        id: "headline",
        label: "Birthday Headline",
        value: "MAYA TURNS 1!",
        x: 50,
        y: 25,
        maxWidth: 82,
        fontFamily: "'Fredoka', sans-serif",
        canvasFont: "700 32px 'Fredoka', sans-serif",
        fontSize: 32,
        uppercase: true,
        color: "#7a2048",
        align: "center",
      },
      {
        id: "subtitle",
        label: "Party Subtitle",
        value: "Join us for cake, balloons & giggles!",
        x: 50,
        y: 33.5,
        maxWidth: 80,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 24px 'Caveat', cursive",
        fontSize: 24,
        uppercase: false,
        color: "#d94e78",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "SUNDAY, AUGUST 10 • 3:30 PM",
        x: 50,
        y: 83,
        maxWidth: 84,
        fontFamily: "'Fredoka', sans-serif",
        canvasFont: "600 13px 'Fredoka', sans-serif",
        fontSize: 13,
        uppercase: true,
        color: "#7a2048",
        align: "center",
      },
      {
        id: "venue",
        label: "Party Venue",
        value: "ROSEWATER CONSERVATORY",
        x: 50,
        y: 88.5,
        maxWidth: 84,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#69344c",
        align: "center",
      },
    ],
  },
  {
    id: "kids-03",
    category: "kids-bday",
    slotNumber: "03",
    isBuiltIn: true,
    price: 149,
    title: "Mint Safari Garden Party",
    editionLabel: "Mint Safari Asset",
    description:
      "Fresh botanical mint and golden-yellow birthday asset designed for outdoor garden parties.",
    tags: ["Kids Party", "Garden Bash", "1080×1440 PNG"],
    defaultEnvelopeId: "mint",
    defaultSealText: "★ 7",
    assetUrl: buildKidsStaticAsset({
      cardBg: "#fffef9",
      border: "#7ccca6",
      dash: "#f4b942",
      bunting: ["#52b788", "#ffb703", "#fb8500", "#4ea8de", "#9b5de5"],
      balloons: ["#52b788", "#ffb703", "#4ea8de"],
      frosting: "#74c69d",
      cakeBase: "#ffe8a3",
    }),
    textZones: [
      {
        id: "headline",
        label: "Birthday Headline",
        value: "AARAV TURNS 7!",
        x: 50,
        y: 25,
        maxWidth: 82,
        fontFamily: "'Fredoka', sans-serif",
        canvasFont: "700 32px 'Fredoka', sans-serif",
        fontSize: 32,
        uppercase: true,
        color: "#1c523c",
        align: "center",
      },
      {
        id: "subtitle",
        label: "Party Subtitle",
        value: "Let's celebrate in the garden!",
        x: 50,
        y: 33.5,
        maxWidth: 80,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 24px 'Caveat', cursive",
        fontSize: 24,
        uppercase: false,
        color: "#e07a35",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "SATURDAY, OCTOBER 18 • 4:00 PM",
        x: 50,
        y: 83,
        maxWidth: 84,
        fontFamily: "'Fredoka', sans-serif",
        canvasFont: "600 13px 'Fredoka', sans-serif",
        fontSize: 13,
        uppercase: true,
        color: "#1c523c",
        align: "center",
      },
      {
        id: "venue",
        label: "Party Venue",
        value: "MEADOW PARK PAVILION",
        x: 50,
        y: 88.5,
        maxWidth: 84,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#355c4b",
        align: "center",
      },
    ],
  },

  // --- HOLIDAY (3 STATIC ASSETS + LIVE TEXT OVERLAYS) ---
  {
    id: "holiday-01",
    category: "holiday",
    slotNumber: "01",
    isBuiltIn: true,
    price: 149,
    title: "Candlelit Christmas Soirée",
    editionLabel: "Winter Pine Asset",
    description:
      "Cream cotton stationery asset framed in antique champagne-gold filigree with customizable holiday wording.",
    tags: ["Christmas", "Winter Gala", "1080×1440 PNG"],
    defaultEnvelopeId: "pine",
    defaultSealText: "N&C",
    assetUrl: buildHolidayStaticAsset({
      cardBg: "#FFFDF9",
      accent: "#C5A059",
      secondary: "#1B3B2B",
      crest: "✦",
    }),
    textZones: [
      {
        id: "eyebrow",
        label: "Overline",
        value: "NOEL & CO. • WINTER EDITION",
        x: 50,
        y: 21,
        maxWidth: 76,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#C5A059",
        align: "center",
      },
      {
        id: "title",
        label: "Event Title",
        value: "A Candlelit Christmas Soirée",
        x: 50,
        y: 34,
        maxWidth: 76,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 32px Georgia, serif",
        fontSize: 32,
        uppercase: false,
        color: "#1C1917",
        align: "center",
      },
      {
        id: "hostNote",
        label: "Invitation Note",
        value:
          "Join us by candlelight for seasonal tasting courses, aged vintages, and fireside conversation.",
        x: 50,
        y: 51,
        maxWidth: 72,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 18px Georgia, serif",
        fontSize: 18,
        uppercase: false,
        color: "#4A5D58",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "December 20, 2026 • 7:30 PM",
        x: 50,
        y: 72,
        maxWidth: 78,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "600 18px Georgia, serif",
        fontSize: 18,
        uppercase: false,
        color: "#1C1917",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue Location",
        value: "THE CONSERVATORY, 14 MERCER ST.",
        x: 50,
        y: 80,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#1B3B2B",
        align: "center",
      },
    ],
  },
  {
    id: "holiday-02",
    category: "holiday",
    slotNumber: "02",
    isBuiltIn: true,
    price: 149,
    title: "Midnight Champagne Gala",
    editionLabel: "New Year's Eve Asset",
    description:
      "Brushed champagne-gold filigree stationery crafted for rooftop New Year’s Eve countdown toasts.",
    tags: ["New Year's Eve", "Midnight Toast", "1080×1440 PNG"],
    defaultEnvelopeId: "obsidian",
    defaultSealText: "2027",
    assetUrl: buildHolidayStaticAsset({
      cardBg: "#FFFDF8",
      accent: "#C5A059",
      secondary: "#141822",
      crest: "✧",
    }),
    textZones: [
      {
        id: "eyebrow",
        label: "Overline",
        value: "RINGING IN THE NEW YEAR",
        x: 50,
        y: 21,
        maxWidth: 76,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#9E7B34",
        align: "center",
      },
      {
        id: "title",
        label: "Event Title",
        value: "Midnight Champagne Gala",
        x: 50,
        y: 34,
        maxWidth: 76,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 32px Georgia, serif",
        fontSize: 32,
        uppercase: false,
        color: "#141822",
        align: "center",
      },
      {
        id: "hostNote",
        label: "Invitation Note",
        value:
          "Rise above the skyline for vintage cuvées, chamber strings, and a midnight toast beneath the glass atrium.",
        x: 50,
        y: 51,
        maxWidth: 72,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 18px Georgia, serif",
        fontSize: 18,
        uppercase: false,
        color: "#4B5262",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "December 31, 2026 • 9:00 PM",
        x: 50,
        y: 72,
        maxWidth: 78,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "600 18px Georgia, serif",
        fontSize: 18,
        uppercase: false,
        color: "#141822",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue Location",
        value: "THE ASTRAL PENTHOUSE, FIFTH AVE.",
        x: 50,
        y: 80,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#141822",
        align: "center",
      },
    ],
  },
  {
    id: "holiday-03",
    category: "holiday",
    slotNumber: "03",
    isBuiltIn: true,
    price: 149,
    title: "Festival of Lights Soirée",
    editionLabel: "Diwali Asset",
    description:
      "Warm ivory & saffron-gold filigree stationery designed for Diwali courtyard gatherings.",
    tags: ["Diwali", "Festival of Lights", "1080×1440 PNG"],
    defaultEnvelopeId: "crimson",
    defaultSealText: "N&C",
    assetUrl: buildHolidayStaticAsset({
      cardBg: "#FFFDF9",
      accent: "#D97706",
      secondary: "#2D132C",
      crest: "❖",
    }),
    textZones: [
      {
        id: "eyebrow",
        label: "Overline",
        value: "FESTIVAL OF LIGHTS",
        x: 50,
        y: 21,
        maxWidth: 76,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#B45309",
        align: "center",
      },
      {
        id: "title",
        label: "Event Title",
        value: "Diwali Courtyard Celebration",
        x: 50,
        y: 34,
        maxWidth: 76,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 32px Georgia, serif",
        fontSize: 32,
        uppercase: false,
        color: "#2D132C",
        align: "center",
      },
      {
        id: "hostNote",
        label: "Invitation Note",
        value:
          "Welcome to a courtyard illuminated by hand-poured diyas, artisanal sweets, and celebratory music.",
        x: 50,
        y: 51,
        maxWidth: 72,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 18px Georgia, serif",
        fontSize: 18,
        uppercase: false,
        color: "#5E3A58",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "November 8, 2026 • 7:00 PM",
        x: 50,
        y: 72,
        maxWidth: 78,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "600 18px Georgia, serif",
        fontSize: 18,
        uppercase: false,
        color: "#2D132C",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue Location",
        value: "THE LOTUS COURTYARD, HERITAGE QUARTER",
        x: 50,
        y: 80,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#2D132C",
        align: "center",
      },
    ],
  },
  ...NEW_YEAR_INVITATION_TEMPLATES,
  ...BABY_SHOWER_INVITATION_TEMPLATES,

  // --- ADULT BIRTHDAY (3 STATIC ASSETS + LIVE TEXT OVERLAYS) ---
  {
    id: "adult-01",
    category: "adult-bday",
    slotNumber: "01",
    isBuiltIn: true,
    price: 199,
    title: "Another Round — 40th Milestone",
    editionLabel: "Pulp Ink Asset",
    description:
      "Hand-drawn ink bottle & cocktail illustration on warm peach cardstock with editable handwritten script.",
    tags: ["40th Birthday", "Cocktail Soirée", "1080×1440 PNG"],
    defaultEnvelopeId: "peach",
    defaultSealText: "40",
    assetUrl: buildAdultBdayStaticAsset({
      paperBg: "#f1ccb0",
      ink: "#181818",
    }),
    textZones: [
      {
        id: "honoree",
        label: "Honoree Title",
        value: "Sarah's Birthday",
        x: 27,
        y: 11,
        maxWidth: 44,
        fontFamily: "'Caveat', cursive",
        canvasFont: "700 30px 'Caveat', cursive",
        fontSize: 30,
        uppercase: false,
        color: "#181818",
        align: "center",
      },
      {
        id: "bottleAge",
        label: "Bottle Number",
        value: "40",
        x: 50,
        y: 44.5,
        maxWidth: 16,
        fontFamily: "'Caveat', cursive",
        canvasFont: "700 28px 'Caveat', cursive",
        fontSize: 28,
        uppercase: false,
        color: "#181818",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue",
        value: "12th Knot, Sea Containers, London",
        x: 28,
        y: 89,
        maxWidth: 46,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 19px 'Caveat', cursive",
        fontSize: 19,
        uppercase: false,
        color: "#181818",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "June 25th • 7 p.m.",
        x: 74,
        y: 86,
        maxWidth: 42,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 20px 'Caveat', cursive",
        fontSize: 20,
        uppercase: false,
        color: "#181818",
        align: "center",
      },
    ],
  },
  {
    id: "adult-02",
    category: "adult-bday",
    slotNumber: "02",
    isBuiltIn: true,
    price: 199,
    title: "Thirty & Thriving — Rooftop Toast",
    editionLabel: "30th Milestone Asset",
    description:
      "Warm blush-cream cocktail tray artwork customized for 30th milestone birthday dinners.",
    tags: ["30th Birthday", "Dinner Party", "1080×1440 PNG"],
    defaultEnvelopeId: "obsidian",
    defaultSealText: "30",
    assetUrl: buildAdultBdayStaticAsset({
      paperBg: "#f5e3d3",
      ink: "#1c1917",
    }),
    textZones: [
      {
        id: "honoree",
        label: "Honoree Title",
        value: "Elena's 30th",
        x: 27,
        y: 11,
        maxWidth: 44,
        fontFamily: "'Caveat', cursive",
        canvasFont: "700 30px 'Caveat', cursive",
        fontSize: 30,
        uppercase: false,
        color: "#1c1917",
        align: "center",
      },
      {
        id: "bottleAge",
        label: "Bottle Number",
        value: "30",
        x: 50,
        y: 44.5,
        maxWidth: 16,
        fontFamily: "'Caveat', cursive",
        canvasFont: "700 28px 'Caveat', cursive",
        fontSize: 28,
        uppercase: false,
        color: "#1c1917",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue",
        value: "The Terrace, 14 Mercer St.",
        x: 28,
        y: 89,
        maxWidth: 46,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 19px 'Caveat', cursive",
        fontSize: 19,
        uppercase: false,
        color: "#1c1917",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "September 12th • 8 p.m.",
        x: 74,
        y: 86,
        maxWidth: 42,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 20px 'Caveat', cursive",
        fontSize: 20,
        uppercase: false,
        color: "#1c1917",
        align: "center",
      },
    ],
  },
  {
    id: "adult-03",
    category: "adult-bday",
    slotNumber: "03",
    isBuiltIn: true,
    price: 199,
    title: "Golden 50th — Vintage Cuvée",
    editionLabel: "50th Jubilee Asset",
    description:
      "Hand-sketched celebratory bottle & coupe stationery for 50th birthday soirées.",
    tags: ["50th Birthday", "Vintage Toast", "1080×1440 PNG"],
    defaultEnvelopeId: "crimson",
    defaultSealText: "50",
    assetUrl: buildAdultBdayStaticAsset({
      paperBg: "#eed2bc",
      ink: "#23140E",
    }),
    textZones: [
      {
        id: "honoree",
        label: "Honoree Title",
        value: "Julian's 50th",
        x: 27,
        y: 11,
        maxWidth: 44,
        fontFamily: "'Caveat', cursive",
        canvasFont: "700 30px 'Caveat', cursive",
        fontSize: 30,
        uppercase: false,
        color: "#23140E",
        align: "center",
      },
      {
        id: "bottleAge",
        label: "Bottle Number",
        value: "50",
        x: 50,
        y: 44.5,
        maxWidth: 16,
        fontFamily: "'Caveat', cursive",
        canvasFont: "700 28px 'Caveat', cursive",
        fontSize: 28,
        uppercase: false,
        color: "#23140E",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue",
        value: "The Cellar Room, London",
        x: 28,
        y: 89,
        maxWidth: 46,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 19px 'Caveat', cursive",
        fontSize: 19,
        uppercase: false,
        color: "#23140E",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "November 14th • 7:30 p.m.",
        x: 74,
        y: 86,
        maxWidth: 42,
        fontFamily: "'Caveat', cursive",
        canvasFont: "600 20px 'Caveat', cursive",
        fontSize: 20,
        uppercase: false,
        color: "#23140E",
        align: "center",
      },
    ],
  },

  // --- WEDDING (3 STATIC ASSETS + PHOTO CAMEO SLOT + LIVE TEXT OVERLAYS) ---
  {
    id: "wedding-01",
    category: "wedding",
    slotNumber: "01",
    isBuiltIn: true,
    price: 249,
    title: "Glimpse Into Forever — Ivory Linen",
    editionLabel: "Ivory Linen Cameo",
    description:
      "Scalloped-corner cotton asset with double debossed border and oval couple portrait slot.",
    tags: ["Classic Wedding", "Photo Cameo", "1080×1440 PNG"],
    defaultEnvelopeId: "ivory",
    defaultSealText: "R & G",
    assetUrl: buildWeddingStaticAsset({
      cardBg: "#f6f4ee",
      debossOuter: "rgba(130, 122, 108, 0.36)",
      debossInner: "rgba(165, 156, 140, 0.3)",
    }),
    photoSlot: {
      x: 50,
      y: 42.7,
      width: 41.5,
      height: 40.5,
      shape: "oval",
      defaultPhotoUrl: DEFAULT_WEDDING_PORTRAIT_URI,
      bwFilter: true,
    },
    textZones: [
      {
        id: "couple",
        label: "Couple Names",
        value: "RENÉE & GÉRARD",
        x: 50,
        y: 13.5,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 15px 'Plus Jakarta Sans', sans-serif",
        fontSize: 15,
        uppercase: true,
        color: "#232220",
        align: "center",
      },
      {
        id: "inviteLine",
        label: "Invitation Line",
        value: "invite you to celebrate their marriage",
        x: 50,
        y: 70,
        maxWidth: 78,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 19px Georgia, serif",
        fontSize: 19,
        uppercase: false,
        color: "#232220",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "TUESDAY, JULY 21, 2026 • 4:00 PM",
        x: 50,
        y: 77.5,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#232220",
        align: "center",
      },
      {
        id: "venue",
        label: "Ceremony Venue",
        value: "ANSONIA HOTEL",
        x: 50,
        y: 85.5,
        maxWidth: 76,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 10px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10,
        uppercase: true,
        color: "#4d4a44",
        align: "center",
      },
    ],
  },
  {
    id: "wedding-02",
    category: "wedding",
    slotNumber: "02",
    isBuiltIn: true,
    price: 249,
    title: "Glimpse Into Forever — Noir Velvet",
    editionLabel: "Noir Velvet Cameo",
    description:
      "Midnight-charcoal scalloped wedding stationery with gold debossing and custom couple portrait slot.",
    tags: ["Evening Wedding", "Noir Velvet", "1080×1440 PNG"],
    defaultEnvelopeId: "obsidian",
    defaultSealText: "C & J",
    assetUrl: buildWeddingStaticAsset({
      cardBg: "#1c1c1a",
      debossOuter: "rgba(243, 239, 230, 0.3)",
      debossInner: "rgba(197, 160, 89, 0.36)",
    }),
    photoSlot: {
      x: 50,
      y: 42.7,
      width: 41.5,
      height: 40.5,
      shape: "oval",
      defaultPhotoUrl: DEFAULT_WEDDING_PORTRAIT_URI,
      bwFilter: true,
    },
    textZones: [
      {
        id: "couple",
        label: "Couple Names",
        value: "CLAIRE & JULIAN",
        x: 50,
        y: 13.5,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 15px 'Plus Jakarta Sans', sans-serif",
        fontSize: 15,
        uppercase: true,
        color: "#f3efe6",
        align: "center",
      },
      {
        id: "inviteLine",
        label: "Invitation Line",
        value: "request the pleasure of your company",
        x: 50,
        y: 70,
        maxWidth: 78,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 19px Georgia, serif",
        fontSize: 19,
        uppercase: false,
        color: "#f3efe6",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "SATURDAY, OCTOBER 10, 2026 • 6:00 PM",
        x: 50,
        y: 77.5,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#e6d2a6",
        align: "center",
      },
      {
        id: "venue",
        label: "Ceremony Venue",
        value: "THE ASTORIA CONSERVATORY",
        x: 50,
        y: 85.5,
        maxWidth: 76,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 10px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10,
        uppercase: true,
        color: "#c8c1b4",
        align: "center",
      },
    ],
  },
  {
    id: "wedding-03",
    category: "wedding",
    slotNumber: "03",
    isBuiltIn: true,
    price: 249,
    title: "Glimpse Into Forever — Sage Mist",
    editionLabel: "Sage Mist Cameo",
    description:
      "Botanical sage die-cut wedding asset with oval portrait cameo and customizable ceremony details.",
    tags: ["Garden Wedding", "Sage Mist", "1080×1440 PNG"],
    defaultEnvelopeId: "pine",
    defaultSealText: "S & L",
    assetUrl: buildWeddingStaticAsset({
      cardBg: "#cbd7c6",
      debossOuter: "rgba(42, 56, 40, 0.34)",
      debossInner: "rgba(62, 77, 59, 0.28)",
    }),
    photoSlot: {
      x: 50,
      y: 42.7,
      width: 41.5,
      height: 40.5,
      shape: "oval",
      defaultPhotoUrl: DEFAULT_WEDDING_PORTRAIT_URI,
      bwFilter: true,
    },
    textZones: [
      {
        id: "couple",
        label: "Couple Names",
        value: "SOPHIE & LIAM",
        x: 50,
        y: 13.5,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 15px 'Plus Jakarta Sans', sans-serif",
        fontSize: 15,
        uppercase: true,
        color: "#1e261d",
        align: "center",
      },
      {
        id: "inviteLine",
        label: "Invitation Line",
        value: "invite you to celebrate their marriage",
        x: 50,
        y: 70,
        maxWidth: 78,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 19px Georgia, serif",
        fontSize: 19,
        uppercase: false,
        color: "#1e261d",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "SUNDAY, MAY 17, 2026 • 3:00 PM",
        x: 50,
        y: 77.5,
        maxWidth: 78,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#1e261d",
        align: "center",
      },
      {
        id: "venue",
        label: "Ceremony Venue",
        value: "MEADOWBROOK VINEYARD",
        x: 50,
        y: 85.5,
        maxWidth: 76,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 10px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10,
        uppercase: true,
        color: "#3d493b",
        align: "center",
      },
    ],
  },
];

const CATEGORY_META = {
  all: {
    id: "all",
    label: "All Templates",
    eyebrow: "STATIC ASSET + LIVE ENVELOPE ATELIER • NOEL & CO.",
    heading: "All Invitation Templates",
    subtitle:
      "Browse living 3D envelope invitations powered by modular static artwork assets. Open any card to customize text, photos, and envelope colors, then download in 1080×1440 PNG.",
  },
  holiday: {
    id: "holiday",
    label: "Holiday",
    eyebrow: "SEASONAL & FESTIVE ASSET SUITE • NOEL & CO.",
    heading: "Holiday Invitations",
    subtitle:
      "Tactile candlelit stationery assets for Christmas soirées, New Year’s Eve midnight toasts, and Diwali celebrations.",
  },
  "kids-bday": {
    id: "kids-bday",
    label: "Kids Bday",
    eyebrow: "WHIMSICAL MILESTONE ASSETS • NOEL & CO.",
    heading: "Kids Birthday Invitations",
    subtitle:
      "Playful pastel birthday assets with balloons, crowns, and tiered cakes—customize names, dates, and envelope colors live.",
  },
  "adult-bday": {
    id: "adult-bday",
    label: "Adult Bday",
    eyebrow: "COCKTAIL HOURS & MILESTONE ASSETS • NOEL & CO.",
    heading: "Adult Birthday Invitations",
    subtitle:
      "Hand-illustrated cocktail-hour assets designed for milestone birthdays, rooftop dinners, and late-night toasts.",
  },
  wedding: {
    id: "wedding",
    label: "Wedding",
    eyebrow: "FINE STATIONERY & BRIDAL ASSETS • NOEL & CO.",
    heading: "Wedding Invitations",
    subtitle:
      "Architectural cotton-paper assets with portrait cameo slots and customizable envelope palettes.",
  },
  baby: {
    id: "baby",
    label: "Baby Shower",
    eyebrow: "NEW ARRIVAL & BABY SHOWER ASSETS • NOEL & CO.",
    heading: "Baby Shower Invitations",
    subtitle:
      "Soft botanical, gingham, ribbon, and keepsake assets for joyful baby showers and sip-and-see celebrations.",
  },
};

/**
 * ============================================================================
 * 4. PIXEL-ACCURATE 1080 x 1440 HTML5 CANVAS PNG COMPOSITOR
 * ============================================================================
 * Composites: (1) Static background asset image + (2) Optional portrait photo
 * + (3) Live customized text zones at exact percentage coordinates.
 */
function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error("Missing image source"));
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function triggerBlobDownload(blob, filename) {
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

function drawWrappedCanvasText(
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

async function renderCompositeAssetToBlob({
  assetUrl,
  textZones = [],
  photoSlot = null,
  customPhotoUrl = "",
  bwFilter = true,
}) {
  const width = 1080;
  const height = 1440;
  const scaleFactor = width / 450; // Matches 450px reference stage

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create the invitation image.");

  // Base cream fill
  ctx.fillStyle = "#FFFDF9";
  ctx.fillRect(0, 0, width, height);

  // Layer A: Static Background Artwork Asset
  try {
    const bgImg = await loadImageElement(assetUrl);
    ctx.drawImage(bgImg, 0, 0, width, height);
  } catch {
    // Keep clean background if external image fails
  }

  // Layer B: Optional Portrait Photo Slot (e.g., Wedding Cameo)
  const activePhoto = customPhotoUrl || photoSlot?.defaultPhotoUrl;
  if (photoSlot && activePhoto) {
    try {
      const photoImg = await loadImageElement(activePhoto);
      const slotW = (photoSlot.width / 100) * width;
      const slotH = (photoSlot.height / 100) * height;
      const slotX = (photoSlot.x / 100) * width - slotW / 2;
      const slotY = (photoSlot.y / 100) * height - slotH / 2;

      ctx.save();
      ctx.beginPath();
      if (photoSlot.shape === "circle") {
        const r = Math.min(slotW, slotH) / 2;
        ctx.arc(slotX + slotW / 2, slotY + slotH / 2, r, 0, Math.PI * 2);
      } else {
        ctx.ellipse(
          slotX + slotW / 2,
          slotY + slotH / 2,
          slotW / 2,
          slotH / 2,
          0,
          0,
          Math.PI * 2,
        );
      }
      ctx.clip();

      if (bwFilter) {
        ctx.filter = "grayscale(100%) contrast(1.06)";
      }

      // Cover-fit image inside portrait frame
      const imgRatio = photoImg.width / photoImg.height;
      const boxRatio = slotW / slotH;
      let drawW = slotW;
      let drawH = slotH;
      let offsetX = slotX;
      let offsetY = slotY;

      if (imgRatio > boxRatio) {
        drawW = slotH * imgRatio;
        offsetX = slotX - (drawW - slotW) / 2;
      } else {
        drawH = slotW / imgRatio;
        offsetY = slotY - (drawH - slotH) / 2;
      }

      ctx.drawImage(photoImg, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    } catch {
      // Skip portrait if unreadable
    }
  }

  // Layer C: Declarative Text Zones
  for (const zone of textZones) {
    const rawText = zone.uppercase
      ? String(zone.value || "").toUpperCase()
      : String(zone.value || "");
    if (!rawText.trim()) continue;

    const scaledPx = Math.round((zone.fontSize || 18) * scaleFactor);
    const canvasFont = String(
      zone.canvasFont || `${scaledPx}px Georgia, serif`,
    ).replace(/(\d+(?:\.\d+)?)px/, `${scaledPx}px`);

    ctx.save();
    ctx.font = canvasFont;
    ctx.fillStyle = zone.color || "#1C1917";
    ctx.textAlign = zone.align || "center";
    ctx.textBaseline = "middle";

    const xPx = (zone.x / 100) * width;
    const yPx = (zone.y / 100) * height;
    const maxWPx = ((zone.maxWidth || 80) / 100) * width;
    const lineHeightPx = Math.round(scaledPx * 1.25);

    drawWrappedCanvasText(ctx, rawText, xPx, yPx, maxWPx, lineHeightPx);
    ctx.restore();
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Could not render the invitation image."));
      }
    }, "image/png");
  });
}

async function exportCompositeAssetToPng(options) {
  const blob = await renderCompositeAssetToBlob(options);
  triggerBlobDownload(blob, options.filename || "noel-invitation.png");
}

/**
 * ============================================================================
 * 5. REUSABLE STATIC ASSET + LIVE TEXT/PHOTO OVERLAY CARD RENDERER
 * ============================================================================
 * Renders the exact same composite layer stack at any container size (mini
 * envelope card, full interactive stage, or quick preview).
 */
const CARD_WATERMARK_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180">
  <g transform="rotate(-28 120 90)">
    <text x="120" y="78" text-anchor="middle" fill="#8B2635" fill-opacity="0.16" stroke="#FAF7F2" stroke-opacity="0.22" stroke-width="0.6" font-family="Georgia, serif" font-size="14" font-weight="700" letter-spacing="2.4">NOEL &amp; CO.</text>
    <text x="120" y="98" text-anchor="middle" fill="#C5A059" fill-opacity="0.22" font-family="sans-serif" font-size="9" font-weight="700" letter-spacing="3">PREVIEW ONLY</text>
  </g>
</svg>
`)}`;

const LayeredAssetCard = ({
  assetUrl,
  textZones = [],
  photoSlot = null,
  customPhotoUrl = "",
  bwFilter = true,
  activeZoneId = null,
  showWatermark = true,
  onSelectZone,
}) => {
  const containerRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(420);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w && w > 20) setCardWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = cardWidth / 450;
  const activePhoto = customPhotoUrl || photoSlot?.defaultPhotoUrl;

  return (
    <div
      ref={containerRef}
      className="position-relative w-100 h-100 overflow-hidden nc-no-select bg-white"
    >
      {/* Layer A: Static Background Image Asset */}
      <img
        src={assetUrl}
        alt="Invitation or greeting card artwork"
        className="position-absolute top-0 start-0 w-100 h-100 nc-no-pointer"
        style={{ objectFit: "cover" }}
      />

      {/* Layer B: Optional Portrait Photo Slot */}
      {photoSlot && activePhoto && (
        <div
          className="position-absolute overflow-hidden nc-no-pointer"
          style={{
            left: `${photoSlot.x}%`,
            top: `${photoSlot.y}%`,
            width: `${photoSlot.width}%`,
            height: `${photoSlot.height}%`,
            transform: "translate(-50%, -50%)",
            borderRadius: photoSlot.shape === "rounded" ? "16px" : "50%",
          }}
        >
          <img
            src={activePhoto}
            alt="Portrait cameo"
            className="w-100 h-100"
            style={{
              objectFit: "cover",
              filter: bwFilter ? "grayscale(100%) contrast(1.06)" : "none",
            }}
          />
        </div>
      )}

      {/* Layer C: Editable Text Overlay Zones */}
      {textZones.map((zone) => {
        const isSelected = activeZoneId === zone.id;
        const computedFontPx = Math.max(5, (zone.fontSize || 16) * scale);

        return (
          <div
            key={zone.id}
            onClick={(e) => {
              if (typeof onSelectZone === "function") {
                e.stopPropagation();
                onSelectZone(zone.id);
              }
            }}
            className={`position-absolute ${
              typeof onSelectZone === "function"
                ? "nc-pointer"
                : "nc-no-pointer"
            }`}
            style={{
              left: `${zone.x}%`,
              top: `${zone.y}%`,
              width: `${zone.maxWidth || 80}%`,
              transform: "translate(-50%, -50%)",
              textAlign: zone.align || "center",
              fontFamily: zone.fontFamily || "Georgia, serif",
              fontSize: `${computedFontPx}px`,
              fontWeight: zone.fontWeight || 600,
              fontStyle: String(zone.canvasFont || "").includes("italic")
                ? "italic"
                : "normal",
              letterSpacing: zone.letterSpacing || "0.03em",
              textTransform: zone.uppercase ? "uppercase" : "none",
              color: zone.color || "#1C1917",
              lineHeight: 1.22,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              outline: isSelected ? "1.5px dashed #C5A059" : "none",
              borderRadius: "4px",
              padding: isSelected ? "2px 4px" : "0",
            }}
          >
            {zone.value}
          </div>
        );
      })}

      {/* Layer D: Protective Watermark for Unpurchased Designs */}
      {showWatermark && (
        <div
          aria-hidden="true"
          className="position-absolute top-0 start-0 w-100 h-100 nc-no-pointer"
          style={{
            backgroundImage: `url("${CARD_WATERMARK_URI}")`,
            backgroundRepeat: "repeat",
            backgroundSize: `${Math.max(96, Math.round(170 * scale))}px auto`,
            zIndex: 4,
          }}
        >
          <div
            className="position-absolute bottom-0 end-0 m-2 px-2 py-1 rounded-pill"
            style={{
              backgroundColor: "rgba(35, 20, 14, 0.62)",
              border: "1px solid rgba(230, 199, 126, 0.55)",
              color: "#FAF6F0",
              fontSize: `${Math.max(7, Math.round(9 * scale))}px`,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            Noel &amp; Co. Preview
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * ============================================================================
 * 6. LOCAL DEMO PURCHASE STORAGE HELPER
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
  } catch {}
}

/**
 * ============================================================================
 * 7. LIVING 3D ENVELOPE GRID PREVIEW CARD (LIVE ON THE OUTSIDE)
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
  const env =
    ENVELOPE_PRESETS[template.defaultEnvelopeId] || ENVELOPE_PRESETS.pine;
  const price = Number(template.price ?? 149);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="position-relative w-100 overflow-hidden border-bottom nc-no-select nc-preview-stage"
      style={{
        backgroundColor: env.pageBg,
        borderColor: "rgba(197, 160, 89, 0.35)",
      }}
    >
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
            style={{ backgroundColor: env.body }}
          />

          {/* Envelope Back & Liner */}
          <div
            className="position-absolute top-0 start-0 end-0 bottom-0 rounded-3 shadow border"
            style={{
              backgroundColor: env.liner,
              borderColor: `${env.accent}65`,
            }}
          />

          {/* Rising Miniature Card (Renders the exact static asset + text zones!) */}
          <div
            className="position-absolute rounded-2 overflow-hidden shadow-sm nc-mini-card"
            style={{
              transform: effectiveOpen ? "translateY(-44%)" : "translateY(0%)",
              zIndex: effectiveOpen ? 15 : 2,
            }}
          >
            <LayeredAssetCard
              assetUrl={template.assetUrl}
              textZones={template.textZones}
              photoSlot={template.photoSlot}
              bwFilter={template.photoSlot?.bwFilter ?? true}
              showWatermark={!isPurchased}
            />
          </div>

          {/* Envelope Front Pocket */}
          <div
            className="position-absolute top-0 start-0 end-0 bottom-0 rounded-3 overflow-hidden nc-no-pointer"
            style={{ zIndex: 10 }}
          >
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-left"
              style={{ backgroundColor: env.pocket }}
            />
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-right"
              style={{ backgroundColor: env.pocket }}
            />
            <div
              className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-bottom"
              style={{ backgroundColor: env.body }}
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
              style={{ backgroundColor: env.flap }}
            />
          </div>

          {/* Wax Seal */}
          <div
            className={`position-absolute nc-mini-seal-wrap ${
              effectiveOpen ? "nc-seal-hidden" : "nc-seal-visible"
            }`}
            style={{ zIndex: 30 }}
          >
            <div
              className="rounded-circle d-flex align-items-center justify-content-center shadow border nc-mini-seal"
              style={{
                backgroundColor: env.sealBg,
                borderColor: env.sealBorder,
              }}
            >
              <span
                className="nc-font-serif fw-semibold nc-mini-seal-text"
                style={{ color: env.sealText }}
              >
                {template.defaultSealText || "N&C"}
              </span>
            </div>
          </div>
        </div>

        <span
          className="position-absolute bottom-0 mb-2 px-3 py-1 rounded-pill nc-stage-caption"
          style={{
            color: env.pageText,
            backgroundColor: env.isDarkPage
              ? "rgba(24, 24, 22, 0.82)"
              : "rgba(255, 253, 249, 0.9)",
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
 * 8. GRID CARD COMPONENT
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
  onFilterByDesigner,
}) => {
  const categoryInfo = CATEGORY_META[template.category];
  const price = Number(template.price ?? 149);
  const designerLabel = getTemplateDesigner(template);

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
              {template.editionLabel || "Static Asset Suite"}
            </span>

            <div className="d-flex align-items-center gap-2">
              {template.videoSrc && (
                <span
                  className="badge rounded-pill d-inline-flex align-items-center gap-1"
                  style={{
                    backgroundColor: "#8B2635",
                    color: "#FAF7F2",
                    fontSize: "0.62rem",
                    letterSpacing: "0.08em",
                  }}
                >
                  <Film size={10} />
                  VIDEO
                </span>
              )}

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

          <h3 className="nc-font-serif fs-4 fw-semibold text-dark mb-1 lh-sm">
            {template.title}
          </h3>

          <div className="mb-2" style={{ fontSize: "0.75rem", color: "#766a61" }}>
            by{" "}
            <button
              type="button"
              onClick={() => onFilterByDesigner?.(designerLabel)}
              className="btn btn-link btn-sm p-0 border-0 align-baseline fw-semibold"
              style={{
                fontSize: "0.75rem",
                color: "#8B2635",
                textDecoration: "underline",
                textUnderlineOffset: "2px",
              }}
            >
              {designerLabel}
            </button>
          </div>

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

        <div className="d-grid gap-2">
          <button
            type="button"
            onClick={() => onOpenInteractive(template)}
            className="btn w-100 py-2 px-3 rounded-3 d-inline-flex align-items-center justify-content-center gap-2 nc-btn-pine"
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
                  ? "Download PNG (1080×1440)"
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
 * 9. FULL INTERACTIVE LIVE STUDIO MODAL (OPENED VIEW)
 * ============================================================================
 * Allows live editing of:
 *   - Tab 1: Text Wording & Ink Colors
 *   - Tab 2: Envelope Color & Wax Seal Monogram
 *   - Tab 3: Static Background Asset Image & Portrait Photo Upload
 * Plus: Living 3D Envelope Open/Seal, Scroll RSVP, and Exact-Match PNG Download!
 */
const FullInteractivePreviewModal = ({
  template,
  categoryHeading = "Invitation Templates",
  user,
  isPurchased,
  initialEditorOpen = false,
  initialEditorTab = "text",
  onRequireLogin,
  onOpenPaymentModal,
  onSaveTemplateDesign,
  onClose,
}) => {
  const isGreetingCard = categoryHeading === "Greeting Cards";
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(initialEditorOpen);
  const [cardElevated, setCardElevated] = useState(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [showCustomizer, setShowCustomizer] = useState(initialEditorOpen);
  const [editorTab, setEditorTab] = useState(initialEditorTab);
  const [customTitle, setCustomTitle] = useState(template?.title || "");
  const [rightsConfirmed, setRightsConfirmed] = useState(
    Boolean(template?.rightsConfirmed),
  );

  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState({
    status: "idle",
    message: "",
  });
  const [isExporting, setIsExporting] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState("png"); // "png" | "mp4"
  const [videoAspect, setVideoAspect] = useState("3:4"); // "3:4" | "9:16"
  const [includeEnvelopeInVideo, setIncludeEnvelopeInVideo] = useState(true);
  const [ambientEffect, setAmbientEffect] = useState("sparkle"); // "sparkle" | "snow" | "none"
  const [videoProgress, setVideoProgress] = useState(0);
  const [expandedLayoutZoneId, setExpandedLayoutZoneId] = useState(null);
  const [saveFeedback, setSaveFeedback] = useState({
    status: "idle", // "idle" | "saving" | "saved" | "error"
    message: "",
  });

  // Layer 1: Dynamic Envelope & Seal State
  const [envelopeId, setEnvelopeId] = useState(
    template?.defaultEnvelopeId || "pine",
  );
  const [sealText, setSealText] = useState(template?.defaultSealText || "N&C");

  // Layer 2: Static Background Asset State (Swap with uploaded image or URL!)
  const [assetUrl, setAssetUrl] = useState(template?.assetUrl || "");

  // Layer 3: Editable Text Zones & Portrait Photo State
  const [zones, setZones] = useState(() =>
    (template?.textZones || []).map((z) => ({ ...z })),
  );
  const [activeZoneId, setActiveZoneId] = useState(
    template?.textZones?.[0]?.id || null,
  );
  const [customPhotoUrl, setCustomPhotoUrl] = useState("");
  const [bwFilter, setBwFilter] = useState(
    template?.photoSlot?.bwFilter ?? true,
  );

  // RSVP State
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [guestName, setGuestName] = useState("");
  const [savedName, setSavedName] = useState("");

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

  const env = ENVELOPE_PRESETS[envelopeId] || ENVELOPE_PRESETS.pine;
  const price = Number(template?.price ?? 149);

  const handleZoneChange = (zoneId, field, newValue) => {
    setZones((prev) =>
      prev.map((z) => (z.id === zoneId ? { ...z, [field]: newValue } : z)),
    );
  };

  const getMatchedFontPresetId = (zone) => {
    const fam = String(zone?.fontFamily || "").toLowerCase();
    const match = FONT_DESIGN_PRESETS.find((preset) =>
      fam.includes(
        preset.fontFamily.split(",")[0].replace(/'/g, "").toLowerCase(),
      ),
    );
    return match ? match.id : "cormorant";
  };

  const handleFontDesignChange = (zoneId, presetId) => {
    const preset =
      FONT_DESIGN_PRESETS.find((p) => p.id === presetId) ||
      FONT_DESIGN_PRESETS[0];
    setZones((prev) =>
      prev.map((z) => {
        if (z.id !== zoneId) return z;
        const size = Number(z.fontSize || 16);
        const isItalic = String(z.canvasFont || "").includes("italic");
        const stylePrefix = isItalic ? "italic " : `${preset.weight} `;
        return {
          ...z,
          fontFamily: preset.fontFamily,
          canvasFont: `${stylePrefix}${size}px ${preset.fontFamily}`,
        };
      }),
    );
  };

  const handleZoneSizeChange = (zoneId, rawSize) => {
    const size = Math.min(54, Math.max(8, Number(rawSize) || 14));
    setZones((prev) =>
      prev.map((z) => {
        if (z.id !== zoneId) return z;
        const updatedCanvasFont = String(
          z.canvasFont || `600 ${size}px ${z.fontFamily || "Georgia, serif"}`,
        ).replace(/(\d+(?:\.\d+)?)px/, `${size}px`);
        return {
          ...z,
          fontSize: size,
          canvasFont: updatedCanvasFont,
        };
      }),
    );
  };

  const getNextDetailY = (currentZones) => {
    if (!Array.isArray(currentZones) || currentZones.length === 0) return 80;
    const maxY = Math.max(...currentZones.map((z) => Number(z.y) || 0));
    return Math.min(93, Math.round((maxY + 7) * 10) / 10);
  };

  const getDefaultInkColor = () => {
    const lastZone = zones[zones.length - 1];
    return lastZone?.color || "#1C1917";
  };

  const handleAddDetailRow = (
    presetLabel = "Extra Detail",
    presetValue = "Add extra event details here",
  ) => {
    if (zones.length >= 20) return;
    const newId = `detail-${Date.now()}`;
    const nextY = getNextDetailY(zones);
    const inkColor = getDefaultInkColor();
    const newZone = {
      id: newId,
      label: presetLabel,
      value: presetValue,
      x: 50,
      y: nextY,
      maxWidth: 82,
      fontFamily: "'Roboto', sans-serif",
      canvasFont: "500 13px 'Roboto', sans-serif",
      fontSize: 13,
      uppercase: false,
      color: inkColor,
      align: "center",
      isCustomDetail: true,
    };
    setZones((prev) => [...prev, newZone]);
    setActiveZoneId(newId);
    setExpandedLayoutZoneId(newId);
  };

  const handleAddTwoColumnRow = () => {
    if (zones.length >= 19) return;
    const stamp = Date.now();
    const nextY = getNextDetailY(zones);
    const inkColor = getDefaultInkColor();
    const leftZone = {
      id: `col-left-${stamp}`,
      label: "Left Column",
      value: "DRESS CODE: COCKTAIL",
      x: 30,
      y: nextY,
      maxWidth: 38,
      fontFamily: "'Roboto', sans-serif",
      canvasFont: "600 11px 'Roboto', sans-serif",
      fontSize: 11,
      uppercase: true,
      color: inkColor,
      align: "center",
      isCustomDetail: true,
    };
    const rightZone = {
      id: `col-right-${stamp}`,
      label: "Right Column",
      value: "RSVP BY DEC 15",
      x: 70,
      y: nextY,
      maxWidth: 38,
      fontFamily: "'Roboto', sans-serif",
      canvasFont: "600 11px 'Roboto', sans-serif",
      fontSize: 11,
      uppercase: true,
      color: inkColor,
      align: "center",
      isCustomDetail: true,
    };
    setZones((prev) => [...prev, leftZone, rightZone]);
    setActiveZoneId(leftZone.id);
    setExpandedLayoutZoneId(leftZone.id);
  };

  const handleDeleteZone = (zoneId) => {
    if (zones.length <= 1) return;
    setZones((prev) => prev.filter((z) => z.id !== zoneId));
    if (activeZoneId === zoneId) setActiveZoneId(null);
    if (expandedLayoutZoneId === zoneId) setExpandedLayoutZoneId(null);
  };

  const handleSaveCustomization = async () => {
    if (typeof onSaveTemplateDesign !== "function") return;
    if (template?.isCustomAssetDraft && !rightsConfirmed) {
      setSaveFeedback({
        status: "error",
        message:
          "Confirm that you own or have permission to use this artwork before saving.",
      });
      return;
    }
    if (template?.isCustomAssetDraft && !customTitle.trim()) {
      setSaveFeedback({
        status: "error",
        message: "Add a title for this invitation before saving.",
      });
      return;
    }
    if (template?.isCustomAssetDraft && assetUrl === template.assetUrl) {
      setSaveFeedback({
        status: "error",
        message: "Upload your artwork before saving this static asset.",
      });
      return;
    }
    if (!user && !getAuthToken()) {
      onRequireLogin(null, () => handleSaveCustomization());
      return;
    }
    setSaveFeedback({ status: "saving", message: "" });
    try {
      const saved = await onSaveTemplateDesign(template, {
        title: template?.isCustomAssetDraft
          ? customTitle.trim()
          : template?.title,
        textZones: zones,
        defaultEnvelopeId: envelopeId,
        defaultSealText: sealText.trim() || "N&C",
        assetUrl,
        rightsConfirmed,
        photoSlot: template?.photoSlot
          ? {
              ...template.photoSlot,
              bwFilter,
              defaultPhotoUrl:
                customPhotoUrl || template.photoSlot.defaultPhotoUrl,
            }
          : null,
      });
      setSaveFeedback({
        status: "saved",
        message: template?.isCustomAssetDraft
          ? saved?.status === "pending"
            ? `Saved "${saved?.title || customTitle}" to My Designs. It will appear in the gallery after review.`
            : `Saved "${saved?.title || customTitle}" to your designs!`
          : categoryHeading === "Greeting Cards"
            ? saved?.status === "pending"
              ? `Saved "${saved?.title || template?.title}" to My Designs. It will appear in the gallery after review.`
              : `Saved "${saved?.title || template?.title}" to My Designs!`
          : template?.isBuiltIn
            ? `Saved customized copy "${saved?.title || template?.title}" to your grid & MongoDB!`
            : "Changes saved to your grid & MongoDB!",
      });
      setTimeout(() => setSaveFeedback({ status: "idle", message: "" }), 4500);
    } catch (error) {
      setSaveFeedback({
        status: "error",
        message:
          error?.message || "Could not save design. Start npm run dev:api.",
      });
    }
  };

  const handleShareInvitation = async () => {
    setIsSharing(true);
    setShareFeedback({ status: "idle", message: "" });
    const slug = String(customTitle || template?.title || "noel-invitation")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    try {
      const blob = await renderCompositeAssetToBlob({
        assetUrl,
        textZones: zones,
        photoSlot: template?.photoSlot || null,
        customPhotoUrl,
        bwFilter,
      });
      const file = new File([blob], `${slug || "noel-invitation"}.png`, {
        type: "image/png",
      });

      if (
        typeof navigator.share === "function" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: customTitle || template?.title || "Invitation",
          text: "Created with Noel & Co.",
          files: [file],
        });
        setShareFeedback({
          status: "success",
          message: "Invitation image is ready to share.",
        });
      } else {
        triggerBlobDownload(file, `${slug || "noel-invitation"}.png`);
        setShareFeedback({
          status: "success",
          message:
            "Sharing isn't available here, so the PNG was downloaded for you to attach.",
        });
      }
    } catch (error) {
      if (error?.name !== "AbortError") {
        setShareFeedback({
          status: "error",
          message:
            error?.message || "Could not prepare the invitation to share.",
        });
      }
    } finally {
      setIsSharing(false);
    }
  };

  const handleLocalFileAsDataUrl = (file, callback) => {
    if (!file) return;
    if (file.size > 2_800_000) {
      setSaveFeedback({
        status: "error",
        message:
          "Choose an image smaller than 2.8 MB to save it to My Designs.",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        callback(reader.result);
        setSaveFeedback({ status: "idle", message: "" });
      }
    };
    reader.onerror = () => {
      setSaveFeedback({
        status: "error",
        message: "Could not read the selected image. Please try another file.",
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerExactPngDownload = useCallback(async () => {
    setIsExporting(true);
    setShareFeedback({ status: "idle", message: "" });
    const slug = String(template?.title || "noel-invitation")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    try {
      let exportAssetUrl = assetUrl;
      if (template?.id && getAuthToken() && assetUrl === template.assetUrl) {
        try {
          const originalData = await fetchOriginalDesignAsset(template.id);
          if (originalData?.originalAssetUrl) {
            exportAssetUrl = originalData.originalAssetUrl;
          }
        } catch {
          // Fallback to currently loaded assetUrl if offline or local copy
        }
      }

      const filename = `${slug}.png`;
      await exportCompositeAssetToPng({
        assetUrl: exportAssetUrl,
        textZones: zones,
        photoSlot: template?.photoSlot || null,
        customPhotoUrl,
        bwFilter,
        filename,
      });

      setShareFeedback({
        status: "success",
        message: `PNG downloaded: ${filename}`,
      });
    } catch (err) {
      setShareFeedback({
        status: "error",
        message: err?.message || "Could not export PNG invitation.",
      });
    } finally {
      setIsExporting(false);
    }
  }, [template, assetUrl, zones, customPhotoUrl, bwFilter]);

  const triggerVideoDownload = useCallback(async () => {
    setIsExporting(true);
    setVideoProgress(0);
    setShareFeedback({ status: "idle", message: "" });
    const slug = String(template?.title || "noel-invitation")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    // Ready-made Cloudinary / hosted video invitations download directly
    if (template?.videoSrc) {
      try {
        const directUrl = getCloudinaryDownloadUrl(template.videoSrc);
        const link = document.createElement("a");
        link.href = directUrl;
        link.download = `${slug}.mp4`;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShareFeedback({
          status: "success",
          message: `Downloading video: ${slug}.mp4`,
        });
      } catch (err) {
        setShareFeedback({
          status: "error",
          message: err?.message || "Could not start video download.",
        });
      } finally {
        setIsExporting(false);
        setVideoProgress(0);
      }
      return;
    }

    let exportAssetUrl = assetUrl;
    if (template?.id && getAuthToken() && assetUrl === template.assetUrl) {
      try {
        const originalData = await fetchOriginalDesignAsset(template.id);
        if (originalData?.originalAssetUrl) {
          exportAssetUrl = originalData.originalAssetUrl;
        }
      } catch {
        // Fallback to currently loaded assetUrl if offline or local copy
      }
    }

    try {
      const result = await exportCompositeAssetToVideo({
        assetUrl: exportAssetUrl,
        textZones: zones,
        photoSlot: template?.photoSlot || null,
        customPhotoUrl,
        bwFilter,
        aspect: videoAspect,
        includeEnvelope: includeEnvelopeInVideo,
        envelopePreset: ENVELOPE_PRESETS[envelopeId] || null,
        sealText,
        ambientEffect,
        fps: 24,
        filenameBase: slug,
        envelopeColor: ENVELOPE_PRESETS[envelopeId]?.body || "#23140E",
        onProgress: (pct) => setVideoProgress(pct),
      });
      setShareFeedback({
        status: "success",
        message:
          result.ext === "mp4"
            ? `Video downloaded: ${result.filename}`
            : `Video downloaded as ${result.filename} (your browser recorded WebM instead of MP4).`,
      });
    } catch (err) {
      setShareFeedback({
        status: "error",
        message: err?.message || "Could not export video invitation.",
      });
    } finally {
      setIsExporting(false);
      setVideoProgress(0);
    }
  }, [
    template,
    assetUrl,
    zones,
    customPhotoUrl,
    bwFilter,
    videoAspect,
    includeEnvelopeInVideo,
    ambientEffect,
    sealText,
    envelopeId,
  ]);

  const handleDownloadClick = () => {
    const selectedAction =
      downloadFormat === "mp4" ? triggerVideoDownload : triggerExactPngDownload;
    if (!user) {
      onRequireLogin(template, selectedAction);
      return;
    }
    if (!isPurchased && price > 0) {
      onOpenPaymentModal(template, selectedAction);
      return;
    }
    selectedAction();
  };

  const handleMouseMove = (e) => {
    if (isEnvelopeOpen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 8, rotateY: x * 10 });
  };

  const handlePreviewMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 5, rotateY: x * 7 });
  };

  return (
    <div
      ref={scrollContainerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive Studio: ${template?.title}`}
      className="position-fixed top-0 start-0 end-0 bottom-0 overflow-auto nc-interactive-modal"
      style={{
        backgroundColor: env.pageBg,
        color: env.pageText,
      }}
    >
      {/* Sticky Top Control Bar */}
      <header
        className="position-sticky top-0 w-100 px-3 py-3 border-bottom nc-sticky-topbar"
        style={{
          backgroundColor: env.isDarkPage
            ? "rgba(28, 28, 26, 0.94)"
            : "rgba(255, 253, 249, 0.95)",
          borderColor: "rgba(197, 160, 89, 0.45)",
        }}
      >
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
            style={{
              backgroundColor: env.isDarkPage ? "#2c2c29" : "#FFFDF9",
              borderColor: "rgba(197, 160, 89, 0.6)",
              color: env.isDarkPage ? "#f3f0e8" : "#1C1917",
            }}
          >
            <ArrowLeft size={14} style={{ color: "#8B2635" }} />
            <span>Back to {categoryHeading}</span>
          </button>

          {/* Right Controls: Quick Envelope Swatches + Customize Studio + Download */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            {/* Quick Envelope Color Swatches */}
            <div
              className="d-none d-lg-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill border bg-white"
              title="Change Envelope Color"
            >
              <span
                className="nc-micro-label text-dark"
                style={{ fontSize: "0.58rem" }}
              >
                Envelope
              </span>
              {Object.values(ENVELOPE_PRESETS).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setEnvelopeId(preset.id)}
                  title={preset.label}
                  className="btn p-0 rounded-circle nc-colorway-dot"
                  style={{
                    backgroundColor: preset.body,
                    boxShadow:
                      envelopeId === preset.id
                        ? "0 0 0 2px #fff, 0 0 0 3.5px #C5A059"
                        : "inset 0 0 0 1px rgba(0,0,0,0.25)",
                  }}
                />
              ))}
            </div>

            {/* Customize Studio Button */}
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
              <span>{showCustomizer ? "Close Editor" : "Customize"}</span>
            </button>

            {onSaveTemplateDesign && (
              <button
                type="button"
                onClick={handleSaveCustomization}
                disabled={
                  saveFeedback.status === "saving" ||
                  (template?.isCustomAssetDraft && !rightsConfirmed)
                }
                className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
                style={{
                  backgroundColor: "#1B3B2B",
                  borderColor: "#C5A059",
                  color: "#FAF7F2",
                }}
              >
                <Save size={14} style={{ color: "#C5A059" }} />
                <span>
                  {saveFeedback.status === "saving"
                    ? "Saving..."
                    : template?.isBuiltIn
                      ? template?.isCustomAssetDraft
                        ? "Save to My Designs"
                        : categoryHeading === "Greeting Cards"
                          ? "Save to My Designs"
                          : "Save Copy"
                      : "Save Changes"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleShareInvitation}
              disabled={isSharing || isExporting}
              className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
              style={{
                backgroundColor: "#FFFDF9",
                borderColor: "#C5A059",
                color: "#1C1917",
              }}
            >
              <Share2 size={14} style={{ color: "#1B3B2B" }} />
              <span>{isSharing ? "Preparing..." : "Share PNG"}</span>
            </button>

            {/* Live Download Format Chooser: PNG or Animated MP4 */}
            <div
              className="d-inline-flex align-items-center rounded-pill p-1"
              role="group"
              aria-label="Choose download format"
              style={{
                backgroundColor: "#FAF7F2",
                border: "1px solid #C5A059",
              }}
            >
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setDownloadFormat("png")}
                className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-2 py-1 border-0"
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  backgroundColor:
                    downloadFormat === "png" ? "#1B3B2B" : "transparent",
                  color: downloadFormat === "png" ? "#FAF7F2" : "#1C1917",
                }}
              >
                <ImageIcon size={12} />
                <span>PNG</span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => setDownloadFormat("mp4")}
                className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-2 py-1 border-0"
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  backgroundColor:
                    downloadFormat === "mp4" ? "#8B2635" : "transparent",
                  color: downloadFormat === "mp4" ? "#FAF7F2" : "#1C1917",
                }}
              >
                <Film size={12} />
                <span>MP4</span>
              </button>
            </div>

            {downloadFormat === "mp4" && (
              <>
                <div
                  className="d-inline-flex align-items-center rounded-pill p-1"
                  role="group"
                  aria-label="Choose video aspect ratio"
                  style={{
                    backgroundColor: "#FAF7F2",
                    border: "1px solid rgba(197, 160, 89, 0.7)",
                  }}
                >
                  {["3:4", "9:16"].map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      disabled={isExporting}
                      onClick={() => setVideoAspect(ratio)}
                      className="btn btn-sm rounded-pill px-2 py-1 border-0"
                      style={{
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        backgroundColor:
                          videoAspect === ratio ? "#23140E" : "transparent",
                        color: videoAspect === ratio ? "#FAF7F2" : "#57534E",
                      }}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => setIncludeEnvelopeInVideo((prev) => !prev)}
                  title="Include animated envelope opening in video"
                  className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-2 py-1"
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    backgroundColor: includeEnvelopeInVideo
                      ? "#1B3B2B"
                      : "#FAF7F2",
                    color: includeEnvelopeInVideo ? "#FAF7F2" : "#57534E",
                    border: "1px solid rgba(197, 160, 89, 0.7)",
                  }}
                >
                  <Mail size={12} />
                  <span>Envelope</span>
                </button>
              </>
            )}

            {/* Live & Video Ambient Particle Effect: Sparkle / Snow / Off */}
            <div
              className="d-inline-flex align-items-center rounded-pill p-1"
              role="group"
              aria-label="Choose sparkle or snow effect"
              style={{
                backgroundColor: "#FAF7F2",
                border: "1px solid rgba(197, 160, 89, 0.7)",
              }}
            >
              {AMBIENT_EFFECTS.map((ef) => (
                <button
                  key={ef.id}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setAmbientEffect(ef.id)}
                  className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-2 py-1 border-0"
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    backgroundColor:
                      ambientEffect === ef.id ? "#C5A059" : "transparent",
                    color: ambientEffect === ef.id ? "#23140E" : "#57534E",
                  }}
                >
                  {ef.id === "sparkle" && <Sparkles size={11} />}
                  {ef.id === "snow" && <Snowflake size={11} />}
                  <span>{ef.label}</span>
                </button>
              ))}
            </div>

            {/* Gated Download Button (PNG or MP4) */}
            <button
              type="button"
              onClick={handleDownloadClick}
              disabled={isExporting}
              className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-topbar-back-btn"
              style={{
                backgroundColor: isPurchased
                  ? downloadFormat === "mp4"
                    ? "#8B2635"
                    : "#1B3B2B"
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
                downloadFormat === "mp4" ? (
                  <Film size={14} style={{ color: "#E6C77E" }} />
                ) : (
                  <Download size={14} style={{ color: "#C5A059" }} />
                )
              ) : (
                <CreditCard size={14} style={{ color: "#C5A059" }} />
              )}
              <span>
                {isExporting
                  ? downloadFormat === "mp4"
                    ? `Rendering MP4${videoProgress > 0 ? ` ${videoProgress}%` : "..."}`
                    : "Rendering PNG..."
                  : !user
                    ? `Login to Download ${downloadFormat.toUpperCase()}`
                    : isPurchased
                      ? `Download ${downloadFormat.toUpperCase()}`
                      : `Pay ₹${price} & Download`}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Always-visible download/share status banner */}
      {shareFeedback.message && !showCustomizer && (
        <div
          role="status"
          className="container mt-3"
          style={{ maxWidth: "760px", zIndex: 20, position: "relative" }}
        >
          <div
            className="alert py-2 px-3 small mb-0 d-flex align-items-center justify-content-between rounded-3 shadow-sm"
            style={{
              backgroundColor:
                shareFeedback.status === "error" ? "#FEF2F2" : "#ECFDF5",
              borderColor:
                shareFeedback.status === "error" ? "#FECACA" : "#A7F3D0",
              color: shareFeedback.status === "error" ? "#991B1B" : "#065F46",
            }}
          >
            <span>{shareFeedback.message}</span>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setShareFeedback({ status: "idle", message: "" })}
              className="btn-close btn-sm ms-2"
            />
          </div>
        </div>
      )}

      {/* Full-screen customizer with a live print-card preview */}
      {showCustomizer && (
        <div className="nc-editor-workspace nc-fade-in-up">
          <header className="nc-editor-workspace-header">
            <div>
              <span className="nc-micro-label text-uppercase">
                Noel &amp; Co. Studio
              </span>
              {template?.isCustomAssetDraft ? (
                <input
                  type="text"
                  aria-label="Invitation title"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="form-control form-control-sm nc-editor-title-input"
                  placeholder="Name your invitation"
                />
              ) : (
                <h2 className="nc-font-serif mb-0">{template?.title}</h2>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowCustomizer(false)}
              className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-editor-close"
            >
              <X size={15} />
              <span>Close editor</span>
            </button>
          </header>
          <div className="nc-editor-workspace-body">
            <section
              className="container mt-3 pt-3 card rounded-4 p-3 shadow-sm bg-white text-dark nc-editor-controls"
              aria-label={
                categoryHeading === "Greeting Cards"
                  ? "Greeting card editing options"
                  : "Invitation editing options"
              }
            >
              {/* Editor Tabs */}
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-2 mb-3 border-bottom">
                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setEditorTab("text")}
                    className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 ${
                      editorTab === "text"
                        ? "nc-btn-pine"
                        : "nc-btn-outline-gold"
                    }`}
                  >
                    <Type size={13} />
                    <span>Edit Card Text</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab("envelope")}
                    className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 ${
                      editorTab === "envelope"
                        ? "nc-btn-pine"
                        : "nc-btn-outline-gold"
                    }`}
                  >
                    <Palette size={13} />
                    <span>Envelope &amp; Seal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab("asset")}
                    className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 ${
                      editorTab === "asset"
                        ? "nc-btn-pine"
                        : "nc-btn-outline-gold"
                    }`}
                  >
                    <ImageIcon size={13} />
                    <span>Background Asset &amp; Photo</span>
                  </button>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="small text-muted d-none d-md-inline">
                    Exports at 1080 &times; 1440 px print resolution
                  </span>
                  {onSaveTemplateDesign && (
                    <button
                      type="button"
                      onClick={handleSaveCustomization}
                      disabled={
                        saveFeedback.status === "saving" ||
                        (template?.isCustomAssetDraft &&
                          (!rightsConfirmed ||
                            !customTitle.trim() ||
                            assetUrl === template.assetUrl))
                      }
                      className="btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 nc-btn-pine"
                    >
                      <Save size={13} style={{ color: "#C5A059" }} />
                      <span>
                        {saveFeedback.status === "saving"
                          ? "Saving..."
                          : template?.isCustomAssetDraft
                            ? "Save to My Designs"
                            : template?.isBuiltIn
                              ? categoryHeading === "Greeting Cards"
                                ? "Save to My Designs"
                                : "Save as My Design"
                              : "Save to MongoDB"}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {saveFeedback.message && (
                <div
                  className={`alert py-2 px-3 small mb-3 ${
                    saveFeedback.status === "error"
                      ? "alert-danger"
                      : "alert-success"
                  }`}
                >
                  {saveFeedback.message}
                </div>
              )}

              {shareFeedback.message && (
                <div
                  className={`alert py-2 px-3 small mb-3 ${
                    shareFeedback.status === "error"
                      ? "alert-danger"
                      : "alert-success"
                  }`}
                  role="status"
                >
                  {shareFeedback.message}
                </div>
              )}

              {/* TAB 1: EDIT CARD TEXT ZONES */}
              {editorTab === "text" && (
                <div>
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-2 border-bottom">
                    <div className="d-flex flex-wrap align-items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddDetailRow()}
                        disabled={zones.length >= 20}
                        className="btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 nc-btn-outline-pine"
                      >
                        <Plus size={13} />
                        <span>Add Detail Row</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleAddTwoColumnRow}
                        disabled={zones.length >= 19}
                        className="btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 nc-btn-outline-gold"
                      >
                        <Columns2 size={13} />
                        <span>Add 2-Column Row</span>
                      </button>
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-1">
                      <span
                        className="nc-micro-label text-muted me-1"
                        style={{ fontSize: "0.6rem" }}
                      >
                        Quick Add:
                      </span>
                      {EXTRA_DETAIL_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          disabled={zones.length >= 20}
                          onClick={() =>
                            handleAddDetailRow(preset.label, preset.value)
                          }
                          className="btn btn-sm rounded-pill px-2 py-0"
                          style={{
                            border: "1px solid rgba(197, 160, 89, 0.55)",
                            backgroundColor: "#FAF7F2",
                            color: "#1C1917",
                            fontSize: "0.7rem",
                          }}
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="row g-3 text-start">
                    {zones.map((zone) => {
                      const isExpanded = expandedLayoutZoneId === zone.id;
                      const fontPresetId = getMatchedFontPresetId(zone);

                      return (
                        <div key={zone.id} className="col-12 col-sm-6 col-lg-3">
                          <div
                            className="p-2 rounded-3 border h-100"
                            style={{
                              backgroundColor:
                                activeZoneId === zone.id
                                  ? "#FFFDF7"
                                  : "#FAF7F2",
                              borderColor:
                                activeZoneId === zone.id
                                  ? "#C5A059"
                                  : "rgba(28, 25, 23, 0.14)",
                            }}
                          >
                            <div className="d-flex align-items-center justify-content-between gap-1 mb-1">
                              <input
                                type="text"
                                value={zone.label}
                                onChange={(e) =>
                                  handleZoneChange(
                                    zone.id,
                                    "label",
                                    e.target.value,
                                  )
                                }
                                aria-label="Detail field label"
                                className="form-control form-control-sm border-0 bg-transparent p-0 nc-micro-label text-dark shadow-none"
                                style={{ fontWeight: 700 }}
                              />

                              <div className="d-flex align-items-center gap-1 flex-shrink-0">
                                <input
                                  type="color"
                                  value={zone.color || "#1C1917"}
                                  onChange={(e) =>
                                    handleZoneChange(
                                      zone.id,
                                      "color",
                                      e.target.value,
                                    )
                                  }
                                  title="Text Ink Color"
                                  style={{
                                    width: "20px",
                                    height: "20px",
                                    border: "none",
                                    background: "transparent",
                                    cursor: "pointer",
                                  }}
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedLayoutZoneId((prev) =>
                                      prev === zone.id ? null : zone.id,
                                    )
                                  }
                                  title="Font Size & Position"
                                  className="btn btn-sm p-1 border-0"
                                  style={{
                                    color: isExpanded ? "#8B2635" : "#4A5D58",
                                  }}
                                >
                                  <SlidersHorizontal size={12} />
                                </button>

                                {zones.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteZone(zone.id)}
                                    title="Remove detail"
                                    className="btn btn-sm p-1 border-0 text-danger"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                            </div>

                            <textarea
                              rows={2}
                              value={zone.value}
                              onFocus={() => setActiveZoneId(zone.id)}
                              onBlur={() => setActiveZoneId(null)}
                              onChange={(e) =>
                                handleZoneChange(
                                  zone.id,
                                  "value",
                                  e.target.value,
                                )
                              }
                              className="form-control form-control-sm nc-input-ivory mb-2"
                              style={{ resize: "vertical" }}
                            />

                            <select
                              value={fontPresetId}
                              onChange={(e) =>
                                handleFontDesignChange(zone.id, e.target.value)
                              }
                              aria-label={`Font design for ${zone.label}`}
                              className="form-select form-select-sm nc-input-ivory"
                              style={{ fontSize: "0.75rem" }}
                            >
                              {FONT_DESIGN_PRESETS.map((preset) => (
                                <option key={preset.id} value={preset.id}>
                                  {preset.label}
                                </option>
                              ))}
                            </select>

                            {isExpanded && (
                              <div className="mt-2 pt-2 border-top d-flex flex-wrap align-items-center gap-2">
                                <label className="small text-muted d-flex align-items-center gap-1 mb-0">
                                  <span>Size</span>
                                  <input
                                    type="number"
                                    min={8}
                                    max={54}
                                    value={Math.round(zone.fontSize || 16)}
                                    onChange={(e) =>
                                      handleZoneSizeChange(
                                        zone.id,
                                        e.target.value,
                                      )
                                    }
                                    className="form-control form-control-sm px-1 py-0"
                                    style={{
                                      width: "52px",
                                      fontSize: "0.74rem",
                                    }}
                                  />
                                </label>

                                <label className="small text-muted d-flex align-items-center gap-1 mb-0">
                                  <span>X%</span>
                                  <input
                                    type="number"
                                    min={10}
                                    max={90}
                                    value={Math.round(zone.x ?? 50)}
                                    onChange={(e) =>
                                      handleZoneChange(
                                        zone.id,
                                        "x",
                                        Math.min(
                                          90,
                                          Math.max(
                                            10,
                                            Number(e.target.value) || 50,
                                          ),
                                        ),
                                      )
                                    }
                                    className="form-control form-control-sm px-1 py-0"
                                    style={{
                                      width: "50px",
                                      fontSize: "0.74rem",
                                    }}
                                  />
                                </label>

                                <label className="small text-muted d-flex align-items-center gap-1 mb-0">
                                  <span>Y%</span>
                                  <input
                                    type="number"
                                    min={6}
                                    max={95}
                                    value={Math.round(zone.y ?? 50)}
                                    onChange={(e) =>
                                      handleZoneChange(
                                        zone.id,
                                        "y",
                                        Math.min(
                                          95,
                                          Math.max(
                                            6,
                                            Number(e.target.value) || 50,
                                          ),
                                        ),
                                      )
                                    }
                                    className="form-control form-control-sm px-1 py-0"
                                    style={{
                                      width: "50px",
                                      fontSize: "0.74rem",
                                    }}
                                  />
                                </label>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleZoneChange(
                                      zone.id,
                                      "uppercase",
                                      !zone.uppercase,
                                    )
                                  }
                                  className="btn btn-sm px-2 py-0 ms-auto"
                                  style={{
                                    fontSize: "0.7rem",
                                    fontWeight: 700,
                                    backgroundColor: zone.uppercase
                                      ? "#1B3B2B"
                                      : "#FFFFFF",
                                    color: zone.uppercase
                                      ? "#FAF7F2"
                                      : "#1C1917",
                                    border: "1px solid rgba(28, 25, 23, 0.2)",
                                  }}
                                >
                                  AA
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 2: ENVELOPE COLOR & WAX SEAL MONOGRAM */}
              {editorTab === "envelope" && (
                <div className="row g-3 align-items-center text-start">
                  <div className="col-12 col-md-8">
                    <label className="form-label nc-micro-label text-dark mb-2">
                      Choose Envelope Colorway
                    </label>
                    <div className="d-flex flex-wrap gap-2">
                      {Object.values(ENVELOPE_PRESETS).map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setEnvelopeId(preset.id)}
                          className={`btn btn-sm rounded-pill d-inline-flex align-items-center gap-2 px-3 py-1 ${
                            envelopeId === preset.id
                              ? "nc-btn-pine"
                              : "nc-btn-outline-gold"
                          }`}
                        >
                          <span
                            className="rounded-circle"
                            style={{
                              width: "12px",
                              height: "12px",
                              backgroundColor: preset.body,
                              border: "1px solid rgba(0,0,0,0.25)",
                            }}
                          />
                          <span>{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="col-12 col-md-4">
                    <label className="form-label nc-micro-label text-dark mb-1">
                      Wax Seal Monogram / Text
                    </label>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        maxLength={5}
                        value={sealText}
                        onChange={(e) => setSealText(e.target.value)}
                        className="form-control form-control-sm nc-input-ivory"
                      />
                      <button
                        type="button"
                        onClick={() => setIsEnvelopeOpen(false)}
                        className="btn btn-sm nc-btn-outline-pine flex-shrink-0"
                      >
                        Preview Seal
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: SWAP STATIC BACKGROUND ASSET OR PORTRAIT PHOTO */}
              {editorTab === "asset" && (
                <div className="row g-3 align-items-center text-start">
                  <div className="col-12 col-md-6">
                    <label className="form-label nc-micro-label text-dark mb-1">
                      Replace Static Card Background Image (.png / .jpg / .webp)
                    </label>
                    <div className="d-flex flex-wrap gap-2">
                      <label className="btn btn-sm rounded-2 nc-btn-outline-pine mb-0">
                        <Upload size={12} className="me-1" />
                        Upload New Asset Image
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleLocalFileAsDataUrl(
                              e.target.files?.[0],
                              setAssetUrl,
                            )
                          }
                          className="d-none"
                        />
                      </label>
                      <input
                        type="url"
                        aria-label="Paste artwork image URL"
                        value={
                          assetUrl === template.assetUrl ||
                          assetUrl.startsWith("data:")
                            ? ""
                            : assetUrl
                        }
                        onChange={(e) => setAssetUrl(e.target.value)}
                        placeholder="Or paste an artwork image URL"
                        className="form-control form-control-sm nc-input-ivory"
                        style={{ maxWidth: "320px" }}
                      />

                      {assetUrl !== template.assetUrl && (
                        <button
                          type="button"
                          onClick={() => setAssetUrl(template.assetUrl)}
                          className="btn btn-sm rounded-2 nc-btn-outline-gold"
                        >
                          Reset Original Asset
                        </button>
                      )}
                    </div>
                  </div>

                  {template?.isCustomAssetDraft && (
                    <div className="col-12">
                      <div className="form-check rounded-3 border bg-light p-3 ps-5">
                        <input
                          id="custom-asset-rights-confirmation"
                          type="checkbox"
                          checked={rightsConfirmed}
                          onChange={(e) => setRightsConfirmed(e.target.checked)}
                          className="form-check-input"
                        />
                        <label
                          htmlFor="custom-asset-rights-confirmation"
                          className="form-check-label small"
                        >
                          I created this artwork or have permission to publish
                          it.
                        </label>
                      </div>
                    </div>
                  )}

                  {template?.photoSlot && (
                    <div className="col-12 col-md-6">
                      <label className="form-label nc-micro-label text-dark mb-1">
                        Portrait Cameo Photo
                      </label>
                      <div className="d-flex flex-wrap gap-2">
                        <label className="btn btn-sm rounded-2 nc-btn-outline-pine mb-0">
                          <Upload size={12} className="me-1" />
                          {customPhotoUrl
                            ? "Change Couple Photo"
                            : "Upload Couple Photo"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleLocalFileAsDataUrl(
                                e.target.files?.[0],
                                setCustomPhotoUrl,
                              )
                            }
                            className="d-none"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => setBwFilter((p) => !p)}
                          className="btn btn-sm rounded-2 nc-btn-outline-gold"
                        >
                          {bwFilter ? "B&W Filter: On" : "B&W Filter: Off"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
            <aside
              className="nc-editor-live-preview"
              aria-label={
                categoryHeading === "Greeting Cards"
                  ? "Live greeting card preview"
                  : "Live invitation preview"
              }
            >
              <div className="nc-editor-preview-heading">
                {/* <div>
                  <span className="nc-micro-label">LIVE PREVIEW</span>
                  <p className="small mb-0">
                    Your edits appear on the card instantly.
                  </p>
                </div> */}
                {/* <span className="nc-editor-live-indicator">
                  <i /> Live
                </span> */}
              </div>
              <div className="nc-editor-preview-stage">
                <div
                  className="nc-editor-preview-card"
                  onMouseMove={handlePreviewMouseMove}
                  onMouseLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
                  style={{
                    transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                  }}
                >
                  <LayeredAssetCard
                    assetUrl={assetUrl}
                    textZones={zones}
                    photoSlot={template?.photoSlot}
                    customPhotoUrl={customPhotoUrl}
                    bwFilter={bwFilter}
                    showWatermark={!isPurchased}
                    activeZoneId={activeZoneId}
                    onSelectZone={(zoneId) => {
                      setEditorTab("text");
                      setActiveZoneId(zoneId);
                    }}
                  />
                </div>
              </div>
              {/* <p className="nc-editor-preview-caption mb-0">
                <Sparkles size={14} />
                Print-ready artwork · 1080 × 1440 px
              </p> */}
            </aside>
          </div>
        </div>
      )}

      {/* STAGE 0: LIVING 3D INBOX ENVELOPE & EXPANDING ASSET CARD */}
      <section className="position-relative w-100 d-flex flex-column align-items-center justify-content-between pt-4 pb-5 px-3 nc-stage-hero nc-z-2 overflow-hidden">
        {/* Live Sparkle / Snow ambient particle overlay */}
        {ambientEffect !== "none" && (
          <div
            aria-hidden="true"
            className="position-absolute top-0 start-0 end-0 bottom-0"
            style={{ pointerEvents: "none", zIndex: 1, overflow: "hidden" }}
          >
            {createAmbientParticles(
              ambientEffect === "snow" ? 36 : 26,
              ambientEffect,
            ).map((p) =>
              ambientEffect === "snow" ? (
                <span
                  key={`live-snow-${p.id}`}
                  className="nc-live-snowflake"
                  style={{
                    left: `${(p.x * 100).toFixed(2)}%`,
                    width: `${Math.round(p.size + 2)}px`,
                    height: `${Math.round(p.size + 2)}px`,
                    opacity: p.alpha,
                    animationDuration: `${(7 + (1 - p.speed * 4) * 5).toFixed(2)}s`,
                    animationDelay: `${-(p.y * 9).toFixed(2)}s`,
                  }}
                />
              ) : (
                <span
                  key={`live-sparkle-${p.id}`}
                  className="nc-live-sparkle"
                  style={{
                    left: `${(p.x * 100).toFixed(2)}%`,
                    top: `${(p.y * 100).toFixed(2)}%`,
                    width: `${Math.round(p.size + 3)}px`,
                    height: `${Math.round(p.size + 3)}px`,
                    color: p.id % 3 === 0 ? "#FFFDF4" : "#E6C77E",
                    animationDuration: `${(2.2 + (p.phase % 2.4)).toFixed(2)}s`,
                    animationDelay: `${-(p.y * 3).toFixed(2)}s`,
                  }}
                >
                  ✦
                </span>
              ),
            )}
          </div>
        )}
        <div
          className="badge rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 border nc-delivery-pill"
          style={{
            borderColor: `${env.accent}65`,
            color: env.pageText,
            backgroundColor: env.isDarkPage
              ? "rgba(28, 28, 26, 0.85)"
              : "rgba(255, 253, 249, 0.92)",
          }}
        >
          <span
            className="nc-pulse-dot"
            style={{ backgroundColor: env.accent }}
          />
          <span>
            {isEnvelopeOpen
              ? `${template.title} • Customize or Download Above`
              : isGreetingCard
                ? "Tap the seal or envelope to open your live greeting card"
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
                {/* Envelope Back & Liner */}
                <div
                  className="position-absolute top-0 start-0 end-0 bottom-0 rounded-4 shadow-lg border"
                  style={{
                    backgroundColor: env.liner,
                    borderColor: `${env.accent}65`,
                  }}
                />

                {/* Rising Miniature Card */}
                <div
                  className="position-absolute rounded-3 overflow-hidden shadow nc-hero-rising-card"
                  style={{
                    transform: isEnvelopeOpen
                      ? "translateY(-44%)"
                      : "translateY(0%)",
                    zIndex: isEnvelopeOpen ? 15 : 2,
                  }}
                >
                  <LayeredAssetCard
                    assetUrl={assetUrl}
                    textZones={zones}
                    photoSlot={template?.photoSlot}
                    customPhotoUrl={customPhotoUrl}
                    bwFilter={bwFilter}
                    showWatermark={!isPurchased}
                  />
                </div>

                {/* Front Pocket */}
                <div
                  className="position-absolute top-0 start-0 end-0 bottom-0 rounded-4 overflow-hidden nc-no-pointer"
                  style={{ zIndex: 10 }}
                >
                  <div
                    className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-left"
                    style={{ backgroundColor: env.pocket }}
                  />
                  <div
                    className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-right"
                    style={{ backgroundColor: env.pocket }}
                  />
                  <div
                    className="position-absolute top-0 start-0 end-0 bottom-0 nc-pocket-bottom"
                    style={{ backgroundColor: env.body }}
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
                    style={{ backgroundColor: env.flap }}
                  />
                </div>

                {/* Wax Seal */}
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
                      backgroundColor: env.sealBg,
                      borderColor: env.sealBorder,
                    }}
                  >
                    <span
                      className="nc-font-serif fw-semibold"
                      style={{ color: env.sealText }}
                    >
                      {sealText || "N&C"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsEnvelopeOpen(true)}
              className="btn btn-sm mt-4 rounded-pill d-inline-flex align-items-center gap-2 px-3 py-2 nc-seal-prompt-btn"
              style={{ color: env.pageText }}
            >
              <Sparkles size={14} style={{ color: env.accent }} />
              <span>
                {isGreetingCard
                  ? "Tap seal to open greeting card"
                  : "Tap seal to open invitation"}
              </span>
            </button>
          </div>

          {/* STATE B: OPENED FULL-SIZE STATIC ASSET + LIVE OVERLAY CARD */}
          <article
            aria-live="polite"
            className={`w-100 nc-expanded-card-wrap ${
              cardElevated
                ? "nc-card-shown position-relative"
                : "nc-card-hidden position-absolute nc-no-pointer"
            }`}
          >
            <div className="d-flex flex-column align-items-center">
              <div
                className="w-100 d-flex align-items-center justify-content-between mb-3 px-1"
                style={{ maxWidth: "420px" }}
              >
                <span className="nc-micro-label" style={{ color: env.accent }}>
                  {template.editionLabel} &bull; {env.label}
                </span>
                <button
                  type="button"
                  onClick={() => setIsEnvelopeOpen(false)}
                  className="btn btn-sm rounded-pill d-inline-flex align-items-center gap-1 px-3 py-1 nc-seal-replay-btn"
                  style={{
                    borderColor: `${env.accent}60`,
                    color: env.pageText,
                    backgroundColor: env.isDarkPage
                      ? "rgba(28,28,26,0.85)"
                      : "rgba(255,253,249,0.9)",
                  }}
                >
                  <RotateCcw size={12} style={{ color: env.accent }} />
                  <span>Seal Envelope</span>
                </button>
              </div>

              {/* 3:4 Print-Proportional Live Invitation Card or Hosted Cloudinary Video */}
              <div
                className="w-100 rounded-4 overflow-hidden shadow-lg"
                style={{ maxWidth: "420px", aspectRatio: "3 / 4", backgroundColor: "#140b08" }}
              >
                {template?.videoSrc ? (
                  <video
                    src={template.videoSrc}
                    poster={
                      getCloudinaryVideoThumbnail(template.videoSrc) || assetUrl
                    }
                    controls
                    playsInline
                    loop
                    className="w-100 h-100"
                    style={{ objectFit: "cover", display: "block" }}
                  />
                ) : (
                  <LayeredAssetCard
                    assetUrl={assetUrl}
                    textZones={zones}
                    photoSlot={template?.photoSlot}
                    customPhotoUrl={customPhotoUrl}
                    bwFilter={bwFilter}
                    showWatermark={!isPurchased}
                    activeZoneId={showCustomizer ? activeZoneId : null}
                    onSelectZone={(zId) => {
                      setShowCustomizer(true);
                      setEditorTab("text");
                      setActiveZoneId(zId);
                    }}
                  />
                )}
              </div>
            </div>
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
          {/* <span className="px-3 py-1 rounded-pill nc-micro-label">
            Scroll down to respond ↓
          </span>
          <ChevronDown
            size={18}
            className="nc-bounce"
            style={{ color: env.accent }}
          /> */}
        </button>
      </section>

      {/* STAGE 1: COMPACT TWO-BUTTON RSVP */}
      {/* <section
        ref={rsvpSectionRef}
        aria-label="RSVP Response"
        className="position-relative w-100 d-flex flex-column align-items-center justify-content-center px-3 py-5 nc-stage-rsvp nc-z-2"
      >
        <div className="w-100 d-flex flex-column align-items-center text-center rounded-4 p-4 p-sm-5 nc-rsvp-box">
          <span
            className="nc-micro-label mb-2"
            style={{ color: env.accent }}
          >
            Kindly Respond
          </span>

          <h2 className="nc-font-serif fs-2 fw-semibold mb-4">
            Will you join us?
          </h2>

          <div className="d-inline-flex flex-wrap align-items-center justify-content-center gap-3">
            <button
              type="button"
              onClick={() => setRsvpStatus("yes")}
              className="btn rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 nc-rsvp-btn"
              style={{
                backgroundColor:
                  rsvpStatus === "yes" ? "#1B3B2B" : "rgba(255, 253, 249, 0.92)",
                color: rsvpStatus === "yes" ? "#FAF7F2" : "#1C1917",
                borderColor: env.accent,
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
                  rsvpStatus === "no" ? "#8B2635" : "rgba(255, 253, 249, 0.92)",
                color: rsvpStatus === "no" ? "#FAF7F2" : "#4A5D58",
                borderColor: env.accent,
              }}
            >
              <X size={15} />
              <span>I Won&apos;t Come</span>
            </button>
          </div>

          {rsvpStatus === "yes" && (
            <div className="card w-100 rounded-4 p-4 border shadow-sm mt-4 bg-white text-dark nc-fade-in-up">
              <p className="nc-font-serif fst-italic fs-5 mb-2">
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
                <button type="submit" className="btn btn-sm nc-btn-pine px-3">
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
            <div className="card w-100 rounded-4 p-4 border shadow-sm mt-4 bg-white text-dark nc-fade-in-up">
              <p className="nc-font-serif fst-italic fs-5 mb-0">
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
        <div className="container d-flex flex-column align-items-center text-center rounded-4 px-4 py-5">
          <h2 className="nc-font-serif fw-medium text-uppercase nc-no-select mb-3 nc-brand-title">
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
              style={{ borderColor: env.accent, color: env.pageText }}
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

            {template?.id && !template?.isBuiltIn && (
              <button
                type="button"
                onClick={async () => {
                  const reason = window.prompt(
                    "Why are you reporting this design? (e.g., copyright, inappropriate content)",
                  );
                  if (!reason || !reason.trim()) return;
                  try {
                    await reportDesign(template.id, reason.trim());
                    window.alert(
                      "Thank you. Report submitted for Admin review.",
                    );
                  } catch (err) {
                    window.alert(
                      err?.message || "Please sign in to report a design.",
                    );
                  }
                }}
                className="btn btn-sm rounded-pill border px-3 py-2 nc-micro-label"
                style={{
                  borderColor: "rgba(139, 38, 53, 0.45)",
                  color: "#8B2635",
                  backgroundColor: "rgba(255, 253, 249, 0.9)",
                }}
              >
                Report Design
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export function GreetingCardEditor({
  template,
  user,
  onRequireLogin,
  onSaveTemplateDesign,
  onClose,
}) {
  return (
    <FullInteractivePreviewModal
      key={template.id}
      template={template}
      categoryHeading="Greeting Cards"
      user={user}
      isPurchased
      initialEditorOpen
      initialEditorTab="text"
      onRequireLogin={onRequireLogin}
      onOpenPaymentModal={() => {}}
      onSaveTemplateDesign={onSaveTemplateDesign}
      onClose={onClose}
    />
  );
}

/**
 * ============================================================================
 * 10. DEMO PAYMENT CHECKOUT MODAL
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
            1080 &times; 1440 px PNG &amp; Animated MP4 Video (3:4 / 9:16) &bull; Unlimited Re-downloads
          </div>
          <div className="small mt-2 pt-2 border-top text-muted">
            Licensed to: <strong>{user.name}</strong> (
            {user.email || user.phone})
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
            Demo mode enabled — no real money is charged. Your chosen PNG or
            animated MP4 downloads automatically after payment.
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
 * 11. "+ ADD STATIC ASSET TEMPLATE" BUILDER MODAL
 * ============================================================================
 * Lets the user upload any static image asset (.png / .jpg / .webp) or paste
 * a public URL (e.g. /templates/custom.png), pick an envelope color, and add
 * editable text overlays directly into the grid!
 */
const AddAssetTemplateModal = ({
  isOpen,
  defaultCategory = "holiday",
  user = null,
  onClose,
  onSaveDesign,
}) => {
  const [category, setCategory] = useState(
    defaultCategory === "all" ? "holiday" : defaultCategory,
  );
  const [title, setTitle] = useState("");
  const [designerName, setDesignerName] = useState("");
  const [editionLabel, setEditionLabel] = useState("");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [price, setPrice] = useState("149");
  const [envelopeId, setEnvelopeId] = useState("pine");
  const [sealText, setSealText] = useState("N&C");
  const [customAssetUrl, setCustomAssetUrl] = useState("");
  const [originalAssetUrl, setOriginalAssetUrl] = useState("");
  const [videoSrc, setVideoSrc] = useState("");
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState("");
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [rightsConfirmed, setRightsConfirmed] = useState(true);
  const [headlineText, setHeadlineText] = useState("You're Invited!");
  const [dateTimeText, setDateTimeText] = useState(
    "Saturday, Dec 20 • 7:00 PM",
  );
  const [venueText, setVenueText] = useState("THE CONSERVATORY");
  const [textColor, setTextColor] = useState("#1C1917");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCategory(defaultCategory === "all" ? "holiday" : defaultCategory);
    setTitle("");
    setDesignerName(user?.studioName || user?.name || "Noel & Co.");
    setEditionLabel("");
    setDescription("");
    setTagsText("");
    setPrice("149");
    setEnvelopeId("pine");
    setSealText("N&C");
    setCustomAssetUrl("");
    setOriginalAssetUrl("");
    setVideoSrc("");
    setCloudinaryPublicId("");
    setIsUploadingMedia(false);
    setUploadStatus("");
    setRightsConfirmed(true);
    setHeadlineText("You're Invited!");
    setDateTimeText("Saturday, Dec 20 • 7:00 PM");
    setVenueText("THE CONSERVATORY");
    setTextColor("#1C1917");
    setErrorMsg("");
    setIsSaving(false);
  }, [isOpen, defaultCategory, user?.studioName, user?.name]);

  if (!isOpen) return null;

  const handleAssetFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setUploadStatus("Uploading image to Cloudinary...");
    setIsUploadingMedia(true);
    try {
      const uploaded = await uploadMediaToCloudinary(file, {
        category,
        requestSignature: requestCloudinarySignature,
      });
      setCustomAssetUrl(uploaded.secureUrl);
      setCloudinaryPublicId(uploaded.publicId || "");
      setUploadStatus("Image uploaded to Cloudinary.");
    } catch {
      // Fallback to local data URI for small images if Cloudinary env isn't set yet
      if (file.size <= 3 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            setCustomAssetUrl(reader.result);
            setUploadStatus("Loaded locally (configure Cloudinary .env to host in cloud).");
          }
        };
        reader.readAsDataURL(file);
      } else {
        setUploadStatus("");
        setErrorMsg("Configure Cloudinary in .env to upload images larger than 3 MB.");
      }
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleVideoFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setUploadStatus("Uploading video to Cloudinary...");
    setIsUploadingMedia(true);
    try {
      const uploaded = await uploadMediaToCloudinary(file, {
        category,
        requestSignature: requestCloudinarySignature,
      });
      setVideoSrc(uploaded.secureUrl);
      setCloudinaryPublicId(uploaded.publicId || "");
      if (!customAssetUrl && uploaded.posterUrl) {
        setCustomAssetUrl(uploaded.posterUrl);
      }
      setUploadStatus("Video uploaded to Cloudinary! Poster generated automatically.");
    } catch (err) {
      setUploadStatus("");
      setErrorMsg(
        err?.message ||
          "Could not upload video. Configure Cloudinary in .env or paste a Cloudinary URL.",
      );
    } finally {
      setIsUploadingMedia(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Please enter a template title.");
      return;
    }
    if (!designerName.trim()) {
      setErrorMsg("Please enter the Designer / Studio name.");
      return;
    }
    if (!rightsConfirmed) {
      setErrorMsg("Please confirm you own or created this artwork.");
      return;
    }

    const fallbackAsset =
      category === "kids-bday"
        ? buildKidsStaticAsset({})
        : category === "adult-bday"
          ? buildAdultBdayStaticAsset({})
          : category === "wedding"
            ? buildWeddingStaticAsset({})
            : category === "baby"
              ? BABY_SHOWER_INVITATION_TEMPLATES[0]?.assetUrl ||
                buildKidsStaticAsset({})
              : buildHolidayStaticAsset({});

    const cleanVideoSrc = videoSrc.trim();
    const autoPoster = getCloudinaryVideoThumbnail(cleanVideoSrc);
    const parsedTags = parseTagInput(tagsText);
    const defaultFormatTag = cleanVideoSrc ? "Cloudinary MP4" : "1080×1440 PNG";
    const finalTags =
      parsedTags.length > 0
        ? Array.from(new Set([...parsedTags, defaultFormatTag])).slice(0, 8)
        : cleanVideoSrc
          ? ["Video Invitation", "Cloudinary MP4"]
          : ["Custom Asset", "1080×1440 PNG"];

    setErrorMsg("");
    setIsSaving(true);
    try {
      await onSaveDesign({
        category,
        price: Math.max(0, Number(price) || 149),
        title: title.trim(),
        designerName: designerName.trim(),
        editionLabel:
          editionLabel.trim() ||
          (cleanVideoSrc ? "Cloudinary Video Suite" : "Custom Static Asset"),
        description:
          description.trim() ||
          (cleanVideoSrc
            ? "Ready-made MP4 video invitation hosted on Cloudinary with live envelope reveal."
            : "Custom static artwork template paired with live 3D envelope reveal and editable text overlays."),
        tags: finalTags,
        defaultEnvelopeId: envelopeId,
        defaultSealText: sealText.trim() || "N&C",
        assetUrl: customAssetUrl.trim() || autoPoster || fallbackAsset,
        originalAssetUrl: originalAssetUrl.trim(),
        videoSrc: cleanVideoSrc,
        cloudinaryPublicId: cloudinaryPublicId.trim(),
        rightsConfirmed,
        textZones: [
          {
            id: "headline",
            label: "Main Headline",
            value: headlineText,
            x: 50,
            y: 34,
            maxWidth: 78,
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            canvasFont: "700 32px Georgia, serif",
            fontSize: 32,
            uppercase: false,
            color: textColor,
            align: "center",
          },
          {
            id: "dateTime",
            label: "Date & Time",
            value: dateTimeText,
            x: 50,
            y: 74,
            maxWidth: 80,
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            canvasFont: "600 18px Georgia, serif",
            fontSize: 18,
            uppercase: false,
            color: textColor,
            align: "center",
          },
          {
            id: "venue",
            label: "Venue",
            value: venueText,
            x: 50,
            y: 82,
            maxWidth: 80,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            canvasFont: "700 11px 'Plus Jakarta Sans', sans-serif",
            fontSize: 11,
            uppercase: true,
            color: textColor,
            align: "center",
          },
        ],
      });
      onClose();
    } catch (error) {
      setErrorMsg(
        error?.message || "Could not save template to the API server.",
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
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card w-100 rounded-4 p-4 p-sm-5 shadow-lg overflow-auto nc-builder-modal-card"
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <span className="nc-micro-label" style={{ color: "#C5A059" }}>
              Asset + Overlay Builder
            </span>
            <h3 className="nc-font-serif fs-3 fw-semibold mb-0">
              Add Static Asset Template
            </h3>
          </div>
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
                <option value="baby">Baby Shower</option>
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
              Template Name *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Pastel Unicorn 4th Birthday"
              className="form-control nc-input-ivory"
            />
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Static Background Image (.png / .jpg / .webp)
            </label>
            <div className="d-flex gap-2">
              <label className="btn btn-sm nc-btn-outline-pine mb-0 flex-shrink-0">
                <Upload size={13} className="me-1" />
                Upload Asset
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAssetFileUpload}
                  className="d-none"
                />
              </label>
              <input
                type="text"
                value={
                  customAssetUrl.startsWith("data:")
                    ? "Uploaded image ready"
                    : customAssetUrl
                }
                onChange={(e) => setCustomAssetUrl(e.target.value)}
                placeholder="Or paste /templates/my-card.png"
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-sm-6">
              <label className="form-label nc-micro-label text-dark">
                Designer / Studio Name *
              </label>
              <input
                type="text"
                required
                value={designerName}
                onChange={(e) => setDesignerName(e.target.value)}
                placeholder="e.g., Noel & Co. or Clara Vance Paperie"
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label nc-micro-label text-dark">
                Edition Label (Card Eyebrow)
              </label>
              <input
                type="text"
                maxLength={80}
                value={editionLabel}
                onChange={(e) => setEditionLabel(e.target.value)}
                placeholder="e.g., IVORY LINEN CAMEO"
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Card Description
            </label>
            <textarea
              rows={2}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description shown under the title (e.g., Scalloped-corner cotton asset with double debossed border)."
              className="form-control form-control-sm nc-input-ivory"
            />
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="e.g., Classic Wedding, Photo Cameo, Gold Foil"
              className="form-control form-control-sm nc-input-ivory"
            />
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Cloudinary Video (.mp4) — Upload or Paste URL
            </label>
            <div className="d-flex gap-2">
              <label
                className={`btn btn-sm nc-btn-outline-pine mb-0 flex-shrink-0${
                  isUploadingMedia ? " disabled" : ""
                }`}
              >
                <Film size={13} className="me-1" />
                Upload Video
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  disabled={isUploadingMedia}
                  onChange={handleVideoFileUpload}
                  className="d-none"
                />
              </label>
              <input
                type="url"
                value={videoSrc}
                onChange={(e) => setVideoSrc(e.target.value)}
                placeholder="https://res.cloudinary.com/<cloud>/video/upload/.../invite.mp4"
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
            {uploadStatus ? (
              <div className="form-text text-success" style={{ fontSize: "0.7rem" }}>
                {uploadStatus}
              </div>
            ) : (
              <div className="form-text" style={{ fontSize: "0.7rem" }}>
                Uploads go straight to Cloudinary (images ≤10 MB, videos ≤100 MB).
                Only URLs &amp; card details are saved in MongoDB Atlas.
              </div>
            )}
          </div>

          <div className="row g-2 mb-3">
            <div className="col-8">
              <label className="form-label nc-micro-label text-dark">
                Default Envelope Color
              </label>
              <select
                value={envelopeId}
                onChange={(e) => setEnvelopeId(e.target.value)}
                className="form-select form-select-sm nc-input-ivory"
              >
                {Object.values(ENVELOPE_PRESETS).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-4">
              <label className="form-label nc-micro-label text-dark">
                Seal Text
              </label>
              <input
                type="text"
                maxLength={5}
                value={sealText}
                onChange={(e) => setSealText(e.target.value)}
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
          </div>

          <div className="row g-2 mb-3">
            <div className="col-9">
              <label className="form-label nc-micro-label text-dark">
                Default Headline Overlay
              </label>
              <input
                type="text"
                value={headlineText}
                onChange={(e) => setHeadlineText(e.target.value)}
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
            <div className="col-3">
              <label className="form-label nc-micro-label text-dark">Ink</label>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="form-control form-control-sm p-1"
              />
            </div>
            <div className="col-6">
              <input
                type="text"
                value={dateTimeText}
                onChange={(e) => setDateTimeText(e.target.value)}
                placeholder="Date & Time"
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
            <div className="col-6">
              <input
                type="text"
                value={venueText}
                onChange={(e) => setVenueText(e.target.value)}
                placeholder="Venue"
                className="form-control form-control-sm nc-input-ivory"
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label nc-micro-label text-dark">
              Original High-Res Asset URL (Optional — Private for Buyers)
            </label>
            <input
              type="text"
              value={originalAssetUrl}
              onChange={(e) => setOriginalAssetUrl(e.target.value)}
              placeholder="Leave empty to use uploaded image, or paste private high-res URL"
              className="form-control form-control-sm nc-input-ivory"
            />
          </div>

          <div className="form-check mb-3">
            <input
              id="creator-rights-check"
              type="checkbox"
              checked={rightsConfirmed}
              onChange={(e) => setRightsConfirmed(e.target.checked)}
              className="form-check-input"
            />
            <label
              htmlFor="creator-rights-check"
              className="form-check-label small text-dark"
            >
              I confirm I created or own the rights to this artwork (new
              submissions are reviewed by Admin before public listing).
            </label>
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
            <button
              type="submit"
              disabled={isSaving}
              className="btn nc-btn-pine"
            >
              {isSaving ? "Saving..." : "Publish to Grid"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * 12. SHARED HOOK & SCOPED STYLES (BOOTSTRAP 5.3.3)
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
        "https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Fredoka:wght@500;600;700&family=Great+Vibes&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Roboto:ital,wght@0,400;0,500;0,700;1,400&display=swap";
      fontLink.setAttribute("data-nc-fonts", "true");
      document.head.appendChild(fontLink);
    }
  }, []);
}

const NoelScopedStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Fredoka:wght@500;600;700&family=Great+Vibes&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Roboto:ital,wght@0,400;0,500;0,700;1,400&display=swap');

    .nc-app-root {
      background-color: #FAF7F2;
      color: #1C1917;
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .nc-font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
    .nc-no-select { user-select: none; }
    .nc-no-pointer { pointer-events: none; }
    .nc-pointer { cursor: pointer; }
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

    .nc-reset-slot-btn { font-size: 0.65rem; text-transform: uppercase; letter-spacing: 0.14em; color: #8B2635; }

    /* Live Preview Stage */
    .nc-preview-stage { height: 255px; }
    .nc-stage-badge { background-color: rgba(255, 253, 249, 0.92); border: 1px solid rgba(197, 160, 89, 0.55); color: #1C1917; font-size: 0.62rem; letter-spacing: 0.16em; text-transform: uppercase; }
    .nc-pulse-dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; animation: ncPulse 1.8s infinite; }
    .nc-icon-circle-btn { width: 30px; height: 30px; background-color: rgba(255, 253, 249, 0.92); border: 1px solid rgba(197, 160, 89, 0.55); color: #1C1917; }
    .nc-perspective-900 { perspective: 900px; }
    .nc-mini-envelope { width: 220px; height: 144px; transition: transform 0.4s ease; }
    .nc-mini-envelope:hover { transform: scale(1.04); }
    .nc-mini-shadow { position: absolute; bottom: -12px; left: 50%; transform: translateX(-50%); width: 82%; height: 16px; border-radius: 50%; filter: blur(8px); opacity: 0.25; }
    .nc-mini-card { left: 10%; right: 10%; bottom: 6%; height: 92%; transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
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

    /* Interactive Studio Modal */
    .nc-interactive-modal { position: fixed; inset: 0; width: 100vw; height: 100dvh; z-index: 1050; overflow: auto; transition: background-color 0.5s ease, color 0.5s ease; }
    .nc-sticky-topbar > .container { width: 100%; max-width: none; }
    .nc-sticky-topbar { z-index: 1040; backdrop-filter: blur(8px); }
    .nc-topbar-back-btn { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.14em; font-weight: 600; }
    .nc-colorway-dot { width: 18px; height: 18px; border: none; }
    .nc-editor-workspace { position: fixed; inset: 0; width: 100vw; height: 100dvh; z-index: 1060; display: flex; flex-direction: column; overflow: hidden; background: #f7f3ec; color: #1c1917; }
    .nc-editor-workspace-header { min-height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.85rem clamp(1rem, 3vw, 2.5rem); background: rgba(255, 253, 249, 0.96); border-bottom: 1px solid rgba(197, 160, 89, 0.35); box-shadow: 0 8px 26px rgba(35, 20, 14, 0.06); }
    .nc-editor-workspace-header h2 { font-size: clamp(1.2rem, 2.2vw, 1.7rem); }
    .nc-editor-title-input { width: min(60vw, 360px); margin-top: 0.35rem; }
    .nc-editor-close { color: #1c1917; background: #fffdf9; border: 1px solid rgba(197, 160, 89, 0.65); }
    .nc-editor-close:hover { color: #fffdf9; background: #1b3b2b; }
    .nc-editor-workspace-body { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr); flex: 1; min-height: 0; }
    .nc-editor-controls { width: 100%; max-width: none; min-width: 0; margin: 0; padding: 1.5rem clamp(0.75rem, 2vw, 1.75rem) 2rem; overflow-y: auto; overscroll-behavior: contain; border: 0; border-right: 1px solid rgba(197, 160, 89, 0.28); border-radius: 0; background-color: #fff; }
    .nc-editor-live-preview { display: flex; flex-direction: column; min-width: 0; padding: clamp(1rem, 3vw, 2.5rem); background: radial-gradient(ellipse at 50% 40%, #fffdf9 0%, #efe6d8 72%, #e8dece 100%); }
    .nc-editor-preview-heading { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .nc-editor-live-indicator { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.35rem 0.65rem; border: 1px solid rgba(27, 59, 43, 0.2); border-radius: 999px; color: #1b3b2b; background: #fffdf9; font-size: 0.72rem; font-weight: 700; }
    .nc-editor-live-indicator i { width: 7px; height: 7px; border-radius: 50%; background: #37805a; animation: ncPulse 1.8s infinite; }
    .nc-editor-preview-stage { display: grid; flex: 1; place-items: center; min-height: 0; padding: 1.5rem 0; perspective: 1200px; }
    .nc-editor-preview-card { width: min(100%, 430px); aspect-ratio: 3 / 4; overflow: hidden; border: 8px solid rgba(255, 253, 249, 0.92); border-radius: 12px; box-shadow: 0 28px 65px rgba(35, 20, 14, 0.2), 0 3px 12px rgba(35, 20, 14, 0.08); transform-style: preserve-3d; transition: transform 180ms ease-out, box-shadow 250ms ease; }
    .nc-editor-preview-card:hover { box-shadow: 0 36px 75px rgba(35, 20, 14, 0.24), 0 4px 14px rgba(35, 20, 14, 0.1); }
    .nc-editor-preview-caption { display: flex; justify-content: center; align-items: center; gap: 0.45rem; color: #665748; font-size: 0.75rem; }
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
    .nc-hero-rising-card { left: 10%; right: 10%; bottom: 6%; height: 92%; transition: transform 0.7s cubic-bezier(0.16, 1, 0.3, 1); }
    .nc-hero-flap { height: 58%; transform-origin: top; transform-style: preserve-3d; transition: transform 0.7s ease-in-out; }
    .nc-hero-seal-wrap { left: 50%; top: 53%; transition: opacity 0.45s ease, transform 0.45s ease; }
    .nc-hero-seal { width: 62px; height: 62px; border-width: 2px; border-style: solid; }
    .nc-seal-prompt-btn { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.2em; font-weight: 500; border: none; }
    .nc-expanded-card-wrap { transition: opacity 0.7s ease, transform 0.7s ease; }
    .nc-card-shown { opacity: 1; transform: translateY(0) scale(1); }
    .nc-card-hidden { opacity: 0; transform: translateY(28px) scale(0.95); }
    .nc-seal-replay-btn { font-size: 0.66rem; text-transform: uppercase; letter-spacing: 0.16em; }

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

    @media (max-width: 900px) {
      .nc-editor-workspace { overflow-y: auto; }
      .nc-editor-workspace-header { position: sticky; top: 0; z-index: 1; }
      .nc-editor-workspace-body { display: flex; flex-direction: column; overflow: visible; }
      .nc-editor-controls { order: 1; overflow: visible; border-right: 0; }
      .nc-editor-live-preview { order: 0; min-height: max(56vh, 620px); }
      .nc-editor-preview-card { width: min(72vw, 360px); }
    }

    @media (max-width: 520px) {
      .nc-editor-workspace-header { min-height: 68px; padding: 0.7rem 0.8rem; }
      .nc-editor-close { padding: 0.4rem 0.65rem !important; font-size: 0.68rem; }
      .nc-editor-live-preview { min-height: 48vh; padding: 1rem; }
      .nc-editor-preview-card { width: min(76vw, 290px); border-width: 5px; }
    }

    @keyframes ncEnvelopeFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-7px); } }
    @keyframes ncFadeInUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
    .nc-fade-in-up { animation: ncFadeInUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    @keyframes ncPulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(0.85); } }
    .nc-bounce { animation: ncBounce 1.8s infinite; }
    @keyframes ncBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(5px); } }
    @keyframes ncLiveSnowFall {
      0% { transform: translate3d(0, -16px, 0); }
      50% { transform: translate3d(18px, 50vh, 0); }
      100% { transform: translate3d(-14px, 102vh, 0); }
    }
    @keyframes ncLiveSparkleTwinkle {
      0%, 100% { opacity: 0.18; transform: scale(0.65) rotate(0deg); }
      50% { opacity: 0.95; transform: scale(1.18) rotate(18deg); }
    }
    .nc-live-snowflake {
      position: absolute;
      top: -16px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(240,248,255,0.55) 55%, rgba(255,255,255,0) 100%);
      animation-name: ncLiveSnowFall;
      animation-timing-function: linear;
      animation-iteration-count: infinite;
    }
    .nc-live-sparkle {
      position: absolute;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      line-height: 1;
      text-shadow: 0 0 10px rgba(230, 199, 126, 0.85);
      animation-name: ncLiveSparkleTwinkle;
      animation-timing-function: ease-in-out;
      animation-iteration-count: infinite;
    }
  `}</style>
);

/**
 * ============================================================================
 * 13. REUSABLE CATEGORY PAGE SHELL
 * ============================================================================
 */
function mapTemplateToApiPayload(template) {
  return {
    slotId: template.id || template.slotId,
    category: template.category,
    slotNumber: template.slotNumber || "",
    isBuiltIn: Boolean(template.isBuiltIn),
    price: Number(template.price ?? 149),
    title: template.title,
    editionLabel: template.editionLabel || "Custom Static Asset",
    description: template.description || "",
    tags:
      Array.isArray(template.tags) && template.tags.length > 0
        ? template.tags
        : ["Custom Asset"],
    defaultEnvelopeId: template.defaultEnvelopeId || "pine",
    defaultSealText: template.defaultSealText || "N&C",
    assetUrl: template.assetUrl || "",
    originalAssetUrl: template.originalAssetUrl || "",
    rightsConfirmed: Boolean(
      template.rightsConfirmed ?? template.isBuiltIn ?? true,
    ),
    textZones: Array.isArray(template.textZones) ? template.textZones : [],
    photoSlot: template.photoSlot || null,
    themeColor: template.themeColor || "#1B3B2B",
    accentColor: template.accentColor || "#C5A059",
    sealColor: template.sealColor || "#8B2635",
    videoSrc: template.videoSrc || "",
    designerName: template.designerName || template.designer || "",
    cloudinaryPublicId: template.cloudinaryPublicId || "",
  };
}

function mapServerDesignToTemplate(record, index = 0) {
  const fallbackAsset =
    record.category === "kids-bday"
      ? buildKidsStaticAsset({})
      : record.category === "adult-bday"
        ? buildAdultBdayStaticAsset({})
        : record.category === "wedding"
          ? buildWeddingStaticAsset({})
          : record.category === "baby"
            ? BABY_SHOWER_INVITATION_TEMPLATES[0]?.assetUrl ||
              buildKidsStaticAsset({})
            : buildHolidayStaticAsset({});

  return {
    ...record,
    id: record.slotId || record.id,
    slotNumber: record.slotNumber || String(index + 1).padStart(2, "0"),
    isBuiltIn: Boolean(record.isBuiltIn),
    price: Number(record.price ?? 149),
    defaultEnvelopeId: record.defaultEnvelopeId || "pine",
    defaultSealText: record.defaultSealText || "N&C",
    assetUrl: record.assetUrl || fallbackAsset,
    textZones:
      Array.isArray(record.textZones) && record.textZones.length > 0
        ? record.textZones
        : [
            {
              id: "title",
              label: "Title",
              value: record.title,
              x: 50,
              y: 40,
              maxWidth: 78,
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              canvasFont: "700 32px Georgia, serif",
              fontSize: 32,
              color: "#1C1917",
              align: "center",
            },
          ],
    photoSlot: record.photoSlot || null,
  };
}

const ENVELOPE_COLOR_GROUPS = {
  pine: "Green",
  sage: "Green",
  mint: "Green",
  emerald: "Green",
  crimson: "Red",
  burgundy: "Red",
  ruby: "Red",
  sky: "Blue",
  navy: "Blue",
  slate: "Blue",
  blush: "Pink",
  rose: "Pink",
  peach: "Peach",
  gold: "Gold",
  amber: "Gold",
  noir: "Dark",
  black: "Dark",
  midnight: "Dark",
  ivory: "Cream",
  cream: "Cream",
  champagne: "Cream",
};

function getTemplateColorGroup(template) {
  const envId = String(template?.defaultEnvelopeId || "").toLowerCase();
  if (ENVELOPE_COLOR_GROUPS[envId]) return ENVELOPE_COLOR_GROUPS[envId];
  const label = String(ENVELOPE_PRESETS[envId]?.label || "").toLowerCase();
  if (label.includes("green") || label.includes("pine") || label.includes("sage")) return "Green";
  if (label.includes("red") || label.includes("crimson") || label.includes("velvet")) return "Red";
  if (label.includes("blue") || label.includes("sky") || label.includes("navy")) return "Blue";
  if (label.includes("pink") || label.includes("blush") || label.includes("rose")) return "Pink";
  if (label.includes("peach")) return "Peach";
  if (label.includes("gold")) return "Gold";
  if (label.includes("ivory") || label.includes("cream")) return "Cream";
  return "Dark";
}

function getTemplateDesigner(template) {
  return (
    String(
      template?.designerName ||
        template?.designer ||
        template?.studioName ||
        "",
    ).trim() || "Noel & Co."
  );
}

const COLOR_DOT_HEX = {
  Red: "#c84e4e",
  Pink: "#e6a4b0",
  Yellow: "#ddbd6b",
  Peach: "#edc6a8",
  Blue: "#8299b2",
  Green: "#80936e",
  Gold: "#c89b3c",
  Dark: "#2d2522",
  Cream: "#ebe4d6",
};

const FAVORITES_STORAGE_KEY = "noel_co_favorites_v1";

function CategoryTemplatesPage({
  category = "all",
  user: externalUser,
  hideFooter = false,
  onRequireLogin: externalOnRequireLogin,
  onPurchasesChanged,
}) {
  useNoelAssets();

  const [templates, setTemplates] = useState(INITIAL_INVITATION_TEMPLATES);
  const [filterMode, setFilterMode] = useState("all");
  const [tagFilter, setTagFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [photoFilter, setPhotoFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [designerFilter, setDesignerFilter] = useState("");
  const [shapeFilter, setShapeFilter] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(FAVORITES_STORAGE_KEY) || "[]",
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [previewSessionKey, setPreviewSessionKey] = useState("");
  const [previewStartsEditing, setPreviewStartsEditing] = useState(false);
  const [previewEditorTab, setPreviewEditorTab] = useState("text");

  const [internalUser, setInternalUser] = useState(null);
  const activeUser = externalUser !== undefined ? externalUser : internalUser;

  const [paymentModalState, setPaymentModalState] = useState({
    isOpen: false,
    template: null,
    onSuccessDownload: null,
  });

  const [purchasedIds, setPurchasedIds] = useState([]);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    setFilterMode("all");
    setTagFilter("");
    setColorFilter("");
    setPhotoFilter("");
    setPriceFilter("");
    setDesignerFilter("");
    setShapeFilter("");
    setShowFavoritesOnly(false);
    setSortBy("featured");
    setPreviewTemplate(null);
  }, [category]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        FAVORITES_STORAGE_KEY,
        JSON.stringify(favorites),
      );
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDesignsFromApi() {
      let savedDesigns = await fetchInvitationDesigns(controller.signal);
      if (!Array.isArray(savedDesigns)) savedDesigns = [];

      const existingIds = new Set(savedDesigns.map((d) => d.slotId));
      const missingBuiltIns = INITIAL_INVITATION_TEMPLATES.filter(
        (template) => !existingIds.has(template.id),
      );

      if (missingBuiltIns.length > 0) {
        try {
          const seeded = await seedInvitationDesigns(
            missingBuiltIns.map(mapTemplateToApiPayload),
          );
          if (Array.isArray(seeded?.designs)) {
            savedDesigns = seeded.designs;
          }
        } catch {
          // Keep fetched designs if seeding fails.
        }
      }

      if (savedDesigns.length === 0) return;

      const serverById = new Map(
        savedDesigns.map((record, idx) => [
          record.slotId,
          mapServerDesignToTemplate(record, idx),
        ]),
      );

      const merged = INITIAL_INVITATION_TEMPLATES.map(
        (item) => serverById.get(item.id) || item,
      );
      const builtInIds = new Set(INITIAL_INVITATION_TEMPLATES.map((t) => t.id));
      const customOnes = savedDesigns
        .filter((record) => !builtInIds.has(record.slotId))
        .map((record, idx) =>
          mapServerDesignToTemplate(
            record,
            INITIAL_INVITATION_TEMPLATES.length + idx,
          ),
        );

      let ownSubmissions = [];
      if (getAuthToken()) {
        try {
          const mine = await fetchMySubmittedDesigns(controller.signal);
          if (Array.isArray(mine)) {
            const approvedIds = new Set(savedDesigns.map((d) => d.slotId));
            ownSubmissions = mine
              .filter(
                (d) => !approvedIds.has(d.slotId) && !builtInIds.has(d.slotId),
              )
              .map((record, idx) =>
                mapServerDesignToTemplate(
                  record,
                  INITIAL_INVITATION_TEMPLATES.length + customOnes.length + idx,
                ),
              );
          }
        } catch {
          // Ignore if unauthenticated
        }
      }

      setTemplates([...ownSubmissions, ...customOnes, ...merged]);
    }

    loadDesignsFromApi().catch((error) => {
      if (error?.name === "AbortError") return;
      setToastMessage(
        error?.message ||
          "Could not load templates from API; showing local defaults.",
      );
      setTimeout(() => setToastMessage(""), 4500);
    });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const actorKey = activeUser?.email || activeUser?.phone;
    if (!actorKey) {
      setPurchasedIds([]);
      return;
    }

    const localRecords = readLocalPurchases(actorKey);
    const localIds = localRecords.map((r) => r.templateId);
    setPurchasedIds(localIds);

    const controller = new AbortController();
    fetchUserPurchases(actorKey, controller.signal)
      .then((serverRecords) => {
        if (!Array.isArray(serverRecords)) return;
        const merged = Array.from(
          new Set([...localIds, ...serverRecords.map((r) => r.templateId)]),
        );
        setPurchasedIds(merged);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [activeUser?.email, activeUser?.phone]);

  const categoryTemplates =
    category === "all"
      ? templates
      : templates.filter((t) => t.category === category);

  const availableTags = Array.from(
    new Set(
      categoryTemplates
        .flatMap((t) => (Array.isArray(t.tags) ? t.tags : []))
        .filter(
          (tag) =>
            tag &&
            !/1080\s*[×x]\s*1440/i.test(tag) &&
            tag.toLowerCase() !== "custom asset",
        ),
    ),
  );

  const availableColors = Array.from(
    new Set([
      "Red",
      "Pink",
      "Blue",
      "Green",
      "Yellow",
      ...categoryTemplates.map(getTemplateColorGroup),
    ]),
  );

  const availableDesigners = Array.from(
    new Set(["Noel & Co.", ...categoryTemplates.map(getTemplateDesigner)]),
  );

  const visibleTemplates = categoryTemplates
    .filter((t) => {
      if (filterMode === "unlocked" && !purchasedIds.includes(t.id)) {
        return false;
      }
      if (category === "all" && filterMode !== "all" && filterMode !== "unlocked") {
        if (t.category !== filterMode) return false;
      }
      if (tagFilter && !(Array.isArray(t.tags) && t.tags.includes(tagFilter))) {
        return false;
      }
      if (colorFilter && getTemplateColorGroup(t) !== colorFilter) return false;
      if (photoFilter === "yes" && !t.photoSlot) return false;
      if (photoFilter === "no" && Boolean(t.photoSlot)) return false;
      const itemPrice = Number(t.price ?? 149);
      if (priceFilter === "under" && itemPrice >= 150) return false;
      if (priceFilter === "mid" && (itemPrice < 150 || itemPrice >= 200)) {
        return false;
      }
      if (priceFilter === "over" && itemPrice < 200) return false;
      if (designerFilter && getTemplateDesigner(t) !== designerFilter) {
        return false;
      }
      const itemShape =
        t.shape ||
        (Array.isArray(t.tags) &&
        t.tags.some((tg) => String(tg).toLowerCase().includes("landscape"))
          ? "Landscape"
          : "Portrait");
      if (shapeFilter && itemShape !== shapeFilter) return false;
      if (showFavoritesOnly && !favorites.includes(t.id)) return false;
      return true;
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === "title") return String(a.title || "").localeCompare(String(b.title || ""));
      if (sortBy === "price-asc") return Number(a.price ?? 149) - Number(b.price ?? 149);
      if (sortBy === "price-desc") return Number(b.price ?? 149) - Number(a.price ?? 149);
      return 0;
    });

  const clearAllFilters = () => {
    setFilterMode("all");
    setTagFilter("");
    setColorFilter("");
    setPhotoFilter("");
    setPriceFilter("");
    setDesignerFilter("");
    setShapeFilter("");
    setShowFavoritesOnly(false);
    setSortBy("featured");
  };

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const currentCategoryMeta = CATEGORY_META[category] || CATEGORY_META.all;

  const handleRequireLogin = useCallback(
    (template, postDownloadFn) => {
      if (typeof externalOnRequireLogin === "function") {
        externalOnRequireLogin(template, () => {
          if (!template) {
            if (typeof postDownloadFn === "function") postDownloadFn();
            return;
          }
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
      if (!template) {
        if (typeof postDownloadFn === "function") postDownloadFn();
        return;
      }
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
        const slug = String(template.title || "noel-invitation")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
        let exportAssetUrl = template.assetUrl;
        if (template.id && getAuthToken()) {
          try {
            const originalData = await fetchOriginalDesignAsset(template.id);
            if (originalData?.originalAssetUrl) {
              exportAssetUrl = originalData.originalAssetUrl;
            }
          } catch {
            // Fallback to template.assetUrl
          }
        }
        await exportCompositeAssetToPng({
          assetUrl: exportAssetUrl,
          textZones: template.textZones,
          photoSlot: template.photoSlot || null,
          bwFilter: template.photoSlot?.bwFilter ?? true,
          filename: `${slug}.png`,
        });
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
    const actorKey = activeUser?.email || activeUser?.phone;
    if (!actorKey) return;

    await new Promise((r) => setTimeout(r, 450));

    const purchaseRecord = {
      userEmail: actorKey.toLowerCase(),
      templateId: template.id,
      templateTitle: template.title,
      category: template.category,
      amount: Number(template.price ?? 149),
      paymentMethod,
      paidAt: new Date().toISOString(),
    };

    writeLocalPurchase(actorKey, purchaseRecord);

    try {
      await confirmTemplatePurchase(purchaseRecord);
    } catch {}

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
      `Unlocked "${template.title}"! Preparing your download...`,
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
      isBuiltIn: false,
    };

    const savedRecord = await saveInvitationDesign(
      customId,
      mapTemplateToApiPayload(created),
    );
    const savedTemplate = mapServerDesignToTemplate(
      savedRecord,
      templates.length,
    );

    setTemplates((prev) => [savedTemplate, ...prev]);
    setToastMessage(
      savedRecord?.status === "pending"
        ? `Submitted "${savedTemplate.title}" for Admin review! Track status in your Profile.`
        : `Saved "${savedTemplate.title}" to online database!`,
    );
    setPreviewTemplate(savedTemplate);
    setPreviewSessionKey(`${savedTemplate.id}-new-${Date.now()}`);
    setPreviewStartsEditing(true);
    setTimeout(() => setToastMessage(""), 5000);
  };

  const handleOpenAddAssetStudio = () => {
    const sourceTemplate =
      templates.find((item) => item.category === category) || templates[0];
    if (!sourceTemplate) return;
    const draftId = `${category}-draft-${Date.now()}`;
    setPreviewTemplate({
      ...sourceTemplate,
      id: draftId,
      title: "My Custom Invitation",
      isBuiltIn: true,
      isCustomAssetDraft: true,
      rightsConfirmed: false,
    });
    setPreviewSessionKey(draftId);
    setPreviewStartsEditing(true);
    setPreviewEditorTab("asset");
  };

  const handleSaveCustomizedDesign = async (
    sourceTemplate,
    customizedFields,
  ) => {
    const isNewCustomCopy = Boolean(sourceTemplate?.isBuiltIn);
    const isCustomAssetDraft = Boolean(sourceTemplate?.isCustomAssetDraft);
    const targetId = isNewCustomCopy
      ? `${sourceTemplate.category}-custom-${Date.now()}`
      : sourceTemplate.id;

    const updatedCandidate = {
      ...sourceTemplate,
      ...customizedFields,
      id: targetId,
      isBuiltIn: false,
      isCustomAssetDraft: false,
      title: isCustomAssetDraft
        ? customizedFields.title || sourceTemplate.title
        : isNewCustomCopy
          ? `${sourceTemplate.title} (Custom)`
          : sourceTemplate.title,
      editionLabel: isNewCustomCopy
        ? "Customized Studio Edition"
        : sourceTemplate.editionLabel || "Custom Static Asset",
      slotNumber: isNewCustomCopy
        ? String(templates.length + 1).padStart(2, "0")
        : sourceTemplate.slotNumber,
    };

    const savedRecord = await saveInvitationDesign(
      targetId,
      mapTemplateToApiPayload(updatedCandidate),
    );
    const savedTemplate = mapServerDesignToTemplate(
      savedRecord,
      templates.length,
    );

    setTemplates((prev) => {
      if (isNewCustomCopy) return [savedTemplate, ...prev];
      return prev.map((item) =>
        item.id === savedTemplate.id ? savedTemplate : item,
      );
    });
    setPreviewTemplate(savedTemplate);
    setToastMessage(`Saved "${savedTemplate.title}" to MongoDB!`);
    setTimeout(() => setToastMessage(""), 4000);
    return savedTemplate;
  };

  const handleDeleteCustomCard = async (id) => {
    try {
      await deleteInvitationDesign(id);
      setTemplates((prev) => prev.filter((item) => item.id !== id));
      setToastMessage("Deleted template from database.");
      setTimeout(() => setToastMessage(""), 3500);
    } catch (error) {
      setToastMessage(
        error?.message || "Could not delete template from the API.",
      );
      setTimeout(() => setToastMessage(""), 4500);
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
                    { id: "baby", label: "Baby Shower" },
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
                onClick={handleOpenAddAssetStudio}
                className="btn rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2 shadow-sm nc-btn-pine"
              >
                <Plus size={15} style={{ color: "#C5A059" }} />
                <span>Add Static Asset</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Filter Sidebar + Responsive Grid */}
      <main className="nc-cat-catalog-wrap">
        <style>{`
          .nc-cat-catalog-wrap { background: #fff; padding: 28px 24px 64px; color: #24211f; font-family: "Plus Jakarta Sans", Arial, sans-serif; }
          .nc-cat-catalog-inner { max-width: 1300px; margin: 0 auto; }
          .nc-cat-layout { display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 34px; align-items: start; }
          .nc-cat-filter-panel { align-self: start; color: #2f2925; font-size: 12px; background: transparent; border: 0; padding: 0; position: sticky; top: 96px; }
          .nc-cat-filter-title { display: flex; align-items: center; gap: 8px; padding: 0 0 13px; border-bottom: 1px solid #e8e4e0; font-size: 12px; font-weight: 600; color: #2f2925; }
          .nc-cat-list { padding: 15px 0 14px; border-bottom: 1px solid #e8e4e0; }
          .nc-cat-list h2 { font-size: 11px; font-weight: 700; margin: 0 0 8px; color: #2f2925; }
          .nc-cat-list button, .nc-cat-filter-options button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 4px 0; border: 0; background: transparent; color: #5b544e; text-align: left; font: inherit; cursor: pointer; }
          .nc-cat-list button:hover, .nc-cat-filter-options button:hover, .nc-cat-list button.is-active, .nc-cat-filter-options button.is-active { color: #9c3d36; font-weight: 700; }
          .nc-cat-filter-group { border-bottom: 1px solid #e8e4e0; }
          .nc-cat-filter-group summary { display: flex; justify-content: space-between; padding: 13px 0; cursor: pointer; list-style: none; font-size: 12px; color: #2f2925; }
          .nc-cat-filter-group summary::-webkit-details-marker { display: none; }
          .nc-cat-filter-group summary::after { content: "⌄"; font-size: 15px; color: #766d66; }
          .nc-cat-filter-group[open] summary::after { content: "⌃"; }
          .nc-cat-filter-options { display: grid; gap: 1px; padding: 0 0 10px 3px; }
          .nc-cat-color-dot { width: 11px; height: 11px; border-radius: 50%; border: 1px solid #ddd; flex-shrink: 0; }
          .nc-cat-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 16px; }
          .nc-cat-toolbar p { color: #716963; font-size: 12px; margin: 0; }
          .nc-cat-toolbar-actions { display: flex; align-items: center; gap: 8px; }
          .nc-cat-toolbar-actions button, .nc-cat-toolbar-actions select { border: 1px solid #e2ddd8; border-radius: 5px; background: #fff; padding: 8px 10px; color: #37312d; font: inherit; font-size: 11px; cursor: pointer; }
          .nc-cat-toolbar-actions button.is-active { border-color: #9c3d36; color: #9c3d36; }
          .nc-cat-fav-btn { position: absolute; z-index: 6; top: 9px; right: 20px; width: 34px; height: 34px; border-radius: 50%; border: 0; background: #ffffffdc; color: #524a45; display: grid; place-items: center; cursor: pointer; }
          .nc-cat-fav-btn.is-favorite { color: #b2484b; }
          .nc-cat-empty { padding: 64px 20px; text-align: center; border: 1px dashed #ded7cf; border-radius: 6px; color: #6f665e; background: #fffdf9; }
          .nc-cat-empty-title { font: 500 26px/1.25 "Playfair Display", Georgia, serif; color: #281f1b; margin: 8px 0 6px; }
          .nc-cat-empty-eyebrow { color: #9c3d36; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; }
          .nc-cat-empty button { margin-top: 10px; border: 0; background: none; color: #923e38; font-size: 12px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
          @media (max-width: 850px) { .nc-cat-catalog-wrap { padding: 18px 18px 48px; } .nc-cat-layout { grid-template-columns: 180px minmax(0, 1fr); gap: 20px; } }
          @media (max-width: 620px) {
            .nc-cat-catalog-wrap { padding: 14px 14px 40px; }
            .nc-cat-layout { grid-template-columns: 1fr; gap: 14px; }
            .nc-cat-filter-panel { position: static; display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; }
            .nc-cat-filter-title, .nc-cat-list { grid-column: 1 / -1; }
            .nc-cat-list { display: flex; flex-wrap: wrap; gap: 2px 12px; }
            .nc-cat-list h2 { width: 100%; }
            .nc-cat-list button { width: auto; }
          }
        `}</style>
        <div className="nc-cat-catalog-inner">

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

        <div className="nc-cat-layout">
          <aside
            className="nc-cat-filter-panel"
            aria-label={`Filter ${currentCategoryMeta.label}`}
          >
            <div className="nc-cat-filter-title">
              <SlidersHorizontal size={15} aria-hidden="true" />
              <span>Filters</span>
            </div>

            <div className="nc-cat-list">
              <h2>
                {category === "all"
                  ? "Collections"
                  : currentCategoryMeta.label}
              </h2>
              <button
                type="button"
                className={filterMode === "all" && !tagFilter ? "is-active" : ""}
                onClick={() => {
                  setFilterMode("all");
                  setTagFilter("");
                }}
              >
                All{" "}
                {category === "all"
                  ? "invitations"
                  : currentCategoryMeta.label.toLowerCase()}
              </button>
              <button
                type="button"
                className={filterMode === "unlocked" ? "is-active" : ""}
                onClick={() => {
                  setFilterMode(filterMode === "unlocked" ? "all" : "unlocked");
                  setTagFilter("");
                }}
              >
                Unlocked ({categoryTemplates.filter((t) => purchasedIds.includes(t.id)).length})
              </button>

              {category === "all"
                ? [
                    { id: "holiday", label: "Holiday & NYE" },
                    { id: "kids-bday", label: "Kids' Birthday" },
                    { id: "adult-bday", label: "Adult Birthday" },
                    { id: "wedding", label: "Wedding" },
                    { id: "baby", label: "Baby Shower" },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={filterMode === item.id ? "is-active" : ""}
                      onClick={() => {
                        setFilterMode(item.id);
                        setTagFilter("");
                      }}
                    >
                      {item.label}
                    </button>
                  ))
                : availableTags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      className={tagFilter === tag ? "is-active" : ""}
                      onClick={() => {
                        setFilterMode("all");
                        setTagFilter(tagFilter === tag ? "" : tag);
                      }}
                    >
                      {tag}
                    </button>
                  ))}
            </div>

            <details className="nc-cat-filter-group">
              <summary>Color</summary>
              <div className="nc-cat-filter-options">
                <button
                  type="button"
                  className={!colorFilter ? "is-active" : ""}
                  onClick={() => setColorFilter("")}
                >
                  Any color
                </button>
                {availableColors.map((col) => (
                  <button
                    key={col}
                    type="button"
                    className={colorFilter === col ? "is-active" : ""}
                    onClick={() => setColorFilter(colorFilter === col ? "" : col)}
                  >
                    <span
                      className="nc-cat-color-dot"
                      style={{ backgroundColor: COLOR_DOT_HEX[col] || "#999" }}
                    />
                    {col}
                  </button>
                ))}
              </div>
            </details>

            <details className="nc-cat-filter-group">
              <summary>Photo count</summary>
              <div className="nc-cat-filter-options">
                {[
                  ["Any", ""],
                  ["No photo", "no"],
                  ["Includes photo", "yes"],
                ].map(([label, val]) => (
                  <button
                    key={label}
                    type="button"
                    className={photoFilter === val ? "is-active" : ""}
                    onClick={() => setPhotoFilter(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </details>

            <details className="nc-cat-filter-group">
              <summary>Price</summary>
              <div className="nc-cat-filter-options">
                {[
                  ["Any price", ""],
                  ["Under ₹150", "under"],
                  ["₹150 – ₹199", "mid"],
                  ["₹200 and up", "over"],
                ].map(([label, val]) => (
                  <button
                    key={label}
                    type="button"
                    className={priceFilter === val ? "is-active" : ""}
                    onClick={() => setPriceFilter(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </details>

            <details className="nc-cat-filter-group">
              <summary>Designer</summary>
              <div className="nc-cat-filter-options">
                <button
                  type="button"
                  className={!designerFilter ? "is-active" : ""}
                  onClick={() => setDesignerFilter("")}
                >
                  All designers
                </button>
                {availableDesigners.map((designer) => (
                  <button
                    key={designer}
                    type="button"
                    className={designerFilter === designer ? "is-active" : ""}
                    onClick={() =>
                      setDesignerFilter(
                        designerFilter === designer ? "" : designer,
                      )
                    }
                  >
                    {designer}
                  </button>
                ))}
              </div>
            </details>

            <details className="nc-cat-filter-group">
              <summary>Card shape</summary>
              <div className="nc-cat-filter-options">
                {["Any shape", "Portrait", "Landscape"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={
                      (item === "Any shape" ? !shapeFilter : shapeFilter === item)
                        ? "is-active"
                        : ""
                    }
                    onClick={() =>
                      setShapeFilter(
                        item === "Any shape" || shapeFilter === item ? "" : item,
                      )
                    }
                  >
                    {item}
                  </button>
                ))}
              </div>
            </details>
          </aside>

          <section aria-label={`${currentCategoryMeta.label} designs`}>
            <div className="nc-cat-toolbar">
              <p>
                {visibleTemplates.length}{" "}
                {visibleTemplates.length === 1 ? "invitation" : "invitations"}
              </p>
              <div className="nc-cat-toolbar-actions">
                <button
                  type="button"
                  className={showFavoritesOnly ? "is-active" : ""}
                  aria-pressed={showFavoritesOnly}
                  onClick={() => setShowFavoritesOnly((prev) => !prev)}
                >
                  Favorites (
                  {
                    categoryTemplates.filter((t) => favorites.includes(t.id))
                      .length
                  }
                  )
                </button>
                <label className="visually-hidden" htmlFor={`sort-${category}`}>
                  Sort invitations
                </label>
                <select
                  id={`sort-${category}`}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Featured</option>
                  <option value="title">Title (A–Z)</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {visibleTemplates.length > 0 ? (
              <div className="row g-4">
                {visibleTemplates.map((template) => {
                  const isFav = favorites.includes(template.id);
                  return (
                    <div
                      key={template.id}
                      className="col-12 col-md-6 col-xl-4 position-relative"
                    >
                      <button
                        type="button"
                        onClick={() => toggleFavorite(template.id)}
                        aria-label={`${isFav ? "Remove" : "Add"} ${template.title} ${isFav ? "from" : "to"} favorites`}
                        aria-pressed={isFav}
                        className={`nc-cat-fav-btn${isFav ? " is-favorite" : ""}`}
                      >
                        <Heart
                          size={16}
                          fill={isFav ? "currentColor" : "none"}
                        />
                      </button>
                      <LiveInvitationGridCard
                        template={template}
                        showCategoryBadge={category === "all"}
                        user={activeUser}
                        isPurchased={purchasedIds.includes(template.id)}
                        onOpenInteractive={(tpl) => {
                          setPreviewTemplate(tpl);
                          setPreviewSessionKey(`${tpl.id}-${Date.now()}`);
                          setPreviewStartsEditing(false);
                        }}
                        onQuickDownloadClick={handleQuickDownloadFromGrid}
                        onDeleteCustomCard={handleDeleteCustomCard}
                        onFilterByDesigner={(name) => {
                          setDesignerFilter((prev) =>
                            prev === name ? "" : name,
                          );
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="nc-cat-empty">
                <div className="nc-cat-empty-eyebrow">Noel &amp; Co. Atelier</div>
                <h3 className="nc-cat-empty-title">Coming soon</h3>
                <p className="small mb-1">
                  New designs for this selection are coming soon.
                </p>
                <button type="button" onClick={clearAllFilters}>
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </div>
        </div>
      </main>

      {!hideFooter && (
        <footer className="container pb-5 pt-3 text-center">
          <div className="mx-auto mb-3 nc-footer-rule" />
          <p className="mb-0 nc-micro-label" style={{ color: "#4A5D58" }}>
            NOEL &amp; CO. &bull; Static Asset + Live Envelope Atelier
          </p>
        </footer>
      )}

      {/* Modals */}
      <AddAssetTemplateModal
        isOpen={addModalOpen}
        defaultCategory={category}
        user={activeUser}
        onClose={() => setAddModalOpen(false)}
        onSaveDesign={handleAddStaticDesign}
      />

      {previewTemplate && (
        <FullInteractivePreviewModal
          key={previewSessionKey || previewTemplate.id}
          template={previewTemplate}
          initialEditorOpen={previewStartsEditing}
          initialEditorTab={previewEditorTab}
          categoryHeading={currentCategoryMeta.heading}
          user={activeUser}
          isPurchased={purchasedIds.includes(previewTemplate.id)}
          onRequireLogin={handleRequireLogin}
          onOpenPaymentModal={handleOpenPaymentModal}
          onSaveTemplateDesign={handleSaveCustomizedDesign}
          onClose={() => {
            setPreviewTemplate(null);
            setPreviewStartsEditing(false);
            setPreviewEditorTab("text");
          }}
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
 * DEDICATED ROUTE PAGE EXPORTS (MATCHES App.jsx & appRoutes.jsx)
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

export function BabyShowerPage(props) {
  return <CategoryTemplatesPage category="baby" {...props} />;
}

export function CustomAssetStudio({
  user,
  onRequireLogin,
  onSaveTemplateDesign,
  onClose,
}) {
  const [template, setTemplate] = useState(() => {
    const starter =
      INITIAL_INVITATION_TEMPLATES.find(
        (item) => item.category === "holiday",
      ) || INITIAL_INVITATION_TEMPLATES[0];
    return {
      ...starter,
      id: `holiday-custom-${Date.now()}`,
      title: "My Custom Invitation",
      isBuiltIn: true,
      isCustomAssetDraft: true,
      rightsConfirmed: false,
      price: 0,
    };
  });

  return (
    <FullInteractivePreviewModal
      key={template.id}
      template={template}
      categoryHeading="Custom Studio"
      user={user}
      isPurchased
      initialEditorOpen
      initialEditorTab="asset"
      onRequireLogin={onRequireLogin}
      onOpenPaymentModal={() => {}}
      onSaveTemplateDesign={
        onSaveTemplateDesign
          ? async (sourceTemplate, fields) => {
              const saved = await onSaveTemplateDesign(sourceTemplate, fields);
              setTemplate(saved);
              return saved;
            }
          : undefined
      }
      onClose={onClose}
    />
  );
}

export function HomeInvitationExamplesRow({
  user,
  onRequireLogin,
  onPurchasesChanged,
  onBrowseCategory,
}) {
  useNoelAssets();

  const [templates, setTemplates] = useState(INITIAL_INVITATION_TEMPLATES);
  const [selectedCat, setSelectedCat] = useState("all");
  const [layoutMode, setLayoutMode] = useState("flex"); // "flex" | "grid"
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [previewSessionKey, setPreviewSessionKey] = useState("");
  const [purchasedIds, setPurchasedIds] = useState([]);
  const [paymentModalState, setPaymentModalState] = useState({
    isOpen: false,
    template: null,
    onSuccessDownload: null,
  });
  const [toastMessage, setToastMessage] = useState("");
  const rowRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchInvitationDesigns(controller.signal)
      .then((savedDesigns) => {
        if (!Array.isArray(savedDesigns) || savedDesigns.length === 0) return;
        const serverById = new Map(
          savedDesigns.map((record, idx) => [
            record.slotId,
            mapServerDesignToTemplate(record, idx),
          ]),
        );
        const builtInIds = new Set(
          INITIAL_INVITATION_TEMPLATES.map((t) => t.id),
        );
        const merged = INITIAL_INVITATION_TEMPLATES.map(
          (item) => serverById.get(item.id) || item,
        );
        const customOnes = savedDesigns
          .filter((record) => !builtInIds.has(record.slotId))
          .map((record, idx) =>
            mapServerDesignToTemplate(
              record,
              INITIAL_INVITATION_TEMPLATES.length + idx,
            ),
          );
        setTemplates([...customOnes, ...merged]);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const actorKey = user?.email || user?.phone;
    if (!actorKey) {
      setPurchasedIds([]);
      return;
    }
    const localIds = readLocalPurchases(actorKey).map((r) => r.templateId);
    setPurchasedIds(localIds);

    const controller = new AbortController();
    fetchUserPurchases(actorKey, controller.signal)
      .then((serverRecords) => {
        if (!Array.isArray(serverRecords)) return;
        setPurchasedIds(
          Array.from(
            new Set([...localIds, ...serverRecords.map((r) => r.templateId)]),
          ),
        );
      })
      .catch(() => {});
    return () => controller.abort();
  }, [user?.email, user?.phone]);

  const filteredTemplates =
    selectedCat === "all"
      ? templates
      : templates.filter((t) => t.category === selectedCat);

  const scrollRow = (direction) => {
    if (!rowRef.current) return;
    rowRef.current.scrollBy({
      left: direction === "left" ? -380 : 380,
      behavior: "smooth",
    });
  };

  const handleOpenPayment = useCallback((template, postDownloadFn) => {
    setPaymentModalState({
      isOpen: true,
      template,
      onSuccessDownload: postDownloadFn,
    });
  }, []);

  const handleQuickDownload = useCallback(
    async (template) => {
      const exportFn = async () => {
        const slug = String(template.title || "noel-invitation")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
        await exportCompositeAssetToPng({
          assetUrl: template.assetUrl,
          textZones: template.textZones,
          photoSlot: template.photoSlot || null,
          bwFilter: template.photoSlot?.bwFilter ?? true,
          filename: `${slug}.png`,
        });
      };

      const price = Number(template.price ?? 149);
      if (!user) {
        if (typeof onRequireLogin === "function") {
          onRequireLogin(template, () => handleOpenPayment(template, exportFn));
        }
        return;
      }
      if (!purchasedIds.includes(template.id) && price > 0) {
        handleOpenPayment(template, exportFn);
        return;
      }
      await exportFn();
    },
    [user, purchasedIds, onRequireLogin, handleOpenPayment],
  );

  const handleConfirmPayment = async (template, paymentMethod) => {
    const actorKey = user?.email || user?.phone;
    if (!actorKey) return;
    await new Promise((r) => setTimeout(r, 450));

    const purchaseRecord = {
      userEmail: actorKey.toLowerCase(),
      templateId: template.id,
      templateTitle: template.title,
      category: template.category,
      amount: Number(template.price ?? 149),
      paymentMethod,
      paidAt: new Date().toISOString(),
    };

    writeLocalPurchase(actorKey, purchaseRecord);
    try {
      await confirmTemplatePurchase(purchaseRecord);
    } catch {}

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
    setToastMessage(`Unlocked "${template.title}"! Downloading PNG...`);
    setTimeout(() => setToastMessage(""), 4000);

    if (typeof downloadCallback === "function") {
      await downloadCallback();
    }
  };

  const handleSaveCustomizedDesign = async (
    sourceTemplate,
    customizedFields,
  ) => {
    const isNewCustomCopy = Boolean(sourceTemplate?.isBuiltIn);
    const targetId = isNewCustomCopy
      ? `${sourceTemplate.category}-custom-${Date.now()}`
      : sourceTemplate.id;

    const updatedCandidate = {
      ...sourceTemplate,
      ...customizedFields,
      id: targetId,
      isBuiltIn: false,
      title: isNewCustomCopy
        ? `${sourceTemplate.title} (Custom)`
        : sourceTemplate.title,
      editionLabel: isNewCustomCopy
        ? "Customized Studio Edition"
        : sourceTemplate.editionLabel || "Custom Static Asset",
      slotNumber: isNewCustomCopy
        ? String(templates.length + 1).padStart(2, "0")
        : sourceTemplate.slotNumber,
    };

    const savedRecord = await saveInvitationDesign(
      targetId,
      mapTemplateToApiPayload(updatedCandidate),
    );
    const savedTemplate = mapServerDesignToTemplate(
      savedRecord,
      templates.length,
    );

    setTemplates((prev) => {
      if (isNewCustomCopy) return [savedTemplate, ...prev];
      return prev.map((item) =>
        item.id === savedTemplate.id ? savedTemplate : item,
      );
    });
    setPreviewTemplate(savedTemplate);
    setToastMessage(`Saved "${savedTemplate.title}" to MongoDB!`);
    setTimeout(() => setToastMessage(""), 4000);
    return savedTemplate;
  };

  const categoryFilterMap = [
    { id: "all", label: `All (${templates.length})`, navTarget: "Holiday" },
    { id: "holiday", label: "Holiday & NYE", navTarget: "Holiday" },
    { id: "kids-bday", label: "Kids' Bday", navTarget: "Kids' Bday" },
    { id: "adult-bday", label: "Adult Bday", navTarget: "Adult Bday" },
    { id: "wedding", label: "Wedding", navTarget: "Wedding" },
  ];

  return (
    <div className="nc-home-showcase">
      <NoelScopedStyles />

      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <span
            className="text-uppercase fw-bold d-block"
            style={{
              fontSize: "0.72rem",
              letterSpacing: "0.16em",
              color: "#8B1E24",
            }}
          >
            Live Invitation Examples
          </span>
          <h2
            className="font-serif-editorial fw-bold mb-1"
            style={{ color: "#23140E" }}
          >
            Explore Our Invitation Gallery
          </h2>
          <p className="text-muted small mb-0">
            Preview real invitation cards in 3D envelopes—click any example to
            edit text, fonts, or download.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div
            className="btn-group btn-group-sm rounded-pill overflow-hidden border"
            role="group"
            aria-label="Gallery layout mode"
          >
            <button
              type="button"
              onClick={() => setLayoutMode("flex")}
              className="btn px-3 fw-semibold"
              style={{
                backgroundColor: layoutMode === "flex" ? "#23140E" : "#FFFFFF",
                color: layoutMode === "flex" ? "#E6C77E" : "#23140E",
                border: 0,
              }}
            >
              Flex Row
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              className="btn px-3 fw-semibold"
              style={{
                backgroundColor: layoutMode === "grid" ? "#23140E" : "#FFFFFF",
                color: layoutMode === "grid" ? "#E6C77E" : "#23140E",
                border: 0,
              }}
            >
              Grid View
            </button>
          </div>

          {layoutMode === "flex" && (
            <div className="d-inline-flex align-items-center gap-1">
              <button
                type="button"
                onClick={() => scrollRow("left")}
                aria-label="Scroll invitations left"
                className="btn btn-sm rounded-circle"
                style={{
                  width: "34px",
                  height: "34px",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid rgba(200, 155, 60, 0.55)",
                  color: "#23140E",
                }}
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={() => scrollRow("right")}
                aria-label="Scroll invitations right"
                className="btn btn-sm rounded-circle"
                style={{
                  width: "34px",
                  height: "34px",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid rgba(200, 155, 60, 0.55)",
                  color: "#23140E",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    transform: "rotate(180deg)",
                  }}
                >
                  <ArrowLeft size={14} />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div className="d-flex flex-wrap gap-2">
          {categoryFilterMap.map((cat) => {
            const active = selectedCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCat(cat.id)}
                className="btn btn-sm rounded-pill px-3 fw-semibold"
                style={{
                  backgroundColor: active ? "#8B1E24" : "#FFFFFF",
                  color: active ? "#FFFFFF" : "#23140E",
                  border: active
                    ? "1px solid #8B1E24"
                    : "1px solid rgba(200, 155, 60, 0.45)",
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {typeof onBrowseCategory === "function" && (
          <button
            type="button"
            onClick={() => {
              const target =
                categoryFilterMap.find((c) => c.id === selectedCat)
                  ?.navTarget || "Holiday";
              onBrowseCategory(target);
            }}
            className="btn btn-sm rounded-pill px-3 fw-semibold"
            style={{
              backgroundColor: "transparent",
              color: "#8B1E24",
              border: "1px solid rgba(139, 30, 36, 0.35)",
            }}
          >
            Open Full Category Page →
          </button>
        )}
      </div>

      {toastMessage && (
        <div
          className="alert alert-success d-flex align-items-center justify-content-between rounded-3 shadow-sm mb-3 py-2"
          role="status"
        >
          <span className="small">
            <CheckCircle2 size={15} className="me-2" />
            {toastMessage}
          </span>
          <button
            type="button"
            className="btn-close btn-sm"
            onClick={() => setToastMessage("")}
          />
        </div>
      )}

      {layoutMode === "flex" ? (
        <div
          ref={rowRef}
          className="d-flex flex-nowrap gap-4 overflow-auto pb-3"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {filteredTemplates.map((template) => (
            <div
              key={template.id}
              style={{
                flex: "0 0 clamp(280px, 31%, 360px)",
                scrollSnapAlign: "start",
              }}
            >
              <LiveInvitationGridCard
                template={template}
                showCategoryBadge={selectedCat === "all"}
                user={user}
                isPurchased={purchasedIds.includes(template.id)}
                onOpenInteractive={(tpl) => {
                  setPreviewTemplate(tpl);
                  setPreviewSessionKey(`${tpl.id}-${Date.now()}`);
                }}
                onQuickDownloadClick={handleQuickDownload}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="row g-4">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="col-12 col-md-6 col-lg-4">
              <LiveInvitationGridCard
                template={template}
                showCategoryBadge={selectedCat === "all"}
                user={user}
                isPurchased={purchasedIds.includes(template.id)}
                onOpenInteractive={(tpl) => {
                  setPreviewTemplate(tpl);
                  setPreviewSessionKey(`${tpl.id}-${Date.now()}`);
                }}
                onQuickDownloadClick={handleQuickDownload}
              />
            </div>
          ))}
        </div>
      )}

      {previewTemplate && (
        <FullInteractivePreviewModal
          key={previewSessionKey || previewTemplate.id}
          template={previewTemplate}
          categoryHeading="Invitation Gallery"
          user={user}
          isPurchased={purchasedIds.includes(previewTemplate.id)}
          onRequireLogin={(tpl, openPayFn) => {
            if (typeof onRequireLogin === "function") {
              onRequireLogin(tpl, openPayFn);
            }
          }}
          onOpenPaymentModal={handleOpenPayment}
          onSaveTemplateDesign={handleSaveCustomizedDesign}
          onClose={() => setPreviewTemplate(null)}
        />
      )}

      <DemoPaymentModal
        isOpen={paymentModalState.isOpen}
        template={paymentModalState.template}
        user={user}
        onClose={() =>
          setPaymentModalState({
            isOpen: false,
            template: null,
            onSuccessDownload: null,
          })
        }
        onConfirmDemoPayment={handleConfirmPayment}
      />
    </div>
  );
}

export default function App(props) {
  return <AllTemplatesPage {...props} />;
}
