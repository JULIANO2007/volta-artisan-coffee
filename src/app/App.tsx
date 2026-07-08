import { useState, useEffect, useRef, type MouseEvent } from "react";
import { Menu as HamburgerIcon, X } from "lucide-react";

// ─── Utilities ────────────────────────────────────────────────────────────────

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function useWindowWidth() {
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1440
  );
  useEffect(() => {
    const h = () => setWidth(window.innerWidth);
    window.addEventListener("resize", h, { passive: true });
    return () => window.removeEventListener("resize", h);
  }, []);
  return width;
}

// ─── Shared primitives ────────────────────────────────────────────────────────

function Eyebrow({ light = false, children }: { light?: boolean; children: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 32, height: 1, background: "#c4975a", flexShrink: 0 }} />
      <span
        style={{
          fontFamily: "'Jost', sans-serif",
          fontSize: 11,
          fontWeight: 400,
          letterSpacing: "0.28em",
          textTransform: "uppercase" as const,
          color: light ? "rgba(196,151,90,0.9)" : "#c4975a",
        }}
      >
        {children}
      </span>
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: "Home", id: "home" },
  { label: "Story", id: "story" },
  { label: "Menu", id: "menu" },
  { label: "Gallery", id: "gallery" },
  { label: "Visit", id: "visit" },
];

const WHATSAPP_URL = "https://wa.me/6285843111576";

function NavButton() {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={WHATSAPP_URL}
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: "0.16em",
        textTransform: "uppercase" as const,
        color: hovered ? "#120b04" : "#f0e8da",
        background: hovered ? "#f0e8da" : "transparent",
        border: "1px solid rgba(240,232,218,0.45)",
        padding: "10px 22px",
        borderRadius: 2,
        cursor: "pointer",
        transition: "all 0.35s ease",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      Reserve a Table
    </a>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const width = useWindowWidth();
  const isCompact = width < 1024;

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(Boolean) as HTMLElement[];
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => (b.intersectionRatio - a.intersectionRatio))[0];

        if (visibleSection) {
          setActiveSection(visibleSection.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const hPad = isCompact ? (width < 768 ? "0 24px" : "0 32px") : "0 40px";

  const linkStyle = (isActive: boolean) => ({
    fontFamily: "'Jost', sans-serif",
    fontSize: 13,
    fontWeight: 400,
    letterSpacing: "0.14em",
    textTransform: "uppercase" as const,
    color: isActive ? "#f0e8da" : "rgba(240,232,218,0.75)",
    textDecoration: "none",
    transition: "color 0.3s ease",
  });

  const handleNavClick = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setMenuOpen(false);
  };

  return (
    <>
      <nav
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0,
          zIndex: 50,
          background: scrolled || menuOpen ? "rgba(18,11,4,0.96)" : "transparent",
          backdropFilter: scrolled && !menuOpen ? "blur(12px)" : "none",
          borderBottom: scrolled && !menuOpen ? "1px solid rgba(240,232,218,0.08)" : "none",
          transition: "background 0.7s ease, backdrop-filter 0.7s ease, border-color 0.7s ease",
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: hPad, height: 80, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
            <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 20, fontWeight: 500, color: "#f0e8da", letterSpacing: "0.06em" }}>
              VOLTA
            </span>
            <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 10, fontWeight: 300, color: "#a08870", letterSpacing: "0.22em", textTransform: "uppercase" as const, marginTop: 2 }}>
              Artisan Coffee
            </span>
          </div>

          {/* Desktop links */}
          {!isCompact && (
            <ul style={{ display: "flex", alignItems: "center", gap: 40, listStyle: "none", margin: 0, padding: 0 }}>
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    style={linkStyle(activeSection === link.id)}
                    onClick={handleNavClick(link.id)}
                    onMouseEnter={(e) => ((e.target as HTMLElement).style.color = "#f0e8da")}
                    onMouseLeave={(e) => ((e.target as HTMLElement).style.color = activeSection === link.id ? "#f0e8da" : "rgba(240,232,218,0.75)" )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}

          {/* Desktop CTA */}
          {!isCompact && <NavButton />}

          {/* Hamburger */}
          {isCompact && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              style={{ background: "none", border: "none", cursor: "pointer", padding: 8, color: "#f0e8da", display: "flex", alignItems: "center", justifyContent: "center", minWidth: 44, minHeight: 44 }}
            >
              {menuOpen
                ? <X size={22} strokeWidth={1.5} />
                : <HamburgerIcon size={22} strokeWidth={1.5} />}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile / Tablet overlay menu */}
      {isCompact && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 49,
            background: "#120b04",
            display: "flex", flexDirection: "column",
            padding: width < 768 ? "104px 32px 48px" : "104px 48px 64px",
            opacity: menuOpen ? 1 : 0,
            pointerEvents: menuOpen ? "all" : "none",
            transition: "opacity 0.45s ease",
          }}
        >
          {/* Nav links */}
          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {NAV_LINKS.map((link, i) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={handleNavClick(link.id)}
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: width < 768 ? "clamp(36px,9vw,48px)" : 52,
                  fontWeight: 500,
                  lineHeight: 1.25,
                  color: activeSection === link.id ? "#f0e8da" : "rgba(240,232,218,0.82)",
                  textDecoration: "none",
                  letterSpacing: "-0.01em",
                  display: "block",
                  transform: menuOpen ? "translateY(0)" : "translateY(16px)",
                  opacity: menuOpen ? 1 : 0,
                  transition: `color 0.3s ease, opacity 0.5s ease ${0.06 + i * 0.06}s, transform 0.5s ease ${0.06 + i * 0.06}s`,
                }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "#f0e8da")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = activeSection === link.id ? "#f0e8da" : "rgba(240,232,218,0.82)")}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Footer info */}
          <div style={{ marginTop: "auto" }}>
            <div style={{ height: 1, background: "rgba(240,232,218,0.09)", marginBottom: 28 }} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 12, fontWeight: 300, letterSpacing: "0.18em", color: "rgba(240,232,218,0.32)", textTransform: "uppercase" as const }}>
                Via Alessandro Volta 14, Milano
              </span>
              <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 12, fontWeight: 300, letterSpacing: "0.18em", color: "rgba(240,232,218,0.32)", textTransform: "uppercase" as const }}>
                hello@voltamilano.com
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function PrimaryButton() {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={WHATSAPP_URL}
      style={{
        fontFamily: "'Jost', sans-serif", fontSize: 13, fontWeight: 500, letterSpacing: "0.18em", textTransform: "uppercase" as const,
        color: hovered ? "#f0e8da" : "#120b04",
        background: hovered ? "transparent" : "#f0e8da",
        border: "1px solid #f0e8da",
        padding: "16px 40px", borderRadius: 2, cursor: "pointer", transition: "all 0.4s ease",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      Reserve a Table
    </a>
  );
}

function SecondaryButton() {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Jost', sans-serif", fontSize: 13, fontWeight: 400, letterSpacing: "0.18em", textTransform: "uppercase" as const,
        color: hovered ? "#f0e8da" : "rgba(240,232,218,0.6)",
        background: "transparent", border: "none", padding: "16px 0", cursor: "pointer",
        transition: "color 0.35s ease", display: "flex", alignItems: "center", gap: 10,
      }}
    >
      Explore Our Story
      <span style={{ display: "inline-block", width: 28, height: 1, background: hovered ? "#f0e8da" : "rgba(240,232,218,0.6)", transition: "all 0.35s ease", transform: hovered ? "scaleX(1.4)" : "scaleX(1)", transformOrigin: "left" }} />
    </button>
  );
}

