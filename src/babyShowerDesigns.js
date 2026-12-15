const svgToDataUri = (svgString) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;

function babyShowerAsset({
  background,
  border,
  accent,
  secondary,
  motif,
  name = "BABY",
}) {
  return svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <rect width="1080" height="1440" rx="36" fill="${background}"/>
      <rect x="38" y="38" width="1004" height="1364" rx="24" fill="none" stroke="${border}" stroke-width="7"/>
      <rect x="66" y="66" width="948" height="1308" rx="18" fill="none" stroke="${accent}" stroke-width="2" stroke-opacity=".55"/>
      ${motif}
      <g fill="${accent}" opacity=".75">
        <circle cx="98" cy="145" r="7"/><circle cx="982" cy="188" r="6"/>
        <circle cx="124" cy="1298" r="8"/><circle cx="948" cy="1262" r="7"/>
      </g>
    </svg>
  `);
}

const botanicalMotif = `
  <g fill="#78907A" opacity=".42">
    <path d="M170 1080 C270 920 190 760 300 610" fill="none" stroke="#78907A" stroke-width="18" stroke-linecap="round"/>
    <ellipse cx="220" cy="980" rx="45" ry="90" transform="rotate(-42 220 980)"/>
    <ellipse cx="255" cy="860" rx="42" ry="82" transform="rotate(35 255 860)"/>
    <ellipse cx="235" cy="730" rx="38" ry="78" transform="rotate(-48 235 730)"/>
    <ellipse cx="860" cy="1060" rx="48" ry="92" transform="rotate(44 860 1060)"/>
    <ellipse cx="825" cy="900" rx="42" ry="84" transform="rotate(-38 825 900)"/>
  </g>
  <g fill="#E5C7CD" opacity=".9">
    <circle cx="300" cy="610" r="32"/><circle cx="270" cy="620" r="22"/><circle cx="330" cy="620" r="22"/>
  </g>`;

const ginghamMotif = `
  <g opacity=".16" fill="#E4A2B3">
    <rect x="66" y="66" width="948" height="1308"/>
  </g>
  <g stroke="#E8B1BF" stroke-width="18" opacity=".25">
    <line x1="170" y1="66" x2="170" y2="1374"/><line x1="360" y1="66" x2="360" y2="1374"/>
    <line x1="550" y1="66" x2="550" y2="1374"/><line x1="740" y1="66" x2="740" y2="1374"/>
    <line x1="930" y1="66" x2="930" y2="1374"/>
  </g>`;

const blueForestMotif = `
  <g fill="#B7CEDC" opacity=".75">
    <polygon points="150,1100 230,820 310,1100"/><polygon points="780,1120 870,770 960,1120"/>
    <polygon points="250,1180 340,930 430,1180"/>
  </g>
  <g fill="#F2F7F9">
    <circle cx="230" cy="820" r="18"/><circle cx="870" cy="770" r="16"/>
  </g>`;

const honeyMotif = `
  <g fill="#E2B96B" opacity=".7">
    <circle cx="180" cy="940" r="58"/><circle cx="900" cy="980" r="68"/>
    <path d="M140 1040 Q250 950 360 1040" fill="none" stroke="#C99A4A" stroke-width="14"/>
  </g>
  <g fill="#F7E6A9">
    <circle cx="180" cy="940" r="24"/><circle cx="900" cy="980" r="28"/>
  </g>`;

const blueRibbonMotif = `
  <g fill="#9FC0D7" opacity=".85">
    <circle cx="220" cy="270" r="34"/><circle cx="860" cy="320" r="28"/>
    <path d="M220 304 C220 520 300 650 180 820" fill="none" stroke="#9FC0D7" stroke-width="10"/>
    <path d="M860 348 C860 540 760 690 890 880" fill="none" stroke="#9FC0D7" stroke-width="10"/>
  </g>
  <g fill="#FFFFFF" opacity=".8">
    <circle cx="210" cy="260" r="9"/><circle cx="852" cy="310" r="8"/>
  </g>`;

const heartMotif = `
  <g fill="#D89B9B" opacity=".62">
    <path d="M540 1040 C430 930 360 820 430 760 C500 700 540 760 540 800 C540 760 580 700 650 760 C720 820 650 930 540 1040Z"/>
  </g>
  <g fill="#FFFFFF" opacity=".72">
    <circle cx="540" cy="800" r="10"/><circle cx="480" cy="790" r="7"/><circle cx="600" cy="790" r="7"/>
  </g>`;

const textZone = (id, label, value, y, fontSize, color, fontFamily, canvasFont) => ({
  id,
  label,
  value,
  x: 50,
  y,
  maxWidth: 82,
  fontFamily,
  canvasFont,
  fontSize,
  uppercase: false,
  color,
  align: "center",
});

export const BABY_SHOWER_INVITATION_TEMPLATES = [
  {
    id: "baby-01",
    category: "baby",
    slotNumber: "01",
    isBuiltIn: true,
    price: 169,
    title: "Blush Gingham Baby Shower",
    editionLabel: "Pink Gingham Suite",
    description: "A sweet blush gingham invitation with ribbon lettering and a graceful keepsake border.",
    tags: ["Baby Shower", "Gingham", "Pink"],
    themeColor: "#FFF8F7",
    accentColor: "#C98A98",
    sealColor: "#EAC1C9",
    defaultEnvelopeId: "berry",
    defaultSealText: "BABY",
    assetUrl: babyShowerAsset({
      background: "#FFF8F7",
      border: "#DCA9B5",
      accent: "#B56F80",
      secondary: "#F7DDE4",
      motif: ginghamMotif,
      name: "A LITTLE ONE",
    }),
    textZones: [
      textZone("headline", "Baby Shower Headline", "A Little One Is on the Way", 31, 34, "#A95F73", "Georgia, serif", "700 34px Georgia, serif"),
      textZone("subtitle", "Honoree", "HONORING EMMA & JAMES", 38, 18, "#6E4B55", "'Plus Jakarta Sans', sans-serif", "600 18px 'Plus Jakarta Sans', sans-serif"),
      textZone("dateTime", "Date & Time", "SATURDAY, SEPTEMBER 12 • 2:00 PM", 78, 16, "#6E4B55", "'Plus Jakarta Sans', sans-serif", "600 16px 'Plus Jakarta Sans', sans-serif"),
      textZone("venue", "Venue", "THE GARDEN ROOM • 18 BLOOM STREET", 84, 14, "#7A5D64", "'Plus Jakarta Sans', sans-serif", "600 14px 'Plus Jakarta Sans', sans-serif"),
    ],
  },
  {
    id: "baby-02",
    category: "baby",
    slotNumber: "02",
    isBuiltIn: true,
    price: 169,
    title: "Blue Botanical Winter Shower",
    editionLabel: "Frosted Botanicals",
    description: "Quiet blue botanicals and winter greenery for an elegant baby shower.",
    tags: ["Baby Shower", "Blue", "Botanical"],
    themeColor: "#F7FBFC",
    accentColor: "#7E9DAF",
    sealColor: "#B4CFDD",
    defaultEnvelopeId: "sky",
    defaultSealText: "OH BABY",
    assetUrl: babyShowerAsset({
      background: "#F7FBFC",
      border: "#A9C3D0",
      accent: "#66869A",
      secondary: "#DCEAF0",
      motif: blueForestMotif,
      name: "OH BABY",
    }),
    textZones: [
      textZone("headline", "Baby Shower Headline", "Tiny Toes & Snowy Wishes", 31, 34, "#52758A", "Georgia, serif", "700 34px Georgia, serif"),
      textZone("subtitle", "Honoree", "PLEASE JOIN US FOR BABY AMELIA", 38, 18, "#66869A", "'Plus Jakarta Sans', sans-serif", "600 18px 'Plus Jakarta Sans', sans-serif"),
      textZone("dateTime", "Date & Time", "SUNDAY, JANUARY 18 • 11:30 AM", 78, 16, "#4E6F82", "'Plus Jakarta Sans', sans-serif", "600 16px 'Plus Jakarta Sans', sans-serif"),
      textZone("venue", "Venue", "THE BLUE ROOM • BROOKFIELD", 84, 14, "#4E6F82", "'Plus Jakarta Sans', sans-serif", "600 14px 'Plus Jakarta Sans', sans-serif"),
    ],
  },
  {
    id: "baby-03",
    category: "baby",
    slotNumber: "03",
    isBuiltIn: true,
    price: 179,
    title: "Sage Garden Baby Shower",
    editionLabel: "Garden Heirloom",
    description: "Soft sage leaves and blush blooms create a refined garden-inspired shower suite.",
    tags: ["Baby Shower", "Sage", "Garden"],
    themeColor: "#F8FAF5",
    accentColor: "#71856F",
    sealColor: "#A9B69D",
    defaultEnvelopeId: "mint",
    defaultSealText: "LOVE",
    assetUrl: babyShowerAsset({
      background: "#F8FAF5",
      border: "#AAB89F",
      accent: "#71856F",
      secondary: "#DDE6D7",
      motif: botanicalMotif,
      name: "A GARDEN OF LOVE",
    }),
    textZones: [
      textZone("headline", "Baby Shower Headline", "Welcome Little Sprout", 31, 34, "#61745F", "Georgia, serif", "700 34px Georgia, serif"),
      textZone("subtitle", "Honoree", "IN HONOR OF SOPHIA & DANIEL", 38, 18, "#71856F", "'Plus Jakarta Sans', sans-serif", "600 18px 'Plus Jakarta Sans', sans-serif"),
      textZone("dateTime", "Date & Time", "SATURDAY, MAY 16 • 1:00 PM", 78, 16, "#61745F", "'Plus Jakarta Sans', sans-serif", "600 16px 'Plus Jakarta Sans', sans-serif"),
      textZone("venue", "Venue", "THE CONSERVATORY • 42 GREENWAY", 84, 14, "#61745F", "'Plus Jakarta Sans', sans-serif", "600 14px 'Plus Jakarta Sans', sans-serif"),
    ],
  },
  {
    id: "baby-04",
    category: "baby",
    slotNumber: "04",
    isBuiltIn: true,
    price: 179,
    title: "Little Honey Baby Shower",
    editionLabel: "Honey & Cream",
    description: "Warm honey tones and a playful honeybee motif for a cheerful celebration.",
    tags: ["Baby Shower", "Honey", "Neutral"],
    themeColor: "#FFFDF4",
    accentColor: "#B58A45",
    sealColor: "#E0C16F",
    defaultEnvelopeId: "ivory",
    defaultSealText: "HONEY",
    assetUrl: babyShowerAsset({
      background: "#FFFDF4",
      border: "#D2B56D",
      accent: "#A77D35",
      secondary: "#F3DFA5",
      motif: honeyMotif,
      name: "LITTLE HONEY",
    }),
    textZones: [
      textZone("headline", "Baby Shower Headline", "A Little Honey Is on the Way", 31, 34, "#98712F", "Georgia, serif", "700 34px Georgia, serif"),
      textZone("subtitle", "Honoree", "HONORING AMANDA & NOAH", 38, 18, "#A77D35", "'Plus Jakarta Sans', sans-serif", "600 18px 'Plus Jakarta Sans', sans-serif"),
      textZone("dateTime", "Date & Time", "SUNDAY, AUGUST 23 • 12:00 PM", 78, 16, "#98712F", "'Plus Jakarta Sans', sans-serif", "600 16px 'Plus Jakarta Sans', sans-serif"),
      textZone("venue", "Venue", "THE SUNROOM • 9 GOLDEN COURT", 84, 14, "#98712F", "'Plus Jakarta Sans', sans-serif", "600 14px 'Plus Jakarta Sans', sans-serif"),
    ],
  },
  {
    id: "baby-05",
    category: "baby",
    slotNumber: "05",
    isBuiltIn: true,
    price: 169,
    title: "Blue Ribbon Welcome Baby",
    editionLabel: "Classic Blue Ribbon",
    description: "A timeless pale-blue ribbon design with an airy, heirloom feel.",
    tags: ["Baby Shower", "Blue", "Ribbon"],
    themeColor: "#F8FCFF",
    accentColor: "#718FAB",
    sealColor: "#AFC8DA",
    defaultEnvelopeId: "sky",
    defaultSealText: "WELCOME",
    assetUrl: babyShowerAsset({
      background: "#F8FCFF",
      border: "#A9BDCB",
      accent: "#718FAB",
      secondary: "#D4E4ED",
      motif: blueRibbonMotif,
      name: "WELCOME LITTLE ONE",
    }),
    textZones: [
      textZone("headline", "Baby Shower Headline", "Something Blue Is on the Way", 31, 34, "#5D7C98", "Georgia, serif", "700 34px Georgia, serif"),
      textZone("subtitle", "Honoree", "JOIN US TO HONOR BABY THEO", 38, 18, "#718FAB", "'Plus Jakarta Sans', sans-serif", "600 18px 'Plus Jakarta Sans', sans-serif"),
      textZone("dateTime", "Date & Time", "SATURDAY, OCTOBER 10 • 3:00 PM", 78, 16, "#5D7C98", "'Plus Jakarta Sans', sans-serif", "600 16px 'Plus Jakarta Sans', sans-serif"),
      textZone("venue", "Venue", "THE PORCH HOUSE • MAPLE AVENUE", 84, 14, "#5D7C98", "'Plus Jakarta Sans', sans-serif", "600 14px 'Plus Jakarta Sans', sans-serif"),
    ],
  },
  {
    id: "baby-06",
    category: "baby",
    slotNumber: "06",
    isBuiltIn: true,
    price: 189,
    title: "Love at First Kick",
    editionLabel: "Blush Keepsake",
    description: "A romantic blush heart invitation for an intimate baby shower.",
    tags: ["Baby Shower", "Blush", "Romantic"],
    themeColor: "#FFF9F8",
    accentColor: "#B97979",
    sealColor: "#E1B1B1",
    defaultEnvelopeId: "berry",
    defaultSealText: "WITH LOVE",
    assetUrl: babyShowerAsset({
      background: "#FFF9F8",
      border: "#DAB3B3",
      accent: "#B97979",
      secondary: "#F2D8D8",
      motif: heartMotif,
      name: "LOVE AT FIRST KICK",
    }),
    textZones: [
      textZone("headline", "Baby Shower Headline", "Love at First Kick", 31, 36, "#A96363", "Georgia, serif", "700 36px Georgia, serif"),
      textZone("subtitle", "Honoree", "A SHOWER FOR CHLOE & ETHAN", 38, 18, "#B97979", "'Plus Jakarta Sans', sans-serif", "600 18px 'Plus Jakarta Sans', sans-serif"),
      textZone("dateTime", "Date & Time", "FRIDAY, NOVEMBER 6 • 6:30 PM", 78, 16, "#A96363", "'Plus Jakarta Sans', sans-serif", "600 16px 'Plus Jakarta Sans', sans-serif"),
      textZone("venue", "Venue", "THE ROSE SALON • 24 HEARTSIDE LANES", 84, 14, "#A96363", "'Plus Jakarta Sans', sans-serif", "600 14px 'Plus Jakarta Sans', sans-serif"),
    ],
  },
];
