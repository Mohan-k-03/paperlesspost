import { useMemo, useState } from "react";
import { Heart, SlidersHorizontal, X } from "lucide-react";
import { GreetingCardEditor } from "./adult_bday.jsx";

const OCCASIONS = [
  "Congratulations",
  "Sympathy",
  "Good luck",
  "Love cards",
  "Thinking of you",
  "Just because",
  "Get well",
  "Encouragement",
  "Pet sympathy",
  "Christmas cards",
  "Holiday cards",
  "New Year cards",
  "Thanksgiving",
];

const GREETING_CARDS = [
  {
    id: "always-love",
    title: "Love You, Always",
    designer: "Noel & Co.",
    occasion: "Love cards",
    color: "Red",
    shape: "Portrait",
    photo: false,
    art: "always",
    backdrop: "#F5E9E4",
    envelope: "#A83431",
  },
  {
    id: "little-hearts",
    title: "A Little More Love",
    designer: "Noel & Co.",
    occasion: "Love cards",
    color: "Pink",
    shape: "Portrait",
    photo: false,
    art: "hearts",
    backdrop: "#F8E2E6",
    envelope: "#E7A8B0",
  },
  {
    id: "written-stars",
    title: "Written in the Stars",
    designer: "Studio North",
    occasion: "Love cards",
    color: "Blue",
    shape: "Portrait",
    photo: false,
    art: "stars",
    backdrop: "#E8E7F0",
    envelope: "#332344",
  },
  {
    id: "wildflower-note",
    title: "A Note for You",
    designer: "Noel & Co.",
    occasion: "Thinking of you",
    color: "Green",
    shape: "Portrait",
    photo: false,
    art: "flowers",
    backdrop: "#EBEFE5",
    envelope: "#657A55",
  },
  {
    id: "bright-days",
    title: "Bright Days Ahead",
    designer: "Paper Garden",
    occasion: "Encouragement",
    color: "Yellow",
    shape: "Portrait",
    photo: false,
    art: "sun",
    backdrop: "#F5EBD3",
    envelope: "#C89B3C",
  },
  {
    id: "better-together",
    title: "Better Together",
    designer: "Noel & Co.",
    occasion: "Love cards",
    color: "Blue",
    shape: "Landscape",
    photo: false,
    art: "together",
    backdrop: "#E4ECEB",
    envelope: "#527B7B",
  },
  {
    id: "you-got-this",
    title: "You've Got This",
    designer: "Studio North",
    occasion: "Good luck",
    color: "Pink",
    shape: "Portrait",
    photo: false,
    art: "type",
    backdrop: "#F3E4E5",
    envelope: "#B45B68",
  },
  {
    id: "thinking-of-you",
    title: "Thinking of You",
    designer: "Paper Garden",
    occasion: "Sympathy",
    color: "Green",
    shape: "Portrait",
    photo: false,
    art: "branch",
    backdrop: "#EAEBE4",
    envelope: "#747A62",
  },
  {
    id: "happy-news",
    title: "The Best Is Yet to Come",
    designer: "Noel & Co.",
    occasion: "Congratulations",
    color: "Yellow",
    shape: "Portrait",
    photo: false,
    art: "confetti",
    backdrop: "#F2E6D5",
    envelope: "#B9854D",
  },
  {
    id: "feel-better",
    title: "Sending Sunshine",
    designer: "Paper Garden",
    occasion: "Get well",
    color: "Yellow",
    shape: "Portrait",
    photo: true,
    art: "photo",
    backdrop: "#E7EEE9",
    envelope: "#74927E",
  },
  {
    id: "paw-print",
    title: "Paws and a Hug",
    designer: "Studio North",
    occasion: "Pet sympathy",
    color: "Blue",
    shape: "Portrait",
    photo: false,
    art: "paw",
    backdrop: "#E8E9E8",
    envelope: "#687C8A",
  },
  {
    id: "just-because",
    title: "Just Because",
    designer: "Noel & Co.",
    occasion: "Just because",
    color: "Red",
    shape: "Portrait",
    photo: false,
    art: "flower-heart",
    backdrop: "#F4E8DE",
    envelope: "#B35448",
  },
  {
    id: "merry-little-moments",
    title: "Merry Little Moments",
    designer: "Noel & Co.",
    occasion: "Christmas cards",
    color: "Green",
    shape: "Portrait",
    photo: false,
    art: "evergreen",
    backdrop: "#E8ECE5",
    envelope: "#536C57",
  },
  {
    id: "evergreen-wishes",
    title: "Evergreen Wishes",
    designer: "Paper Garden",
    occasion: "Christmas cards",
    color: "Red",
    shape: "Portrait",
    photo: true,
    art: "photo",
    backdrop: "#EEE8E2",
    envelope: "#A44B46",
  },
  {
    id: "winter-wishes",
    title: "Warm Winter Wishes",
    designer: "Paper Garden",
    occasion: "Holiday cards",
    color: "Blue",
    shape: "Portrait",
    photo: false,
    art: "winter",
    backdrop: "#E6EBF0",
    envelope: "#667D91",
  },
  {
    id: "peaceful-season",
    title: "Peaceful Season",
    designer: "Noel & Co.",
    occasion: "Holiday cards",
    color: "Green",
    shape: "Portrait",
    photo: false,
    art: "flowers",
    backdrop: "#E7E9E1",
    envelope: "#75816A",
  },
  {
    id: "midnight-toast",
    title: "A Bright New Year",
    designer: "Studio North",
    occasion: "New Year cards",
    color: "Blue",
    shape: "Portrait",
    photo: false,
    art: "midnight",
    backdrop: "#E9E7ED",
    envelope: "#463650",
  },
  {
    id: "midnight-moments",
    title: "Here's to New Beginnings",
    designer: "Noel & Co.",
    occasion: "New Year cards",
    color: "Yellow",
    shape: "Landscape",
    photo: false,
    art: "midnight",
    backdrop: "#E8E5EC",
    envelope: "#453B50",
  },
  {
    id: "grateful-note",
    title: "So Much to Be Thankful For",
    designer: "Noel & Co.",
    occasion: "Thanksgiving",
    color: "Yellow",
    shape: "Portrait",
    photo: false,
    art: "gratitude",
    backdrop: "#F0E8DA",
    envelope: "#9E6B43",
  },
  {
    id: "gather-with-gratitude",
    title: "Gather with Gratitude",
    designer: "Paper Garden",
    occasion: "Thanksgiving",
    color: "Green",
    shape: "Portrait",
    photo: false,
    art: "branch",
    backdrop: "#EFE9DE",
    envelope: "#97744C",
  },
];