function Hero() {
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";

  return (
    <section id="home" style={{ position: "relative", width: "100%", height: "100vh", minHeight: isMobile ? 600 : 700, overflow: "hidden", background: "#120b04" }}>
      <div style={{ position: "absolute", inset: 0, animation: "cinematicZoom 2.4s cubic-bezier(0.25,0.46,0.45,0.94) forwards" }}>
        <img
          src="https://images.unsplash.com/photo-1583165278997-0250ea5d72e2?w=1920&h=1080&fit=crop&auto=format"
          alt="Artisan espresso being prepared on a premium espresso machine"
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: isMobile ? "65% 30%" : "center 30%", display: "block" }}
        />
      </div>
      <div style={{ position: "absolute", inset: 0, background: isMobile ? "linear-gradient(180deg, rgba(12,7,2,0.55) 0%, rgba(12,7,2,0.82) 100%)" : "linear-gradient(105deg, rgba(12,7,2,0.88) 0%, rgba(12,7,2,0.6) 45%, rgba(12,7,2,0.18) 100%)" }} />
      <div style={{ position: "relative", zIndex: 10, maxWidth: 1200, margin: "0 auto", padding: hPad, height: "100%", display: "flex", flexDirection: "column", justifyContent: isMobile ? "flex-end" : "center" }}>
        <div style={{ maxWidth: isMobile ? "100%" : 620, paddingTop: 80, paddingBottom: isMobile ? 72 : 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: isMobile ? 28 : 40, animation: "fadeUp 0.9s ease 0.4s both" }}>
            <div style={{ width: 32, height: 1, background: "#c4975a" }} />
            <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 11, fontWeight: 400, letterSpacing: "0.28em", textTransform: "uppercase" as const, color: "#c4975a" }}>
              Est. 2019 · Milan
            </span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: isMobile ? "clamp(40px,10vw,52px)" : "clamp(52px,5.5vw,80px)", fontWeight: 500, lineHeight: 1.12, color: "#f0e8da", margin: `0 0 ${isMobile ? 20 : 32}px 0`, letterSpacing: "-0.01em", animation: "fadeUp 0.9s ease 0.6s both" }}>
            Crafted Coffee.<br />
            <em style={{ fontStyle: "italic", color: "rgba(240,232,218,0.85)" }}>Quiet Moments.</em><br />
            Timeless Taste.
          </h1>
          <p style={{ fontFamily: "'Jost', sans-serif", fontSize: isMobile ? 16 : 18, fontWeight: 300, lineHeight: 1.75, color: "rgba(240,232,218,0.65)", maxWidth: isMobile ? "100%" : 480, margin: `0 0 ${isMobile ? 40 : 56}px 0`, animation: "fadeUp 0.9s ease 0.8s both" }}>
            Every cup is a deliberate act — sourced with care, roasted to reveal character, and served in a space that asks nothing of you except to be present.
          </p>
          <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", gap: isMobile ? 20 : 40, animation: "fadeUp 0.9s ease 1s both" }}>
            <PrimaryButton />
            <SecondaryButton />
          </div>
        </div>
      </div>
      {!isMobile && (
        <div style={{ position: "absolute", bottom: 40, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 10, fontWeight: 300, letterSpacing: "0.22em", textTransform: "uppercase" as const, color: "rgba(240,232,218,0.4)" }}>Scroll</span>
          <div style={{ width: 1, height: 40, background: "linear-gradient(to bottom, rgba(240,232,218,0.4), transparent)", animation: "scrollPulse 2s ease-in-out infinite" }} />
        </div>
      )}
    </section>
  );
}

// ─── About ────────────────────────────────────────────────────────────────────

const HIGHLIGHTS = [
  { label: "Small Batch Roasted", detail: "Weekly, in-house" },
  { label: "Ethically Sourced Beans", detail: "Direct trade partners" },
  { label: "Handcrafted Daily", detail: "No shortcuts, ever" },
];

function HighlightItem({ label, detail }: { label: string; detail: string }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ display: "flex", flexDirection: "column", gap: 6, opacity: hovered ? 1 : 0.72, transition: "opacity 0.4s ease", cursor: "default" }}
    >
      <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 12, fontWeight: 500, letterSpacing: "0.2em", textTransform: "uppercase" as const, color: "#1a0e06" }}>{label}</span>
      <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 13, fontWeight: 300, letterSpacing: "0.04em", color: "#7a5c42" }}>{detail}</span>
    </div>
  );
}

function About() {
  const { ref, visible } = useInView();
  const [imgHovered, setImgHovered] = useState(false);
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const vPad = isMobile ? "80px 0 72px" : isTablet ? "120px 0 100px" : "160px 0 140px";
  const imgH = isMobile ? 320 : isTablet ? 460 : 580;

  return (
    <section id="story" ref={ref} style={{ background: "#f5ede0", padding: vPad }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: hPad, display: "grid", gridTemplateColumns: isCompact ? "1fr" : "1fr 1fr", gap: isCompact ? (isMobile ? 40 : 56) : 80, alignItems: "start" }}>

        {/* Content column */}
        <div style={{ display: "flex", flexDirection: "column", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(32px)", transition: "opacity 0.9s ease, transform 0.9s ease" }}>
          <div style={{ marginBottom: 40 }}><Eyebrow>Our Story</Eyebrow></div>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: isMobile ? "clamp(34px,8vw,44px)" : "clamp(40px,3.8vw,54px)", fontWeight: 500, lineHeight: 1.18, color: "#1a0e06", margin: `0 0 ${isMobile ? 28 : 40}px 0`, letterSpacing: "-0.01em" }}>
            Every Cup Begins<br />
            <em style={{ fontStyle: "italic", color: "#5a3e28" }}>With Intention.</em>
          </h2>
          <p style={{ fontFamily: "'Jost', sans-serif", fontSize: isMobile ? 16 : 18, fontWeight: 300, lineHeight: 1.85, color: "#3d2510", maxWidth: isCompact ? "100%" : 520, margin: "0 0 28px 0" }}>
            We opened Volta because we believed something was missing — not a new coffee concept, but a particular quality of attention. The kind that slows down when it matters, that notices when a roast is speaking in a certain direction, and that understands silence as part of the experience.
          </p>
          <p style={{ fontFamily: "'Jost', sans-serif", fontSize: isMobile ? 16 : 18, fontWeight: 300, lineHeight: 1.85, color: "#3d2510", maxWidth: isCompact ? "100%" : 520, margin: `0 0 ${isMobile ? 48 : 72}px 0` }}>
            Our beans are chosen slowly, in conversation with small farms whose names we know. They arrive green and are roasted in small batches each week. Nothing sits. Nothing is pre-made. The ritual of preparation is, for us, inseparable from the cup itself.
          </p>
          <div style={{ width: 48, height: 1, background: "rgba(196,151,90,0.45)", marginBottom: isMobile ? 40 : 56 }} />

          {/* Highlights */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: 0 }}>
            {HIGHLIGHTS.map((h, i) => (
              <div
                key={h.label}
                style={{
                  display: "flex",
                  alignItems: "stretch",
                  borderTop: isMobile ? "1px solid rgba(26,14,6,0.1)" : "none",
                  paddingTop: isMobile ? 20 : 0,
                  paddingBottom: isMobile ? 20 : 0,
                }}
              >
                {i > 0 && !isMobile && <div style={{ width: 1, background: "rgba(26,14,6,0.12)", marginRight: 28, flexShrink: 0 }} />}
                <HighlightItem label={h.label} detail={h.detail} />
              </div>
            ))}
            {isMobile && <div style={{ height: 1, background: "rgba(26,14,6,0.1)" }} />}
          </div>
        </div>

        {/* Image column */}
        <div style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(48px)", transition: "opacity 1.1s ease 0.2s, transform 1.1s ease 0.2s", paddingTop: isCompact ? 0 : 16 }}>
          <div
            style={{ height: imgH, overflow: "hidden", background: "#e8ddd0", borderRadius: 1 }}
            onMouseEnter={() => setImgHovered(true)}
            onMouseLeave={() => setImgHovered(false)}
          >
            <img
              src="https://images.unsplash.com/photo-1566165069885-625ec8fbac71?w=800&h=1100&fit=crop&auto=format"
              alt="Handcrafted ceramic mug resting by a sunlit window"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", display: "block", transform: imgHovered ? "scale(1.04)" : "scale(1)", transition: "transform 1.4s cubic-bezier(0.25,0.46,0.45,0.94)" }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 24, paddingLeft: 4 }}>
            <div style={{ width: 20, height: 1, background: "rgba(196,151,90,0.5)", flexShrink: 0 }} />
            <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 11, fontWeight: 300, letterSpacing: "0.18em", textTransform: "uppercase" as const, color: "#a08060" }}>
              Morning light, Volta Milan
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Menu ─────────────────────────────────────────────────────────────────────

