const toSvgDataUri = (svgString) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;

function buildFourPointSparkle(cx, cy, size, color = "#E6C77A", opacity = 0.9) {
  const inner = size * 0.24;
  return `<path d="M ${cx} ${cy - size} Q ${cx + inner} ${cy - inner} ${cx + size} ${cy} Q ${cx + inner} ${cy + inner} ${cx} ${cy + size} Q ${cx - inner} ${cy + inner} ${cx - size} ${cy} Q ${cx - inner} ${cy - inner} ${cx} ${cy - size} Z" fill="${color}" fill-opacity="${opacity}"/>`;
}

function buildEightPointStar(cx, cy, r, color = "#B58D36") {
  const r2 = r * 0.48;
  return `
    <g stroke="${color}" stroke-linecap="round">
      <line x1="${cx}" y1="${cy - r}" x2="${cx}" y2="${cy + r}" stroke-width="3.2"/>
      <line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke-width="3.2"/>
      <line x1="${cx - r2}" y1="${cy - r2}" x2="${cx + r2}" y2="${cy + r2}" stroke-width="2.4"/>
      <line x1="${cx + r2}" y1="${cy - r2}" x2="${cx - r2}" y2="${cy + r2}" stroke-width="2.4"/>
      <circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${color}" stroke="none"/>
    </g>
  `;
}