const ARTWORK = {
  always: (
    <>
      <path d="M56 77c-20-17-2-36 11-17 13-19 31 0 11 17L67 88z" fill="#D94446" />
      <path d="M22 44c17 4 25 13 27 26M112 44c-17 4-25 13-27 26" fill="none" stroke="#262321" strokeWidth="2.5" strokeLinecap="round" />
      <text x="67" y="106" textAnchor="middle" className="greeting-art-serif">LOVE YOU</text>
      <text x="67" y="118" textAnchor="middle" className="greeting-art-small">ALWAYS &amp; FOREVER</text>
    </>
  ),
  hearts: (
    <>
      {[
        [24, 28, 8],
        [52, 23, 12],
        [91, 29, 10],
        [111, 48, 7],
        [29, 66, 11],
        [71, 48, 13],
        [49, 88, 10],
        [96, 83, 12],
        [25, 112, 7],
        [77, 116, 8],
        [111, 105, 9],
      ].map(([x, y, size], index) => (
        <text key={index} x={x} y={y} fill={index % 2 ? "#E65D67" : "#F2A0A3"} fontSize={size * 2}>♥</text>
      ))}
      <text x="67" y="72" textAnchor="middle" className="greeting-art-serif">I ♥ YOU</text>
    </>
  ),
  stars: (
    <>
      {Array.from({ length: 28 }, (_, i) => (
        <circle key={i} cx={(i * 37 + 13) % 120 + 7} cy={(i * 29 + 11) % 122 + 8} r={i % 5 === 0 ? 1.8 : 1} fill={i % 3 === 0 ? "#E9C777" : "#FFF8E9"} opacity=".8" />
      ))}
      <text x="67" y="61" textAnchor="middle" className="greeting-art-small greeting-art-light">YOU AND ME</text>
      <text x="67" y="79" textAnchor="middle" className="greeting-art-serif greeting-art-light">Written</text>
      <text x="67" y="94" textAnchor="middle" className="greeting-art-serif greeting-art-light">in the stars</text>
    </>
  ),
  flowers: (
    <>
      {[25, 48, 90, 111].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 31 : 42})`}>
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <ellipse key={angle} cx="0" cy="-6" rx="3.5" ry="6" transform={`rotate(${angle})`} fill={i % 2 ? "#D8928E" : "#E8B96E"} />
          ))}
          <circle r="3" fill="#9E724C" />
        </g>
      ))}
      <path d="M22 99c18-18 25-2 42-16 13-10 21-4 48-18M67 83c-4-13-12-15-20-16m20 16c7-13 15-15 24-16" fill="none" stroke="#667B57" strokeWidth="2" />
      <text x="67" y="113" textAnchor="middle" className="greeting-art-serif">A note for you</text>
    </>
  ),
  sun: (
    <>
      <circle cx="67" cy="50" r="20" fill="#E9B95E" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M67 19v-8" stroke="#C78643" strokeWidth="2" strokeLinecap="round" transform={`rotate(${i * 30} 67 50)`} />
      ))}
      <path d="M25 86c14-8 26-8 42 0s28 8 42 0M25 96c14-8 26-8 42 0s28 8 42 0" fill="none" stroke="#8D9A69" strokeWidth="2" />
      <text x="67" y="113" textAnchor="middle" className="greeting-art-serif">Brighter days</text>
    </>
  ),
  together: (
    <>
      <path d="M39 59c3-16 24-17 28-2 4-15 25-14 28 2 2 12-17 25-28 34-11-9-30-22-28-34z" fill="#D78E8B" />
      <path d="M31 104c12-10 24-10 36 0s24 10 36 0" fill="none" stroke="#6B8980" strokeWidth="2" />
      <text x="67" y="44" textAnchor="middle" className="greeting-art-small">SIDE BY SIDE</text>
      <text x="67" y="120" textAnchor="middle" className="greeting-art-serif">Better together</text>
    </>
  ),
  type: (
    <>
      <path d="M20 33h94M20 103h94" stroke="#DDAA9D" strokeWidth="1" />
      <text x="67" y="58" textAnchor="middle" className="greeting-art-serif">YOU'VE</text>
      <text x="67" y="78" textAnchor="middle" className="greeting-art-serif">GOT THIS</text>
      <path d="M55 89l8 7 15-16" fill="none" stroke="#657E67" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  branch: (
    <>
      <path d="M66 109c2-20 1-42-9-65m10 51c5-18 17-28 31-37M63 81c-11-13-20-18-32-21" fill="none" stroke="#667B57" strokeWidth="2" strokeLinecap="round" />
      {[
        [52, 43],
        [93, 56],
        [36, 60],
        [78, 71],
        [58, 88],
      ].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="8" ry="4" transform={`rotate(-35 ${x} ${y})`} fill="#9BA985" />
      ))}
      <text x="67" y="121" textAnchor="middle" className="greeting-art-serif">With care</text>
    </>
  ),
  confetti: (
    <>
      {Array.from({ length: 22 }, (_, i) => (
        <rect key={i} x={(i * 31 + 14) % 116 + 8} y={(i * 23 + 9) % 110 + 8} width="3" height="8" rx="1" fill={["#C86D58", "#D5A94F", "#72836B"][i % 3]} transform={`rotate(${i * 21} ${(i * 31 + 14) % 116 + 8} ${(i * 23 + 9) % 110 + 8})`} />
      ))}
      <text x="67" y="61" textAnchor="middle" className="greeting-art-small">A REASON TO CELEBRATE</text>
      <text x="67" y="81" textAnchor="middle" className="greeting-art-serif">Hooray!</text>
    </>
  ),
  photo: (
    <>
      <rect x="22" y="22" width="90" height="64" rx="2" fill="#DDE5D8" />
      <circle cx="87" cy="42" r="10" fill="#E6C57C" />
      <path d="M22 78l27-25 17 18 15-15 31 30H22z" fill="#9BAF91" />
      <text x="67" y="106" textAnchor="middle" className="greeting-art-serif">Sending sunshine</text>
      <text x="67" y="119" textAnchor="middle" className="greeting-art-small">AND A HUG</text>
    </>
  ),
  paw: (
    <>
      <circle cx="47" cy="48" r="7" fill="#8297A0" />
      <circle cx="65" cy="40" r="7" fill="#8297A0" />
      <circle cx="84" cy="43" r="7" fill="#8297A0" />
      <circle cx="99" cy="55" r="7" fill="#8297A0" />
      <path d="M47 72c0-11 10-19 21-19s22 8 22 19c0 12-12 14-22 14S47 84 47 72z" fill="#8297A0" />
      <text x="67" y="111" textAnchor="middle" className="greeting-art-serif">Paws and a hug</text>
    </>
  ),
  "flower-heart": (
    <>
      <path d="M56 64c-14-12-1-26 10-13 11-13 24 1 10 13l-10 9z" fill="#C76558" />
      <path d="M67 72c-2 12-9 17-19 23m19-23c2 12 9 17 19 23" fill="none" stroke="#718166" strokeWidth="2" />
      <circle cx="44" cy="96" r="7" fill="#DFAE71" />
      <circle cx="90" cy="96" r="7" fill="#DFAE71" />
      <text x="67" y="118" textAnchor="middle" className="greeting-art-serif">Just because</text>
    </>
  ),
  evergreen: (
    <>
      <path d="M67 24 48 48h11L43 70h16L40 92h54L75 70h16L75 48h11z" fill="#6F8A70" />
      <path d="M63 92h8v13h-8z" fill="#9A704F" />
      <circle cx="55" cy="61" r="2" fill="#C76558" />
      <circle cx="77" cy="79" r="2" fill="#D9B55D" />
      <text x="67" y="119" textAnchor="middle" className="greeting-art-serif">Merry &amp; bright</text>
    </>
  ),
  winter: (
    <>
      {[0, 60, 120].map((angle) => (
        <g key={angle} transform={`rotate(${angle} 67 52)`} stroke="#7390A1" strokeWidth="1.5" strokeLinecap="round">
          <path d="M67 28v48M55 38l12 12 12-12M55 66l12-12 12 12" />
        </g>
      ))}
      <text x="67" y="103" textAnchor="middle" className="greeting-art-serif">Warm wishes</text>
      <text x="67" y="116" textAnchor="middle" className="greeting-art-small">THIS WINTER</text>
    </>
  ),
  midnight: (
    <>
      <circle cx="67" cy="52" r="24" fill="#E8C779" opacity=".85" />
      <path d="M34 70 48 47l9 13 10-20 11 19 8-9 16 22z" fill="#4B465D" />
      {[24, 39, 93, 109].map((x, i) => <path key={x} d={`M${x} 30v8m-4-4h8`} stroke="#B798CB" strokeWidth="1.5" />)}
      <text x="67" y="102" textAnchor="middle" className="greeting-art-serif">A bright new year</text>
      <text x="67" y="115" textAnchor="middle" className="greeting-art-small">CHEERS TO WHAT'S NEXT</text>
    </>
  ),
  gratitude: (
    <>
      <path d="M67 88c-17-12-31-26-22-39 7-10 19-4 22 5 4-9 16-15 23-5 9 13-5 27-23 39z" fill="#C87C52" />
      <path d="M67 91c-3-18 2-31 13-43M65 76c-8-7-13-9-21-9m25 12c8-7 13-9 21-9" fill="none" stroke="#667B57" strokeWidth="2" />
      <text x="67" y="111" textAnchor="middle" className="greeting-art-serif">Grateful for you</text>
    </>
  ),
};

function CardArtwork({ card }) {
  return (
    <div
      className={`greeting-art greeting-art-${card.art}`}
      style={{ backgroundColor: card.art === "stars" ? "#262033" : "#FFFDF8" }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 134 134" role="presentation">
        <style>{`
          .greeting-art-serif { font: 9px Georgia, serif; fill: #342B28; }
          .greeting-art-small { font: 4px Arial, sans-serif; letter-spacing: 1px; fill: #77685D; }
          .greeting-art-light { fill: #F7EEDC; }
        `}</style>
        {ARTWORK[card.art]}
      </svg>
    </div>
  );
}

function GreetingCardIllustration({ card }) {
  const isLandscape = card.shape === "Landscape";
  return (
    <div
      className={`greeting-product-image${isLandscape ? " is-landscape" : ""}`}
      style={{ "--card-backdrop": card.backdrop, "--envelope-color": card.envelope }}
    >
      <div className="greeting-envelope" aria-hidden="true" />
      <div className="greeting-paper">
        <CardArtwork card={card} />
      </div>
      <span className="greeting-format-label">{isLandscape ? "Folded card" : "Flat card"}</span>
    </div>
  );
}

function createGreetingEditorTemplate(card) {
  const ink = card.art === "stars" || card.art === "midnight" ? "#F7EEDC" : "#342B28";
  const ornaments = {
    always: `<path d="M470 430c-105-92-10-190 50-92 60-98 155 0 50 92l-50 52z" fill="#D94446"/><path d="M330 390c65 12 103 49 116 97m304-97c-65 12-103 49-116 97" fill="none" stroke="#262321" stroke-width="14" stroke-linecap="round"/>`,
    hearts: `<g fill="#E65D67"><path d="M238 250c-58-52-5-105 27-51 33-54 86 0 28 51l-28 30z"/><path d="M732 280c-58-52-5-105 27-51 33-54 86 0 28 51l-28 30z"/><path d="M433 450c-70-62-6-127 33-62 40-65 104 0 34 62l-34 34z"/><path d="M680 515c-52-46-5-95 25-46 29-49 77 0 25 46l-25 25z"/></g>`,
    stars: `<g fill="#E9C777">${Array.from({ length: 16 }, (_, i) => `<circle cx="${160 + ((i * 173) % 760)}" cy="${180 + ((i * 137) % 480)}" r="${i % 4 === 0 ? 13 : 7}"/>`).join("")}</g><path d="M540 245v74m-37-37h74m-52-26 52 52m0-52-52 52" stroke="#F7EEDC" stroke-width="8" stroke-linecap="round"/>`,
    flowers: `<g fill="#D8928E"><circle cx="360" cy="340" r="44"/><circle cx="720" cy="320" r="42"/><circle cx="540" cy="460" r="50"/></g><g fill="#E8B96E"><circle cx="360" cy="340" r="16"/><circle cx="720" cy="320" r="15"/><circle cx="540" cy="460" r="18"/></g><path d="M540 510c-20 90-18 126 0 175m-3-99c-50-62-86-57-126-65m132 74c44-61 80-69 126-74" fill="none" stroke="#667B57" stroke-width="12" stroke-linecap="round"/>`,
    sun: `<circle cx="540" cy="390" r="120" fill="#E9B95E"/><g stroke="#C78643" stroke-width="12" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M540 210v-56" transform="rotate(${i * 30} 540 390)"/>`).join("")}</g><path d="M310 540c80-46 150-46 230 0s150 46 230 0" fill="none" stroke="#8D9A69" stroke-width="12"/>`,
    together: `<path d="M440 385c-70-60-5-126 35-61 40-65 105 0 35 61l-35 33z" fill="#D78E8B"/><path d="M340 510c65-55 130-55 195 0s130 55 195 0" fill="none" stroke="#6B8980" stroke-width="12"/>`,
    type: `<path d="M290 290h500M290 600h500" stroke="#DDAA9D" stroke-width="5"/><path d="m460 485 55 54 115-130" fill="none" stroke="#657E67" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`,
    branch: `<path d="M540 570c10-145 5-245-60-365m55 280c42-128 118-192 226-233M530 400c-76-88-144-120-235-127" fill="none" stroke="#667B57" stroke-width="14" stroke-linecap="round"/><g fill="#9BA985"><ellipse cx="474" cy="250" rx="74" ry="35" transform="rotate(35 474 250)"/><ellipse cx="745" cy="293" rx="74" ry="35" transform="rotate(-32 745 293)"/><ellipse cx="350" cy="280" rx="72" ry="34" transform="rotate(20 350 280)"/></g>`,
    confetti: `<g fill="#C86D58">${Array.from({ length: 20 }, (_, i) => `<rect x="${160 + ((i * 137) % 760)}" y="${150 + ((i * 113) % 440)}" width="18" height="52" rx="8" transform="rotate(${i * 23} ${169 + ((i * 137) % 760)} ${176 + ((i * 113) % 440)})"/>`).join("")}</g>`,
    photo: `<rect x="230" y="220" width="620" height="460" rx="18" fill="#E4E9DE" stroke="#B7C2AE" stroke-width="7"/><circle cx="690" cy="345" r="76" fill="#E6C57C"/><path d="m230 610 170-180 130 140 116-120 204 230H230z" fill="#9BAF91"/>`,
    paw: `<g fill="#8297A0"><circle cx="405" cy="330" r="53"/><circle cx="535" cy="285" r="53"/><circle cx="665" cy="300" r="53"/><circle cx="780" cy="370" r="53"/><path d="M365 520c0-95 76-166 175-166s175 71 175 166c0 100-97 126-175 126S365 620 365 520z"/></g>`,
    "flower-heart": `<path d="M466 430c-83-72-8-148 39-73 47-75 122 1 39 73l-39 38z" fill="#C76558"/><path d="M540 470c-10 85-54 137-138 177m143-177c10 85 54 137 138 177" fill="none" stroke="#718166" stroke-width="13"/><circle cx="384" cy="650" r="42" fill="#DFAE71"/><circle cx="696" cy="650" r="42" fill="#DFAE71"/>`,
    evergreen: `<path d="m540 185-145 195h85L350 540h125L320 705h440L605 540h125L600 380h85z" fill="#6F8A70"/><path d="M510 705h60v94h-60z" fill="#9A704F"/><circle cx="455" cy="470" r="17" fill="#C76558"/><circle cx="625" cy="610" r="17" fill="#D9B55D"/>`,
    winter: `<g stroke="#7390A1" stroke-width="13" stroke-linecap="round"><path d="M540 220v400m-105-295 105 105 105-105m-210 225 105-105 105 105"/><path d="M365 300 715 540m-350 0 350-240"/></g>`,
    midnight: `<circle cx="540" cy="390" r="180" fill="#E8C779" opacity=".85"/><path d="m280 600 115-190 80 110 75-170 86 160 60-75 112 165z" fill="#4B465D"/>`,
    gratitude: `<path d="M540 510c-140-100-55-225 0-122 55-103 140 22 0 122z" fill="#C87C52"/><path d="M540 520c-12-125 24-220 102-290M530 445c-57-52-97-62-157-68m183 105c58-54 101-64 159-69" fill="none" stroke="#667B57" stroke-width="13"/>`,
  };
  const artwork = ornaments[card.art] || ornaments.always;
  const background = card.art === "stars" || card.art === "midnight" ? "#262033" : "#FFFDF8";
  const photoSlot = card.photo
    ? {
        x: 50,
        y: 36,
        width: 62,
        height: 33,
        shape: "rounded",
        bwFilter: false,
      }
    : null;
  const assetSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440" viewBox="0 0 1080 1440"><rect width="1080" height="1440" fill="${background}"/><rect x="65" y="65" width="950" height="1310" rx="14" fill="none" stroke="${card.envelope}" stroke-opacity=".28" stroke-width="4"/><rect x="91" y="91" width="898" height="1258" rx="8" fill="none" stroke="${card.envelope}" stroke-opacity=".13" stroke-width="2"/>${artwork}<text x="540" y="1320" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="24" letter-spacing="8">NOEL &amp; CO.</text></svg>`;
  const assetUrl = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(assetSvg)}`;
  const textColor = ink;

  return {
    id: `holiday-custom-${card.id}-${Date.now()}`,
    category: "holiday",
    slotNumber: "",
    isBuiltIn: true,
    isCustomAssetDraft: false,
    price: 0,
    title: card.title,
    editionLabel: "Greeting Card",
    description: `Editable greeting card for ${card.occasion.toLowerCase()}.`,
    tags: ["Greeting Card", card.occasion, "1080×1440 PNG"],
    defaultEnvelopeId: card.envelope === "#A83431" ? "crimson" : "pine",
    defaultSealText: "♥",
    assetUrl,
    rightsConfirmed: true,
    textZones: [
      {
        id: "headline",
        label: "Greeting",
        value: card.title,
        x: 50,
        y: photoSlot ? 71 : 66,
        maxWidth: 82,
        fontFamily: "Georgia, serif",
        canvasFont: "600 42px Georgia, serif",
        fontSize: 42,
        color: textColor,
        align: "center",
      },
      {
        id: "message",
        label: "Personal message",
        value: "Wishing you a day filled with little joys.",
        x: 50,
        y: photoSlot ? 78 : 74,
        maxWidth: 80,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        canvasFont: "500 22px 'Plus Jakarta Sans', sans-serif",
        fontSize: 22,
        color: textColor,
        align: "center",
      },
      {
        id: "signoff",
        label: "Sign-off",
        value: "With love",
        x: 50,
        y: 84,
        maxWidth: 75,
        fontFamily: "Georgia, serif",
        canvasFont: "italic 24px Georgia, serif",
        fontSize: 24,
        color: card.envelope,
        align: "center",
      },
    ],
    photoSlot,
    themeColor: "#1B3B2B",
    accentColor: "#C5A059",
    sealColor: "#8B2635",
    videoSrc: "",
  };
}

function GreetingFilters({ occasion, setOccasion, color, setColor, shape, setShape, photo, setPhoto, designer, setDesigner, price, setPrice }) {
  return (
    <aside className="greeting-filter-panel" aria-label="Filter greeting cards">
      <div className="greeting-filter-title">
        <SlidersHorizontal size={15} aria-hidden="true" />
        <span>Filters</span>
      </div>

      <div className="greeting-occasion-list">
        <h2>Everyday cards</h2>
        <button
          type="button"
          className={!occasion ? "is-active" : ""}
          onClick={() => setOccasion("")}
        >
          All everyday cards
        </button>
        {OCCASIONS.map((item) => (
          <button
            type="button"
            className={occasion === item ? "is-active" : ""}
            key={item}
            onClick={() => setOccasion(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <details className="greeting-filter-group">
        <summary>Color</summary>
        <div className="greeting-filter-options">
          <button type="button" className={!color ? "is-active" : ""} onClick={() => setColor("")}>Any color</button>
          {["Red", "Pink", "Blue", "Green", "Yellow"].map((item) => (
            <button type="button" className={color === item ? "is-active" : ""} key={item} onClick={() => setColor(color === item ? "" : item)}>
              <span className={`greeting-color-dot color-${item.toLowerCase()}`} />
              {item}
            </button>
          ))}
        </div>
      </details>

      <details className="greeting-filter-group">
        <summary>Photo count</summary>
        <div className="greeting-filter-options">
          {[["Any", ""], ["No photo", "no"], ["Includes photo", "yes"]].map(([label, value]) => (
            <button type="button" className={photo === value ? "is-active" : ""} key={label} onClick={() => setPhoto(value)}>{label}</button>
          ))}
        </div>
      </details>

      <details className="greeting-filter-group">
        <summary>Price</summary>
        <div className="greeting-filter-options">
          {[["Any price", ""], ["Under $5", "under"], ["$5 and up", "over"]].map(([label, value]) => (
            <button type="button" className={price === value ? "is-active" : ""} key={label} onClick={() => setPrice(value)}>{label}</button>
          ))}
        </div>
      </details>

      <details className="greeting-filter-group">
        <summary>Designer</summary>
        <div className="greeting-filter-options">
          {["All designers", ...new Set(GREETING_CARDS.map((card) => card.designer))].map((item) => (
            <button type="button" className={(item === "All designers" ? !designer : designer === item) ? "is-active" : ""} key={item} onClick={() => setDesigner(item === "All designers" || designer === item ? "" : item)}>{item}</button>
          ))}
        </div>
      </details>

      <details className="greeting-filter-group">
        <summary>Card shape</summary>
        <div className="greeting-filter-options">
          {["Any shape", "Portrait", "Landscape"].map((item) => (
            <button type="button" className={(item === "Any shape" ? !shape : shape === item) ? "is-active" : ""} key={item} onClick={() => setShape(item === "Any shape" || shape === item ? "" : item)}>{item}</button>
          ))}
        </div>
      </details>
    </aside>
  );
}

export default function GreetingCardsPage({
  category,
  collection,
  onBack,
  user,
  onRequireLogin,
  onSaveTemplateDesign,
}) {
  const initialOccasionByCategory = {
    Thanksgiving: "Thanksgiving",
    "Christmas Card": "Christmas cards",
    "Holiday Card": "Holiday cards",
    "New Year Card": "New Year cards",
    "Love Cards": "Love cards",
  };
  const initialOccasion = initialOccasionByCategory[category] || "";
  const [occasion, setOccasion] = useState(initialOccasion);
  const [color, setColor] = useState("");
  const [shape, setShape] = useState("");
  const [photo, setPhoto] = useState("");
  const [designer, setDesigner] = useState("");
  const [price, setPrice] = useState("");
  const [sort, setSort] = useState("featured");
  const [favorites, setFavorites] = useState([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [previewCard, setPreviewCard] = useState(null);
  const [editingTemplate, setEditingTemplate] = useState(null);

  const cards = useMemo(() => {
    const filtered = GREETING_CARDS.filter((card) => {
      if (occasion && card.occasion !== occasion) return false;
      if (color && card.color !== color) return false;
      if (shape && card.shape !== shape) return false;
      if (photo === "yes" && !card.photo) return false;
      if (photo === "no" && card.photo) return false;
      if (designer && card.designer !== designer) return false;
      const cardPrice = card.price ?? (card.photo ? 5.99 : 3.99);
      if (price === "under" && cardPrice >= 5) return false;
      if (price === "over" && cardPrice < 5) return false;
      if (showFavorites && !favorites.includes(card.id)) return false;
      return true;
    });

    if (sort === "title") filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "designer") filtered.sort((a, b) => a.designer.localeCompare(b.designer));
    return filtered;
  }, [occasion, color, shape, photo, designer, price, showFavorites, favorites, sort]);

  const clearFilters = () => {
    setOccasion("");
    setColor("");
    setShape("");
    setPhoto("");
    setDesigner("");
    setPrice("");
    setShowFavorites(false);
    setSort("featured");
  };

  return (
    <>
      {!editingTemplate && (
        <main className="greeting-page">
      <style>{`
        .greeting-page { min-height: 100vh; padding: 18px 24px 64px; background: #fff; color: #24211f; font-family: "Plus Jakarta Sans", Arial, sans-serif; }
        .greeting-page * { box-sizing: border-box; }
        .greeting-page .greeting-back { border: 0; background: transparent; padding: 4px 0 18px; color: #635951; font-size: 13px; cursor: pointer; }
        .greeting-page .greeting-back:hover { color: #1b3b2b; }
        .greeting-page .greeting-heading { text-align: center; padding: 20px 0 34px; }
        .greeting-page .greeting-eyebrow { color: #8b5a45; text-transform: uppercase; letter-spacing: .16em; font-weight: 700; font-size: 10px; }
        .greeting-page .greeting-heading h1 { font: 500 clamp(30px, 4vw, 46px)/1.15 "Playfair Display", Georgia, serif; margin: 10px 0 8px; color: #281f1b; }
        .greeting-page .greeting-heading p { max-width: 650px; margin: auto; color: #756c66; font-size: 13px; line-height: 1.7; }
        .greeting-page .greeting-layout { max-width: 1300px; margin: auto; display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 34px; }
        .greeting-page .greeting-filter-panel { align-self: start; color: #2f2925; font-size: 12px; }
        .greeting-page .greeting-filter-title { display: flex; align-items: center; gap: 8px; padding: 0 0 13px; border-bottom: 1px solid #e8e4e0; font-size: 12px; font-weight: 600; }
        .greeting-page .greeting-occasion-list { padding: 15px 0 14px; border-bottom: 1px solid #e8e4e0; }
        .greeting-page .greeting-occasion-list h2 { font-size: 11px; font-weight: 700; margin: 0 0 8px; }
        .greeting-page .greeting-occasion-list button, .greeting-page .greeting-filter-options button { display: flex; align-items: center; gap: 8px; width: 100%; padding: 4px 0; border: 0; background: transparent; color: #5b544e; text-align: left; font: inherit; cursor: pointer; }
        .greeting-page .greeting-occasion-list button:hover, .greeting-page .greeting-filter-options button:hover, .greeting-page .greeting-occasion-list button.is-active, .greeting-page .greeting-filter-options button.is-active { color: #9c3d36; font-weight: 700; }
        .greeting-page .greeting-filter-group { border-bottom: 1px solid #e8e4e0; }
        .greeting-page .greeting-filter-group summary { display: flex; justify-content: space-between; padding: 13px 0; cursor: pointer; list-style: none; font-size: 12px; }
        .greeting-page .greeting-filter-group summary::-webkit-details-marker { display: none; }
        .greeting-page .greeting-filter-group summary::after { content: "⌄"; font-size: 15px; color: #766d66; }
        .greeting-page .greeting-filter-group[open] summary::after { content: "⌃"; }
        .greeting-page .greeting-filter-options { display: grid; gap: 1px; padding: 0 0 10px 3px; }
        .greeting-page .greeting-color-dot { width: 11px; height: 11px; border-radius: 50%; border: 1px solid #ddd; }
        .greeting-page .color-red { background: #c84e4e; } .greeting-page .color-pink { background: #e6a4b0; } .greeting-page .color-blue { background: #8299b2; } .greeting-page .color-green { background: #80936e; } .greeting-page .color-yellow { background: #ddbd6b; }
        .greeting-page .greeting-results-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 16px; }
        .greeting-page .greeting-results-toolbar p { color: #716963; font-size: 12px; margin: 0; }
        .greeting-page .greeting-toolbar-actions { display: flex; align-items: center; gap: 8px; }
        .greeting-page .greeting-toolbar-actions button, .greeting-page .greeting-toolbar-actions select { border: 1px solid #e2ddd8; border-radius: 5px; background: #fff; padding: 8px 10px; color: #37312d; font: inherit; font-size: 11px; cursor: pointer; }
        .greeting-page .greeting-toolbar-actions button.is-active { border-color: #9c3d36; color: #9c3d36; }
        .greeting-page .greeting-card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 22px; }
        .greeting-page .greeting-card { position: relative; min-width: 0; text-align: center; }
        .greeting-page .greeting-trending-label { position: absolute; z-index: 1; top: 8px; left: 8px; padding: 4px 7px; background: #fff; color: #5b5149; font-size: 8px; box-shadow: 0 1px 3px #0002; }
        .greeting-page .greeting-product-image { position: relative; aspect-ratio: 1 / 1; display: flex; align-items: center; justify-content: center; overflow: hidden; background: var(--card-backdrop); isolation: isolate; }
        .greeting-page .greeting-product-image::before { content: ""; position: absolute; inset: 0; opacity: .42; background-image: radial-gradient(circle at 20% 20%, #fff 0 1px, transparent 2px), radial-gradient(circle at 80% 75%, #fff 0 1px, transparent 2px); background-size: 27px 27px, 33px 33px; }
        .greeting-page .greeting-envelope { position: absolute; width: 69%; height: 66%; background: var(--envelope-color); clip-path: polygon(0 10%, 100% 10%, 100% 100%, 0 100%); transform: translate(-13%, 7%) rotate(-7deg); box-shadow: 0 10px 20px #0002; }
        .greeting-page .greeting-envelope::before { content: ""; position: absolute; inset: 0; background: linear-gradient(145deg, transparent 49.5%, #ffffff44 50%, transparent 51%), linear-gradient(35deg, transparent 49.5%, #00000012 50%, transparent 51%); }
        .greeting-page .greeting-paper { position: relative; width: 55%; height: 74%; display: flex; align-items: center; justify-content: center; padding: 8px; background: #fffdf8; box-shadow: 0 7px 17px #0003; transform: translate(4%, 0) rotate(1deg); }
        .greeting-page .greeting-card:has(.is-landscape) .greeting-paper { width: 72%; height: 52%; }
        .greeting-page .greeting-art { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 1px solid #eee8df; }
        .greeting-page .greeting-art svg { width: 100%; height: 100%; }
        .greeting-page .greeting-format-label { position: absolute; bottom: 8px; left: 9px; padding: 4px 7px; border-radius: 3px; background: #fffdf2e8; color: #574e46; font-size: 8px; letter-spacing: .04em; }
        .greeting-page .greeting-favorite { position: absolute; z-index: 2; top: 9px; right: 9px; display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 50%; color: #524a45; background: #ffffffdc; cursor: pointer; }
        .greeting-page .greeting-favorite.is-favorite { color: #b2484b; }
        .greeting-page .greeting-card-title { margin: 9px 0 2px; color: #24211f; font: 500 14px/1.35 "Plus Jakarta Sans", Arial, sans-serif; }
        .greeting-page .greeting-card-designer { color: #938981; font-size: 10px; }
        .greeting-page .greeting-preview-link { display: inline-block; margin-top: 5px; border: 0; background: none; color: #766a61; font-size: 10px; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
        .greeting-page .greeting-empty { grid-column: 1 / -1; padding: 48px 20px; text-align: center; border: 1px dashed #ded7cf; color: #6f665e; }
        .greeting-page .greeting-empty button { margin-top: 10px; border: 0; background: none; color: #923e38; text-decoration: underline; cursor: pointer; }
        .greeting-page .greeting-modal-backdrop { position: fixed; z-index: 1100; inset: 0; display: grid; place-items: center; padding: 22px; background: #1b1715a8; }
        .greeting-page .greeting-modal { position: relative; width: min(840px, 100%); display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .8fr); gap: 30px; align-items: center; padding: 34px; border-radius: 10px; background: #fffdf9; box-shadow: 0 25px 90px #0004; }
        .greeting-page .greeting-modal .greeting-product-image { max-width: 380px; width: 100%; margin: auto; }
        .greeting-page .greeting-modal-close { position: absolute; top: 10px; right: 10px; width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 50%; background: transparent; color: #514840; cursor: pointer; }
        .greeting-page .greeting-modal-copy .greeting-eyebrow { color: #9c3d36; font-size: 10px; text-transform: uppercase; letter-spacing: .13em; }
        .greeting-page .greeting-modal-copy h2 { margin: 10px 0; color: #2d211b; font: 500 30px/1.2 "Playfair Display", Georgia, serif; }
        .greeting-page .greeting-modal-copy p { color: #746961; font-size: 13px; line-height: 1.7; }
        .greeting-page .greeting-modal-copy .greeting-primary-action { margin-top: 12px; padding: 11px 17px; border: 0; border-radius: 999px; background: #1b3b2b; color: white; font-size: 12px; cursor: pointer; }
        @media (max-width: 850px) { .greeting-page { padding: 14px 18px 48px; } .greeting-page .greeting-layout { grid-template-columns: 180px minmax(0, 1fr); gap: 20px; } .greeting-page .greeting-card-grid { gap: 22px 14px; } }
        @media (max-width: 620px) { .greeting-page { padding: 12px 14px 40px; } .greeting-page .greeting-heading { padding: 14px 0 22px; } .greeting-page .greeting-layout { grid-template-columns: 1fr; gap: 14px; } .greeting-page .greeting-filter-panel { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; } .greeting-page .greeting-filter-title, .greeting-page .greeting-occasion-list { grid-column: 1 / -1; } .greeting-page .greeting-occasion-list { display: flex; flex-wrap: wrap; gap: 2px 12px; } .greeting-page .greeting-occasion-list h2 { width: 100%; } .greeting-page .greeting-occasion-list button { width: auto; } .greeting-page .greeting-filter-group summary { padding: 10px 0; } .greeting-page .greeting-card-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 12px; } .greeting-page .greeting-results-toolbar { align-items: flex-start; } .greeting-page .greeting-toolbar-actions select { max-width: 130px; } .greeting-page .greeting-modal { grid-template-columns: 1fr; gap: 16px; max-height: 90vh; overflow-y: auto; padding: 24px; } .greeting-page .greeting-modal .greeting-product-image { max-width: 270px; } .greeting-page .greeting-modal-copy h2 { font-size: 25px; } }
        @media (prefers-reduced-motion: no-preference) { .greeting-page .greeting-card { transition: transform 160ms ease; } .greeting-page .greeting-card:hover { transform: translateY(-2px); } }
      `}</style>

      {onBack && (
        <button className="greeting-back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to collections
        </button>
      )}

      <header className="greeting-heading">
        <span className="greeting-eyebrow">{collection?.eyebrow || "Thoughtful notes for every little moment"}</span>
        <h1>{category === "Greeting Card" ? "Everyday Greeting Cards" : collection?.title || category}</h1>
        <p>{category === "Greeting Card" ? "Send a little love, encouragement, or comfort with a card made to feel personal." : collection?.description}</p>
      </header>

      <div className="greeting-layout">
        <GreetingFilters
          occasion={occasion}
          setOccasion={setOccasion}
          color={color}
          setColor={setColor}
          shape={shape}
          setShape={setShape}
          photo={photo}
          setPhoto={setPhoto}
          designer={designer}
          setDesigner={setDesigner}
          price={price}
          setPrice={setPrice}
        />
        <section aria-label="Greeting card designs">
          <div className="greeting-results-toolbar">
            <p>{cards.length} greeting cards</p>
            <div className="greeting-toolbar-actions">
              <button
                type="button"
                className={showFavorites ? "is-active" : ""}
                onClick={() => setShowFavorites((current) => !current)}
                aria-pressed={showFavorites}
              >
                Favorites ({favorites.length})
              </button>
              <label className="visually-hidden" htmlFor="greeting-sort">Sort cards</label>
              <select id="greeting-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="featured">Featured</option>
                <option value="title">Title</option>
                <option value="designer">Designer</option>
              </select>
            </div>
          </div>

          <div className="greeting-card-grid">
            {cards.map((card, index) => (
              <article className="greeting-card" key={card.id}>
                <div
                  className="greeting-card-click-area"
                  role="button"
                  tabIndex={0}
                  aria-label={`Preview ${card.title}`}
                  onClick={() => setPreviewCard(card)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setPreviewCard(card);
                    }
                  }}
                >
                  <GreetingCardIllustration card={card} />
                </div>
                {index === 0 && !occasion && (
                  <span className="greeting-trending-label">Featured</span>
                )}
                <button
                  className={`greeting-favorite${favorites.includes(card.id) ? " is-favorite" : ""}`}
                  type="button"
                  aria-label={`${favorites.includes(card.id) ? "Remove" : "Add"} ${card.title} ${favorites.includes(card.id) ? "from" : "to"} favorites`}
                  aria-pressed={favorites.includes(card.id)}
                  onClick={() =>
                    setFavorites((current) =>
                      current.includes(card.id)
                        ? current.filter((id) => id !== card.id)
                        : [...current, card.id],
                    )
                  }
                >
                  <Heart size={16} fill={favorites.includes(card.id) ? "currentColor" : "none"} />
                </button>
                <h2 className="greeting-card-title">{card.title}</h2>
                <div className="greeting-card-designer">{card.designer}</div>
                <button className="greeting-preview-link" type="button" onClick={() => setPreviewCard(card)}>Preview card</button>
              </article>
            ))}
            {cards.length === 0 && (
              <div className="greeting-empty">
                <span className="greeting-eyebrow">Noel &amp; Co. Atelier</span>
                <h3 style={{ font: '500 26px/1.25 "Playfair Display", Georgia, serif', color: "#281f1b", margin: "8px 0 6px" }}>
                  Coming soon
                </h3>
                <p style={{ margin: "0 0 6px", fontSize: "12px" }}>
                  New designs for this selection are coming soon.
                </p>
                <button type="button" onClick={clearFilters}>Clear filters</button>
              </div>
            )}
          </div>
        </section>
      </div>

      {previewCard && (
        <div className="greeting-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPreviewCard(null);
        }}>
          <section className="greeting-modal" role="dialog" aria-modal="true" aria-labelledby="greeting-modal-title">
            <button className="greeting-modal-close" type="button" aria-label="Close preview" onClick={() => setPreviewCard(null)}>
              <X size={20} />
            </button>
            <GreetingCardIllustration card={previewCard} />
            <div className="greeting-modal-copy">
              <span className="greeting-eyebrow">{previewCard.occasion}</span>
              <h2 id="greeting-modal-title">{previewCard.title}</h2>
              <p>Designed by {previewCard.designer.replace(/\.$/, "")}. A thoughtful greeting to make someone’s day feel a little brighter.</p>
              <button
                className="greeting-primary-action"
                type="button"
                onClick={() => {
                  setEditingTemplate(createGreetingEditorTemplate(previewCard));
                  setPreviewCard(null);
                }}
              >
                Customize this card
              </button>
              <button className="greeting-preview-link" type="button" onClick={() => setPreviewCard(null)}>Back to cards</button>
            </div>
          </section>
        </div>
      )}

        </main>
      )}

      {editingTemplate && (
        <GreetingCardEditor
          template={editingTemplate}
          user={user}
          onRequireLogin={onRequireLogin}
          onSaveTemplateDesign={onSaveTemplateDesign}
          onClose={() => setEditingTemplate(null)}
        />
      )}
    </>
  );
}