type MenuItem = {
  name: string;
  note: string;
  category: string;
  price: string;
  img: string;
  imgAlt: string;
  imgPosition?: string;
};

const MENU_ITEMS: MenuItem[] = [
  {
    name: "Espresso Reserve",
    note: "Dark chocolate · Brown sugar · Citrus finish",
    category: "Espresso",
    price: "Rp 42.000",
    img: "https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=600&h=700&fit=crop&auto=format",
    imgAlt: "White ceramic espresso cup with rich crema",
    imgPosition: "center 40%",
  },
  {
    name: "Flat White",
    note: "Silky steamed milk · Gentle caramel sweetness",
    category: "Milk Coffee",
    price: "Rp 48.000",
    img: "https://images.unsplash.com/photo-1769181258465-adde11962206?w=600&h=700&fit=crop&auto=format",
    imgAlt: "Flat white with delicate latte art in a ceramic cup",
    imgPosition: "center 30%",
  },
  {
    name: "Pour Over Origin",
    note: "Floral aroma · Bright acidity · Clean finish",
    category: "Manual Brew",
    price: "Rp 55.000",
    img: "https://images.unsplash.com/photo-1595827295672-97a059484442?w=600&h=700&fit=crop&auto=format",
    imgAlt: "Black ceramic pour over coffee mug on warm wooden table",
    imgPosition: "center 20%",
  },
  {
    name: "Butter Croissant",
    note: "Freshly baked · European butter · Honeyed layers",
    category: "Bakery",
    price: "Rp 35.000",
    img: "https://images.unsplash.com/photo-1612366747681-e4ca6992b1e9?w=600&h=700&fit=crop&auto=format",
    imgAlt: "Flaky croissant on a warm wooden tray",
    imgPosition: "center 50%",
  },
];

function MenuCard({ item, delay }: { item: MenuItem; delay: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <article
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        flexDirection: "column",
        background: "rgba(250,244,234,0.6)",
        border: "1px solid rgba(26,14,6,0.07)",
        borderRadius: 2,
        overflow: "hidden",
        cursor: "default",
        transform: hovered ? "translateY(-6px)" : "translateY(0)",
        transition: "transform 0.55s cubic-bezier(0.25,0.46,0.45,0.94)",
      }}
    >
      {/* Image */}
      <div style={{ height: 300, overflow: "hidden", background: "#e2d5c3", flexShrink: 0 }}>
        <img
          src={item.img}
          alt={item.imgAlt}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: item.imgPosition ?? "center",
            display: "block",
            transform: hovered ? "scale(1.05)" : "scale(1)",
            transition: "transform 1.2s cubic-bezier(0.25,0.46,0.45,0.94)",
          }}
        />
      </div>

      {/* Content */}
      <div style={{ padding: "32px 32px 36px", display: "flex", flexDirection: "column", gap: 0, flexGrow: 1 }}>
        {/* Category */}
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 10,
            fontWeight: 400,
            letterSpacing: "0.26em",
            textTransform: "uppercase" as const,
            color: "#c4975a",
            marginBottom: 12,
          }}
        >
          {item.category}
        </span>

        {/* Name */}
        <h3
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 26,
            fontWeight: 500,
            lineHeight: 1.2,
            color: "#1a0e06",
            margin: "0 0 14px 0",
            letterSpacing: "-0.01em",
          }}
        >
          {item.name}
        </h3>

        {/* Tasting note */}
        <p
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 15,
            fontWeight: 300,
            lineHeight: 1.6,
            color: "#7a5c42",
            margin: "0 0 28px 0",
          }}
        >
          {item.note}
        </p>

        {/* Divider + price row */}
        <div style={{ marginTop: "auto" }}>
          <div style={{ height: 1, background: "rgba(26,14,6,0.09)", marginBottom: 20 }} />
          <span
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: 14,
              fontWeight: 500,
              letterSpacing: "0.06em",
              color: "#3d2510",
            }}
          >
            {item.price}
          </span>
        </div>
      </div>
    </article>
  );
}

function MenuCTA() {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href="#"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 13,
        fontWeight: 400,
        letterSpacing: "0.16em",
        textTransform: "uppercase" as const,
        color: hovered ? "#1a0e06" : "#7a5c42",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        transition: "color 0.35s ease",
      }}
    >
      View Full Menu
      <span
        style={{
          display: "inline-block",
          width: hovered ? 44 : 32,
          height: 1,
          background: hovered ? "#1a0e06" : "#c4975a",
          transition: "all 0.4s ease",
        }}
      />
    </a>
  );
}