export function buildInWithTheNewAsset() {
  const stars = [
    [290, 145, 22],
    [410, 265, 14],
    [940, 290, 18],
    [820, 415, 12],
    [135, 620, 15],
    [245, 765, 20],
    [915, 710, 16],
    [160, 1020, 22],
    [525, 1140, 14],
    [625, 1295, 18],
  ]
    .map(([x, y, s]) => buildFourPointSparkle(x, y, s))
    .join("");

  const dots = [
    [350, 95, 3],
    [495, 130, 2.5],
    [880, 115, 3],
    [965, 195, 2.5],
    [315, 325, 3],
    [195, 515, 2.5],
    [855, 520, 3],
    [975, 620, 2.5],
    [120, 885, 3],
    [285, 935, 2.5],
    [430, 1045, 3],
    [195, 1245, 3.2],
    [360, 1335, 2.5],
    [540, 1365, 3],
    [710, 960, 2.5],
    [955, 920, 3],
  ]
    .map(
      ([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#EAD18C" fill-opacity="0.75"/>`,
    )
    .join("");

  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <defs>
        <radialGradient id="discoGlow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#F6E5AD"/>
          <stop offset="55%" stop-color="#D4AF4E"/>
          <stop offset="100%" stop-color="#6F541B"/>
        </radialGradient>
        <linearGradient id="champagneFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F5E19E"/>
          <stop offset="100%" stop-color="#C99F3F"/>
        </linearGradient>
      </defs>

      <rect width="1080" height="1440" fill="#101012"/>
      <rect x="28" y="28" width="1024" height="1384" fill="none" stroke="#C5A059" stroke-width="1.5" stroke-opacity="0.22"/>

      ${dots}
      ${stars}

      <!-- Top-left stylized hand holding hanging disco ball -->
      <g stroke="#E5DDD0" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 0 155 C 58 148, 125 130, 178 138 C 195 141, 206 154, 194 166 C 176 178, 145 170, 122 175 C 94 181, 52 195, 0 202"/>
        <path d="M 148 168 C 165 175, 176 184, 165 194 C 150 202, 125 192, 102 192"/>
        <line x1="176" y1="168" x2="176" y2="270" stroke="#D7B55C" stroke-width="2.4"/>
      </g>

      <!-- Disco ball -->
      <g transform="translate(176, 355)">
        <circle cx="0" cy="0" r="84" fill="url(#discoGlow)" stroke="#F6E7B6" stroke-width="2.5"/>
        <ellipse cx="0" cy="0" rx="84" ry="26" fill="none" stroke="#3B2E12" stroke-width="2" stroke-opacity="0.55"/>
        <ellipse cx="0" cy="0" rx="84" ry="56" fill="none" stroke="#3B2E12" stroke-width="2" stroke-opacity="0.5"/>
        <ellipse cx="0" cy="0" rx="32" ry="84" fill="none" stroke="#3B2E12" stroke-width="2" stroke-opacity="0.55"/>
        <ellipse cx="0" cy="0" rx="64" ry="84" fill="none" stroke="#3B2E12" stroke-width="2" stroke-opacity="0.45"/>
        <line x1="0" y1="-84" x2="0" y2="84" stroke="#3B2E12" stroke-width="2" stroke-opacity="0.5"/>
        <line x1="-84" y1="0" x2="84" y2="0" stroke="#3B2E12" stroke-width="2" stroke-opacity="0.5"/>
        ${buildFourPointSparkle(-55, -52, 22, "#FFF6D6", 0.95)}
        ${buildFourPointSparkle(62, 46, 18, "#FFF6D6", 0.9)}
      </g>

      <!-- Bottom-right stylized hand raising champagne coupe -->
      <g transform="translate(765, 1085)">
        <!-- Bubbles -->
        <circle cx="-12" cy="-78" r="4" fill="#F2DC96"/>
        <circle cx="14" cy="-102" r="5" fill="#F2DC96"/>
        <circle cx="2" cy="-130" r="3.5" fill="#F2DC96"/>
        ${buildFourPointSparkle(52, -92, 16, "#F3DF9B", 0.95)}

        <!-- Coupe bowl & liquid -->
        <path d="M -78 -36 C -76 28, -32 48, 0 50 C 32 48, 76 28, 78 -36 Z" fill="#18181B" stroke="#E8DFCF" stroke-width="3.2"/>
        <path d="M -64 -10 C -58 26, -24 41, 0 43 C 24 41, 58 26, 64 -10 Z" fill="url(#champagneFill)" fill-opacity="0.88"/>
        <ellipse cx="0" cy="-36" rx="78" ry="13" fill="none" stroke="#E8DFCF" stroke-width="3"/>
        <ellipse cx="0" cy="-10" rx="64" ry="10" fill="#F9E9B4" fill-opacity="0.45"/>

        <!-- Stem & base -->
        <line x1="0" y1="50" x2="0" y2="176" stroke="#E8DFCF" stroke-width="3.5"/>
        <ellipse cx="0" cy="182" rx="48" ry="11" fill="#18181B" stroke="#E8DFCF" stroke-width="3"/>

        <!-- Hand gripping stem -->
        <path d="M 315 245 C 210 210, 120 175, 52 132 C 26 116, 4 102, -16 112 C -26 118, -22 135, 2 142 C 28 149, 55 162, 74 176 L 315 320" fill="#101012" stroke="#E8DFCF" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M -12 86 C 12 82, 34 88, 36 100 C 36 112, 12 114, -10 108" fill="#101012" stroke="#E8DFCF" stroke-width="3" stroke-linecap="round"/>
        <path d="M -14 146 C 8 144, 28 150, 28 162 C 28 172, 8 173, -10 168" fill="#101012" stroke="#E8DFCF" stroke-width="3" stroke-linecap="round"/>
      </g>
    </svg>
  `);
}

function buildFireworkBurst(cx, cy, maxRadius, rayCount = 42) {
  const rays = [];
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (Math.PI * 2 * i) / rayCount + (i % 3) * 0.03;
    const len = maxRadius * (0.45 + ((i * 37) % 55) / 100);
    const x2 = cx + Math.cos(angle) * len;
    const y2 = cy + Math.sin(angle) * len + len * 0.14;
    const ctrlX = cx + Math.cos(angle) * (len * 0.55);
    const ctrlY = cy + Math.sin(angle) * (len * 0.45);
    const stroke = i % 3 === 0 ? "#F5E19E" : i % 2 === 0 ? "#D4AF4E" : "#B38B32";
    const width = i % 4 === 0 ? 3.2 : 2.1;
    rays.push(
      `<path d="M ${cx} ${cy} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-opacity="0.88"/>`,
    );
    rays.push(
      `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="${i % 3 === 0 ? 4.2 : 2.8}" fill="#F6E5B0" fill-opacity="0.9"/>`,
    );
  }
  return rays.join("");
}

