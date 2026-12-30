import React, { useState, useEffect, useRef } from "react";
import customizeVideo from "./video/customize.mp4";
// import howToDoVideo from "./video/how_to_do.mp4";
import customizeVideo2 from "./video/cards_template.mp4";
import movingTemplateVideo from "./video/moving_template.mp4";
import mainBackGroundVideo from "./video/christmas_video.mp4";
// import movingTemplateVideo2 from "./video/moving_template_2.mp4";
import AdminPanelModal from "./AdminPanelModal.jsx";
import GreetingCardsPage from "./GreetingCardsPage.jsx";
import {
  applyAsCreator,
  completeUserPhone,
  fetchCurrentUser,
  fetchGoogleAuthStatus,
  fetchMySubmittedDesigns,
  fetchOtpStatus,
  getAuthToken,
  getGoogleOAuthStartUrl,
  loginUser,
  logoutUserSession,
  registerUser,
  resendRegistrationCodes,
  verifyRegistrationCodes,
  verifyRegistrationEmailOtp,
  requestOtpCode,
  saveInvitationDesign,
  setAuthToken,
  verifyOtpCode,
} from "./designApi.js";
import {
  AdultBirthdayPage,
  HolidayPage,
  KidsBirthdayPage,
  BabyShowerPage,
  WeddingPage,
  HomeInvitationExamplesRow,
  CustomAssetStudio,
} from "./adult_bday.jsx";

const MENU_CATEGORIES = [
  {
    id: "browse-events",
    head: "Browse Invitations by Event",
    icon: "bi-envelope-paper-heart",
    subheads: [
      "Holiday",
      "Kids' Bday",
      "Adult Bday",
      "Wedding",
      "Baby",
      "Parties",
      "Seasonal and Holiday",
      "Business",
    ],
  },
  {
    id: "greeting-cards",
    head: "Greeting Cards",
    icon: "bi-postcard-heart",
    subheads: [
      "Thanksgiving",
      "Christmas Card",
      "Holiday Card",
      "New Year Card",
      "Love Cards",
    ],
  },
];

const ALL_SEARCH_SUBHEADS = [
  { label: "Holiday", group: "Invitations", icon: "bi-stars" },
  { label: "Kids' Bday", group: "Invitations", icon: "bi-balloon" },
  { label: "Adult Bday", group: "Invitations", icon: "bi-cup-straw" },
  { label: "Wedding", group: "Invitations", icon: "bi-suit-heart" },
  { label: "Baby", group: "Invitations", icon: "bi-brightness-high" },
  { label: "Parties", group: "Invitations", icon: "bi-music-note-beamed" },
  { label: "Seasonal and Holiday", group: "Invitations", icon: "bi-snow" },
  { label: "Business", group: "Invitations", icon: "bi-briefcase" },
  { label: "Thanksgiving", group: "Greeting Cards", icon: "bi-flower1" },
  { label: "Christmas Card", group: "Greeting Cards", icon: "bi-gift" },
  { label: "Holiday Card", group: "Greeting Cards", icon: "bi-envelope-heart" },
  {
    label: "New Year Card",
    group: "Greeting Cards",
    icon: "bi-champagne-glass",
  },
  { label: "Love Cards", group: "Greeting Cards", icon: "bi-heart" },
];

const HERO_RECTANGLES = [
  {
    id: "Kids' Bday",
    title: "Kids' Bday",
    subtitle: "Static Print & Pastel Cards",
    icon: "bi-balloon-fill",
    badge: "Downloadable",
  },
  {
    id: "Adult Bday",
    title: "Adult Bday",
    subtitle: "Milestone Cocktail Cards",
    icon: "bi-sparkles",
    badge: "Downloadable",
  },
  {
    id: "Wedding",
    title: "Wedding",
    subtitle: "Letterpress & Cameo Suites",
    icon: "bi-hearts",
    badge: "Downloadable",
  },
  {
    id: "Upload Your Own",
    title: "Upload Your Own",
    subtitle: "Custom Artwork & PNG",
    icon: "bi-cloud-arrow-up-fill",
    badge: "Custom Studio",
    isUpload: true,
  },
  {
    id: "Christmas Party",
    title: "Christmas Party",
    subtitle: "Candlelit & Festive Cards",
    icon: "bi-tree-fill",
    badge: "Featured",
  },
  {
    id: "Baby Shower",
    title: "Baby Shower",
    subtitle: "Soft Botanicals & Keepsakes",
    icon: "bi-moon-stars-fill",
    badge: "36 Designs",
  },
  {
    id: "Greeting Card",
    title: "Greeting Card",
    subtitle: "Season’s Greetings & Notes",
    icon: "bi-envelope-open-heart-fill",
    badge: "54 Cards",
  },
];

const COLLECTION_CATALOG = {
  "Christmas Party": {
    eyebrow: "Signature Winter Suite",
    title: "Candlelit Crimson & Gold Foil Invitations",
    description:
      "Rich mahogany borders, embossed champagne-gold calligraphy, and crimson wax-seal stationery crafted for holiday dinners and festive soirées.",
    paperSpec: "350gsm Cotton Ivory • Gold Foil Stamp",
    count: "32 Curated Suites",
    accentBg: "#8B1E24",
  },
  Holiday: {
    eyebrow: "Seasonal Collection",
    title: "Winter Solstice & Holiday Gathering Suites",
    description:
      "Timeless evergreen motifs and warm candlelight palettes ready to customize and download as high-resolution PNG files.",
    paperSpec: "Textured Linen Finish • Print-Ready PNG",
    count: "44 Curated Suites",
    accentBg: "#8B1E24",
  },
  "Kids' Bday": {
    eyebrow: "Playful Keepsakes",
    title: "Kids' Birthday Adventure & Storybook Invites",
    description:
      "Illustrated pastel balloons, golden crowns, and birthday cakes designed to customize and download instantly.",
    paperSpec: "Matte Velvet Cardstock • 300 DPI PNG",
    count: "48 Curated Suites",
    accentBg: "#B45309",
  },
  "Adult Bday": {
    eyebrow: "Milestone Soirées",
    title: "Cocktail Hour & Milestone Birthday Invitations",
    description:
      "Editorial hand-drawn typography and milestone age cards built for rooftop dinners, tastings, and late-night toasts.",
    paperSpec: "Heavyweight Peach • Print-Ready PNG",
    count: "62 Curated Suites",
    accentBg: "#23140E",
  },
  Wedding: {
    eyebrow: "Bridal & Formal",
    title: "Heirloom Wedding & Rehearsal Dinner Suites",
    description:
      "Fine-art monograms, scalloped cotton cardstock, and debossed portrait cameos ready for print and digital sharing.",
    paperSpec: "100% Pure Cotton • Blind Deboss",
    count: "94 Curated Suites",
    accentBg: "#7C2D12",
  },
  Baby: {
    eyebrow: "New Arrivals",
    title: "Baby Shower & Sip-and-See Keepsake Cards",
    description:
      "Gentle botanical sprigs, warm ivory tones, and tender hand-lettered scripts celebrating new beginnings.",
    paperSpec: "Warm Pearl Paper • Print-Ready PNG",
    count: "36 Curated Suites",
    accentBg: "#6B4423",
  },
  "Baby Shower": {
    eyebrow: "New Arrivals",
    title: "Baby Shower & Sip-and-See Keepsake Cards",
    description:
      "Gentle botanical sprigs, warm ivory tones, and tender hand-lettered scripts celebrating new beginnings.",
    paperSpec: "Warm Pearl Paper • Print-Ready PNG",
    count: "36 Curated Suites",
    accentBg: "#6B4423",
  },
  Parties: {
    eyebrow: "Host & Gather",
    title: "Dinner Party, Gala & Celebration Invitations",
    description:
      "Effortless yet elevated invitations for garden suppers, anniversary toasts, housewarmings, and private gatherings.",
    paperSpec: "Archival Ivory • Custom Monogram",
    count: "51 Curated Suites",
    accentBg: "#8B1E24",
  },
  "Seasonal and Holiday": {
    eyebrow: "Year-Round Festivities",
    title: "Seasonal & Holiday Entertaining Suites",
    description:
      "From autumn harvest tables to winter festivities and spring brunches, explore cohesive suites for every calendar moment.",
    paperSpec: "350gsm Cotton • Foil Accents",
    count: "58 Curated Suites",
    accentBg: "#8B1E24",
  },
  Business: {
    eyebrow: "Corporate & Brand",
    title: "Executive Gala, Launch & Client Appreciation",
    description:
      "Understated luxury stationery for gallery openings, holiday client dinners, and summits.",
    paperSpec: "Heavy Mahogany & Gold Foil",
    count: "28 Curated Suites",
    accentBg: "#23140E",
  },
  Thanksgiving: {
    eyebrow: "Autumn Gratitude",
    title: "Thanksgiving Table & Gratitude Greeting Cards",
    description:
      "Warm amber foliage, copper foil script, and heartfelt notes of thanks ready to send or print.",
    paperSpec: "Warm Kraft & Ivory • Copper Foil",
    count: "24 Greeting Cards",
    accentBg: "#9A3412",
  },
  "Christmas Card": {
    eyebrow: "Merry & Bright",
    title: "Classic Candlelit Christmas Greeting Cards",
    description:
      "Inspired by wax-sealed holiday letters, pine garlands, and gold-rimmed festive typography.",
    paperSpec: "Crimson & Ivory • Gold Wax Seal",
    count: "40 Greeting Cards",
    accentBg: "#8B1E24",
  },
  "Holiday Card": {
    eyebrow: "Season’s Greetings",
    title: "Warm Wishes & Holiday Photo Greeting Cards",
    description:
      "Frame your favorite family moments inside bespoke gold-foil borders and warm editorial layouts.",
    paperSpec: "Archival Matte • Custom Photo Frame",
    count: "38 Greeting Cards",
    accentBg: "#8B1E24",
  },
  "New Year Card": {
    eyebrow: "Midnight Toast",
    title: "Champagne & Starlight New Year Greeting Cards",
    description:
      "Ring in the new year with shimmering champagne-gold typography, starburst motifs, and celebratory wishes.",
    paperSpec: "Deep Mahogany & Gold Shimmer",
    count: "29 Greeting Cards",
    accentBg: "#23140E",
  },
  "Greeting Card": {
    eyebrow: "Correspondence",
    title: "Artisanal Greeting Cards & Wax-Sealed Notes",
    description:
      "Send thoughtful Thanksgiving, Christmas, Holiday, and New Year cards crafted with heirloom detail.",
    paperSpec: "Folded Cotton Note • Gold Envelope",
    count: "54 Greeting Cards",
    accentBg: "#8B1E24",
  },
  "Love Cards": {
    eyebrow: "Love & Romance",
    title: "Love & Romance Greeting Cards",
    description:
      "Send a little love with original heart-filled notes, starry wishes, and thoughtful cards made for someone special.",
    paperSpec: "Folded Cotton Note • Keepsake Envelope",
    count: "12 Greeting Cards",
    accentBg: "#9C3D36",
  },
};

const STUDIO_SHOWCASE_VIDEOS = [
  // {
  //   id: "how-to-do",
  //   step: "01",
  //   title: "How to Create & Download",
  //   subtitle: "Choose a suite, personalize every detail & export 1080×1440 PNG.",
  //   src: howToDoVideo,
  // },
  {
    id: "cards-template",
    // step: "01",
    title: "Browse Card Suites",
    subtitle: "Explore curated invitation designs across every occasion.",
    src: customizeVideo2,
  },
  {
    id: "customize",
    // step: "02",
    title: "Customize Your Invitation",
    subtitle: "Edit headlines, ink colors, wax seals & envelope liners live.",
    src: customizeVideo,
  },
  {
    id: "moving-template",
    // step: "02",
    title: "Template Reveal",
    subtitle: "Interactive 3D envelope motion brings every invitation to life.",
    src: movingTemplateVideo,
  },
  // {
  //   id: "moving-template",
  //   step: "03",
  //   title: "Moving Template Reveal",
  //   subtitle: "Interactive 3D envelope motion brings every invitation to life.",
  //   src: movingTemplateVideo2,
  // },
];

const CANDLELIT_POSTER_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
  <defs>
    <radialGradient id="candleGlow" cx="72%" cy="38%" r="48%">
      <stop offset="0%" stop-color="#F6C86E" stop-opacity="0.55"/>
      <stop offset="35%" stop-color="#C89B3C" stop-opacity="0.22"/>
      <stop offset="75%" stop-color="#3B1E14" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#1A0E0A" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="tableWood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3A1F14"/>
      <stop offset="100%" stop-color="#1E0F0A"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="#1C0F0B"/>
  <rect width="1600" height="900" fill="url(#candleGlow)"/>
  <rect y="560" width="1600" height="340" fill="url(#tableWood)"/>
</svg>
`)}`;

const DEDICATED_CATEGORY_PAGES = {
  Holiday: HolidayPage,
  "Kids' Bday": KidsBirthdayPage,
  "Adult Bday": AdultBirthdayPage,
  Wedding: WeddingPage,
  Baby: BabyShowerPage,
  "Baby Shower": BabyShowerPage,
  "Christmas Party": HolidayPage,
};

const LOCAL_PURCHASES_KEY = "noel_co_demo_purchases_v1";