function Menu() {
  const { ref, visible } = useInView(0.08);
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const vPad = isMobile ? "80px 0 72px" : isTablet ? "120px 0 100px" : "160px 0 140px";
  const cardCols = isMobile ? "1fr" : "1fr 1fr";
  const cardGap = isMobile ? 20 : 24;

  return (
    <section id="menu" ref={ref} style={{ background: "#ede4d4", padding: vPad }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: hPad }}>

        {/* Section header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isCompact ? "1fr" : "1fr 1fr",
            gap: isCompact ? (isMobile ? 20 : 28) : 80,
            alignItems: "end",
            marginBottom: isMobile ? 48 : isTablet ? 64 : 88,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.9s ease, transform 0.9s ease",
          }}
        >
          <div>
            <div style={{ marginBottom: 36 }}>
              <Eyebrow>Signature Selection</Eyebrow>
            </div>
            <h2
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: isMobile ? "clamp(32px,8vw,42px)" : "clamp(38px,3.5vw,52px)",
                fontWeight: 500,
                lineHeight: 1.15,
                color: "#1a0e06",
                margin: 0,
                letterSpacing: "-0.01em",
              }}
            >
              Crafted With Patience.
              <br />
              <em style={{ fontStyle: "italic", color: "#5a3e28" }}>Served With Purpose.</em>
            </h2>
          </div>

          <div style={{ paddingBottom: isCompact ? 0 : 6 }}>
            <p
              style={{
                fontFamily: "'Jost', sans-serif",
                fontSize: isMobile ? 15 : 17,
                fontWeight: 300,
                lineHeight: 1.85,
                color: "#5a3e28",
                maxWidth: isCompact ? "100%" : 460,
                margin: 0,
              }}
            >
              Each drink on this list has been prepared the same way since the
              day we opened — by hand, with the same beans, the same attention.
              We do not have a long menu because we believe a short one, done
              well, is far more honest.
            </p>
          </div>
        </div>

        {/* Card grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: cardCols,
            gap: cardGap,
            marginBottom: isMobile ? 48 : 72,
          }}
        >
          {MENU_ITEMS.map((item, i) => (
            <div
              key={item.name}
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(40px)",
                transition: `opacity 0.85s ease ${0.15 + i * 0.1}s, transform 0.85s ease ${0.15 + i * 0.1}s`,
              }}
            >
              <MenuCard item={item} delay={i} />
            </div>
          ))}
        </div>

        {/* CTA */}
        <div
          style={{
            display: "flex",
            justifyContent: isMobile ? "flex-start" : "center",
            opacity: visible ? 1 : 0,
            transition: "opacity 1s ease 0.6s",
          }}
        >
          <MenuCTA />
        </div>
      </div>
    </section>
  );
}

// ─── Why Visit Us ──────────────────────────────────────────────────────────────

type ExperienceHighlight = {
  number: string;
  title: string;
  description: string;
};

const EXPERIENCES: ExperienceHighlight[] = [
  {
    number: "01",
    title: "Quiet Atmosphere",
    description: "Designed for slow mornings, thoughtful conversations, and uninterrupted moments.",
  },
  {
    number: "02",
    title: "Expert Craftsmanship",
    description: "Every drink is carefully prepared using precise brewing techniques and ethically sourced beans.",
  },
  {
    number: "03",
    title: "Seasonal Selection",
    description: "Our menu evolves with carefully selected seasonal beans and handcrafted recipes.",
  },
  {
    number: "04",
    title: "Warm Hospitality",
    description: "Every guest is welcomed with genuine attention, creating an experience that feels personal and memorable.",
  },
];

function ExperienceBlock({ exp, index }: { exp: ExperienceHighlight; index: number }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
        cursor: "default",
        opacity: hovered ? 1 : 0.85,
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        transition: "all 0.5s cubic-bezier(0.25,0.46,0.45,0.94)",
      }}
    >
      {/* Number label */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 11,
            fontWeight: 300,
            letterSpacing: "0.24em",
            color: "#c4975a",
          }}
        >
          {exp.number}
        </span>
        <div style={{ width: 24, height: 1, background: "rgba(196,151,90,0.3)" }} />
      </div>

      {/* Title */}
      <h3
        style={{
          fontFamily: "'Jost', sans-serif",
          fontSize: 18,
          fontWeight: 500,
          letterSpacing: "0.02em",
          color: "#1a0e06",
          margin: 0,
        }}
      >
        {exp.title}
      </h3>

      {/* Description */}
      <p
        style={{
          fontFamily: "'Jost', sans-serif",
          fontSize: 16,
          fontWeight: 300,
          lineHeight: 1.75,
          color: "#5a3e28",
          margin: 0,
        }}
      >
        {exp.description}
      </p>
    </div>
  );
}

