import React, { useState, useEffect, useRef } from "react";
import {
  AdultBirthdayPage,
  HolidayPage,
  KidsBirthdayPage,
  WeddingPage,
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
};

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
  Baby: KidsBirthdayPage,
  "Baby Shower": KidsBirthdayPage,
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

function CategoryInvitationPage({ category, collection, onBack }) {
  const isGreetingCard = [
    "Thanksgiving",
    "Christmas Card",
    "Holiday Card",
    "New Year Card",
    "Greeting Card",
  ].includes(category);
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
                className="p-4 p-md-5 text-center shadow-sm"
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
                  {isGreetingCard ? "A note from Noel & Co." : "You are invited"}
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
  const [user, setUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [pendingCheckoutAction, setPendingCheckoutAction] = useState(null);
  const [purchaseRefreshTick, setPurchaseRefreshTick] = useState(0);

  // Custom Upload & Greeting Card Preview States
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [selectedGreetingTab, setSelectedGreetingTab] =
    useState("Christmas Card");
  const [customVideoUrl, setCustomVideoUrl] = useState(null);

  const searchInputRef = useRef(null);
  const heroSliderRef = useRef(null);
  const videoInputRef = useRef(null);
  const cardUploadInputRef = useRef(null);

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
        setUploadModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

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
      ].includes(categoryName)
    ) {
      setSelectedGreetingTab(categoryName);
    }

    if (categoryName === "Upload Your Own") {
      setUploadModalOpen(true);
    }
  };

  const scrollHeroSlider = (direction) => {
    if (!heroSliderRef.current) return;
    const distance = direction === "left" ? -280 : 280;
    heroSliderRef.current.scrollBy({ left: distance, behavior: "smooth" });
  };

  const handleLocalVideoUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomVideoUrl(URL.createObjectURL(file));
    }
  };

  const handleCustomCardUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedPreviewUrl(URL.createObjectURL(file));
      setUploadedFileName(file.name);
      setActiveCategory("Upload Your Own");
    }
  };

  const completeUserSignIn = (loggedInUser) => {
    setUser(loggedInUser);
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

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setLoginError(
        "Please enter your email and password, or use Instant Demo Sign-In.",
      );
      return;
    }
    const namePart = loginForm.email.split("@")[0];
    const formattedName =
      namePart.charAt(0).toUpperCase() +
      namePart.slice(1).replace(/[._-]/g, " ");
    completeUserSignIn({
      name: formattedName || "Clara Vance",
      email: loginForm.email.trim(),
      tier: "Atelier Member",
      savedCount: 6,
    });
  };

  const handleDemoLogin = () => {
    completeUserSignIn({
      name: "Clara Vance",
      email: "clara.vance@noelandco.com",
      tier: "Atelier Member",
      savedCount: 6,
    });
  };

  const handleLogout = () => {
    setUser(null);
    setProfileModalOpen(false);
  };

  const filteredSearchSubheads = ALL_SEARCH_SUBHEADS.filter(
    (item) =>
      item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      item.group.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );

  const currentCollection =
    COLLECTION_CATALOG[activeCategory] || COLLECTION_CATALOG["Christmas Party"];

  const userUnlockedList = user ? getSavedUserPurchases(user.email) : [];
  void purchaseRefreshTick;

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

        .noel-hero-rect-card.active {
          background: linear-gradient(145deg, #8B1E24 0%, #5C1216 100%);
          color: #FFFFFF;
          border-color: var(--noel-gold-light);
        }

        .noel-hero-rect-card.upload-card {
          border-style: dashed;
          border-width: 2px;
          border-color: var(--noel-gold);
          background: rgba(35, 20, 14, 0.82);
          color: var(--noel-ivory);
        }

        .noel-grid-card {
          background-color: #FFFFFF;
          border: 1px solid rgba(200, 155, 60, 0.35);
          border-radius: 18px;
          box-shadow: 0 10px 30px rgba(35, 20, 14, 0.05);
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
        <div className="container-fluid px-3 px-lg-5 pt-2">
          <div className="row align-items-center g-0 pb-2">
            {/* LEFT SECTION */}
            <div className="col-4 d-flex align-items-center gap-2">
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
                <i
                  className={`bi ${searchOpen ? "bi-x-lg" : "bi-search"}`}
                />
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
            <div className="col-4 text-center">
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
                  <span className="noel-brand-sub">
                    ✦ Stationery Atelier ✦
                  </span>
                </span>
              </a>
            </div>

            {/* RIGHT SECTION: Upload + Login + Profile */}
            <div className="col-4 d-flex align-items-center justify-content-end gap-2">
              <button
                type="button"
                onClick={() => setUploadModalOpen(true)}
                className="noel-upload-nav-btn d-none d-xl-inline-flex"
              >
                <i className="bi bi-upload" />
                <span>Upload</span>
              </button>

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
                  {item.isNew && (
                    <span className="noel-nav-new-pill">New</span>
                  )}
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
              user={user}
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
                        <div className="fw-bold" style={{ fontSize: "0.96rem" }}>
                          {rect.title}
                        </div>
                        <div style={{ fontSize: "0.73rem", opacity: 0.85 }}>
                          {rect.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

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
                        {uploadedFileName
                          ? `Loaded custom file: ${uploadedFileName}`
                          : "Upload your own illustration or holiday photo to pair with Noel & Co. stationery."}
                      </p>
                    </div>

                    <div className="pt-3 border-top d-flex justify-content-between align-items-center">
                      <span className="small text-muted">PNG, JPG &amp; SVG</span>
                      <button
                        type="button"
                        onClick={() => setUploadModalOpen(true)}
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
        </main>
      )}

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

      {/* LOGIN MODAL */}
      {loginModalOpen && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setLoginModalOpen(false)}
            style={{ zIndex: 1090 }}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="modal fade show d-block"
            style={{ zIndex: 1095 }}
            onClick={() => setLoginModalOpen(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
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
                      {pendingCheckoutAction
                        ? "Step 1 of 2 • Sign In Required"
                        : "Member Access"}
                    </span>
                    <h5 className="modal-title font-serif-editorial fw-bold">
                      Sign In to Noel &amp; Co.
                    </h5>
                  </div>
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    onClick={() => setLoginModalOpen(false)}
                  />
                </div>

                <div className="modal-body p-4">
                  {pendingCheckoutAction?.template && (
                    <div className="alert alert-warning py-2 px-3 small mb-3">
                      Sign in to unlock and download{" "}
                      <strong>{pendingCheckoutAction.template.title}</strong>.
                    </div>
                  )}

                  <form onSubmit={handleLoginSubmit} noValidate>
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={loginForm.email}
                        onChange={(e) =>
                          setLoginForm({ ...loginForm, email: e.target.value })
                        }
                        placeholder="clara@example.com"
                        className="form-control"
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        Password
                      </label>
                      <input
                        type="password"
                        value={loginForm.password}
                        onChange={(e) =>
                          setLoginForm({
                            ...loginForm,
                            password: e.target.value,
                          })
                        }
                        placeholder="••••••••"
                        className="form-control"
                      />
                    </div>

                    {loginError && (
                      <div className="alert alert-danger py-2 small">
                        {loginError}
                      </div>
                    )}

                    <div className="d-grid gap-2 mt-4">
                      <button
                        type="submit"
                        className="btn fw-semibold py-2"
                        style={{
                          backgroundColor: "#8B1E24",
                          color: "#FFFFFF",
                          borderRadius: "10px",
                        }}
                      >
                        Sign In
                      </button>

                      <button
                        type="button"
                        onClick={handleDemoLogin}
                        className="btn fw-semibold py-2"
                        style={{
                          backgroundColor: "#FFFFFF",
                          color: "#23140E",
                          border: "1px solid rgba(200, 155, 60, 0.65)",
                          borderRadius: "10px",
                        }}
                      >
                        <i
                          className="bi bi-stars me-1"
                          style={{ color: "#C89B3C" }}
                        />
                        Instant Demo Sign-In (Clara Vance)
                      </button>
                    </div>
                  </form>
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
              className="modal-dialog modal-dialog-centered"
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
                      <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white border mb-4">
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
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
                        <div>
                          <h6 className="fw-bold mb-0">{user.name}</h6>
                          <div className="small text-muted">{user.email}</div>
                          <span
                            className="badge mt-1"
                            style={{
                              backgroundColor: "#C89B3C",
                              color: "#23140E",
                            }}
                          >
                            {user.tier}
                          </span>
                        </div>
                      </div>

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

      {/* UPLOAD MODAL */}
      {uploadModalOpen && (
        <>
          <div
            className="modal-backdrop fade show"
            onClick={() => setUploadModalOpen(false)}
            style={{ zIndex: 1090 }}
          />
          <div
            role="dialog"
            aria-modal="true"
            className="modal fade show d-block"
            style={{ zIndex: 1095 }}
            onClick={() => setUploadModalOpen(false)}
          >
            <div
              className="modal-dialog modal-dialog-centered"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="modal-content border-0 shadow-lg"
                style={{ backgroundColor: "#FAF6F0", borderRadius: "18px" }}
              >
                <div className="modal-header border-bottom">
                  <h5 className="modal-title font-serif-editorial fw-bold">
                    Upload Your Own Invitation
                  </h5>
                  <button
                    type="button"
                    className="btn-close shadow-none"
                    onClick={() => setUploadModalOpen(false)}
                  />
                </div>
                <div className="modal-body p-4 text-center">
                  <input
                    ref={cardUploadInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCustomCardUpload}
                    className="d-none"
                  />
                  <div
                    onClick={() => cardUploadInputRef.current?.click()}
                    className="p-4 rounded-4 mb-3 bg-white"
                    style={{
                      border: "2px dashed #C89B3C",
                      cursor: "pointer",
                    }}
                  >
                    {uploadedPreviewUrl ? (
                      <img
                        src={uploadedPreviewUrl}
                        alt="Custom preview"
                        className="img-fluid rounded-3"
                        style={{ maxHeight: "190px" }}
                      />
                    ) : (
                      <>
                        <i
                          className="bi bi-cloud-arrow-up display-5 d-block mb-2"
                          style={{ color: "#8B1E24" }}
                        />
                        <div className="fw-semibold">
                          Click to Choose Your Card Artwork
                        </div>
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="btn btn-sm px-4 fw-semibold"
                    style={{ backgroundColor: "#8B1E24", color: "#FFFFFF" }}
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}