function getSavedUserPurchases(email) {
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

function CategoryInvitationPage({
  category,
  collection,
  onBack,
  user,
  onRequireLogin,
  onSaveTemplateDesign,
}) {
  const isGreetingCard = [
    "Thanksgiving",
    "Christmas Card",
    "Holiday Card",
    "New Year Card",
    "Greeting Card",
    "Love Cards",
  ].includes(category);
  if (isGreetingCard) {
    return (
      <GreetingCardsPage
        category={category}
        collection={collection}
        onBack={onBack}
        user={user}
        onRequireLogin={onRequireLogin}
        onSaveTemplateDesign={onSaveTemplateDesign}
      />
    );
  }

  const icon =
    ALL_SEARCH_SUBHEADS.find((item) => item.label === category)?.icon ||
    HERO_RECTANGLES.find((item) => item.id === category)?.icon ||
    "bi-envelope-paper-heart";

  return (
    <main
      className="min-vh-100 py-4 py-md-5"
      style={{ backgroundColor: "#FAF6F0", color: "#23140E" }}
    >
      <div className="container px-3 px-lg-5">
        <button
          type="button"
          onClick={onBack}
          className="btn rounded-pill mb-4"
          style={{
            border: "1px solid rgba(200, 155, 60, 0.6)",
            backgroundColor: "#FFFFFF",
            color: "#23140E",
            fontWeight: 600,
          }}
        >
          <i className="bi bi-arrow-left me-2" />
          Back to collections
        </button>

        <section className="row justify-content-center">
          <div className="col-12 col-lg-10">
            <header className="text-center mb-4 mb-md-5">
              <span
                className="text-uppercase fw-bold"
                style={{
                  color: collection.accentBg,
                  fontSize: "0.72rem",
                  letterSpacing: "0.16em",
                }}
              >
                {collection.eyebrow}
              </span>
              <h1
                className="fw-bold mt-2 mb-3"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {collection.title}
              </h1>
              <p className="text-muted mx-auto mb-0" style={{ maxWidth: 680 }}>
                {collection.description}
              </p>
            </header>

            <article
              className="mx-auto p-3 p-md-5 shadow-lg"
              style={{
                maxWidth: 760,
                borderRadius: 20,
                background: `linear-gradient(145deg, ${collection.accentBg}, #23140E)`,
              }}
            >
              <div
                className="position-relative overflow-hidden p-4 p-md-5 text-center shadow-sm"
                style={{
                  minHeight: 340,
                  border: "1px solid rgba(200, 155, 60, 0.75)",
                  borderRadius: 12,
                  backgroundColor: "#FAF6F0",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div
                  aria-hidden="true"
                  className="position-absolute top-0 start-0 w-100 h-100"
                  style={{
                    pointerEvents: "none",
                    backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="220" height="160" viewBox="0 0 220 160"><g transform="rotate(-28 110 80)"><text x="110" y="72" text-anchor="middle" fill="#8B1E24" fill-opacity="0.14" font-family="Georgia,serif" font-size="13" font-weight="700" letter-spacing="2">NOEL &amp; CO.</text><text x="110" y="92" text-anchor="middle" fill="#C89B3C" fill-opacity="0.2" font-family="sans-serif" font-size="8.5" font-weight="700" letter-spacing="2.5">PREVIEW ONLY</text></g></svg>')}")`,
                    backgroundRepeat: "repeat",
                  }}
                />
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-circle mb-4"
                  style={{
                    width: 64,
                    height: 64,
                    color: collection.accentBg,
                    border: `1px solid ${collection.accentBg}`,
                    fontSize: "1.5rem",
                  }}
                  aria-hidden="true"
                >
                  <i className={`bi ${icon}`} />
                </span>
                <span
                  className="text-uppercase fw-bold mb-3"
                  style={{
                    color: collection.accentBg,
                    fontSize: "0.68rem",
                    letterSpacing: "0.18em",
                  }}
                >
                  {isGreetingCard
                    ? "A note from Noel & Co."
                    : "You are invited"}
                </span>
                <h2
                  className="fw-bold mb-3"
                  style={{
                    color: "#23140E",
                    fontFamily: "'Playfair Display', Georgia, serif",
                  }}
                >
                  {category}
                </h2>
                <div
                  className="mb-3"
                  style={{
                    width: 72,
                    height: 1,
                    backgroundColor: collection.accentBg,
                  }}
                />
                <p
                  className="mb-4"
                  style={{ maxWidth: 480, lineHeight: 1.7, color: "#5C4033" }}
                >
                  {isGreetingCard
                    ? `Thoughtful wishes for your ${category.toLowerCase()} collection.`
                    : `A distinctive invitation for your next ${category.toLowerCase()} celebration.`}
                </p>
                <span
                  className="text-uppercase fw-semibold"
                  style={{
                    color: collection.accentBg,
                    fontSize: "0.68rem",
                    letterSpacing: "0.12em",
                  }}
                >
                  {collection.paperSpec}
                </span>
              </div>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Christmas Party");
  const [openedCategory, setOpenedCategory] = useState(null);

  // Auth & Profile Modal States
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // "login" | "register" | "register-verify" | "otp" | "complete-phone"
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    wantsCreator: false,
    studioName: "",
  });
  const [loginError, setLoginError] = useState("");
  const [creatorForm, setCreatorForm] = useState({
    studioName: "",
    portfolioUrl: "",
    bio: "",
  });
  const [creatorMsg, setCreatorMsg] = useState("");
  const [mySubmissions, setMySubmissions] = useState([]);
  const [googleOAuthStatus, setGoogleOAuthStatus] = useState({
    checked: false,
    configured: false,
    redirectUri: "",
  });
  const [otpStatus, setOtpStatus] = useState({
    checked: false,
    emailConfigured: false,
    smsConfigured: false,
    emailProvider: "unconfigured",
    smsProvider: "unconfigured",
  });
  const [otpForm, setOtpForm] = useState({
    channel: "email", // "email" | "sms"
    identifier: "",
    otp: "",
    name: "",
    wantsCreator: false,
    studioName: "",
  });
  const [otpSentInfo, setOtpSentInfo] = useState(null);
  const [registrationPending, setRegistrationPending] = useState(null);
  const [emailVerification, setEmailVerification] = useState({
    otpSent: false,
    otp: "",
    verified: false,
  });
  const [registrationCodes, setRegistrationCodes] = useState({
    emailOtp: "",
  });
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [pendingCheckoutAction, setPendingCheckoutAction] = useState(null);
  const [purchaseRefreshTick, setPurchaseRefreshTick] = useState(0);
  const [catalogRefreshTick, setCatalogRefreshTick] = useState(0);

  // Custom Upload & Greeting Card Preview States
  const [customStudioOpen, setCustomStudioOpen] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: "",
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [appliedRole, setAppliedRole] = useState("");
  const [selectedGreetingTab, setSelectedGreetingTab] =
    useState("Christmas Card");
  // const [customVideoUrl, setCustomVideoUrl] = useState(null);
  const searchInputRef = useRef(null);
  const heroSliderRef = useRef(null);
  // const videoInputRef = useRef(null);

  useEffect(() => {
    const stylesheets = [
      {
        id: "bootstrap-5-css",
        href: "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css",
      },
      {
        id: "bootstrap-icons-css",
        href: "https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css",
      },
      {
        id: "google-fonts-editorial",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
      },
    ];

    stylesheets.forEach(({ id, href }) => {
      if (!document.getElementById(id)) {
        const link = document.createElement("link");
        link.id = id;
        link.rel = "stylesheet";
        link.href = href;
        document.head.appendChild(link);
      }
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setSearchOpen(false);
        setLoginModalOpen(false);
        setProfileModalOpen(false);
        setAdminModalOpen(false);
        setCustomStudioOpen(false);
        setInfoModalTab(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    let returnedFromGoogle = false;
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const oauthToken = params.get("oauthToken");
      const oauthError = params.get("oauthError");

      if (oauthToken) {
        returnedFromGoogle = true;
        setAuthToken(oauthToken);
        params.delete("oauthToken");
        const cleanQuery = params.toString();
        window.history.replaceState(
          {},
          "",
          `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`,
        );
      } else if (oauthError) {
        setLoginError(oauthError);
        setLoginModalOpen(true);
        params.delete("oauthError");
        const cleanQuery = params.toString();
        window.history.replaceState(
          {},
          "",
          `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ""}`,
        );
      }
    }

    if (!getAuthToken()) return;
    const controller = new AbortController();
    fetchCurrentUser(controller.signal)
      .then((res) => {
        if (res?.user) {
          setUser({
            ...res.user,
            tier:
              res.user.role === "admin"
                ? "Administrator"
                : res.user.role === "creator"
                  ? "Creator Studio"
                  : "Atelier Member",
          });
          if (
            (returnedFromGoogle || res.user.authProvider === "google") &&
            !res.user.phone
          ) {
            setAuthMode("complete-phone");
            setLoginError("");
            setLoginModalOpen(true);
          }
        }
      })
      .catch(() => {
        logoutUserSession();
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!loginModalOpen) return;
    const controller = new AbortController();
    fetchGoogleAuthStatus(controller.signal)
      .then((status) => {
        setGoogleOAuthStatus({
          checked: true,
          configured: Boolean(status?.configured),
          redirectUri: status?.redirectUri || "",
        });
      })
      .catch(() => {
        setGoogleOAuthStatus({
          checked: true,
          configured: false,
          redirectUri: "",
        });
      });

    fetchOtpStatus(controller.signal)
      .then((status) => {
        setOtpStatus({
          checked: true,
          emailConfigured: Boolean(status?.emailConfigured),
          smsConfigured: Boolean(status?.smsConfigured),
          emailProvider: status?.emailProvider || "unconfigured",
          smsProvider: status?.smsProvider || "unconfigured",
        });
      })
      .catch(() => {
        setOtpStatus((prev) => ({ ...prev, checked: true }));
      });
    return () => controller.abort();
  }, [loginModalOpen]);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setTimeout(() => setOtpCooldown((sec) => sec - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpCooldown]);

  useEffect(() => {
    if (!profileModalOpen || !user || !getAuthToken()) return;
    const controller = new AbortController();
    fetchMySubmittedDesigns(controller.signal)
      .then((items) => {
        if (Array.isArray(items)) setMySubmissions(items);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [profileModalOpen, user]);

  const handleToggleSearch = () => {
    const nextState = !searchOpen;
    setSearchOpen(nextState);
    setDrawerOpen(false);

    if (nextState && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  const handleScrollToTop = (e) => {
    if (e) e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectCategory = (categoryName, options = {}) => {
    setActiveCategory(categoryName);
    setOpenedCategory(COLLECTION_CATALOG[categoryName] ? categoryName : null);
    if (options.closeDrawer) setDrawerOpen(false);
    if (options.closeSearch) setSearchOpen(false);

    if (
      [
        "Thanksgiving",
        "Christmas Card",
        "Holiday Card",
        "New Year Card",
        "Love Cards",
      ].includes(categoryName)
    ) {
      setSelectedGreetingTab(categoryName);
    }

    if (categoryName === "Upload Your Own") {
      setCustomStudioOpen(true);
    }
  };

  const scrollHeroSlider = (direction) => {
    if (!heroSliderRef.current) return;
    const distance = direction === "left" ? -280 : 280;
    heroSliderRef.current.scrollBy({ left: distance, behavior: "smooth" });
  };

  /*
  const handleLocalVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomVideoUrl(URL.createObjectURL(file));
    }
  };
  */

  const formatUserForState = (apiUser) => ({
    ...apiUser,
    tier:
      apiUser.role === "admin"
        ? "Administrator"
        : apiUser.role === "creator"
          ? "Creator Studio"
          : "Atelier Member",
  });

  const completeUserSignIn = (loggedInUser) => {
    setUser(formatUserForState(loggedInUser));
    setLoginError("");
    setLoginModalOpen(false);

    if (pendingCheckoutAction) {
      const { openPaymentModal } = pendingCheckoutAction;
      setPendingCheckoutAction(null);
      if (typeof openPaymentModal === "function") {
        setTimeout(() => openPaymentModal(), 150);
      }
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");

    if (authMode === "register") {
      if (!loginForm.name.trim()) {
        setLoginError("Please enter your full name.");
        return;
      }
      if (!loginForm.email.trim()) {
        setLoginError("Email address is required to create an account.");
        return;
      }
      if (!loginForm.password.trim()) {
        setLoginError("Please create a password (at least 6 characters).");
        return;
      }
    } else if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setLoginError("Please enter your email or mobile number and password.");
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === "register") {
        const result = await registerUser({
              name: loginForm.name.trim(),
              email: loginForm.email.trim(),
              phone: "",
              password: loginForm.password,
              wantsCreator: loginForm.wantsCreator,
              studioName: loginForm.studioName,
            });
        if (result?.user) completeUserSignIn(result.user);
      } else {
        const result = await loginUser({
              identifier: loginForm.email.trim(),
              password: loginForm.password,
            });
        if (result?.user) completeUserSignIn(result.user);
      }
    } catch (err) {
      setLoginError(err?.message || "Authentication failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyRegistration = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!/^\d{6}$/.test(registrationCodes.emailOtp)) {
      setLoginError("Enter the 6-digit email verification code.");
      return;
    }
    setAuthBusy(true);
    try {
      const result = await verifyRegistrationCodes({
        pendingId: registrationPending.pendingId,
        emailOtp: registrationCodes.emailOtp,
      });
      if (result?.user) {
        setRegistrationPending(null);
        completeUserSignIn(result.user);
      }
    } catch (err) {
      setLoginError(err?.message || "Verification failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResendRegistrationCodes = async () => {
    setLoginError("");
    setAuthBusy(true);
    try {
      await resendRegistrationCodes(registrationPending.pendingId);
      setLoginError("");
      setRegistrationCodes({ emailOtp: "" });
      setOtpSentInfo({ identifier: "email" });
    } catch (err) {
      setLoginError(err?.message || "Could not resend codes.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendRegistrationEmailOtp = async () => {
    setLoginError("");
    const email = loginForm.email.trim();
    if (!email) {
      setLoginError("Please enter your email address.");
      return;
    }
    setAuthBusy(true);
    try {
      await requestOtpCode({ channel: "email", identifier: email });
      setEmailVerification((prev) => ({
        ...prev,
        otpSent: true,
        otp: "",
        verified: false,
      }));
      setOtpCooldown(45);
    } catch (err) {
      setLoginError(err?.message || "Could not send email verification code.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyRegistrationEmailOtp = async () => {
    setLoginError("");
    const email = loginForm.email.trim();
    if (!/^\d{6}$/.test(emailVerification.otp)) {
      setLoginError("Enter the 6-digit email verification code.");
      return;
    }
    setAuthBusy(true);
    try {
      await verifyRegistrationEmailOtp({
        email,
        otp: emailVerification.otp,
      });
      setEmailVerification((prev) => ({
        ...prev,
        verified: true,
      }));
    } catch (err) {
      setLoginError(err?.message || "Email verification failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleCompletePhoneSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!loginForm.phone.trim()) {
      setLoginError(
        "Mobile number is required to complete your Google sign-up.",
      );
      return;
    }
    setAuthBusy(true);
    try {
      const result = await completeUserPhone(loginForm.phone.trim());
      if (result?.user) {
        setAuthMode("login");
        completeUserSignIn(result.user);
      }
    } catch (err) {
      setLoginError(err?.message || "Could not save mobile number.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleDemoLogin = async (roleType = "creator") => {
    setLoginError("");
    setAuthBusy(true);
    const demoCreds =
      roleType === "admin"
        ? {
            email: "admin@noelandco.com",
            password: "Admin@1234",
            fallback: {
              name: "Atelier Admin",
              email: "admin@noelandco.com",
              role: "admin",
              studioName: "Noel & Co. Moderation Desk",
            },
          }
        : {
            email: "clara.vance@noelandco.com",
            password: "Atelier@1234",
            fallback: {
              name: "Clara Vance",
              email: "clara.vance@noelandco.com",
              role: "creator",
              studioName: "Clara Vance Paperie",
            },
          };

    try {
      const res = await loginUser({
        email: demoCreds.email,
        password: demoCreds.password,
      });
      if (res?.user) {
        completeUserSignIn(res.user);
        return;
      }
    } catch {
      // Fallback to local demo user if API server is offline
    } finally {
      setAuthBusy(false);
    }
    completeUserSignIn(demoCreds.fallback);
  };

  const handleSendOtp = async () => {
    setLoginError("");
    if (!otpForm.identifier.trim()) {
      setLoginError(
        otpForm.channel === "email"
          ? "Please enter your email address."
          : "Please enter your mobile number (e.g., +919876543210).",
      );
      return;
    }

    setAuthBusy(true);
    try {
      const res = await requestOtpCode({
        channel: otpForm.channel,
        identifier: otpForm.identifier.trim(),
      });
      setOtpSentInfo(res);
      setOtpCooldown(45);
    } catch (err) {
      setLoginError(err?.message || "Could not send OTP.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!otpForm.identifier.trim() || !/^\d{6}$/.test(otpForm.otp.trim())) {
      setLoginError("Please enter the 6-digit OTP code sent to you.");
      return;
    }

    setAuthBusy(true);
    try {
      const res = await verifyOtpCode({
        channel: otpForm.channel,
        identifier: otpForm.identifier.trim(),
        otp: otpForm.otp.trim(),
        name: otpForm.name.trim(),
        wantsCreator: otpForm.wantsCreator,
        studioName: otpForm.studioName.trim(),
      });
      if (res?.user) {
        setOtpSentInfo(null);
        setOtpForm((prev) => ({ ...prev, otp: "" }));
        completeUserSignIn(res.user);
      }
    } catch (err) {
      setLoginError(err?.message || "Invalid or expired OTP.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleApplyCreator = async (e) => {
    e.preventDefault();
    setCreatorMsg("");
    try {
      const res = await applyAsCreator(creatorForm);
      if (res?.user) {
        setUser(formatUserForState(res.user));
        setCreatorMsg("Creator studio activated! You can now upload designs.");
      }
    } catch (err) {
      setCreatorMsg(err?.message || "Could not submit creator application.");
    }
  };

  const handleLogout = () => {
    logoutUserSession();
    setUser(null);
    setMySubmissions([]);
    setProfileModalOpen(false);
    setAdminModalOpen(false);
  };

  const filteredSearchSubheads = ALL_SEARCH_SUBHEADS.filter(
    (item) =>
      item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      item.group.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const currentCollection =
    COLLECTION_CATALOG[activeCategory] || COLLECTION_CATALOG["Christmas Party"];

  const userUnlockedList = user
    ? getSavedUserPurchases(user.email || user.phone)
    : [];
  void purchaseRefreshTick;

  const handleSaveCustomStudioDesign = async (template, fields) => {
    const slotId = template.id;
    const saved = await saveInvitationDesign(slotId, {
      slotId,
      category: template.category || "holiday",
      slotNumber: template.slotNumber || "",
      isBuiltIn: false,
      price: Number(template.price ?? 0),
      title: fields.title || template.title,
      editionLabel: "Custom Static Asset",
      description: "Custom invitation created in Noel & Co. Studio.",
      tags: ["Custom Asset", "1080×1440 PNG"],
      defaultEnvelopeId: fields.defaultEnvelopeId || "pine",
      defaultSealText: fields.defaultSealText || "N&C",
      assetUrl: fields.assetUrl || "",
      originalAssetUrl: "",
      rightsConfirmed: Boolean(fields.rightsConfirmed),
      textZones: fields.textZones || [],
      photoSlot: fields.photoSlot || null,
      themeColor: template.themeColor || "#1B3B2B",
      accentColor: template.accentColor || "#C5A059",
      sealColor: template.sealColor || "#8B2635",
      videoSrc: "",
    });
    setCatalogRefreshTick((tick) => tick + 1);
    return {
      ...template,
      ...fields,
      ...saved,
      id: saved.slotId || slotId,
      isBuiltIn: false,
      isCustomAssetDraft: false,
    };
  };

  const handleSaveGreetingCardDesign = async (template, fields) => {
    const slotId = template.id;
    const saved = await saveInvitationDesign(slotId, {
      slotId,
      category: "holiday",
      slotNumber: "",
      isBuiltIn: false,
      price: 0,
      title: fields.title || template.title,
      editionLabel: "Greeting Card",
      description: template.description,
      tags: template.tags,
      defaultEnvelopeId: fields.defaultEnvelopeId || "pine",
      defaultSealText: fields.defaultSealText || "♥",
      assetUrl: fields.assetUrl || template.assetUrl,
      originalAssetUrl: "",
      rightsConfirmed: true,
      textZones: fields.textZones || template.textZones,
      photoSlot: fields.photoSlot || null,
      themeColor: template.themeColor || "#1B3B2B",
      accentColor: template.accentColor || "#C5A059",
      sealColor: template.sealColor || "#8B2635",
      videoSrc: "",
    });
    return {
      ...template,
      ...fields,
      ...saved,
      id: saved.slotId || slotId,
      isBuiltIn: false,
      isCustomAssetDraft: false,
    };
  };

  const CategoryPage = openedCategory
    ? DEDICATED_CATEGORY_PAGES[openedCategory]
    : null;

  return (
    <div className="noel-app-root">
      <style>{`
        @import url('https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css');
        @import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

        :root {
          --noel-ivory: #FAF6F0;
          --noel-ivory-deep: #F2EBE0;
          --noel-mahogany: #23140E;
          --noel-mahogany-soft: #3D261C;
          --noel-crimson: #8B1E24;
          --noel-crimson-dark: #6E151A;
          --noel-gold: #C89B3C;
          --noel-gold-light: #E6C77E;
        }

        .noel-app-root {
          background-color: var(--noel-ivory);
          color: var(--noel-mahogany);
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
          min-height: 100vh;
          overflow-x: hidden;
        }

        .font-serif-editorial {
          font-family: 'Playfair Display', Georgia, serif;
        }

        .noel-promo-strip {
          background: linear-gradient(90deg, #1E110C 0%, #2D1A12 50%, #1E110C 100%);
          color: #F4E9D2;
          border-bottom: 1px solid rgba(200, 155, 60, 0.35);
          font-size: 0.72rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
        }

        .noel-promo-link {
          background: transparent;
          border: 0;
          padding: 0;
          color: var(--noel-gold-light);
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
          transition: color 0.2s ease;
        }

        .noel-promo-link:hover {
          color: #FFFFFF;
        }

        .noel-navbar {
          position: sticky;
          top: 0;
          background-color: rgba(250, 246, 240, 0.94);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(200, 155, 60, 0.32);
          box-shadow: 0 6px 24px rgba(35, 20, 14, 0.04);
          z-index: 1030;
        }

        .noel-nav-icon-btn {
          width: 40px;
          height: 40px;
          border-radius: 999px;
          border: 1px solid rgba(35, 20, 14, 0.14);
          background-color: rgba(255, 255, 255, 0.9);
          color: var(--noel-mahogany);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .noel-nav-icon-btn:hover,
        .noel-nav-icon-btn.active {
          background-color: var(--noel-mahogany);
          color: var(--noel-ivory);
          border-color: var(--noel-mahogany);
        }

        .noel-search-trigger {
          height: 40px;
          border-radius: 999px;
          border: 1px solid rgba(35, 20, 14, 0.15);
          background-color: rgba(255, 255, 255, 0.92);
          color: var(--noel-mahogany-soft);
          padding: 0 0.95rem;
          font-size: 0.82rem;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
        }

        .noel-search-trigger:hover,
        .noel-search-trigger.active {
          border-color: var(--noel-mahogany);
          background-color: var(--noel-mahogany);
          color: var(--noel-ivory);
        }

        .noel-desktop-nav {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: clamp(0.4rem, 1.8vw, 1.5rem);
          border-top: 1px solid rgba(200, 155, 60, 0.2);
          padding-top: 0.15rem;
        }

        .noel-desktop-nav-link {
          position: relative;
          padding: 0.62rem 0.45rem;
          border: 0;
          background: transparent;
          color: var(--noel-mahogany-soft);
          font-size: 0.81rem;
          font-weight: 600;
          letter-spacing: 0.03em;
          white-space: nowrap;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          transition: color 0.2s ease;
        }

        .noel-desktop-nav-link::after {
          content: "";
          position: absolute;
          left: 0.35rem;
          right: 0.35rem;
          bottom: 0;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(90deg, var(--noel-crimson), var(--noel-gold));
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 0.22s ease;
        }

        .noel-desktop-nav-link:hover,
        .noel-desktop-nav-link.active {
          color: var(--noel-crimson);
        }

        .noel-desktop-nav-link:hover::after,
        .noel-desktop-nav-link.active::after {
          transform: scaleX(1);
        }

        .noel-nav-new-pill {
          font-size: 0.58rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 0.14rem 0.42rem;
          border-radius: 999px;
          background: linear-gradient(135deg, #23140E 0%, #4A2B1D 100%);
          color: var(--noel-gold-light);
          border: 1px solid rgba(200, 155, 60, 0.55);
        }

        .noel-mobile-cat-rail {
          display: flex;
          gap: 0.45rem;
          overflow-x: auto;
          padding: 0.45rem 0.25rem 0.55rem;
          border-top: 1px solid rgba(200, 155, 60, 0.18);
          scrollbar-width: none;
        }

        .noel-mobile-cat-rail::-webkit-scrollbar {
          display: none;
        }

        .noel-mobile-cat-pill {
          flex: 0 0 auto;
          border: 1px solid rgba(35, 20, 14, 0.14);
          background-color: #FFFFFF;
          color: var(--noel-mahogany);
          border-radius: 999px;
          padding: 0.32rem 0.8rem;
          font-size: 0.76rem;
          font-weight: 600;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .noel-mobile-cat-pill.active {
          background-color: var(--noel-crimson);
          border-color: var(--noel-crimson);
          color: #FFFFFF;
        }

        .noel-brand-headline {
          color: var(--noel-mahogany);
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.62rem;
          line-height: 1;
          cursor: pointer;
        }

        .noel-brand-mark {
          width: 34px;
          height: 34px;
          flex-shrink: 0;
          border-radius: 9px;
          box-shadow: 0 3px 10px rgba(35, 20, 14, 0.16);
        }

        .noel-brand-text {
          display: inline-flex;
          flex-direction: column;
          align-items: center;
        }

        .noel-brand-main {
          font-family: 'Playfair Display', Georgia, serif;
          font-weight: 700;
          letter-spacing: 0.2em;
          font-size: clamp(1.12rem, 2.3vw, 1.68rem);
        }

        .noel-brand-sub {
          font-size: 0.58rem;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          color: var(--noel-gold);
          font-weight: 700;
          margin-top: 5px;
        }

        .noel-upload-nav-btn {
          background-color: transparent;
          color: var(--noel-mahogany);
          border: 1px solid rgba(200, 155, 60, 0.65);
          border-radius: 999px;
          padding: 0.42rem 0.85rem;
          font-size: 0.8rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.38rem;
          transition: all 0.2s ease;
        }

        .noel-upload-nav-btn:hover {
          background-color: rgba(200, 155, 60, 0.14);
          border-color: var(--noel-gold);
        }

        .noel-login-btn {
          background: linear-gradient(135deg, var(--noel-crimson) 0%, var(--noel-crimson-dark) 100%);
          color: #FFFFFF;
          border: 1px solid var(--noel-crimson);
          border-radius: 999px;
          padding: 0.42rem 0.95rem;
          font-size: 0.81rem;
          font-weight: 600;
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }

        .noel-login-btn:hover {
          box-shadow: 0 6px 16px rgba(139, 30, 36, 0.24);
          transform: translateY(-1px);
        }

        .noel-profile-btn {
          background-color: #FFFFFF;
          color: var(--noel-mahogany);
          border: 1px solid rgba(200, 155, 60, 0.55);
          border-radius: 999px;
          padding: 0.36rem 0.72rem;
          font-size: 0.81rem;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 0.42rem;
          transition: all 0.2s ease;
        }

        .noel-profile-btn:hover {
          border-color: var(--noel-mahogany);
          background-color: var(--noel-ivory);
        }

        @media (max-width: 575.98px) {
          .noel-nav-icon-btn,
          .noel-search-trigger {
            width: 34px;
            height: 34px;
            padding: 0;
            justify-content: center;
          }
          .noel-brand-main {
            font-size: 0.94rem;
            letter-spacing: 0.12em;
          }
          .noel-brand-sub {
            font-size: 0.48rem;
            letter-spacing: 0.14em;
            margin-top: 2px;
          }
          .noel-login-btn {
            padding: 0.32rem 0.62rem;
            font-size: 0.74rem;
          }
          .noel-profile-btn {
            padding: 0.28rem 0.5rem;
            font-size: 0.74rem;
            gap: 0.28rem;
          }
        }

        .noel-search-drawer {
          background-color: #FFFFFF;
          border-bottom: 1px solid rgba(200, 155, 60, 0.4);
          box-shadow: 0 14px 30px rgba(35, 20, 14, 0.08);
          transition: max-height 0.28s ease, opacity 0.22s ease, padding 0.22s ease;
        }

        .noel-search-drawer.closed {
          max-height: 0;
          opacity: 0;
          overflow: hidden;
          padding-top: 0 !important;
          padding-bottom: 0 !important;
          border-bottom-width: 0;
          pointer-events: none;
        }

        .noel-search-drawer.open {
          max-height: 280px;
          opacity: 1;
          pointer-events: auto;
        }

        .noel-overflow-row {
          display: flex;
          flex-wrap: nowrap;
          overflow-x: auto;
          gap: 0.75rem;
          padding-bottom: 0.45rem;
          scroll-snap-type: x mandatory;
        }

        .noel-search-rect-box {
          flex: 0 0 auto;
          scroll-snap-align: start;
          min-width: 148px;
          padding: 0.65rem 0.95rem;
          border-radius: 10px;
          border: 1.5px solid rgba(35, 20, 14, 0.14);
          background-color: var(--noel-ivory);
          color: var(--noel-mahogany);
          text-align: left;
          cursor: pointer;
        }

        .noel-search-rect-box:hover,
        .noel-search-rect-box.active {
          border-color: var(--noel-crimson);
          background-color: var(--noel-crimson);
          color: #FFFFFF;
        }

        .noel-hero-section {
          position: relative;
          min-height: 560px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background-color: #1C0F0A;
          overflow: hidden;
        }

        .hero-bg-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          z-index: 0;
        }

        .hero-candlelit-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            180deg,
            rgba(35, 20, 14, 0.72) 0%,
            rgba(35, 20, 14, 0.52) 45%,
            rgba(35, 20, 14, 0.9) 100%
          );
          z-index: 1;
        }

        .hero-content-layer {
          position: relative;
          z-index: 2;
        }

        .noel-hero-rect-card {
          flex: 0 0 auto;
          scroll-snap-align: start;
          width: 185px;
          min-height: 112px;
          border-radius: 14px;
          padding: 0.95rem 1.05rem;
          background: rgba(250, 246, 240, 0.93);
          border: 1.5px solid rgba(200, 155, 60, 0.45);
          color: var(--noel-mahogany);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          text-align: left;
          cursor: pointer;
          transition: all 0.24s ease;
        }

        .noel-hero-rect-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(35, 20, 14, 0.18);
        }

        .noel-hero-rect-card:focus-visible {
          outline: 3px solid #E6C77E;
          outline-offset: 3px;
        }

        .noel-hero-rect-card.active {
          background: linear-gradient(145deg, #8B1E24 0%, #5C1216 100%);
          color: #FFFFFF;
          border-color: var(--noel-gold-light);
        }

        .noel-hero-rect-card.upload-card {
          width: 205px;
          min-height: 132px;
          border-style: dashed;
          border-width: 2px;
          border-color: rgba(230, 199, 126, 0.88);
          background: linear-gradient(145deg, rgba(53, 34, 24, 0.96), rgba(27, 24, 20, 0.94));
          color: var(--noel-ivory);
          box-shadow: 0 10px 26px rgba(20, 12, 9, 0.2), inset 0 0 24px rgba(200, 155, 60, 0.07);
        }

        .noel-hero-rect-card.upload-card:hover,
        .noel-hero-rect-card.upload-card:focus-visible {
          border-color: #F0D799;
          background: linear-gradient(145deg, rgba(70, 43, 28, 0.98), rgba(35, 20, 14, 0.98));
          box-shadow: 0 16px 34px rgba(20, 12, 9, 0.3), inset 0 0 28px rgba(200, 155, 60, 0.12);
        }

        .noel-hero-rect-card.upload-card.active {
          background: linear-gradient(145deg, #4b3324 0%, #23140E 100%);
          color: var(--noel-ivory);
          border-color: #F0D799;
        }

        .noel-hero-rect-card.upload-card > div:first-child > i {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border: 1px solid rgba(230, 199, 126, 0.35);
          border-radius: 50%;
          background: rgba(200, 155, 60, 0.13);
        }

        .noel-upload-card-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          margin-top: 0.65rem;
          padding-top: 0.55rem;
          border-top: 1px solid rgba(230, 199, 126, 0.2);
          color: #F0D799;
          font-size: 0.68rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .noel-upload-card-cta i {
          transition: transform 0.2s ease;
        }

        .noel-hero-rect-card.upload-card:hover .noel-upload-card-cta i {
          transform: translateX(3px);
        }

        .noel-grid-card {
          background-color: #FFFFFF;
          border: 1px solid rgba(200, 155, 60, 0.35);
          border-radius: 18px;
          box-shadow: 0 10px 30px rgba(35, 20, 14, 0.05);
        }

        .noel-video-showcase-wrap {
          background: linear-gradient(145deg, #FFFFFF 0%, #FAF3E6 100%);
          border: 1px solid rgba(200, 155, 60, 0.42);
          border-radius: 22px;
          box-shadow: 0 14px 36px rgba(35, 20, 14, 0.07);
        }

        .noel-video-tile {
          background-color: #FFFFFF;
          border: 1px solid rgba(200, 155, 60, 0.35);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 8px 22px rgba(35, 20, 14, 0.06);
          transition: transform 0.22s ease, box-shadow 0.22s ease;
        }

        .noel-video-tile:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 30px rgba(35, 20, 14, 0.1);
        }

        .noel-video-frame {
          position: relative;
          aspect-ratio: 16 / 10;
          background-color: #1A0E0A;
          overflow: hidden;
        }

        .noel-video-frame video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .noel-glass-auth-card {
          position: relative;
          border-radius: 26px;
          padding: 2rem 1.85rem;
          color: #FAF6F0;
          background:
            radial-gradient(circle at 14% 10%, rgba(139, 30, 36, 0.56), transparent 54%),
            radial-gradient(circle at 88% 18%, rgba(200, 155, 60, 0.24), transparent 46%),
            radial-gradient(circle at 78% 90%, rgba(110, 21, 26, 0.48), transparent 56%),
            linear-gradient(155deg, rgba(35, 20, 14, 0.96) 0%, rgba(52, 26, 19, 0.94) 55%, rgba(26, 14, 10, 0.98) 100%);
          border: 1px solid rgba(230, 199, 126, 0.34);
          box-shadow: 0 28px 64px rgba(18, 9, 6, 0.62);
          backdrop-filter: blur(22px);
          -webkit-backdrop-filter: blur(22px);
          overflow: hidden;
        }

        .noel-glass-auth-inner {
          position: relative;
          z-index: 1;
        }

        .noel-glass-input {
          background-color: rgba(250, 246, 240, 0.1) !important;
          border: 1px solid rgba(230, 199, 126, 0.28) !important;
          color: #FAF6F0 !important;
          border-radius: 12px !important;
          padding: 0.65rem 0.9rem !important;
          font-size: 0.9rem !important;
          backdrop-filter: blur(10px);
        }

        .noel-glass-input::placeholder {
          color: rgba(250, 246, 240, 0.48) !important;
        }

        .noel-glass-input:focus {
          background-color: rgba(250, 246, 240, 0.16) !important;
          border-color: rgba(230, 199, 126, 0.72) !important;
          box-shadow: 0 0 0 3px rgba(200, 155, 60, 0.14) !important;
          color: #FAF6F0 !important;
        }

        .noel-glass-cta {
          background: linear-gradient(135deg, #FAF6F0 0%, #EFE1C6 100%);
          color: #23140E;
          border: 0;
          border-radius: 12px;
          padding: 0.72rem 1rem;
          font-size: 0.92rem;
          font-weight: 700;
          transition: transform 0.16s ease, box-shadow 0.16s ease;
        }

        .noel-glass-cta:hover:not(:disabled) {
          background: linear-gradient(135deg, #FFFFFF 0%, #E6C77E 100%);
          color: #23140E;
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(200, 155, 60, 0.24);
        }

        .noel-glass-icon-btn {
          background-color: rgba(250, 246, 240, 0.09);
          border: 1px solid rgba(230, 199, 126, 0.28);
          color: #FAF6F0;
          border-radius: 12px;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          font-weight: 600;
          transition: background-color 0.18s ease, border-color 0.18s ease;
        }

        .noel-glass-icon-btn:hover:not(:disabled) {
          background-color: rgba(230, 199, 126, 0.2);
          border-color: rgba(230, 199, 126, 0.65);
          color: #FAF6F0;
        }

        .noel-glass-pill {
          border-radius: 999px;
          padding: 0.34rem 0.9rem;
          font-size: 0.78rem;
          font-weight: 600;
          border: 1px solid rgba(230, 199, 126, 0.28);
          transition: all 0.18s ease;
        }

        .noel-offcanvas {
          background-color: var(--noel-ivory);
          color: var(--noel-mahogany);
          border-right: 1px solid rgba(200, 155, 60, 0.45);
          width: 340px !important;
          max-width: 88vw;
        }

        .noel-drawer-subhead {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 0.62rem 0.9rem;
          border-radius: 10px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--noel-mahogany);
          font-size: 0.93rem;
          font-weight: 500;
          text-align: left;
        }

        .noel-drawer-subhead:hover,
        .noel-drawer-subhead.active {
          background-color: #FFFFFF;
          border-color: rgba(200, 155, 60, 0.5);
          color: var(--noel-crimson);
          font-weight: 600;
        }

        .noel-site-footer {
          background: linear-gradient(180deg, #23140E 0%, #170C08 100%);
          color: #EFE6D5;
          border-top: 2px solid rgba(200, 155, 60, 0.45);
        }

        .noel-footer-heading {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--noel-gold-light);
          margin-bottom: 0.9rem;
        }

        .noel-footer-link {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          border: 0;
          background: transparent;
          padding: 0.22rem 0;
          color: rgba(250, 246, 240, 0.78);
          font-size: 0.87rem;
          text-align: left;
          transition: color 0.18s ease, transform 0.18s ease;
        }

        .noel-footer-link:hover {
          color: var(--noel-gold-light);
          transform: translateX(3px);
        }

        .noel-footer-bottom {
          border-top: 1px solid rgba(200, 155, 60, 0.22);
          color: rgba(250, 246, 240, 0.62);
          font-size: 0.78rem;
        }
      `}</style>

      {/* =====================================================================
          0. TOP EDITORIAL ANNOUNCEMENT RIBBON
      ====================================================================== */}
      <div className="noel-promo-strip py-1 px-3 text-center">
        <div className="container-fluid d-flex flex-wrap align-items-center justify-content-center gap-2">
          <span>
            <i className="bi bi-stars me-1 text-warning" />
            New Year&apos;s Eve Foil &amp; Disco Suites Now Live
          </span>
          <span className="opacity-50 d-none d-sm-inline">•</span>
          <button
            type="button"
            onClick={() => handleSelectCategory("Holiday")}
            className="noel-promo-link"
          >
            Explore Holiday &amp; NYE →
          </button>
        </div>
      </div>

      {/* =====================================================================
          1. STICKY TOP NAVBAR (Accessible on both Home & Category Pages)
      ====================================================================== */}
      <header className="noel-navbar sticky-top">
        <div className="container-fluid px-2 px-sm-3 px-lg-5 pt-2">
          <div className="d-flex align-items-center justify-content-between gap-2 pb-2">
            {/* LEFT SECTION */}
            <div className="d-flex align-items-center gap-1 gap-sm-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen((isOpen) => !isOpen);
                  setSearchOpen(false);
                }}
                aria-label={
                  drawerOpen ? "Close categories menu" : "Open categories menu"
                }
                aria-expanded={drawerOpen}
                className={`noel-nav-icon-btn d-lg-none ${drawerOpen ? "active" : ""}`}
              >
                <i
                  className={`bi ${drawerOpen ? "bi-x-lg" : "bi-list"} fs-5`}
                />
              </button>

              <button
                type="button"
                onClick={handleToggleSearch}
                aria-label="Search invitations and greeting cards"
                aria-expanded={searchOpen}
                className={`noel-search-trigger ${searchOpen ? "active" : ""}`}
              >
                <i className={`bi ${searchOpen ? "bi-x-lg" : "bi-search"}`} />
                <span className="d-none d-md-inline">
                  {searchOpen ? "Close" : "Search suites"}
                </span>
              </button>

              {openedCategory && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenedCategory(null);
                    setActiveCategory("Christmas Party");
                  }}
                  className="btn btn-sm rounded-pill d-none d-xl-inline-flex align-items-center gap-1"
                  style={{
                    border: "1px solid rgba(200, 155, 60, 0.6)",
                    backgroundColor: "#FFFFFF",
                    color: "#23140E",
                    fontWeight: 600,
                  }}
                >
                  <i className="bi bi-arrow-left" />
                  <span>All Collections</span>
                </button>
              )}
            </div>

            {/* CENTER SECTION: Brand Headline */}
            <div className="flex-grow-1 text-center" style={{ minWidth: 0 }}>
              <a
                href="#top"
                onClick={(e) => {
                  handleScrollToTop(e);
                  if (openedCategory) setOpenedCategory(null);
                }}
                className="noel-brand-headline"
                aria-label="NOEL & CO. Home"
              >
                <img
                  src="/noel-symbol.svg"
                  alt=""
                  className="noel-brand-mark d-none d-sm-inline-block"
                />
                <span className="noel-brand-text">
                  <span className="noel-brand-main">NOEL &amp; CO.</span>
                  <span className="noel-brand-sub">✦ Stationery Atelier ✦</span>
                </span>
              </a>
            </div>

            {/* RIGHT SECTION: Upload + Login + Profile */}
            <div className="d-flex align-items-center justify-content-end gap-1 gap-sm-2 flex-shrink-0">
              {user?.role === "admin" && (
                <button
                  type="button"
                  onClick={() => setAdminModalOpen(true)}
                  className="btn btn-sm rounded-pill px-3 fw-semibold d-inline-flex align-items-center gap-1"
                  style={{
                    backgroundColor: "#23140E",
                    color: "#E6C77E",
                    border: "1px solid rgba(200, 155, 60, 0.7)",
                    fontSize: "0.78rem",
                  }}
                >
                  <i className="bi bi-shield-lock" />
                  <span className="d-none d-sm-inline">Admin</span>
                </button>
              )}

              {/* <button
                type="button"
                onClick={() => setCustomStudioOpen(true)}
                className="noel-upload-nav-btn d-none d-xl-inline-flex"
              >
                <i className="bi bi-upload" />
                <span>Upload</span>
              </button> */}

              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="noel-login-btn"
              >
                <i className="bi bi-box-arrow-in-right me-1 d-none d-sm-inline" />
                <span>{user ? "Switch" : "Login"}</span>
              </button>

              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                aria-label="Open profile details"
                className="noel-profile-btn"
              >
                <i
                  className="bi bi-person-circle fs-6"
                  style={{ color: "#8B1E24" }}
                />
                <span className="d-none d-md-inline">
                  {user ? user.name.split(" ")[0] : "Profile"}
                </span>
                <span
                  className="badge rounded-pill"
                  style={{
                    backgroundColor: user ? "#198754" : "#C89B3C",
                    color: user ? "#FFFFFF" : "#23140E",
                    fontSize: "0.64rem",
                    fontWeight: 700,
                  }}
                >
                  {user ? userUnlockedList.length : "Guest"}
                </span>
              </button>
            </div>
          </div>

          <nav
            className="noel-desktop-nav d-none d-lg-flex"
            aria-label="Main categories"
          >
            <button
              type="button"
              onClick={() => {
                setOpenedCategory(null);
                setActiveCategory("Christmas Party");
                handleScrollToTop();
              }}
              className={`noel-desktop-nav-link ${!openedCategory ? "active" : ""}`}
            >
              Home
            </button>

            {[
              { id: "Holiday", label: "Holiday & NYE", isNew: true },
              { id: "Kids' Bday", label: "Kids' Bday" },
              { id: "Adult Bday", label: "Adult Bday" },
              { id: "Wedding", label: "Wedding" },
              { id: "Baby", label: "Baby" },
              { id: "Parties", label: "Parties" },
              { id: "Greeting Card", label: "Greeting Cards" },
            ].map((item) => {
              const isActive =
                openedCategory === item.id ||
                (!openedCategory && activeCategory === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCategory(item.id)}
                  className={`noel-desktop-nav-link ${isActive ? "active" : ""}`}
                >
                  <span>{item.label}</span>
                  {item.isNew && <span className="noel-nav-new-pill">New</span>}
                </button>
              );
            })}
          </nav>

          {/* MOBILE / TABLET QUICK CATEGORY RAIL */}
          <div
            className="noel-mobile-cat-rail d-lg-none"
            aria-label="Quick category links"
          >
            <button
              type="button"
              onClick={() => {
                setOpenedCategory(null);
                setActiveCategory("Christmas Party");
              }}
              className={`noel-mobile-cat-pill ${!openedCategory ? "active" : ""}`}
            >
              Home
            </button>
            {[
              { id: "Holiday", label: "Holiday & NYE" },
              { id: "Kids' Bday", label: "Kids' Bday" },
              { id: "Adult Bday", label: "Adult Bday" },
              { id: "Wedding", label: "Wedding" },
              { id: "Parties", label: "Parties" },
              { id: "Greeting Card", label: "Greeting Cards" },
            ].map((item) => {
              const isActive =
                openedCategory === item.id ||
                (!openedCategory && activeCategory === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCategory(item.id)}
                  className={`noel-mobile-cat-pill ${isActive ? "active" : ""}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* EXPANDABLE SEARCH PANEL */}
        <div
          className={`noel-search-drawer ${searchOpen ? "open py-3" : "closed"}`}
        >
          <div className="container-fluid px-3 px-lg-5">
            <div className="row justify-content-center">
              <div className="col-12 col-lg-10">
                <div className="input-group input-group-lg mb-3">
                  <span
                    className="input-group-text bg-white border-end-0"
                    style={{ borderColor: "rgba(200, 155, 60, 0.55)" }}
                  >
                    <i className="bi bi-search" style={{ color: "#8B1E24" }} />
                  </span>
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search static invitations (e.g., Kids' Bday, Wedding, Adult Bday, Holiday)..."
                    className="form-control border-start-0 shadow-none"
                    style={{ borderColor: "rgba(200, 155, 60, 0.55)" }}
                  />
                </div>

                <div className="noel-overflow-row">
                  {filteredSearchSubheads.map((item) => {
                    const isSelected = activeCategory === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() =>
                          handleSelectCategory(item.label, {
                            closeSearch: true,
                          })
                        }
                        className={`noel-search-rect-box ${isSelected ? "active" : ""}`}
                      >
                        <div
                          className="text-uppercase fw-semibold"
                          style={{
                            fontSize: "0.62rem",
                            color: isSelected ? "#E6C77E" : "#8B1E24",
                          }}
                        >
                          {item.group}
                        </div>
                        <div className="fw-semibold small mt-1 d-flex align-items-center gap-1 text-nowrap">
                          <i className={`bi ${item.icon}`} />
                          <span>{item.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          2. VIEW ROUTING: DEDICATED STATIC INVITATION CATEGORY PAGE OR HOME
      ====================================================================== */}
      {openedCategory ? (
        <div>
          <div className="container pt-3 d-sm-none">
            <button
              type="button"
              onClick={() => {
                setOpenedCategory(null);
                setActiveCategory("Christmas Party");
              }}
              className="btn btn-sm rounded-pill"
              style={{
                border: "1px solid rgba(200, 155, 60, 0.6)",
                backgroundColor: "#FFFFFF",
                color: "#23140E",
                fontWeight: 600,
              }}
            >
              <i className="bi bi-arrow-left me-1" />
              Back to collections
            </button>
          </div>

          {CategoryPage ? (
            <CategoryPage
              key={`cat-${openedCategory}-${catalogRefreshTick}`}
              user={user}
              hideFooter
              onRequireLogin={(template, openPaymentModal) => {
                setPendingCheckoutAction({ template, openPaymentModal });
                setLoginModalOpen(true);
              }}
              onPurchasesChanged={() => setPurchaseRefreshTick((t) => t + 1)}
            />
          ) : (
            <CategoryInvitationPage
              category={openedCategory}
              collection={COLLECTION_CATALOG[openedCategory]}
              user={user}
              onRequireLogin={(template, resumeAction) => {
                setPendingCheckoutAction({
                  template,
                  openPaymentModal: resumeAction,
                });
                setLoginModalOpen(true);
              }}
              onSaveTemplateDesign={handleSaveGreetingCardDesign}
              onBack={() => {
                setOpenedCategory(null);
                setActiveCategory("Christmas Party");
              }}
            />
          )}
        </div>
      ) : (
        <main>
          <section className="noel-hero-section py-4 py-md-5">
            {/*
            <video
              key={customVideoUrl || "default-video-1"}
              autoPlay
              loop
              muted
              playsInline
              poster={CANDLELIT_POSTER_URI}
              className="hero-bg-video"
            >
              {customVideoUrl && (
                <source src={customVideoUrl} type="video/mp4" />
              )}
              <source src="video_1.mp4" type="video/mp4" />
              <source src="/video_1.mp4" type="video/mp4" />
            </video>
            */}
            <video
              src={mainBackGroundVideo}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              poster={CANDLELIT_POSTER_URI}
              className="hero-bg-video"
            />

            <div className="hero-candlelit-overlay" />

            <div className="container-fluid px-3 px-lg-5 hero-content-layer my-auto pt-3 pt-md-4">
              <div className="row justify-content-center text-center">
                <div className="col-12 col-lg-8">
                  <span
                    className="badge rounded-pill px-3 py-2 mb-3 text-uppercase"
                    style={{
                      backgroundColor: "rgba(200, 155, 60, 0.22)",
                      border: "1px solid rgba(230, 199, 126, 0.55)",
                      color: "#E6C77E",
                      letterSpacing: "0.16em",
                      fontSize: "0.7rem",
                    }}
                  >
                    <i className="bi bi-stars me-1" />
                    Static Print &amp; Digital Atelier 2026
                  </span>

                  <h1
                    className="font-serif-editorial text-white fw-bold mb-3"
                    style={{
                      fontSize: "clamp(2rem, 4.4vw, 3.4rem)",
                      lineHeight: 1.15,
                    }}
                  >
                    Gather by Candlelight, Download in High Resolution
                  </h1>

                  <p
                    className="mx-auto mb-4"
                    style={{
                      maxWidth: "640px",
                      color: "#FAF6F0",
                      opacity: 0.92,
                      fontSize: "clamp(0.96rem, 1.4vw, 1.12rem)",
                    }}
                  >
                    Choose any category below to customize static invitations
                    for Kids&apos; Birthdays, Adult Milestones, Weddings, and
                    Holidays—ready to unlock and download as 300 DPI PNG cards.
                  </p>
                </div>
              </div>
            </div>

            <div className="container-fluid px-3 px-lg-5 hero-content-layer pt-3 pb-2">
              <div className="d-flex align-items-center justify-content-between mb-2">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="text-uppercase fw-bold"
                    style={{
                      color: "#E6C77E",
                      fontSize: "0.72rem",
                      letterSpacing: "0.16em",
                    }}
                  >
                    Open Static Invitation Categories
                  </span>
                </div>

                <div className="d-none d-md-flex align-items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollHeroSlider("left")}
                    className="btn btn-sm rounded-circle"
                    style={{
                      width: "34px",
                      height: "34px",
                      backgroundColor: "rgba(250, 246, 240, 0.16)",
                      border: "1px solid rgba(230, 199, 126, 0.45)",
                      color: "#FAF6F0",
                    }}
                  >
                    <i className="bi bi-chevron-left" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollHeroSlider("right")}
                    className="btn btn-sm rounded-circle"
                    style={{
                      width: "34px",
                      height: "34px",
                      backgroundColor: "rgba(250, 246, 240, 0.16)",
                      border: "1px solid rgba(230, 199, 126, 0.45)",
                      color: "#FAF6F0",
                    }}
                  >
                    <i className="bi bi-chevron-right" />
                  </button>
                </div>
              </div>

              <div ref={heroSliderRef} className="noel-overflow-row pb-2">
                {HERO_RECTANGLES.map((rect) => {
                  const isActive = activeCategory === rect.id;
                  return (
                    <button
                      key={rect.id}
                      type="button"
                      onClick={() => handleSelectCategory(rect.id)}
                      className={`noel-hero-rect-card ${
                        rect.isUpload ? "upload-card" : ""
                      } ${isActive ? "active" : ""}`}
                    >
                      <div className="d-flex align-items-center justify-content-between w-100">
                        <i
                          className={`bi ${rect.icon} fs-5`}
                          style={{
                            color: rect.isUpload
                              ? "#E6C77E"
                              : isActive
                                ? "#E6C77E"
                                : "#8B1E24",
                          }}
                        />
                        <span
                          className="badge rounded-pill"
                          style={{
                            fontSize: "0.62rem",
                            backgroundColor: rect.isUpload
                              ? "rgba(200, 155, 60, 0.25)"
                              : isActive
                                ? "rgba(255, 255, 255, 0.18)"
                                : "rgba(139, 30, 36, 0.1)",
                            color: rect.isUpload
                              ? "#E6C77E"
                              : isActive
                                ? "#FFFFFF"
                                : "#8B1E24",
                          }}
                        >
                          {rect.badge}
                        </span>
                      </div>

                      <div className="mt-2">
                        <div
                          className="fw-bold"
                          style={{ fontSize: "0.96rem" }}
                        >
                          {rect.title}
                        </div>
                        <div style={{ fontSize: "0.73rem", opacity: 0.85 }}>
                          {rect.subtitle}
                        </div>
                      </div>
                      {rect.isUpload && (
                        <div className="noel-upload-card-cta">
                          <span>Choose artwork</span>
                          <i className="bi bi-arrow-up-right" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/*
              <div className="d-flex justify-content-end mt-2">
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/mp4,video/*"
                  onChange={handleLocalVideoUpload}
                  className="d-none"
                />
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="btn btn-sm d-inline-flex align-items-center gap-1"
                  style={{
                    backgroundColor: "rgba(35, 20, 14, 0.72)",
                    border: "1px solid rgba(200, 155, 60, 0.45)",
                    color: "#E6C77E",
                    fontSize: "0.72rem",
                    borderRadius: "8px",
                  }}
                >
                  <i className="bi bi-film" />
                  <span>
                    {customVideoUrl
                      ? "Change Hero Video"
                      : "Preview Local video_1.mp4"}
                  </span>
                </button>
              </div>
              */}
            </div>
          </section>

          {/* Featured Suites & Custom Studio Section */}
          <section className="py-5">
            <div className="container">
              <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
                <div>
                  <span
                    className="text-uppercase fw-bold d-block"
                    style={{
                      fontSize: "0.72rem",
                      letterSpacing: "0.16em",
                      color: "#8B1E24",
                    }}
                  >
                    Curated Showcase
                  </span>
                  <h2
                    className="font-serif-editorial fw-bold mb-0"
                    style={{ color: "#23140E" }}
                  >
                    Featured Suites &amp; Custom Studio
                  </h2>
                </div>
                <span className="small text-muted">
                  Selected Filter:{" "}
                  <strong style={{ color: "#8B1E24" }}>{activeCategory}</strong>
                </span>
              </div>

              <div className="row g-4">
                <div className="col-12 col-md-6">
                  <div className="noel-grid-card h-100 p-4 p-lg-5 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                        <span
                          className="badge rounded-pill px-3 py-1 text-uppercase"
                          style={{
                            backgroundColor: "rgba(139, 30, 36, 0.1)",
                            color: "#8B1E24",
                            fontSize: "0.68rem",
                          }}
                        >
                          {currentCollection.eyebrow}
                        </span>
                        <span
                          className="small fw-semibold"
                          style={{ color: "#C89B3C" }}
                        >
                          {currentCollection.count}
                        </span>
                      </div>

                      <h3 className="font-serif-editorial fw-bold mb-2">
                        {currentCollection.title}
                      </h3>
                      <p className="text-muted mb-3">
                        {currentCollection.description}
                      </p>
                    </div>

                    <div className="pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
                      <span className="small text-muted">
                        {currentCollection.paperSpec}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectCategory("Kids' Bday")}
                        className="btn btn-sm fw-semibold px-3 py-2"
                        style={{
                          backgroundColor: "#23140E",
                          color: "#FAF6F0",
                          borderRadius: "10px",
                        }}
                      >
                        Browse Kids&apos; Bday Static Cards{" "}
                        <i className="bi bi-arrow-right ms-1" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-md-6">
                  <div className="noel-grid-card h-100 p-4 p-lg-5 d-flex flex-column justify-content-between">
                    <div>
                      <span
                        className="badge rounded-pill px-3 py-1 text-uppercase mb-3"
                        style={{
                          backgroundColor: "rgba(200, 155, 60, 0.18)",
                          color: "#6E151A",
                          fontSize: "0.68rem",
                        }}
                      >
                        Custom Studio
                      </span>
                      <h3 className="font-serif-editorial fw-bold mb-2">
                        Upload Your Own Artwork
                      </h3>
                      <p className="text-muted mb-3">
                        "Upload an image, customize your card text and envelope,
                        and preview every change live."
                      </p>
                    </div>

                    <div className="pt-3 border-top d-flex justify-content-between align-items-center">
                      <span className="small text-muted">
                        PNG, JPG &amp; SVG
                      </span>
                      <button
                        type="button"
                        onClick={() => setCustomStudioOpen(true)}
                        className="btn btn-sm fw-semibold px-3 py-2"
                        style={{
                          backgroundColor: "#8B1E24",
                          color: "#FFFFFF",
                          borderRadius: "10px",
                        }}
                      >
                        <i className="bi bi-cloud-arrow-up me-1" />
                        Upload Your Own
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Atelier in Motion: 3 Infinite-Looping Video Showcase Container */}
          <section className="pb-5">
            <div className="container">
              <div className="noel-video-showcase-wrap p-4 p-lg-5">
                <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
                  <div>
                    <span
                      className="text-uppercase fw-bold d-block"
                      style={{
                        fontSize: "0.72rem",
                        letterSpacing: "0.16em",
                        color: "#8B1E24",
                      }}
                    >
                      Atelier in Motion
                    </span>
                    <h2
                      className="font-serif-editorial fw-bold mb-1"
                      style={{ color: "#23140E" }}
                    >
                      See How Noel &amp; Co. Works
                    </h2>
                    <p className="text-muted small mb-0">
                      Watch live customization, quick walkthroughs, and animated
                      envelope reveals looping continuously.
                    </p>
                  </div>
                  <span
                    className="badge rounded-pill px-3 py-2"
                    style={{
                      backgroundColor: "#23140E",
                      color: "#E6C77E",
                      border: "1px solid rgba(200, 155, 60, 0.55)",
                      fontSize: "0.7rem",
                      letterSpacing: "0.08em",
                    }}
                  >
                    <i className="bi bi-arrow-repeat me-1" />
                    CONTINUOUS STUDIO PREVIEW
                  </span>
                </div>

                <div className="row g-4">
                  {STUDIO_SHOWCASE_VIDEOS.map((video) => (
                    <div key={video.id} className="col-12 col-md-4">
                      <article className="noel-video-tile h-100 d-flex flex-column">
                        <div className="noel-video-frame">
                          <video
                            src={video.src}
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload="auto"
                            aria-label={video.title}
                          />
                          <span
                            className="position-absolute top-0 start-0 m-2 badge rounded-pill"
                            style={{
                              backgroundColor: "rgba(35, 20, 14, 0.84)",
                              color: "#E6C77E",
                              border: "1px solid rgba(200, 155, 60, 0.55)",
                              fontSize: "0.66rem",
                            }}
                          >
                            {video.step}
                          </span>
                        </div>
                        <div className="p-3 p-lg-4 flex-grow-1 d-flex flex-column justify-content-between">
                          <div>
                            <h3
                              className="font-serif-editorial fw-bold fs-5 mb-1"
                              style={{ color: "#23140E" }}
                            >
                              {video.title}
                            </h3>
                            <p className="text-muted small mb-0">
                              {video.subtitle}
                            </p>
                          </div>
                        </div>
                      </article>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Live Invitation Examples Division (Flex Row & Grid) */}
          <section className="pb-5">
            <div className="container">
              <div className="noel-grid-card p-4 p-lg-5">
                <HomeInvitationExamplesRow
                  key={`home-examples-${catalogRefreshTick}`}
                  user={user}
                  onRequireLogin={(template, openPaymentModal) => {
                    setPendingCheckoutAction({ template, openPaymentModal });
                    setLoginModalOpen(true);
                  }}
                  onPurchasesChanged={() =>
                    setPurchaseRefreshTick((tick) => tick + 1)
                  }
                  onBrowseCategory={(categoryName) =>
                    handleSelectCategory(categoryName)
                  }
                />
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          2B. EDITORIAL SITE FOOTER
      ====================================================================== */}
      <footer className="noel-site-footer pt-5 pb-4 mt-4">
        <div className="container-fluid px-3 px-lg-5">
          <div className="row g-4 pb-4">
            <div className="col-12 col-lg-3">
              <div className="d-flex align-items-center gap-3 mb-3">
                <img
                  src="/noel-symbol.svg"
                  alt="Noel & Co. emblem"
                  style={{
                    width: "42px",
                    height: "42px",
                    borderRadius: "10px",
                    border: "1px solid rgba(200, 155, 60, 0.45)",
                  }}
                />
                <div>
                  <div
                    className="font-serif-editorial fw-bold"
                    style={{
                      letterSpacing: "0.18em",
                      fontSize: "1.15rem",
                      color: "#FAF6F0",
                    }}
                  >
                    NOEL &amp; CO.
                  </div>
                  <div
                    style={{
                      fontSize: "0.62rem",
                      letterSpacing: "0.24em",
                      textTransform: "uppercase",
                      color: "#E6C77E",
                      fontWeight: 700,
                    }}
                  >
                    Stationery Atelier
                  </div>
                </div>
              </div>

              <p
                className="mb-3"
                style={{
                  color: "rgba(250, 246, 240, 0.72)",
                  fontSize: "0.86rem",
                  maxWidth: "32ch",
                  lineHeight: 1.6,
                }}
              >
                Bespoke digital stationery with living 3D envelope reveals,
                customizable typography, and print-ready 1080×1440 PNG suites.
              </p>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  onClick={handleScrollToTop}
                  className="btn btn-sm rounded-pill px-3 py-1"
                  style={{
                    border: "1px solid rgba(200, 155, 60, 0.5)",
                    color: "#E6C77E",
                    backgroundColor: "rgba(255, 255, 255, 0.04)",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  <i className="bi bi-arrow-up me-1" />
                  Back to Top
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setContactSubmitted(false);
                    setInfoModalTab("contact");
                  }}
                  aria-label="Email Noel & Co."
                  className="btn btn-sm rounded-circle"
                  style={{
                    width: "32px",
                    height: "32px",
                    border: "1px solid rgba(200, 155, 60, 0.45)",
                    color: "#FAF6F0",
                    backgroundColor: "rgba(255, 255, 255, 0.04)",
                  }}
                >
                  <i className="bi bi-envelope" />
                </button>
              </div>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <h6 className="noel-footer-heading">Invitations</h6>
              <div className="d-flex flex-column align-items-start">
                {[
                  { id: "Holiday", label: "Holiday & NYE" },
                  { id: "Kids' Bday", label: "Kids' Bday" },
                  { id: "Adult Bday", label: "Adult Bday" },
                  { id: "Wedding", label: "Wedding Suites" },
                  { id: "Baby", label: "Baby Showers" },
                  { id: "Parties", label: "Parties & Galas" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      handleSelectCategory(item.id);
                      handleScrollToTop();
                    }}
                    className="noel-footer-link"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <h6 className="noel-footer-heading">Cards &amp; Studio</h6>
              <div className="d-flex flex-column align-items-start">
                {[
                  "Christmas Card",
                  "Holiday Card",
                  "New Year Card",
                  "Thanksgiving",
                ].map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      handleSelectCategory(label);
                      handleScrollToTop();
                    }}
                    className="noel-footer-link"
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setCustomStudioOpen(true)}
                  className="noel-footer-link"
                >
                  <i className="bi bi-cloud-arrow-up" />
                  <span>Upload Your Own</span>
                </button>
              </div>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <h6 className="noel-footer-heading">Company</h6>
              <div className="d-flex flex-column align-items-start">
                {[
                  { id: "about", label: "About Us" },
                  { id: "contact", label: "Contact Us" },
                  { id: "careers", label: "Careers" },
                  { id: "press", label: "Artists & Press" },
                  { id: "faq", label: "Help & FAQ" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setContactSubmitted(false);
                      setAppliedRole("");
                      setInfoModalTab(item.id);
                    }}
                    className="noel-footer-link"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-6 col-md-3 col-lg-3">
              <h6 className="noel-footer-heading">Member &amp; Legal</h6>
              <div className="d-flex flex-column align-items-start mb-3">
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(true)}
                  className="noel-footer-link"
                >
                  <i className="bi bi-box-arrow-in-right" />
                  <span>{user ? "Switch Account" : "Member Sign In"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(true)}
                  className="noel-footer-link"
                >
                  <i className="bi bi-person-circle" />
                  <span>
                    Profile &amp; Unlocked ({user ? userUnlockedList.length : 0}
                    )
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setInfoModalTab("privacy")}
                  className="noel-footer-link"
                >
                  Privacy Policy
                </button>
                <button
                  type="button"
                  onClick={() => setInfoModalTab("terms")}
                  className="noel-footer-link"
                >
                  Terms of Service
                </button>
              </div>

              <div
                className="p-3 rounded-3"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(200, 155, 60, 0.25)",
                  fontSize: "0.78rem",
                  color: "rgba(250, 246, 240, 0.78)",
                }}
              >
                <div className="fw-semibold text-warning mb-1">
                  Export Quality
                </div>
                1080 × 1440 px PNG • Custom Wax Seals &amp; Envelope Liners
              </div>
            </div>
          </div>

          <div className="noel-footer-bottom pt-3 d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <span>
              &copy; {new Date().getFullYear()} Noel &amp; Co. Stationery
              Atelier. All rights reserved.
            </span>
            <div className="d-flex flex-wrap align-items-center gap-3">
              <button
                type="button"
                onClick={() => setInfoModalTab("faq")}
                className="noel-footer-link"
                style={{ fontSize: "0.78rem" }}
              >
                FAQ
              </button>
              <button
                type="button"
                onClick={() => setInfoModalTab("privacy")}
                className="noel-footer-link"
                style={{ fontSize: "0.78rem" }}
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => setInfoModalTab("terms")}
                className="noel-footer-link"
                style={{ fontSize: "0.78rem" }}
              >
                Terms
              </button>
              <span style={{ color: "#E6C77E" }}>
                ✦ Crafted with Crimson Wax &amp; Champagne Gold
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          3. GLOBAL DRAWERS & MODALS (Rendered on top of BOTH Home & Categories)
      ====================================================================== */}
      {drawerOpen && (
        <>
          <div
            className="offcanvas-backdrop fade show"
            onClick={() => setDrawerOpen(false)}
            style={{ zIndex: 1040 }}
          />
          <aside
            role="dialog"
            aria-modal="true"
            className="offcanvas offcanvas-start show noel-offcanvas"
            style={{ visibility: "visible", zIndex: 1045 }}
          >
            <div className="offcanvas-header border-bottom">
              <div>
                <h5 className="offcanvas-title font-serif-editorial fw-bold mb-0">
                  NOEL &amp; CO.
                </h5>
                <small className="text-muted">Static Invitation Suites</small>
              </div>
              <button
                type="button"
                className="btn-close shadow-none"
                onClick={() => setDrawerOpen(false)}
              />
            </div>

            <div className="offcanvas-body">
              {MENU_CATEGORIES.map((category, idx) => (
                <div
                  key={category.id}
                  className={idx > 0 ? "mt-4 pt-3 border-top" : ""}
                >
                  <div className="d-flex align-items-center gap-2 mb-2 px-2">
                    <i
                      className={`bi ${category.icon}`}
                      style={{ color: "#8B1E24" }}
                    />
                    <h6
                      className="text-uppercase fw-bold mb-0"
                      style={{ fontSize: "0.74rem", color: "#8B1E24" }}
                    >
                      {category.head}
                    </h6>
                  </div>

                  <div className="d-flex flex-column gap-1">
                    {category.subheads.map((subhead) => (
                      <button
                        key={subhead}
                        type="button"
                        onClick={() =>
                          handleSelectCategory(subhead, { closeDrawer: true })
                        }
                        className={`noel-drawer-subhead ${
                          activeCategory === subhead ? "active" : ""
                        }`}
                      >
                        <span>{subhead}</span>
                        <i className="bi bi-chevron-right small opacity-50" />
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </>
      )}

      {/* LOGIN MODAL (SLEEK GLASSMORPHIC CARD) */}
      {loginModalOpen && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => {
              setLoginModalOpen(false);
              setLoginError("");
            }}
            style={{
              zIndex: 1090,
              backgroundColor: "rgba(14, 10, 12, 0.76)",
              backdropFilter: "blur(8px)",
            }}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="modal fade show d-block"
            style={{ zIndex: 1095 }}
            onClick={() => {
              setLoginModalOpen(false);
              setLoginError("");
            }}
          >
            <div
              className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
              style={{ maxWidth: "430px" }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-content border-0 bg-transparent shadow-none">
                <div className="noel-glass-auth-card">
                  <div className="noel-glass-auth-inner">
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <h3
                          className="fw-bold mb-1"
                          style={{ fontSize: "1.8rem" }}
                        >
                          {authMode === "register" || authMode === "register-verify"
                            ? "Create account"
                            : authMode === "otp"
                              ? "Quick OTP"
                              : authMode === "complete-phone"
                                ? "Add mobile number"
                                : "Sign in"}
                        </h3>
                        <p
                          className="mb-0 small"
                          style={{ color: "rgba(250, 246, 240, 0.78)" }}
                        >
                          {authMode === "register"
                            ? "Enter your email address. We will verify it with a one-time code."
                            : authMode === "register-verify"
                              ? "Enter the verification code sent to your email."
                            : authMode === "otp"
                              ? "Verify with a 6-digit code."
                              : authMode === "complete-phone"
                                ? "One last step to finish your Noel & Co. account."
                                : "Good to see you again."}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label="Close"
                        onClick={() => {
                          setLoginModalOpen(false);
                          setLoginError("");
                        }}
                        className="btn btn-sm rounded-circle text-white"
                        style={{
                          width: "32px",
                          height: "32px",
                          backgroundColor: "rgba(250, 246, 240, 0.12)",
                          border: "1px solid rgba(230, 199, 126, 0.3)",
                        }}
                      >
                        <i
                          className="bi bi-x-lg"
                          style={{ fontSize: "0.75rem" }}
                        />
                      </button>
                    </div>

                    {pendingCheckoutAction?.template && (
                      <div
                        className="py-2 px-3 rounded-3 small mb-3"
                        style={{
                          backgroundColor: "rgba(230, 199, 126, 0.2)",
                          border: "1px solid rgba(230, 199, 126, 0.45)",
                          color: "#FAF6F0",
                        }}
                      >
                        Sign in to unlock{" "}
                        <strong>{pendingCheckoutAction.template.title}</strong>
                      </div>
                    )}

                    {authMode === "register-verify" ? (
                      <form onSubmit={handleVerifyRegistration} noValidate>
                        <div
                          className="py-2 px-3 rounded-3 small mb-3"
                          style={{
                            backgroundColor: "rgba(230, 199, 126, 0.14)",
                            border: "1px solid rgba(230, 199, 126, 0.35)",
                          }}
                        >
                          Code sent to <strong>{registrationPending?.email}</strong>.
                        </div>
                        {otpSentInfo && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3"
                            style={{
                              backgroundColor: "rgba(34, 197, 94, 0.2)",
                              border: "1px solid rgba(34, 197, 94, 0.45)",
                            }}
                          >
                            A new verification code was sent to your email.
                          </div>
                        )}
                        {[
                          {
                            key: "emailOtp",
                            label: "Email verification code",
                            icon: "bi-envelope",
                          },
                        ].map((field) => (
                          <div className="mb-3" key={field.key}>
                            <label
                              className="form-label small mb-1"
                              style={{ color: "rgba(250,246,240,0.88)" }}
                            >
                              <i className={`bi ${field.icon} me-1`} />
                              {field.label}
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={6}
                              value={registrationCodes[field.key]}
                              onChange={(e) =>
                                setRegistrationCodes((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 6),
                                }))
                              }
                              placeholder="• • • • • •"
                              className="form-control noel-glass-input text-center fw-bold"
                              style={{ letterSpacing: "0.3em" }}
                            />
                          </div>
                        ))}
                        {loginError && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3"
                            style={{
                              backgroundColor: "rgba(185, 28, 28, 0.32)",
                              border: "1px solid rgba(248, 113, 113, 0.5)",
                            }}
                          >
                            {loginError}
                          </div>
                        )}
                        <button
                          type="submit"
                          disabled={authBusy}
                          className="btn w-100 noel-glass-cta mb-2"
                        >
                          {authBusy ? "Verifying..." : "Verify & Create account →"}
                        </button>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={handleResendRegistrationCodes}
                          className="btn btn-link btn-sm w-100 text-white"
                        >
                          Resend email verification code
                        </button>
                      </form>
                    ) : authMode === "complete-phone" ? (
                      <form onSubmit={handleCompletePhoneSubmit} noValidate>
                        {user?.email && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3 d-flex align-items-center gap-2"
                            style={{
                              backgroundColor: "rgba(230, 199, 126, 0.14)",
                              border: "1px solid rgba(230, 199, 126, 0.35)",
                            }}
                          >
                            <i className="bi bi-google" />
                            <span>
                              Signed in as <strong>{user.email}</strong>
                            </span>
                          </div>
                        )}

                        <div className="mb-3">
                          <label
                            className="form-label small mb-1"
                            style={{ color: "rgba(250,246,240,0.88)" }}
                          >
                            Mobile number *
                          </label>
                          <input
                            type="tel"
                            value={loginForm.phone}
                            onChange={(e) =>
                              setLoginForm({
                                ...loginForm,
                                phone: e.target.value,
                              })
                            }
                            placeholder="+919876543210"
                            className="form-control noel-glass-input"
                          />
                        </div>

                        {loginError && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3"
                            style={{
                              backgroundColor: "rgba(185, 28, 28, 0.32)",
                              border: "1px solid rgba(248, 113, 113, 0.5)",
                            }}
                          >
                            {loginError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="btn w-100 noel-glass-cta mb-3"
                        >
                          {authBusy ? "Saving..." : "Save mobile & Continue →"}
                        </button>

                        <div className="text-center small">
                          <button
                            type="button"
                            onClick={() => {
                              logoutUserSession();
                              setUser(null);
                              setAuthMode("login");
                              setLoginError("");
                            }}
                            className="btn btn-link btn-sm text-white p-0 fw-semibold"
                          >
                            Use a different account
                          </button>
                        </div>
                      </form>
                    ) : authMode === "otp" ? (
                      <form onSubmit={handleVerifyOtp} noValidate>
                        <div className="d-flex gap-2 mb-3">
                          {[
                            {
                              id: "email",
                              label: "Email OTP",
                              icon: "bi-envelope",
                              ready: otpStatus.emailConfigured,
                            },
                          ].map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => {
                                setOtpForm((prev) => ({
                                  ...prev,
                                  channel: ch.id,
                                  identifier: "",
                                  otp: "",
                                }));
                                setOtpSentInfo(null);
                                setLoginError("");
                              }}
                              className="btn flex-grow-1 noel-glass-pill d-inline-flex align-items-center justify-content-center gap-1"
                              style={{
                                backgroundColor:
                                  otpForm.channel === ch.id
                                    ? "#FAF6F0"
                                    : "rgba(250, 246, 240, 0.1)",
                                color:
                                  otpForm.channel === ch.id
                                    ? "#23140E"
                                    : "#FAF6F0",
                              }}
                            >
                              <i className={`bi ${ch.icon}`} />
                              <span>{ch.label}</span>
                              {otpStatus.checked && ch.ready && (
                                <span
                                  className="rounded-circle d-inline-block"
                                  style={{
                                    width: "6px",
                                    height: "6px",
                                    backgroundColor: "#22c55e",
                                  }}
                                />
                              )}
                            </button>
                          ))}
                        </div>

                        <div className="mb-3">
                          <label
                            className="form-label small mb-1"
                            style={{ color: "rgba(250,246,240,0.88)" }}
                          >
                            {otpForm.channel === "email"
                              ? "Email address"
                              : "Mobile number"}
                          </label>
                          <div className="d-flex gap-2">
                            <input
                              type={
                                otpForm.channel === "email" ? "email" : "tel"
                              }
                              value={otpForm.identifier}
                              onChange={(e) =>
                                setOtpForm({
                                  ...otpForm,
                                  identifier: e.target.value,
                                })
                              }
                              placeholder={
                                otpForm.channel === "email"
                                  ? "you@studio.com"
                                  : "+919876543210"
                              }
                              className="form-control noel-glass-input"
                            />
                            <button
                              type="button"
                              disabled={authBusy || otpCooldown > 0}
                              onClick={handleSendOtp}
                              className="btn flex-shrink-0 px-3 fw-semibold"
                              style={{
                                backgroundColor: "rgba(230, 199, 126, 0.22)",
                                border: "1px solid rgba(230, 199, 126, 0.38)",
                                color: "#FAF6F0",
                                borderRadius: "12px",
                                fontSize: "0.82rem",
                              }}
                            >
                              {otpCooldown > 0 ? `${otpCooldown}s` : "Send"}
                            </button>
                          </div>
                        </div>

                        {otpSentInfo && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3"
                            style={{
                              backgroundColor: "rgba(34, 197, 94, 0.2)",
                              border: "1px solid rgba(34, 197, 94, 0.45)",
                            }}
                          >
                            Code sent to{" "}
                            <strong>{otpSentInfo.identifier}</strong>
                          </div>
                        )}

                        <div className="mb-3">
                          <label
                            className="form-label small mb-1"
                            style={{ color: "rgba(250,246,240,0.88)" }}
                          >
                            6-digit code
                          </label>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otpForm.otp}
                            onChange={(e) =>
                              setOtpForm({
                                ...otpForm,
                                otp: e.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 6),
                              })
                            }
                            placeholder="• • • • • •"
                            className="form-control noel-glass-input text-center fw-bold"
                            style={{ letterSpacing: "0.3em" }}
                          />
                        </div>

                        {loginError && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3"
                            style={{
                              backgroundColor: "rgba(185, 28, 28, 0.32)",
                              border: "1px solid rgba(248, 113, 113, 0.5)",
                            }}
                          >
                            {loginError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="btn w-100 noel-glass-cta mb-3"
                        >
                          {authBusy ? "Verifying..." : "Verify & Sign in →"}
                        </button>

                        <div className="text-center small">
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode("login");
                              setLoginError("");
                            }}
                            className="btn btn-link btn-sm text-white p-0 fw-semibold"
                          >
                            Back to password sign in
                          </button>
                        </div>
                      </form>
                    ) : (
                      <form onSubmit={handleLoginSubmit} noValidate>
                        {authMode === "register" && (
                          <div className="mb-2">
                            <label
                              className="form-label small mb-1"
                              style={{ color: "rgba(250,246,240,0.88)" }}
                            >
                              Full name *
                            </label>
                            <input
                              type="text"
                              value={loginForm.name}
                              onChange={(e) =>
                                setLoginForm({
                                  ...loginForm,
                                  name: e.target.value,
                                })
                              }
                              placeholder="Clara Vance"
                              className="form-control noel-glass-input"
                            />
                          </div>
                        )}

                        <div
                          className={authMode === "register" ? "mb-2" : "mb-3"}
                        >
                          <label
                            className="form-label small mb-1"
                            style={{ color: "rgba(250,246,240,0.88)" }}
                          >
                            {authMode === "register"
                              ? "Email address *"
                              : "Email or mobile number"}
                          </label>
                          {authMode === "register" ? (
                            <div className="d-flex gap-2">
                              <input
                                type="email"
                                value={loginForm.email}
                                onChange={(e) => {
                                  setLoginForm({
                                    ...loginForm,
                                    email: e.target.value,
                                  });
                                  setEmailVerification({
                                    otpSent: false,
                                    otp: "",
                                    verified: false,
                                  });
                                }}
                                placeholder="you@studio.com"
                                className="form-control noel-glass-input"
                              />
                              <button
                                type="button"
                                disabled={authBusy || otpCooldown > 0 || emailVerification.verified}
                                onClick={handleSendRegistrationEmailOtp}
                                className="btn flex-shrink-0 px-3 fw-semibold"
                                style={{
                                  backgroundColor: "rgba(230, 199, 126, 0.22)",
                                  border: "1px solid rgba(230, 199, 126, 0.38)",
                                  color: "#FAF6F0",
                                  borderRadius: "12px",
                                  fontSize: "0.82rem",
                                }}
                              >
                                {emailVerification.verified
                                  ? "Verified"
                                  : otpCooldown > 0
                                    ? `${otpCooldown}s`
                                    : "Verify"}
                              </button>
                            </div>
                          ) : (
                            <input
                              type="text"
                              value={loginForm.email}
                              onChange={(e) =>
                                setLoginForm({
                                  ...loginForm,
                                  email: e.target.value,
                                })
                              }
                              placeholder="you@studio.com or +91..."
                              className="form-control noel-glass-input"
                            />
                          )}
                        </div>

                        {authMode === "register" && emailVerification.otpSent && !emailVerification.verified && (
                          <div className="mb-3">
                            <label
                              className="form-label small mb-1"
                              style={{ color: "rgba(250,246,240,0.88)" }}
                            >
                              6-digit email verification code
                            </label>
                            <div className="d-flex gap-2">
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={emailVerification.otp}
                                onChange={(e) =>
                                  setEmailVerification((prev) => ({
                                    ...prev,
                                    otp: e.target.value.replace(/\D/g, "").slice(0, 6),
                                  }))
                                }
                                placeholder="• • • • • •"
                                className="form-control noel-glass-input text-center fw-bold"
                                style={{ letterSpacing: "0.3em" }}
                              />
                              <button
                                type="button"
                                disabled={authBusy}
                                onClick={handleVerifyRegistrationEmailOtp}
                                className="btn flex-shrink-0 px-3 fw-semibold"
                                style={{
                                  backgroundColor: "rgba(230, 199, 126, 0.22)",
                                  border: "1px solid rgba(230, 199, 126, 0.38)",
                                  color: "#FAF6F0",
                                  borderRadius: "12px",
                                  fontSize: "0.82rem",
                                }}
                              >
                                Verify code
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="mb-3">
                          <label
                            className="form-label small mb-1"
                            style={{ color: "rgba(250,246,240,0.88)" }}
                          >
                            Password {authMode === "register" ? "*" : ""}
                          </label>
                          <div className="position-relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={loginForm.password}
                              onChange={(e) =>
                                setLoginForm({
                                  ...loginForm,
                                  password: e.target.value,
                                })
                              }
                              placeholder="••••••••"
                              className="form-control noel-glass-input pe-5"
                            />
                            <button
                              type="button"
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              onClick={() => setShowPassword((p) => !p)}
                              className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-1 text-white border-0 bg-transparent"
                              style={{ opacity: 0.8 }}
                            >
                              <i
                                className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
                              />
                            </button>
                          </div>
                        </div>

                        {authMode === "login" ? (
                          <div className="d-flex align-items-center justify-content-between mb-3 small">
                            <div className="form-check mb-0">
                              <input
                                id="noel-remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) =>
                                  setRememberMe(e.target.checked)
                                }
                                className="form-check-input"
                              />
                              <label
                                htmlFor="noel-remember-me"
                                className="form-check-label"
                                style={{ color: "rgba(250,246,240,0.84)" }}
                              >
                                Remember me
                              </label>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setAuthMode("otp");
                                setLoginError("");
                              }}
                              className="btn btn-link btn-sm p-0 text-white"
                              style={{
                                textDecoration: "underline",
                                opacity: 0.88,
                              }}
                            >
                              Sign in with OTP?
                            </button>
                          </div>
                        ) : (
                          <div className="mb-3">
                            <div className="form-check">
                              <input
                                id="join-creator-check"
                                type="checkbox"
                                checked={loginForm.wantsCreator}
                                onChange={(e) =>
                                  setLoginForm({
                                    ...loginForm,
                                    wantsCreator: e.target.checked,
                                  })
                                }
                                className="form-check-input"
                              />
                              <label
                                htmlFor="join-creator-check"
                                className="form-check-label small"
                                style={{ color: "rgba(250,246,240,0.88)" }}
                              >
                                Join as a Creator (publish designs)
                              </label>
                            </div>
                            {loginForm.wantsCreator && (
                              <input
                                type="text"
                                placeholder="Studio / Brand Name"
                                value={loginForm.studioName}
                                onChange={(e) =>
                                  setLoginForm({
                                    ...loginForm,
                                    studioName: e.target.value,
                                  })
                                }
                                className="form-control noel-glass-input mt-2"
                              />
                            )}
                          </div>
                        )}

                        {loginError && (
                          <div
                            className="py-2 px-3 rounded-3 small mb-3"
                            style={{
                              backgroundColor: "rgba(185, 28, 28, 0.32)",
                              border: "1px solid rgba(248, 113, 113, 0.5)",
                            }}
                          >
                            {loginError}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy || (authMode === "register" && !emailVerification.verified)}
                          className="btn w-100 noel-glass-cta"
                        >
                          {authBusy
                            ? "Please wait..."
                            : authMode === "register"
                              ? "Create account →"
                              : "Sign in →"}
                        </button>
                      </form>
                    )}

                    {/* Divider + Continue Options */}
                    {authMode !== "complete-phone" &&
                      authMode !== "register-verify" && (
                      <>
                        <div className="d-flex align-items-center gap-3 my-3">
                          <div
                            className="flex-grow-1"
                            style={{
                              height: "1px",
                              backgroundColor: "rgba(230,199,126,0.24)",
                            }}
                          />
                          <span
                            className="small"
                            style={{
                              color: "rgba(250,246,240,0.72)",
                              fontSize: "0.75rem",
                            }}
                          >
                            {authMode === "register"
                              ? "or create with Google + mobile"
                              : "or continue with"}
                          </span>
                          <div
                            className="flex-grow-1"
                            style={{
                              height: "1px",
                              backgroundColor: "rgba(230,199,126,0.24)",
                            }}
                          />
                        </div>

                        {authMode === "register" ? (
                          <div className="mb-3">
                            <button
                              type="button"
                              disabled={authBusy}
                              onClick={() => {
                                if (!googleOAuthStatus.configured) {
                                  setLoginError(
                                    "Google OAuth needs GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in .env.",
                                  );
                                  return;
                                }
                                window.location.href = getGoogleOAuthStartUrl({
                                  wantsCreator: loginForm.wantsCreator,
                                  phone: loginForm.phone.trim(),
                                });
                              }}
                              className="btn w-100 noel-glass-icon-btn"
                            >
                              <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                aria-hidden="true"
                              >
                                <path
                                  fill="#4285F4"
                                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                />
                                <path
                                  fill="#34A853"
                                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                                />
                                <path
                                  fill="#FBBC05"
                                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                />
                                <path
                                  fill="#EA4335"
                                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                />
                              </svg>
                              <span>Continue with Google (+ Mobile)</span>
                            </button>
                          </div>
                        ) : (
                          <div className="row g-2 mb-3">
                            <div className="col-6">
                              <button
                                type="button"
                                disabled={authBusy}
                                title="Continue with Google"
                                aria-label="Continue with Google"
                                onClick={() => {
                                  if (!googleOAuthStatus.configured) {
                                    setLoginError(
                                      "Google OAuth needs GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET in .env.",
                                    );
                                    return;
                                  }
                                  window.location.href = getGoogleOAuthStartUrl(
                                    {
                                      wantsCreator: false,
                                    },
                                  );
                                }}
                                className="btn w-100 noel-glass-icon-btn"
                              >
                                <svg
                                  width="17"
                                  height="17"
                                  viewBox="0 0 24 24"
                                  aria-hidden="true"
                                >
                                  <path
                                    fill="#4285F4"
                                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                                  />
                                  <path
                                    fill="#34A853"
                                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                                  />
                                  <path
                                    fill="#FBBC05"
                                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                                  />
                                  <path
                                    fill="#EA4335"
                                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                                  />
                                </svg>
                              </button>
                            </div>
                            <div className="col-6">
                              <button
                                type="button"
                                disabled={authBusy}
                                title="Email OTP"
                                aria-label="Sign in with Email OTP"
                                onClick={() => {
                                  setAuthMode("otp");
                                  setOtpForm((p) => ({
                                    ...p,
                                    channel: "email",
                                    identifier: "",
                                    otp: "",
                                  }));
                                  setOtpSentInfo(null);
                                  setLoginError("");
                                }}
                                className="btn w-100 noel-glass-icon-btn"
                              >
                                <i className="bi bi-envelope fs-5" />
                              </button>
                            </div>
                          </div>
                          )}

                        <div className="text-center small mb-2">
                          {authMode === "register" ? (
                            <span style={{ color: "rgba(250,246,240,0.82)" }}>
                              Already have an account?{" "}
                              <button
                                type="button"
                                onClick={() => {
                                  setAuthMode("login");
                                  setLoginError("");
                                }}
                                className="btn btn-link btn-sm p-0 text-white fw-bold"
                                style={{ textDecoration: "underline" }}
                              >
                                Sign in
                              </button>
                            </span>
                          ) : (
                            <span style={{ color: "rgba(250,246,240,0.82)" }}>
                              New to Noel &amp; Co.?{" "}
                              <button
                                type="button"
                                onClick={() => {
                                  setAuthMode("register");
                                  setLoginError("");
                                }}
                                className="btn btn-link btn-sm p-0 text-white fw-bold"
                                style={{ textDecoration: "underline" }}
                              >
                                Create an account
                              </button>
                            </span>
                          )}
                        </div>
                      </>
                    )}

                    <div
                      className="text-center"
                      style={{
                        fontSize: "0.7rem",
                        color: "rgba(255,255,255,0.58)",
                      }}
                    >
                      Quick test:{" "}
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => handleDemoLogin("creator")}
                        className="btn btn-link p-0 text-white-50"
                        style={{ fontSize: "0.7rem" }}
                      >
                        Demo Creator
                      </button>
                      {" · "}
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => handleDemoLogin("admin")}
                        className="btn btn-link p-0 text-white-50"
                        style={{ fontSize: "0.7rem" }}
                      >
                        Demo Admin
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* PROFILE & UNLOCKED DOWNLOADS MODAL */}
      {profileModalOpen && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setProfileModalOpen(false)}
            style={{ zIndex: 1090 }}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="modal fade show d-block"
            style={{ zIndex: 1095 }}
            onClick={() => setProfileModalOpen(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered modal-dialog-scrollable"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="modal-content border-0 shadow-lg"
                style={{ backgroundColor: "#FAF6F0", borderRadius: "18px" }}
              >
                <div className="modal-header border-bottom">
                  <h5 className="modal-title font-serif-editorial fw-bold">
                    Account &amp; Unlocked Invitations
                  </h5>
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    onClick={() => setProfileModalOpen(false)}
                  />
                </div>

                <div className="modal-body p-4">
                  {user ? (
                    <div>
                      <div className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 bg-white border mb-4">
                        <div className="d-flex align-items-center gap-3">
                          {user.avatarUrl ? (
                            <img
                              src={user.avatarUrl}
                              alt={user.name}
                              className="rounded-circle flex-shrink-0"
                              style={{
                                width: "54px",
                                height: "54px",
                                objectFit: "cover",
                                border: "2px solid #C89B3C",
                              }}
                            />
                          ) : (
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                              style={{
                                width: "54px",
                                height: "54px",
                                backgroundColor: "#8B1E24",
                                color: "#FAF6F0",
                                fontSize: "1.2rem",
                              }}
                            >
                              {user.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <h6 className="fw-bold mb-0">{user.name}</h6>
                            <div className="small text-muted">
                              {user.email || user.phone}
                            </div>
                            {user.email && user.phone && (
                              <div className="small text-muted">
                                {user.phone}
                              </div>
                            )}
                            <div className="d-flex flex-wrap gap-1 mt-1">
                              <span
                                className="badge"
                                style={{
                                  backgroundColor: "#C89B3C",
                                  color: "#23140E",
                                }}
                              >
                                {user.tier}
                              </span>
                              {user.studioName && (
                                <span className="badge bg-light text-dark border">
                                  {user.studioName}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {user.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileModalOpen(false);
                              setAdminModalOpen(true);
                            }}
                            className="btn btn-sm rounded-pill px-3 fw-semibold"
                            style={{
                              backgroundColor: "#23140E",
                              color: "#E6C77E",
                            }}
                          >
                            Open Admin Panel
                          </button>
                        )}
                      </div>

                      {user.role === "user" && (
                        <div className="p-3 rounded-4 bg-white border mb-4">
                          <h6
                            className="text-uppercase fw-bold mb-2"
                            style={{ fontSize: "0.72rem", color: "#8B1E24" }}
                          >
                            Become a Creator / Contributor
                          </h6>
                          <form
                            onSubmit={handleApplyCreator}
                            className="d-flex flex-column gap-2"
                          >
                            <input
                              type="text"
                              placeholder="Studio Name *"
                              value={creatorForm.studioName}
                              onChange={(e) =>
                                setCreatorForm({
                                  ...creatorForm,
                                  studioName: e.target.value,
                                })
                              }
                              className="form-control form-control-sm"
                              required
                            />
                            <input
                              type="url"
                              placeholder="Portfolio URL (optional)"
                              value={creatorForm.portfolioUrl}
                              onChange={(e) =>
                                setCreatorForm({
                                  ...creatorForm,
                                  portfolioUrl: e.target.value,
                                })
                              }
                              className="form-control form-control-sm"
                            />
                            <button
                              type="submit"
                              className="btn btn-sm fw-semibold align-self-start px-3"
                              style={{
                                backgroundColor: "#23140E",
                                color: "#FAF6F0",
                              }}
                            >
                              Activate Creator Studio
                            </button>
                            {creatorMsg && (
                              <div className="small text-success fw-semibold">
                                {creatorMsg}
                              </div>
                            )}
                          </form>
                        </div>
                      )}

                      {mySubmissions.length > 0 && (
                        <div className="mb-4">
                          <h6
                            className="text-uppercase fw-bold mb-2"
                            style={{ fontSize: "0.72rem", color: "#8B1E24" }}
                          >
                            My Submitted Designs ({mySubmissions.length})
                          </h6>
                          <ul className="list-group">
                            {mySubmissions.map((sub) => (
                              <li
                                key={sub.slotId}
                                className="list-group-item d-flex justify-content-between align-items-center"
                              >
                                <div>
                                  <div className="fw-semibold small">
                                    {sub.title}
                                  </div>
                                  <div
                                    className="text-muted"
                                    style={{ fontSize: "0.72rem" }}
                                  >
                                    {sub.moderationNote || "Submitted"}
                                  </div>
                                </div>
                                <span
                                  className={`badge text-uppercase ${
                                    sub.status === "rejected"
                                      ? "bg-danger"
                                      : sub.status === "pending"
                                        ? "bg-warning text-dark"
                                        : "bg-success"
                                  }`}
                                >
                                  {sub.status || "approved"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <h6
                        className="text-uppercase fw-bold mb-2"
                        style={{ fontSize: "0.72rem", color: "#8B1E24" }}
                      >
                        Paid &amp; Unlocked Static Cards (
                        {userUnlockedList.length})
                      </h6>

                      {userUnlockedList.length > 0 ? (
                        <ul className="list-group mb-4">
                          {userUnlockedList.map((item) => (
                            <li
                              key={item.templateId}
                              className="list-group-item d-flex justify-content-between align-items-center"
                            >
                              <div>
                                <div className="fw-semibold small">
                                  {item.templateTitle}
                                </div>
                                <div
                                  className="text-muted"
                                  style={{ fontSize: "0.72rem" }}
                                >
                                  Paid ₹{item.amount} &bull;{" "}
                                  {item.paymentMethod}
                                </div>
                              </div>
                              <span className="badge bg-success-subtle text-success">
                                Unlocked
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="small text-muted mb-4">
                          No static invitations unlocked yet. Open any category
                          and click <strong>Pay &amp; Download</strong> to
                          unlock a card.
                        </p>
                      )}

                      <div className="d-flex justify-content-between gap-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="btn btn-outline-danger btn-sm px-3"
                        >
                          Sign Out
                        </button>
                        <button
                          type="button"
                          onClick={() => setProfileModalOpen(false)}
                          className="btn btn-sm px-4"
                          style={{
                            backgroundColor: "#23140E",
                            color: "#FAF6F0",
                          }}
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-3">
                      <i
                        className="bi bi-person-circle display-4 d-block mb-2"
                        style={{ color: "#C89B3C" }}
                      />
                      <h6 className="font-serif-editorial fw-bold fs-5">
                        You are browsing as a Guest
                      </h6>
                      <p className="small text-muted mb-4">
                        Sign in to purchase, unlock, and download print-ready
                        static invitation cards.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileModalOpen(false);
                          setLoginModalOpen(true);
                        }}
                        className="btn px-4 py-2 fw-semibold"
                        style={{
                          backgroundColor: "#8B1E24",
                          color: "#FFFFFF",
                          borderRadius: "10px",
                        }}
                      >
                        Open Login Window
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {customStudioOpen && (
        <CustomAssetStudio
          user={user}
          onRequireLogin={(template, resumeAction) => {
            setPendingCheckoutAction({
              template,
              openPaymentModal: resumeAction,
            });
            setLoginModalOpen(true);
          }}
          onSaveTemplateDesign={handleSaveCustomStudioDesign}
          onClose={() => setCustomStudioOpen(false)}
        />
      )}

      {/* COMPANY, CONTACT, CAREERS & LEGAL MODAL */}
      {infoModalTab && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setInfoModalTab(null)}
            style={{ zIndex: 1090 }}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="modal fade show d-block"
            style={{ zIndex: 1095 }}
            onClick={() => setInfoModalTab(null)}
          >
            <div
              className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="modal-content border-0 shadow-lg"
                style={{ backgroundColor: "#FAF6F0", borderRadius: "18px" }}
              >
                <div className="modal-header border-bottom">
                  <div>
                    <span
                      className="text-uppercase fw-bold d-block"
                      style={{ fontSize: "0.68rem", color: "#8B1E24" }}
                    >
                      Noel &amp; Co. Stationery Atelier
                    </span>
                    <h5 className="modal-title font-serif-editorial fw-bold mb-0">
                      {infoModalTab === "about" && "About Noel & Co."}
                      {infoModalTab === "contact" && "Contact Our Studio"}
                      {infoModalTab === "careers" && "Careers at the Atelier"}
                      {infoModalTab === "press" && "Artists & Press"}
                      {infoModalTab === "faq" &&
                        "Help & Frequently Asked Questions"}
                      {infoModalTab === "privacy" && "Privacy Policy"}
                      {infoModalTab === "terms" && "Terms of Service"}
                    </h5>
                  </div>
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    onClick={() => setInfoModalTab(null)}
                  />
                </div>

                <div className="px-4 pt-3 pb-2 border-bottom bg-white d-flex flex-wrap gap-2">
                  {[
                    { id: "about", label: "About Us" },
                    { id: "contact", label: "Contact" },
                    { id: "careers", label: "Careers" },
                    { id: "press", label: "Artists & Press" },
                    { id: "faq", label: "Help & FAQ" },
                    { id: "privacy", label: "Privacy" },
                    { id: "terms", label: "Terms" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setInfoModalTab(tab.id)}
                      className="btn btn-sm rounded-pill px-3"
                      style={{
                        backgroundColor:
                          infoModalTab === tab.id ? "#23140E" : "#FAF6F0",
                        color: infoModalTab === tab.id ? "#FAF6F0" : "#23140E",
                        border: "1px solid rgba(200, 155, 60, 0.45)",
                        fontSize: "0.78rem",
                        fontWeight: 600,
                      }}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="modal-body p-4">
                  {infoModalTab === "about" && (
                    <div>
                      <p className="lead font-serif-editorial mb-3">
                        Crafted for hosts who love the tactility of fine paper
                        with the speed of modern digital design.
                      </p>
                      <p className="text-muted">
                        Noel &amp; Co. pairs bespoke 1080×1440 stationery
                        artwork with interactive 3D envelope reveals, custom wax
                        seals, and live typography editing. Every suite—from New
                        Year&apos;s Eve foil cards to milestone birthdays and
                        cameo wedding invitations—can be customized in seconds
                        and exported cleanly as high-resolution PNG files.
                      </p>
                      <div className="row g-3 mt-2">
                        <div className="col-sm-4">
                          <div className="p-3 bg-white rounded-3 border h-100">
                            <div className="fw-bold text-dark mb-1">
                              3D Envelope Reveals
                            </div>
                            <div className="small text-muted">
                              Interactive liners, wax seals, and cardstock
                              tones.
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-4">
                          <div className="p-3 bg-white rounded-3 border h-100">
                            <div className="fw-bold text-dark mb-1">
                              Print &amp; Digital Ready
                            </div>
                            <div className="small text-muted">
                              Export crisp 1080×1440 PNG invitations anytime.
                            </div>
                          </div>
                        </div>
                        <div className="col-sm-4">
                          <div className="p-3 bg-white rounded-3 border h-100">
                            <div className="fw-bold text-dark mb-1">
                              Creator Friendly
                            </div>
                            <div className="small text-muted">
                              Upload custom artwork and save templates online.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {infoModalTab === "contact" && (
                    <div className="row g-4">
                      <div className="col-md-5">
                        <div className="p-3 bg-white rounded-3 border h-100">
                          <h6 className="fw-bold mb-3">Studio Concierge</h6>
                          <p className="small text-muted mb-2">
                            <i className="bi bi-envelope me-2 text-danger" />
                            hello@noelandco.com
                          </p>
                          <p className="small text-muted mb-2">
                            <i className="bi bi-megaphone me-2 text-danger" />
                            press@noelandco.com
                          </p>
                          <p className="small text-muted mb-2">
                            <i className="bi bi-geo-alt me-2 text-danger" />
                            14 Mercer Street, Suite 4B, New York
                          </p>
                          <p className="small text-muted mb-0">
                            <i className="bi bi-clock me-2 text-danger" />
                            Mon–Fri • 9:00 AM – 6:00 PM EST
                          </p>
                        </div>
                      </div>
                      <div className="col-md-7">
                        {contactSubmitted ? (
                          <div className="alert alert-success mb-0">
                            <h6 className="fw-bold mb-1">Message Received</h6>
                            <p className="small mb-2">
                              Thank you, {contactForm.name || "friend"}! Our
                              stationery concierge will reply to{" "}
                              <strong>{contactForm.email}</strong> shortly.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setContactSubmitted(false);
                                setContactForm({
                                  name: "",
                                  email: "",
                                  subject: "General Inquiry",
                                  message: "",
                                });
                              }}
                              className="btn btn-sm btn-outline-success"
                            >
                              Send another note
                            </button>
                          </div>
                        ) : (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (
                                !contactForm.email.trim() ||
                                !contactForm.message.trim()
                              ) {
                                return;
                              }
                              setContactSubmitted(true);
                            }}
                          >
                            <div className="row g-2 mb-2">
                              <div className="col-sm-6">
                                <input
                                  type="text"
                                  placeholder="Your Name"
                                  value={contactForm.name}
                                  onChange={(e) =>
                                    setContactForm({
                                      ...contactForm,
                                      name: e.target.value,
                                    })
                                  }
                                  className="form-control form-control-sm"
                                  required
                                />
                              </div>
                              <div className="col-sm-6">
                                <input
                                  type="email"
                                  placeholder="Email Address *"
                                  value={contactForm.email}
                                  onChange={(e) =>
                                    setContactForm({
                                      ...contactForm,
                                      email: e.target.value,
                                    })
                                  }
                                  className="form-control form-control-sm"
                                  required
                                />
                              </div>
                            </div>
                            <select
                              value={contactForm.subject}
                              onChange={(e) =>
                                setContactForm({
                                  ...contactForm,
                                  subject: e.target.value,
                                })
                              }
                              className="form-select form-select-sm mb-2"
                            >
                              <option>General Inquiry</option>
                              <option>Custom Suite Request</option>
                              <option>Artist Partnership</option>
                              <option>Billing &amp; Downloads</option>
                            </select>
                            <textarea
                              rows={3}
                              placeholder="How can our atelier help? *"
                              value={contactForm.message}
                              onChange={(e) =>
                                setContactForm({
                                  ...contactForm,
                                  message: e.target.value,
                                })
                              }
                              className="form-control form-control-sm mb-3"
                              required
                            />
                            <button
                              type="submit"
                              className="btn btn-sm px-4 fw-semibold"
                              style={{
                                backgroundColor: "#8B1E24",
                                color: "#FFFFFF",
                              }}
                            >
                              Send Message
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  )}

                  {infoModalTab === "careers" && (
                    <div>
                      <p className="text-muted mb-3">
                        Join our small, design-obsessed team crafting editorial
                        stationery, expressive typography, and interactive web
                        experiences.
                      </p>
                      {appliedRole && (
                        <div className="alert alert-success py-2 small">
                          Application interest noted for{" "}
                          <strong>{appliedRole}</strong>. Send your portfolio to{" "}
                          <strong>careers@noelandco.com</strong>.
                        </div>
                      )}
                      <div className="d-flex flex-column gap-2">
                        {[
                          {
                            title: "Stationery Illustrator & Typographer",
                            meta: "Full-time • Remote / New York",
                          },
                          {
                            title: "Frontend Motion & React Engineer",
                            meta: "Full-time • Remote",
                          },
                          {
                            title: "Seasonal Collection Curator",
                            meta: "Part-time • Contract",
                          },
                        ].map((role) => (
                          <div
                            key={role.title}
                            className="p-3 bg-white rounded-3 border d-flex flex-wrap justify-content-between align-items-center gap-2"
                          >
                            <div>
                              <div className="fw-bold">{role.title}</div>
                              <div className="small text-muted">
                                {role.meta}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setAppliedRole(role.title)}
                              className="btn btn-sm rounded-pill px-3"
                              style={{
                                backgroundColor: "#23140E",
                                color: "#FAF6F0",
                                fontWeight: 600,
                              }}
                            >
                              Apply
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {infoModalTab === "press" && (
                    <div>
                      <h6 className="fw-bold">Independent Artists</h6>
                      <p className="text-muted">
                        We collaborate with independent illustrators,
                        calligraphers, and printmakers to launch limited-edition
                        invitation suites with transparent royalty sharing.
                      </p>
                      <h6 className="fw-bold mt-3">
                        Press &amp; Editorial Kit
                      </h6>
                      <p className="text-muted mb-0">
                        For feature interviews, high-resolution suite previews,
                        or brand partnerships, reach our editorial desk at{" "}
                        <strong>press@noelandco.com</strong>.
                      </p>
                    </div>
                  )}

                  {infoModalTab === "faq" && (
                    <div className="d-flex flex-column gap-3">
                      <div className="p-3 bg-white rounded-3 border">
                        <div className="fw-bold mb-1">
                          How do I upload my own design?
                        </div>
                        <div className="small text-muted">
                          Open any invitation category (like Holiday &amp; NYE
                          or Wedding), click <strong>Add Static Asset</strong>,
                          upload your image or paste a URL, customize the
                          overlay text, and click{" "}
                          <strong>Publish to Grid</strong>.
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-3 border">
                        <div className="fw-bold mb-1">
                          What format are downloaded cards?
                        </div>
                        <div className="small text-muted">
                          Every invitation exports as a crisp 1080×1440 px PNG
                          ready for messaging, email, or boutique printing.
                        </div>
                      </div>
                      <div className="p-3 bg-white rounded-3 border">
                        <div className="fw-bold mb-1">
                          How do I persist designs online?
                        </div>
                        <div className="small text-muted">
                          Connect your MongoDB Atlas URI in <code>.env</code>{" "}
                          and run the API server so custom designs and unlocked
                          templates sync automatically.
                        </div>
                      </div>
                    </div>
                  )}

                  {infoModalTab === "privacy" && (
                    <div className="small text-muted">
                      <p>
                        Noel &amp; Co. respects your privacy. Account details,
                        saved custom templates, and purchase records are used
                        solely to render your personal stationery studio and
                        unlocked downloads.
                      </p>
                      <p className="mb-0">
                        Uploaded artwork remains yours; we never sell or share
                        your event details or guest information with third-party
                        advertisers.
                      </p>
                    </div>
                  )}

                  {infoModalTab === "terms" && (
                    <div className="small text-muted">
                      <p>
                        Unlocked templates grant a personal, non-exclusive
                        license to customize and download invitations for your
                        events and celebrations.
                      </p>
                      <p className="mb-0">
                        Custom uploaded illustrations remain the intellectual
                        property of their respective creators. Commercial resale
                        of template artwork is prohibited.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      <AdminPanelModal
        isOpen={adminModalOpen}
        user={user}
        onClose={() => setAdminModalOpen(false)}
        onDesignsUpdated={() => setCatalogRefreshTick((t) => t + 1)}
      />
    </div>
  );
}