function WhyVisitUs() {
  const { ref, visible } = useInView(0.1);
  const [imgHovered, setImgHovered] = useState(false);
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const vPad = isMobile ? "80px 0 72px" : isTablet ? "120px 0 100px" : "160px 0 140px";
  const imgH = isMobile ? 300 : isTablet ? 400 : 480;

  const lifestyleImg = (
    <div
      style={{ height: imgH, overflow: "hidden", background: "#dfd3c2", borderRadius: 1 }}
      onMouseEnter={() => setImgHovered(true)}
      onMouseLeave={() => setImgHovered(false)}
    >
      <img
        src="https://images.unsplash.com/photo-1749626588174-09f86a67a5aa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3p5JTIwY29mZmVlJTIwc2hvcCUyMGludGVyaW9yJTIwd2FybSUyMHN1bmxpZ2h0fGVufDF8fHx8MTc4MzM0MzA2OHww&ixlib=rb-4.1.0&q=80&w=1080"
        alt="Warm café interior with natural sunlight"
        style={{
          width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", display: "block",
          transform: imgHovered ? "scale(1.04)" : "scale(1)",
          transition: "transform 1.5s cubic-bezier(0.25,0.46,0.45,0.94)",
        }}
      />
    </div>
  );

  return (
    <section ref={ref} style={{ background: "#f0e8da", padding: vPad }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: hPad }}>

        {/* Section header — always full width */}
        <div
          style={{
            marginBottom: isMobile ? 40 : isTablet ? 52 : 64,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.9s ease, transform 0.9s ease",
          }}
        >
          <div style={{ marginBottom: 36 }}>
            <Eyebrow>Why Visit Us</Eyebrow>
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: isMobile ? "clamp(34px,8.5vw,44px)" : "clamp(42px,4vw,54px)",
              fontWeight: 500,
              lineHeight: 1.2,
              color: "#1a0e06",
              margin: `0 0 ${isMobile ? 20 : 32}px 0`,
              letterSpacing: "-0.01em",
            }}
          >
            More Than Coffee.
            <br />
            <em style={{ fontStyle: "italic", color: "#5a3e28" }}>A Place To Pause.</em>
          </h2>
          <p
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: isMobile ? 15 : 17,
              fontWeight: 300,
              lineHeight: 1.85,
              color: "#3d2510",
              maxWidth: isCompact ? "100%" : 560,
              margin: 0,
            }}
          >
            We are a destination for quiet conversations, focused work, meaningful moments,
            and an appreciation of craftsmanship. This is a space designed to slow down,
            not speed up.
          </p>
        </div>

        {/* ── Desktop: original asymmetric two-column layout ── */}
        {!isCompact && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "start" }}>
            <div
              style={{
                display: "flex", flexDirection: "column", gap: 72, paddingTop: 16,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(32px)",
                transition: "opacity 0.9s ease 0.2s, transform 0.9s ease 0.2s",
              }}
            >
              <ExperienceBlock exp={EXPERIENCES[0]} index={0} />
              <ExperienceBlock exp={EXPERIENCES[1]} index={1} />
            </div>
            <div
              style={{
                display: "flex", flexDirection: "column", gap: 64,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(40px)",
                transition: "opacity 1s ease 0.3s, transform 1s ease 0.3s",
              }}
            >
              {lifestyleImg}
              <div style={{ display: "flex", flexDirection: "column", gap: 72 }}>
                <ExperienceBlock exp={EXPERIENCES[2]} index={2} />
                <ExperienceBlock exp={EXPERIENCES[3]} index={3} />
              </div>
            </div>
          </div>
        )}

        {/* ── Compact: image first, then highlights grid ── */}
        {isCompact && (
          <>
            {/* Lifestyle image — full width */}
            <div
              style={{
                marginBottom: isMobile ? 48 : 64,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(28px)",
                transition: "opacity 0.9s ease 0.1s, transform 0.9s ease 0.1s",
              }}
            >
              {lifestyleImg}
            </div>

            {/* Experience blocks: 2×2 on tablet, 1-col on mobile */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
                gap: isMobile ? "48px 0" : "56px 64px",
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(32px)",
                transition: "opacity 0.9s ease 0.2s, transform 0.9s ease 0.2s",
              }}
            >
              {EXPERIENCES.map((exp, i) => (
                <ExperienceBlock key={exp.number} exp={exp} index={i} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

// ─── Gallery ──────────────────────────────────────────────────────────────────

type GalleryImage = {
  src: string;
  alt: string;
  caption: string;
  position?: string;
  style: React.CSSProperties;
  imgStyle?: React.CSSProperties;
};

const GALLERY_IMAGES: GalleryImage[] = [
  {
    src: "https://images.unsplash.com/photo-1609050471053-8636409f9f5b?w=1200&h=900&fit=crop&auto=format",
    alt: "Coffee in a black ceramic mug, close detail",
    caption: "Single origin, black ceramic",
    position: "center 40%",
    style: { gridColumn: "1 / 8", gridRow: "1 / 2" },
  },
  {
    src: "https://images.unsplash.com/photo-1742549626436-bf3c11dab212?w=800&h=1400&fit=crop&auto=format",
    alt: "Close-up latte art in a ceramic cup",
    caption: "Poured by hand, every morning",
    position: "center 30%",
    style: { gridColumn: "8 / 13", gridRow: "1 / 3" },
  },
  {
    src: "https://images.unsplash.com/photo-1520903304654-28bd223f96d7?w=700&h=600&fit=crop&auto=format",
    alt: "Fresh bread and latte on ceramic saucers",
    caption: "Baked daily in-house",
    position: "center 55%",
    style: { gridColumn: "1 / 5", gridRow: "2 / 3" },
  },
  {
    src: "https://images.unsplash.com/photo-1571064492294-17e8c2fac904?w=700&h=600&fit=crop&auto=format",
    alt: "Warm café interior with wooden table and natural light",
    caption: "A space designed to slow down",
    position: "center 40%",
    style: { gridColumn: "5 / 8", gridRow: "2 / 3" },
  },
  {
    src: "https://images.unsplash.com/photo-1579265898841-79c7890d69cf?w=1600&h=600&fit=crop&auto=format",
    alt: "Barista carefully preparing a manual brew pour over",
    caption: "The ritual is part of the cup",
    position: "center 35%",
    style: { gridColumn: "1 / 13", gridRow: "3 / 4" },
  },
];

// Tablet explicit grid placements (2-col, 3-row — no cross-row spanning)
const TABLET_GALLERY_STYLES: React.CSSProperties[] = [
  { gridColumn: "1 / 2", gridRow: "1 / 2" },
  { gridColumn: "2 / 3", gridRow: "1 / 2" },
  { gridColumn: "1 / 2", gridRow: "2 / 3" },
  { gridColumn: "2 / 3", gridRow: "2 / 3" },
  { gridColumn: "1 / 3", gridRow: "3 / 4" },
];

// Mobile per-image heights for varied editorial rhythm
const MOBILE_GALLERY_HEIGHTS = [300, 400, 260, 260, 200];

function GalleryImage({ img, overrideStyle }: { img: GalleryImage; overrideStyle?: React.CSSProperties }) {
  const [hovered, setHovered] = useState(false);
  const appliedStyle = overrideStyle !== undefined ? overrideStyle : img.style;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...appliedStyle,
        overflow: "hidden",
        position: "relative",
        background: "#ddd3c0",
        cursor: "default",
      }}
    >
      <img
        src={img.src}
        alt={img.alt}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: img.position ?? "center",
          display: "block",
          transform: hovered ? "scale(1.04)" : "scale(1)",
          transition: "transform 1.6s cubic-bezier(0.25,0.46,0.45,0.94)",
        }}
      />
      {/* Caption overlay */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "48px 28px 24px",
          background: "linear-gradient(to top, rgba(18,11,4,0.62) 0%, transparent 100%)",
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.55s ease",
          display: "flex",
          alignItems: "flex-end",
          gap: 12,
        }}
      >
        <div style={{ width: 18, height: 1, background: "rgba(196,151,90,0.9)", flexShrink: 0, marginBottom: 3 }} />
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 11,
            fontWeight: 300,
            letterSpacing: "0.2em",
            textTransform: "uppercase" as const,
            color: "rgba(240,232,218,0.85)",
          }}
        >
          {img.caption}
        </span>
      </div>
    </div>
  );
}

function GalleryCTA() {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href="#"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 13,
        fontWeight: 400,
        letterSpacing: "0.18em",
        textTransform: "uppercase" as const,
        color: hovered ? "#1a0e06" : "#7a5c42",
        textDecoration: "none",
        display: "inline-flex",
        alignItems: "center",
        gap: 14,
        transition: "color 0.35s ease",
        position: "relative",
      }}
    >
      Explore More Moments
      <span
        style={{
          display: "inline-block",
          width: hovered ? 48 : 32,
          height: 1,
          background: hovered ? "#1a0e06" : "#c4975a",
          transition: "all 0.45s ease",
        }}
      />
    </a>
  );
}

function Gallery() {
  const { ref, visible } = useInView(0.08);
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const vPad = isMobile ? "80px 0 72px" : isTablet ? "120px 0 100px" : "160px 0 148px";

  // Compute per-image override style based on breakpoint
  const getImageStyle = (i: number): React.CSSProperties | undefined => {
    if (isMobile) return { height: MOBILE_GALLERY_HEIGHTS[i] };
    if (isTablet) return TABLET_GALLERY_STYLES[i];
    return undefined; // desktop: use img.style
  };

  // Grid container props per breakpoint
  const gridStyle: React.CSSProperties = isMobile
    ? { display: "grid", gridTemplateColumns: "1fr", gap: 14 }
    : isTablet
    ? { display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "360px 280px 200px", gap: 16 }
    : { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gridTemplateRows: "448px 320px 248px", gap: 20 };

  return (
    <section id="gallery" ref={ref} style={{ background: "#f5ede0", padding: vPad }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: hPad }}>

        {/* Section header */}
        <div
          style={{
            maxWidth: 720,
            marginBottom: isMobile ? 48 : isTablet ? 64 : 88,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.9s ease, transform 0.9s ease",
          }}
        >
          <div style={{ marginBottom: 36 }}>
            <Eyebrow>Gallery</Eyebrow>
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: isMobile ? "clamp(34px,8.5vw,44px)" : "clamp(40px,3.8vw,54px)",
              fontWeight: 500,
              lineHeight: 1.15,
              color: "#1a0e06",
              margin: "0 0 28px 0",
              letterSpacing: "-0.01em",
            }}
          >
            Moments Worth{" "}
            <em style={{ fontStyle: "italic", color: "#5a3e28" }}>Savoring.</em>
          </h2>
          <p
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: isMobile ? 15 : 17,
              fontWeight: 300,
              lineHeight: 1.88,
              color: "#5a3e28",
              maxWidth: isCompact ? "100%" : 560,
              margin: 0,
            }}
          >
            Where thoughtful design, handcrafted coffee, and meaningful moments
            come together. Every frame here is an invitation to slow down and notice.
          </p>
        </div>

        {/* Gallery grid — layout adapts per breakpoint */}
        <div
          style={{
            ...gridStyle,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(32px)",
            transition: "opacity 1s ease 0.2s, transform 1s ease 0.2s",
          }}
        >
          {GALLERY_IMAGES.map((img, i) => (
            <GalleryImage key={img.alt} img={img} overrideStyle={getImageStyle(i)} />
          ))}
        </div>

        {/* CTA */}
        <div
          style={{
            display: "flex",
            justifyContent: isMobile ? "flex-start" : "center",
            marginTop: isMobile ? 48 : 72,
            opacity: visible ? 1 : 0,
            transition: "opacity 1.1s ease 0.55s",
          }}
        >
          <GalleryCTA />
        </div>
      </div>
    </section>
  );
}

