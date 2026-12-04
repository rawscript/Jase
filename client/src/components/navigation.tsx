import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { typeColor } from "@/lib/world-data";

// ─── TYPE LEGEND DATA ───────────────────────────────────────────────────────
const LEGEND_TYPES = [
  "Cloud Infrastructure",
  "Data Engineering",
  "Full-Stack + AI",
  "Backend Engineering",
];

interface NavigationProps {
  onOpenTerminal: () => void;
  onOpenContact: () => void;
  selectedCategory?: string | null;
  onSelectCategory?: (category: string | null) => void;
  isDay?: boolean;
}

export default function Navigation({
  onOpenTerminal,
  onOpenContact,
  selectedCategory = null,
  onSelectCategory,
  isDay = true,
}: NavigationProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [location, setLocation] = useLocation();

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (location !== "/") {
    return null;
  }

  return (
    <>
      {/* ── Top floating nav ─────────────────────────────── */}
      <nav
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: isMobile ? "14px 16px" : "22px 32px",
          zIndex: 20,
          background: `var(--global-theme-header, ${
            isDay
              ? "linear-gradient(to bottom, rgba(250,248,244,0.95) 70%, transparent)"
              : "linear-gradient(to bottom, rgba(5,9,20,0.94) 70%, transparent)"
          })`,
          pointerEvents: "none",
        }}
      >
        {/* Logo */}
        <div className="micro-fade-down" style={{ pointerEvents: "auto" }}>
          <p
            style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: isMobile ? 14 : 17,
              color: `var(--global-theme-text, ${isDay ? "#111" : "#F8FAFC"})`,
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            JAMES MWAURA
          </p>
          <p
            style={{
              fontSize: isMobile ? 7 : 9,
              color: "#9CA3AF",
              letterSpacing: "0.2em",
              marginTop: 2,
              fontFamily: "'IBM Plex Mono', monospace",
            }}
          >
            FULL-STACK · CLOUD · DATA
          </p>
        </div>

        {/* Action buttons */}
        <div
          style={{ display: "flex", gap: isMobile ? 6 : 8, pointerEvents: "auto" }}
        >
          <NavButton onClick={onOpenTerminal} isMobile={isMobile} isDay={isDay} title="Open Terminal (`)">
            _ TERMINAL
            {!isMobile && (
              <kbd
                style={{
                  marginLeft: 8,
                  fontSize: 8,
                  opacity: 0.65,
                  border: `1px solid ${isDay ? "#D1D5DB" : "#475569"}`,
                  padding: "0px 4px",
                }}
              >
                `
              </kbd>
            )}
          </NavButton>
          <NavButton onClick={() => setLocation("/about")} isMobile={isMobile} isDay={isDay}>
            ABOUT
          </NavButton>
          <NavButton onClick={onOpenContact} isMobile={isMobile} isDay={isDay}>
            REACH OUT
          </NavButton>
        </div>
      </nav>

      {/* ── Interactive Category Filter Legend ─── */}
      {!isMobile && (
        <div
          style={{
            position: "absolute",
            bottom: 180,
            right: 32,
            zIndex: 20,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            alignItems: "flex-end",
            pointerEvents: "auto",
          }}
        >
          {selectedCategory && onSelectCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              style={{
                background: isDay ? "rgba(255,255,255,0.75)" : "rgba(15,23,42,0.75)",
                backdropFilter: "blur(8px)",
                border: `1px solid ${isDay ? "#D1D5DB" : "#475569"}`,
                color: isDay ? "#374151" : "#CBD5E1",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 8,
                letterSpacing: "0.14em",
                padding: "3px 8px",
                cursor: "pointer",
                marginBottom: 2,
              }}
            >
              CLEAR FILTER ×
            </button>
          )}

          {LEGEND_TYPES.map((t) => {
            const isSelected = selectedCategory === t;
            const isDimmed = selectedCategory !== null && !isSelected;
            const dotColor = typeColor(t);

            return (
              <button
                key={t}
                type="button"
                onClick={() =>
                  onSelectCategory?.(isSelected ? null : t)
                }
                title={`Filter by ${t}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  background: isSelected
                    ? isDay
                      ? "rgba(255,255,255,0.85)"
                      : "rgba(15,23,42,0.85)"
                    : "transparent",
                  backdropFilter: isSelected ? "blur(8px)" : undefined,
                  border: isSelected
                    ? `1px solid ${dotColor}`
                    : "1px solid transparent",
                  padding: "3px 8px",
                  cursor: "pointer",
                  opacity: isDimmed ? 0.42 : 1,
                  transition: "all 0.2s ease",
                }}
              >
                <span
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 9,
                    letterSpacing: "0.12em",
                    color: isSelected
                      ? isDay
                        ? "#111"
                        : "#F8FAFC"
                      : "var(--global-theme-text, #9CA3AF)",
                    fontWeight: isSelected ? 600 : 400,
                  }}
                >
                  {t}
                </span>
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: dotColor,
                    border: `2px solid ${dotColor}`,
                    boxShadow: isSelected ? `0 0 8px ${dotColor}` : "none",
                  }}
                />
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}

// ─── NAV BUTTON ─────────────────────────────────────────────────────────
function NavButton({
  onClick,
  children,
  isMobile = false,
  isDay = true,
  title,
}: {
  onClick: () => void;
  children: React.ReactNode;
  isMobile?: boolean;
  isDay?: boolean;
  title?: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="micro-btn"
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--global-theme-primary, #111)";
        e.currentTarget.style.color = "var(--global-theme-text, #111)";
        e.currentTarget.style.background = isDay ? "rgba(0,0,0,0.03)" : "rgba(255,255,255,0.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `var(--global-theme-border, ${isDay ? "#D1D5DB" : "#475569"})`;
        e.currentTarget.style.color = `var(--global-theme-text, ${isDay ? "#6B7280" : "#CBD5E1"})`;
        e.currentTarget.style.background = isDay ? "rgba(255,255,255,0.5)" : "rgba(15,23,42,0.5)";
      }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        background: isDay ? "rgba(255,255,255,0.5)" : "rgba(15,23,42,0.5)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: `1px solid var(--global-theme-border, ${isDay ? "#D1D5DB" : "#475569"})`,
        color: `var(--global-theme-text, ${isDay ? "#6B7280" : "#CBD5E1"})`,
        padding: isMobile ? "6px 10px" : "9px 18px",
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: isMobile ? 8 : 10,
        letterSpacing: "0.18em",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      {children}
    </button>
  );
}