export function buildGoldenSparksAsset() {
  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <defs>
        <radialGradient id="sparkGlow1" cx="15%" cy="68%" r="48%">
          <stop offset="0%" stop-color="#F7E4A6" stop-opacity="0.32"/>
          <stop offset="55%" stop-color="#C9A244" stop-opacity="0.08"/>
          <stop offset="100%" stop-color="#1B1B1D" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="sparkGlow2" cx="88%" cy="22%" r="45%">
          <stop offset="0%" stop-color="#F7E4A6" stop-opacity="0.28"/>
          <stop offset="60%" stop-color="#C9A244" stop-opacity="0.06"/>
          <stop offset="100%" stop-color="#1B1B1D" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="1080" height="1440" fill="#1C1C1E"/>
      <rect width="1080" height="1440" fill="url(#sparkGlow1)"/>
      <rect width="1080" height="1440" fill="url(#sparkGlow2)"/>

      <!-- Upper-right golden firework -->
      ${buildFireworkBurst(920, 290, 470, 48)}
      <!-- Main bottom-left golden firework -->
      ${buildFireworkBurst(155, 975, 560, 56)}
      <!-- Accent lower-center burst -->
      ${buildFireworkBurst(420, 1280, 240, 28)}

      <!-- Subtle border -->
      <rect x="24" y="24" width="1032" height="1392" fill="none" stroke="#D4AF4E" stroke-width="1.5" stroke-opacity="0.18"/>
    </svg>
  `);
}

export function buildGildedNightAsset() {
  const outerStars = [
    [135, 115, 22],
    [540, 82, 26],
    [930, 120, 20],
    [90, 385, 22],
    [995, 360, 24],
    [82, 745, 25],
    [992, 785, 22],
    [105, 1140, 22],
    [978, 1120, 24],
    [185, 1345, 20],
    [540, 1358, 28],
    [895, 1340, 22],
  ]
    .map(([x, y, r]) => buildEightPointStar(x, y, r, "#B38C34"))
    .join("");

  const confettiDots = [
    [255, 78, 7],
    [360, 125, 5],
    [715, 92, 6],
    [810, 135, 5],
    [65, 230, 6],
    [1015, 215, 6],
    [62, 540, 5],
    [1015, 575, 7],
    [75, 935, 6],
    [1005, 960, 5],
    [85, 1280, 6],
    [350, 1368, 6],
    [720, 1355, 6],
    [985, 1260, 7],
  ]
    .map(
      ([x, y, r], idx) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${idx % 2 === 0 ? "#C9A245" : "#403A31"}" fill-opacity="0.72"/>`,
    )
    .join("");

  return toSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440">
      <rect width="1080" height="1440" fill="#F6F1E5"/>

      ${confettiDots}
      ${outerStars}

      <!-- Architectural Arch Frame -->
      <path d="M 156 1236 L 156 530 A 384 384 0 0 1 924 530 L 924 1236 Z" fill="#272522"/>
      <path d="M 176 1216 L 176 532 A 364 364 0 0 1 904 532 L 904 1216 Z" fill="#F6F1E5" stroke="#C59D41" stroke-width="5"/>
      <path d="M 196 1196 L 196 534 A 344 344 0 0 1 884 534 L 884 1196 Z" fill="none" stroke="#272522" stroke-width="2.5" stroke-opacity="0.7"/>
    </svg>
  `);
}

export const NEW_YEAR_INVITATION_TEMPLATES = [
  {
    id: "holiday-04",
    category: "holiday",
    slotNumber: "04",
    isBuiltIn: true,
    price: 149,
    title: "In With the New",
    editionLabel: "Trending • New Year's Eve",
    description:
      "Midnight obsidian card featuring a hanging gold disco ball, star constellations, and a raised champagne coupe paired with an ivory gold-foil envelope.",
    tags: ["Trending", "New Year's Eve", "Disco & Champagne"],
    defaultEnvelopeId: "ivoryGold",
    defaultSealText: "NYE",
    themeColor: "#101012",
    accentColor: "#E5C576",
    sealColor: "#C5A059",
    assetUrl: buildInWithTheNewAsset(),
    textZones: [
      {
        id: "topNote",
        label: "Top Invitation Line",
        value: "PLEASE JOIN US AT THE\nSTROKE OF MIDNIGHT\nTO RING IN ANOTHER YEAR",
        x: 61,
        y: 16,
        maxWidth: 56,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10,
        uppercase: true,
        color: "#EAE4D7",
        align: "center",
      },
      {
        id: "headlineTop",
        label: "Upper Headline",
        value: "OUT WITH\nTHE OLD",
        x: 50,
        y: 39,
        maxWidth: 76,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 31px Georgia, serif",
        fontSize: 31,
        uppercase: true,
        color: "#E5C576",
        align: "center",
      },
      {
        id: "scriptAnd",
        label: "Connector Script",
        value: "and",
        x: 50,
        y: 50,
        maxWidth: 40,
        fontFamily: "'Caveat', cursive",
        canvasFont: "italic 24px Georgia, serif",
        fontSize: 24,
        uppercase: false,
        color: "#F7F3EA",
        align: "center",
      },
      {
        id: "headlineBottom",
        label: "Lower Headline",
        value: "IN WITH THE\nNEW YEAR",
        x: 50,
        y: 61,
        maxWidth: 76,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 31px Georgia, serif",
        fontSize: 31,
        uppercase: true,
        color: "#E5C576",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "NEW YEAR'S EVE\nAT 9 P.M.",
        x: 34,
        y: 80,
        maxWidth: 48,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#EAE4D7",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue",
        value: "HYDE MANOR",
        x: 34,
        y: 86.5,
        maxWidth: 48,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#E5C576",
        align: "center",
      },
    ],
  },
  {
    id: "holiday-05",
    category: "holiday",
    slotNumber: "05",
    isBuiltIn: true,
    price: 179,
    title: "Golden Sparks",
    editionLabel: "Trending • Fireworks Suite",
    description:
      "Cascading gold-foil firework bursts over matte charcoal cardstock, presented in a black envelope lined with brushed gold.",
    tags: ["Trending", "New Year's Eve", "Gold Fireworks"],
    defaultEnvelopeId: "noirGold",
    defaultSealText: "2027",
    themeColor: "#1C1C1E",
    accentColor: "#E7C878",
    sealColor: "#C5A059",
    assetUrl: buildGoldenSparksAsset(),
    textZones: [
      {
        id: "eyebrow",
        label: "Intro Line",
        value: "join us as we",
        x: 28,
        y: 13.5,
        maxWidth: 42,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "italic 16px Georgia, serif",
        fontSize: 16,
        uppercase: false,
        color: "#F3EFE6",
        align: "center",
      },
      {
        id: "title",
        label: "Main Headline",
        value: "RING\nIN THE\nNEW YEAR",
        x: 28,
        y: 26,
        maxWidth: 42,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 28px Georgia, serif",
        fontSize: 28,
        uppercase: true,
        color: "#E7C878",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "THURSDAY,\nDECEMBER 31ST\nAT 9 P.M.",
        x: 74,
        y: 78.5,
        maxWidth: 42,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#EAE4D7",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue",
        value: "OUR PLACE",
        x: 74,
        y: 87.5,
        maxWidth: 42,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 11px 'Plus Jakarta Sans', sans-serif",
        fontSize: 11,
        uppercase: true,
        color: "#E7C878",
        align: "center",
      },
    ],
  },
  {
    id: "holiday-06",
    category: "holiday",
    slotNumber: "06",
    isBuiltIn: true,
    price: 179,
    title: "Gilded Night",
    editionLabel: "Trending • Arch Edition",
    description:
      "Warm ivory cotton stationery dotted with eight-point gold starbursts around an architectural noir & gold arch frame.",
    tags: ["Trending", "New Year's Eve", "Arch Frame"],
    defaultEnvelopeId: "noirGold",
    defaultSealText: "NYE",
    themeColor: "#272522",
    accentColor: "#C59D41",
    sealColor: "#272522",
    assetUrl: buildGildedNightAsset(),
    textZones: [
      {
        id: "eyebrow",
        label: "Overline",
        value: "JOIN US AS WE",
        x: 50,
        y: 30,
        maxWidth: 56,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10,
        uppercase: true,
        color: "#272522",
        align: "center",
      },
      {
        id: "title",
        label: "Main Headline",
        value: "CHEERS TO\nA NEW YEAR",
        x: 50,
        y: 41.5,
        maxWidth: 60,
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        canvasFont: "700 28px Georgia, serif",
        fontSize: 28,
        uppercase: true,
        color: "#272522",
        align: "center",
      },
      {
        id: "hostNote",
        label: "Party Note",
        value: "WITH US AT OUR ANNUAL\nNEW YEAR'S EVE BASH",
        x: 50,
        y: 54.5,
        maxWidth: 58,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#4A453D",
        align: "center",
      },
      {
        id: "dateTime",
        label: "Date & Time",
        value: "THURSDAY, DECEMBER 31ST\nAT 9 P.M.",
        x: 50,
        y: 66.5,
        maxWidth: 58,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "600 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#272522",
        align: "center",
      },
      {
        id: "venue",
        label: "Venue",
        value: "THE FERRANTES RESIDENCE",
        x: 50,
        y: 75.5,
        maxWidth: 58,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "700 10.5px 'Plus Jakarta Sans', sans-serif",
        fontSize: 10.5,
        uppercase: true,
        color: "#8E6D23",
        align: "center",
      },
    ],
  },
];