// ─── Location ────────────────────────────────────────────────────────────────

const LOCATION_DETAILS = [
  { label: "Address", value: "Via Alessandro Volta, 14\nMilano, 20121 MI" },
  { label: "Hours", value: "Mon – Fri  07:00 – 20:00\nSat – Sun  08:00 – 19:00" },
  { label: "Telephone", value: "+39 02 8374 5510" },
  { label: "Parking", value: "Via Manzoni car park, 3 min on foot\nStreet parking on Via Montenapoleone" },
  { label: "Landmark", value: "Adjacent to the Pinacoteca di Brera\nBrera Art District, Central Milan" },
];

function LocationInfo({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
      <div style={{ height: 1, background: "rgba(26,14,6,0.1)", marginBottom: 20 }} />
      <div style={{ display: "flex", gap: 36, alignItems: "flex-start", paddingBottom: 24 }}>
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: "0.24em",
            textTransform: "uppercase" as const,
            color: "#c4975a",
            minWidth: 90,
            paddingTop: 2,
            flexShrink: 0,
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 15,
            fontWeight: 300,
            lineHeight: 1.75,
            color: "#3d2510",
            whiteSpace: "pre-line" as const,
          }}
        >
          {value}
        </span>
      </div>
    </div>
  );
}

function LocationDirectionsBtn() {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: "0.18em",
        textTransform: "uppercase" as const,
        color: hovered ? "#f0e8da" : "#1a0e06",
        background: hovered ? "#1a0e06" : "transparent",
        border: "1px solid #1a0e06",
        padding: "14px 36px",
        borderRadius: 2,
        cursor: "pointer",
        transition: "all 0.4s ease",
      }}
    >
      Get Directions
    </button>
  );
}

function Location() {
  const { ref, visible } = useInView(0.1);
  const [mapHovered, setMapHovered] = useState(false);
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const vPad = isMobile ? "80px 0 72px" : isTablet ? "120px 0 100px" : "160px 0 148px";
  const mapH = isMobile ? 300 : isTablet ? 400 : 560;

  const reserveLink = (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 12,
        fontWeight: 400,
        letterSpacing: "0.18em",
        textTransform: "uppercase" as const,
        color: "#7a5c42",
        textDecoration: "none",
        borderBottom: "1px solid rgba(122,92,66,0.35)",
        paddingBottom: 2,
        transition: "color 0.3s ease, border-color 0.3s ease",
        alignSelf: "flex-start",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.color = "#1a0e06";
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(26,14,6,0.5)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.color = "#7a5c42";
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(122,92,66,0.35)";
      }}
    >
      Reserve a Table
    </a>
  );

  const mapBlock = (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(40px)",
        transition: "opacity 1s ease 0.2s, transform 1s ease 0.2s",
      }}
    >
      <div
        onMouseEnter={() => setMapHovered(true)}
        onMouseLeave={() => setMapHovered(false)}
        style={{
          height: mapH,
          overflow: "hidden",
          background: "#d8ccba",
          borderRadius: 2,
          transform: mapHovered ? "scale(1.005)" : "scale(1)",
          transition: "transform 1.2s cubic-bezier(0.25,0.46,0.45,0.94)",
        }}
      >
        <iframe
          src="https://www.openstreetmap.org/export/embed.html?bbox=9.182%2C45.461%2C9.196%2C45.472&layer=mapnik&marker=45.4665%2C9.1895"
          style={{ border: 0, width: "100%", height: "100%", display: "block", filter: "sepia(0.28) contrast(0.88) brightness(0.96) saturate(0.75)" }}
          title="Volta Coffee — Via Alessandro Volta 14, Milano"
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20, paddingLeft: 4 }}>
        <div style={{ width: 20, height: 1, background: "rgba(196,151,90,0.5)", flexShrink: 0 }} />
        <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 11, fontWeight: 300, letterSpacing: "0.18em", textTransform: "uppercase" as const, color: "#a08060" }}>
          Via Alessandro Volta 14, Brera, Milano
        </span>
      </div>
    </div>
  );

  return (
    <section id="visit" ref={ref} style={{ background: "#ede4d4", padding: vPad }}>
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: hPad,
          display: "grid",
          gridTemplateColumns: isCompact ? "1fr" : "1fr 1fr",
          gap: isCompact ? (isMobile ? 48 : 64) : 96,
          alignItems: "start",
        }}
      >
        {/* Editorial content — always first */}
        <div
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(28px)",
            transition: "opacity 0.9s ease, transform 0.9s ease",
          }}
        >
          <div style={{ marginBottom: 40 }}>
            <Eyebrow>Visit Us</Eyebrow>
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: isMobile ? "clamp(32px,8vw,42px)" : "clamp(36px,3.5vw,50px)",
              fontWeight: 500,
              lineHeight: 1.2,
              color: "#1a0e06",
              margin: `0 0 ${isMobile ? 20 : 32}px 0`,
              letterSpacing: "-0.01em",
            }}
          >
            Find Your Next
            <br />
            <em style={{ fontStyle: "italic", color: "#5a3e28" }}>Quiet Coffee Moment.</em>
          </h2>
          <p
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: isMobile ? 15 : 17,
              fontWeight: 300,
              lineHeight: 1.85,
              color: "#5a3e28",
              maxWidth: isCompact ? "100%" : 460,
              margin: `0 0 ${isMobile ? 40 : 56}px 0`,
            }}
          >
            Tucked into the heart of Brera, Volta is a destination for those
            who seek craftsmanship, quiet atmosphere, and genuinely warm
            hospitality — all in one unhurried place.
          </p>

          {/* Info blocks */}
          <div style={{ display: "flex", flexDirection: "column", marginBottom: isMobile ? 40 : 56 }}>
            {LOCATION_DETAILS.map((d) => (
              <LocationInfo key={d.label} label={d.label} value={d.value} />
            ))}
            <div style={{ height: 1, background: "rgba(26,14,6,0.1)" }} />
          </div>

          {/* CTAs — row on desktop/tablet, column on mobile */}
          <div
            style={{
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              alignItems: isMobile ? "flex-start" : "center",
              gap: isMobile ? 24 : 40,
            }}
          >
            <LocationDirectionsBtn />
            {reserveLink}
          </div>
        </div>

        {/* Map — right col on desktop, below content on compact */}
        {mapBlock}
      </div>
    </section>
  );
}

