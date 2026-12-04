import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import PortfolioMap from "@/components/planet-globe";
import Navigation from "@/components/navigation";
import AITerminal from "@/components/ai-terminal";
import ContactScreen from "@/components/contact-section";
import MapSearch from "@/components/map-search";
import { PROJECTS } from "@/lib/world-data";
import { Sun, Moon } from "lucide-react";

type Project = (typeof PROJECTS)[number];

const THEME_OVERRIDE_KEY = "portfolio-globe-theme-override";
const GEOLOCATION_OPTIONS: PositionOptions = {
  enableHighAccuracy: false,
  timeout: 10_000,
  maximumAge: 86_400_000,
};

interface SolarLocation {
  latitude: number;
  longitude: number;
}

function getApproximateSolarLocation(now = new Date()): SolarLocation {
  // Without location access, use the visitor's local solar-time meridian and
  // an equatorial day length. It gives a dependable local-clock fallback.
  return { latitude: 0, longitude: -now.getTimezoneOffset() / 4 };
}

function isSeasonalDaylight(location: SolarLocation, now = new Date()) {
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86_400_000);
  const latitude = (location.latitude * Math.PI) / 180;
  const declination = (-23.44 * Math.cos((2 * Math.PI * (dayOfYear + 10)) / 365) * Math.PI) / 180;
  const hourAngle = Math.acos(-Math.tan(latitude) * Math.tan(declination));
  const daylightMinutes = (2 * hourAngle * 180 * 4) / Math.PI;
  const b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  const equationOfTime = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const timezoneOffsetMinutes = -now.getTimezoneOffset();
  const solarNoon = 720 - 4 * location.longitude - equationOfTime + timezoneOffsetMinutes;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const sunrise = solarNoon - daylightMinutes / 2;
  const sunset = solarNoon + daylightMinutes / 2;

  return currentMinutes >= sunrise && currentMinutes < sunset;
}

function getInitialTheme() {
  if (typeof window === "undefined") return true;
  const override = window.localStorage.getItem(THEME_OVERRIDE_KEY);
  if (override === "day") return true;
  if (override === "night") return false;
  return isSeasonalDaylight(getApproximateSolarLocation());
}

function hasSavedThemeOverride() {
  if (typeof window === "undefined") return false;
  return ["day", "night"].includes(window.localStorage.getItem(THEME_OVERRIDE_KEY) ?? "");
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showTerminal, setShowTerminal] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [isDay, setIsDay] = useState(getInitialTheme);
  const [solarLocation, setSolarLocation] = useState<SolarLocation>(getApproximateSolarLocation);
  const [hasThemeOverride, setHasThemeOverride] = useState(hasSavedThemeOverride);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if (e.key === "Escape") {
        if (showTerminal) {
          setShowTerminal(false);
        } else if (showContact) {
          setShowContact(false);
        }
        return;
      }

      if (isTyping) return;

      if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "`") {
        e.preventDefault();
        setShowTerminal((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [showTerminal, showContact]);

  useEffect(() => {
    if (hasThemeOverride) return;

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setSolarLocation({ latitude: coords.latitude, longitude: coords.longitude }),
      () => undefined,
      GEOLOCATION_OPTIONS,
    );
  }, [hasThemeOverride]);

  useEffect(() => {
    if (hasThemeOverride) return;

    const updateAutomaticTheme = () => setIsDay(isSeasonalDaylight(solarLocation));
    updateAutomaticTheme();
    const timer = window.setInterval(updateAutomaticTheme, 60_000);
    return () => window.clearInterval(timer);
  }, [hasThemeOverride, solarLocation]);

  const toggleTheme = () => {
    setIsDay((current) => {
      const next = !current;
      window.localStorage.setItem(THEME_OVERRIDE_KEY, next ? "day" : "night");
      setHasThemeOverride(true);
      return next;
    });
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100dvh",
        overflow: "hidden",
        background: isDay ? "#FAF8F4" : "#050914",
        transition: "background 500ms ease",
        position: "relative",
      }}
    >
      {/* Map layer */}
      <PortfolioMap
        activeProject={activeProject}
        onSelectProject={setActiveProject}
        selectedCategory={selectedCategory}
        isContactOpen={showContact || showTerminal}
        isDay={isDay}
      />

      {/* Floating Search Bar Overlay */}
      <div
        style={{
          position: "absolute",
          top: isMobile ? "80px" : "22px",
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 30,
          width: "min(360px, calc(100% - 32px))",
          pointerEvents: "auto",
        }}
      >
        <MapSearch
          activeProject={activeProject}
          onSelectProject={setActiveProject}
          inputRef={searchInputRef}
          isDay={isDay}
        />
      </div>

      {/* Floating navigation overlay */}
      <Navigation
        onOpenTerminal={() => setShowTerminal(true)}
        onOpenContact={() => setShowContact(true)}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          if (cat && activeProject && activeProject.type !== cat) {
            setActiveProject(null);
          }
        }}
        isDay={isDay}
      />

      <button
        type="button"
        className="micro-btn micro-fade-up"
        aria-label={isDay ? "Switch to night" : "Switch to day"}
        title={isDay ? "Switch to night" : "Switch to day"}
        onClick={toggleTheme}
        style={{ position: "absolute", zIndex: 31, bottom: isMobile ? 20 : 32, left: isMobile ? 16 : 32, width: 40, height: 40, display: "grid", placeItems: "center", border: `1px solid ${isDay ? "#D1D5DB" : "#334155"}`, background: isDay ? "rgba(255,255,255,.82)" : "rgba(15,23,42,.86)", color: isDay ? "#B7791F" : "#F8FAFC", cursor: "pointer", borderRadius: "50%", transition: "all 300ms ease" }}
      >
        {isDay ? <Moon size={18} /> : <Sun size={18} />}
      </button>

      {/* Overlays */}
      {showTerminal && (
        <AITerminal
          onClose={() => setShowTerminal(false)}
          onFocusProject={(proj) => {
            setSelectedCategory(null);
            setActiveProject(proj);
          }}
          onSetDay={(nextDay) => {
            setIsDay(nextDay);
            window.localStorage.setItem(THEME_OVERRIDE_KEY, nextDay ? "day" : "night");
            setHasThemeOverride(true);
          }}
          onOpenContact={() => setShowContact(true)}
          onOpenAbout={() => setLocation("/about")}
        />
      )}

      {/* Contact screen overlay */}
      {showContact && (
        <ContactScreen onClose={() => setShowContact(false)} />
      )}
    </div>
  );
}