// ─── Contact ─────────────────────────────────────────────────────────────────

function FormField({
  label,
  type = "text",
  placeholder,
  optional = false,
  textarea = false,
}: {
  label: string;
  type?: string;
  placeholder: string;
  optional?: boolean;
  textarea?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const baseStyle: React.CSSProperties = {
    width: "100%",
    fontFamily: "'Jost', sans-serif",
    fontSize: 16,
    fontWeight: 300,
    color: "#1a0e06",
    background: "transparent",
    border: "none",
    borderBottom: `1px solid ${focused ? "#c4975a" : "rgba(26,14,6,0.2)"}`,
    outline: "none",
    padding: "14px 0",
    letterSpacing: "0.02em",
    transition: "border-color 0.35s ease",
    resize: "none" as const,
    lineHeight: 1.7,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
        <label
          style={{
            fontFamily: "'Jost', sans-serif",
            fontSize: 10,
            fontWeight: 500,
            letterSpacing: "0.24em",
            textTransform: "uppercase" as const,
            color: focused ? "#c4975a" : "#7a5c42",
            transition: "color 0.35s ease",
          }}
        >
          {label}
        </label>
        {optional && (
          <span
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: 10,
              fontWeight: 300,
              letterSpacing: "0.14em",
              color: "rgba(122,92,66,0.55)",
            }}
          >
            optional
          </span>
        )}
      </div>
      {textarea ? (
        <textarea
          rows={5}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ ...baseStyle, paddingTop: 12 }}
        />
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={baseStyle}
        />
      )}
    </div>
  );
}

function SendBtn() {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="submit"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: "0.18em",
        textTransform: "uppercase" as const,
        color: hovered ? "#f0e8da" : "#120b04",
        background: hovered ? "#120b04" : "transparent",
        border: "1px solid #120b04",
        padding: "15px 44px",
        borderRadius: 2,
        cursor: "pointer",
        transition: "all 0.4s ease",
      }}
    >
      Send Message
    </button>
  );
}

const ALT_CONTACT = [
  { label: "Phone", value: "+39 02 8374 5510" },
  { label: "Email", value: "hello@voltamilano.com" },
  { label: "Instagram", value: "@voltamilano" },
  { label: "Hours", value: "Mon–Fri 07:00–20:00 · Sat–Sun 08:00–19:00" },
];

function Contact() {
  const { ref, visible } = useInView(0.1);
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const vPad = isMobile ? "80px 0 72px" : isTablet ? "120px 0 100px" : "160px 0 148px";

  return (
    <section id="contact" ref={ref} style={{ background: "#f5ede0", padding: vPad }}>
      <div
        style={{
          maxWidth: 900,
          margin: "0 auto",
          padding: hPad,
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(28px)",
          transition: "opacity 0.9s ease, transform 0.9s ease",
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: isMobile ? 48 : 72, textAlign: isMobile ? "left" : "center" as const }}>
          <div style={{ display: "flex", justifyContent: isMobile ? "flex-start" : "center", marginBottom: 36 }}>
            <Eyebrow>Contact</Eyebrow>
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: isMobile ? "clamp(32px,8vw,44px)" : "clamp(38px,3.8vw,52px)",
              fontWeight: 500,
              lineHeight: 1.18,
              color: "#1a0e06",
              margin: `0 0 ${isMobile ? 20 : 28}px 0`,
              letterSpacing: "-0.01em",
            }}
          >
            {"Let's Share A Cup "}
            <em style={{ fontStyle: "italic", color: "#5a3e28" }}>Together.</em>
          </h2>
          <p
            style={{
              fontFamily: "'Jost', sans-serif",
              fontSize: isMobile ? 15 : 17,
              fontWeight: 300,
              lineHeight: 1.88,
              color: "#5a3e28",
              maxWidth: 560,
              margin: isMobile ? "0" : "0 auto",
            }}
          >
            Reserve a table, ask us anything, or inquire about private events.
            We are here to make your experience at Volta as personal and
            unhurried as the coffee itself.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => e.preventDefault()}
          style={{ display: "flex", flexDirection: "column", gap: isMobile ? 32 : 40, marginBottom: isMobile ? 56 : 80 }}
        >
          {/* Name + Email: side by side on desktop/tablet, stacked on mobile */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 32 : 40 }}>
            <FormField label="Name" placeholder="Your full name" />
            <FormField label="Email" type="email" placeholder="your@email.com" />
          </div>
          <FormField label="Phone" type="tel" placeholder="+39 000 000 0000" optional />
          <FormField label="Message" placeholder="Tell us about your visit, or ask us anything..." textarea />

          {/* CTA row — column on mobile, row on desktop */}
          <div
            style={{
              display: "flex",
              flexDirection: isMobile ? "column" : "row",
              alignItems: isMobile ? "stretch" : "center",
              gap: isMobile ? 20 : 40,
              paddingTop: 8,
            }}
          >
            {/* SendBtn wrapper — full width on mobile */}
            <div style={{ display: "flex" }}>
              <button
                type="submit"
                style={{
                  fontFamily: "'Jost', sans-serif",
                  fontSize: 12,
                  fontWeight: 500,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase" as const,
                  color: "#120b04",
                  background: "transparent",
                  border: "1px solid #120b04",
                  padding: isMobile ? "18px 0" : "15px 44px",
                  width: isMobile ? "100%" : "auto",
                  borderRadius: 2,
                  cursor: "pointer",
                  transition: "all 0.4s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "#120b04";
                  (e.currentTarget as HTMLButtonElement).style.color = "#f0e8da";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                  (e.currentTarget as HTMLButtonElement).style.color = "#120b04";
                }}
              >
                Send Message
              </button>
            </div>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: "'Jost', sans-serif",
                fontSize: 12,
                fontWeight: 400,
                letterSpacing: "0.18em",
                textTransform: "uppercase" as const,
                color: "#7a5c42",
                textDecoration: "none",
                borderBottom: "1px solid rgba(122,92,66,0.35)",
                paddingBottom: 2,
                transition: "color 0.3s ease, border-color 0.3s ease",
                alignSelf: isMobile ? "flex-start" : "auto",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = "#1a0e06";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(26,14,6,0.5)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = "#7a5c42";
                (e.currentTarget as HTMLElement).style.borderColor = "rgba(122,92,66,0.35)";
              }}
            >
              Reserve a Table
            </a>
          </div>
        </form>

        {/* Divider */}
        <div style={{ height: 1, background: "rgba(26,14,6,0.1)", marginBottom: isMobile ? 40 : 56 }} />

        {/* Alt contact: 4-col desktop, 2×2 tablet, 2-col mobile */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
            gap: isMobile ? "32px 24px" : 40,
          }}
        >
          {ALT_CONTACT.map((c) => (
            <div key={c.label} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span
                style={{
                  fontFamily: "'Jost', sans-serif",
                  fontSize: 10,
                  fontWeight: 500,
                  letterSpacing: "0.24em",
                  textTransform: "uppercase" as const,
                  color: "#c4975a",
                }}
              >
                {c.label}
              </span>
              <span
                style={{
                  fontFamily: "'Jost', sans-serif",
                  fontSize: 14,
                  fontWeight: 300,
                  lineHeight: 1.65,
                  color: "#5a3e28",
                }}
              >
                {c.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Footer ──────────────────────────────────────────────────────────────────

const FOOTER_NAV = ["Home", "Story", "Menu", "Gallery", "Visit"];
const FOOTER_SOCIAL = ["Instagram", "Facebook", "TikTok", "LinkedIn"];

function FooterLink({ children, href, external }: { children: string; href: string; external?: boolean }) {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        fontFamily: "'Jost', sans-serif",
        fontSize: 13,
        fontWeight: 300,
        letterSpacing: "0.1em",
        color: hovered ? "rgba(240,232,218,0.95)" : "rgba(240,232,218,0.5)",
        textDecoration: "none",
        transition: "color 0.35s ease",
        display: "block",
      }}
    >
      {children}
    </a>
  );
}

const FOOTER_CONTACT_ITEMS = [
  { label: "Address", val: "Via Alessandro Volta, 14\nMilano, 20121 MI" },
  { label: "Phone", val: "+39 02 8374 5510" },
  { label: "Email", val: "hello@voltamilano.com" },
  { label: "Hours", val: "Mon–Fri 07:00–20:00\nSat–Sun 08:00–19:00" },
];

function FooterGroupLabel({ children }: { children: string }) {
  return (
    <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 10, fontWeight: 500, letterSpacing: "0.26em", textTransform: "uppercase" as const, color: "rgba(196,151,90,0.7)", display: "block", marginBottom: 28 }}>
      {children}
    </span>
  );
}

function Footer() {
  const width = useWindowWidth();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  const isCompact = width < 1024;

  const hPad = isMobile ? "0 24px" : isTablet ? "0 32px" : "0 40px";
  const topPad = isMobile ? 64 : isTablet ? 80 : 96;

  const brandBlock = (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 500, color: "#f0e8da", letterSpacing: "0.06em" }}>
          VOLTA
        </span>
        <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 10, fontWeight: 300, color: "#a08870", letterSpacing: "0.22em", textTransform: "uppercase" as const, marginTop: 4 }}>
          Artisan Coffee · Est. 2019
        </span>
      </div>
      <p style={{ fontFamily: "'Jost', sans-serif", fontSize: 14, fontWeight: 300, lineHeight: 1.85, color: "rgba(240,232,218,0.45)", maxWidth: 280, margin: 0 }}>
        A quiet corner of Milan dedicated to thoughtful coffee, natural ingredients, and the art of slowing down.
      </p>
      <div style={{ width: 32, height: 1, background: "rgba(196,151,90,0.35)" }} />
    </div>
  );

  const navBlock = (
    <div>
      <FooterGroupLabel>Navigate</FooterGroupLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {FOOTER_NAV.map((l) => (
          <FooterLink key={l} href={`#${l.toLowerCase()}`}>
            {l}
          </FooterLink>
        ))}
      </div>
    </div>
  );

  const contactBlock = (
    <div>
      <FooterGroupLabel>Contact</FooterGroupLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {FOOTER_CONTACT_ITEMS.map((c) => (
          <div key={c.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 9, fontWeight: 500, letterSpacing: "0.22em", textTransform: "uppercase" as const, color: "rgba(196,151,90,0.5)" }}>
              {c.label}
            </span>
            <span style={{ fontFamily: "'Jost', sans-serif", fontSize: 13, fontWeight: 300, lineHeight: 1.7, color: "rgba(240,232,218,0.5)", whiteSpace: "pre-line" as const }}>
              {c.val}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  const socialBlock = (
    <div>
      <FooterGroupLabel>Follow Us</FooterGroupLabel>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {FOOTER_SOCIAL.map((s) => (
          <FooterLink
            key={s}
            href={
              s === "Instagram"
                ? "https://www.instagram.com/mariojuliano_1507"
                : "#"
            }
            external={s === "Instagram"}
          >
            {s}
          </FooterLink>
        ))}
      </div>
    </div>
  );

  return (
    <footer style={{ background: "#120b04", padding: `${topPad}px 0 0` }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: hPad }}>

        {/* ── Desktop: 4-column ── */}
        {!isCompact && (
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1.6fr 1fr", gap: 64, paddingBottom: 80, borderBottom: "1px solid rgba(240,232,218,0.07)" }}>
            {brandBlock}
            {navBlock}
            {contactBlock}
            {socialBlock}
          </div>
        )}

        {/* ── Tablet: 2-column (brand+nav left, contact+social right) ── */}
        {isTablet && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, paddingBottom: 72, borderBottom: "1px solid rgba(240,232,218,0.07)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 56 }}>
              {brandBlock}
              {navBlock}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 56 }}>
              {contactBlock}
              {socialBlock}
            </div>
          </div>
        )}

        {/* ── Mobile: single column ── */}
        {isMobile && (
          <div style={{ display: "flex", flexDirection: "column", gap: 48, paddingBottom: 56, borderBottom: "1px solid rgba(240,232,218,0.07)" }}>
            {brandBlock}
            {navBlock}
            {contactBlock}
            {socialBlock}
          </div>
        )}

        {/* Bottom bar */}
        <div
          style={{
            display: "flex",
            flexDirection: isMobile ? "column" : "row",
            justifyContent: "space-between",
            alignItems: isMobile ? "flex-start" : "center",
            gap: isMobile ? 16 : 0,
            padding: isMobile ? "24px 0 32px" : "28px 0",
          }}
        >
          <span style={{ fontFamily: "'Jost', sans-serif", fontSize: isMobile ? 11 : 12, fontWeight: 300, letterSpacing: "0.06em", color: "rgba(240,232,218,0.28)" }}>
            © 2026 Volta Artisan Coffee · Designed with craftsmanship and intention.
          </span>
          <div style={{ display: "flex", gap: isMobile ? 24 : 32 }}>
            {["Privacy Policy", "Terms of Service"].map((l) => (
              <a
                key={l}
                href="#"
                style={{ fontFamily: "'Jost', sans-serif", fontSize: 11, fontWeight: 300, letterSpacing: "0.1em", color: "rgba(240,232,218,0.22)", textDecoration: "none", transition: "color 0.3s ease" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(240,232,218,0.45)")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.color = "rgba(240,232,218,0.22)")}
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <>
      <style>{`
        @keyframes cinematicZoom {
          from { transform: scale(1.06); }
          to   { transform: scale(1); }
        }
        @keyframes scrollPulse {
          0%, 100% { opacity: 0.4; transform: scaleY(1); }
          50%       { opacity: 0.9; transform: scaleY(1.2); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        html, body { margin: 0; padding: 0; background: #120b04; scroll-behavior: smooth; }
        * { box-sizing: border-box; }
      `}</style>

      <Nav />
      <Hero />
      <About />
      <Menu />
      <WhyVisitUs />
      <Gallery />
      <Location />
      <Contact />
      <Footer />
    </>
  );
}