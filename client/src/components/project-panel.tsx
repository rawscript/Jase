import { useEffect } from "react";
import { typeColor } from "@/lib/world-data";
import type { PROJECTS } from "@/lib/world-data";

type Project = (typeof PROJECTS)[number];

interface ProjectPanelProps {
  project: Project;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  currentIndex?: number;
  totalCount?: number;
  isDay?: boolean;
}

export default function ProjectPanel({
  project,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
  isDay = true,
}: ProjectPanelProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && onPrev) {
        e.preventDefault();
        onPrev();
      } else if (e.key === "ArrowRight" && onNext) {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, onPrev, onNext]);

  return (
    <>
      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to   { transform: translateX(0); }
        }
      `}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-label={project.name}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "min(420px, 100vw)",
          background: isDay ? "rgba(255, 255, 255, 0.84)" : "rgba(15, 23, 42, 0.84)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          borderLeft: `1px solid ${isDay ? "rgba(229, 231, 235, 0.9)" : "rgba(51, 65, 85, 0.9)"}`,
          zIndex: 40,
          display: "flex",
          flexDirection: "column",
          fontFamily: "'IBM Plex Mono', monospace",
          boxShadow: isDay ? "-24px 0 80px rgba(0,0,0,0.08)" : "-24px 0 80px rgba(0,0,0,0.45)",
          animation: "slideIn 0.3s cubic-bezier(0.16,1,0.3,1) forwards",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "28px 32px 24px",
            borderBottom: `1px solid ${isDay ? "rgba(229, 231, 235, 0.9)" : "rgba(51, 65, 85, 0.9)"}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <p
              style={{
                margin: "0 0 8px",
                fontSize: 9,
                letterSpacing: "0.2em",
                color: typeColor(project.type),
              }}
            >
              {project.type.toUpperCase()}
            </p>
            <h3
              style={{
                margin: 0,
                fontFamily: "'Syne', sans-serif",
                fontWeight: 800,
                fontSize: 26,
                color: isDay ? "#111" : "#F8FAFC",
                letterSpacing: "-0.02em",
              }}
            >
              {project.name}
            </h3>
            <p
              style={{
                margin: "6px 0 0",
                fontSize: 11,
                color: "#9CA3AF",
                letterSpacing: "0.05em",
              }}
            >
              {project.region} · {project.year}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close project panel"
            title="Close (Esc)"
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = isDay ? "#111" : "#F8FAFC")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "#9CA3AF")
            }
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 22,
              color: "#9CA3AF",
              lineHeight: 1,
              transition: "color 0.2s",
              padding: 0,
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "28px 32px",
          }}
        >
          {/* Impact box */}
          <div
            style={{
              background: isDay ? "rgba(249, 250, 251, 0.78)" : "rgba(30, 41, 59, 0.78)",
              border: `1px solid ${isDay ? "#E5E7EB" : "#334155"}`,
              padding: "16px 20px",
              marginBottom: 28,
            }}
          >
            <p
              style={{
                margin: "0 0 6px",
                fontSize: 9,
                letterSpacing: "0.2em",
                color: "#9CA3AF",
              }}
            >
              IMPACT
            </p>
            <p
              style={{
                margin: 0,
                fontSize: 13,
                color: typeColor(project.type),
                fontWeight: 600,
                lineHeight: 1.6,
              }}
            >
              {project.impact}
            </p>
          </div>

          {/* Description */}
          <p
            style={{
              fontSize: 13,
              lineHeight: 1.85,
              color: isDay ? "#4B5563" : "#CBD5E1",
              margin: "0 0 28px",
            }}
          >
            {project.description}
          </p>

          {/* Stack */}
          <p
            style={{
              margin: "0 0 14px",
              fontSize: 9,
              letterSpacing: "0.2em",
              color: "#9CA3AF",
            }}
          >
            STACK
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {project.stack.map((s, idx) => (
              <span
                key={s}
                className="micro-chip micro-fade-up"
                style={{
                  fontSize: 11,
                  letterSpacing: "0.08em",
                  color: isDay ? "#374151" : "#E2E8F0",
                  border: `1px solid ${isDay ? "#D1D5DB" : "#475569"}`,
                  padding: "5px 12px",
                  background: isDay ? "rgba(255,255,255,0.75)" : "rgba(15,23,42,0.75)",
                  animationDelay: `${120 + idx * 35}ms`,
                }}
              >
                {s}
              </span>
            ))}
          </div>

          {/* Link */}
          {project.link && (
            <div style={{ marginTop: 32 }}>
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="micro-btn"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "12px 24px",
                  background: isDay ? "#111" : "#F8FAFC",
                  color: isDay ? "#FAF8F4" : "#0F172A",
                  fontSize: 10,
                  letterSpacing: "0.18em",
                  textDecoration: "none",
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = isDay ? "#374151" : "#E2E8F0")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = isDay ? "#111" : "#F8FAFC")
                }
              >
                VISIT PROJECT ↗
              </a>
            </div>
          )}

          {/* Coordinates */}
          <p
            style={{
              marginTop: 36,
              fontSize: 10,
              color: isDay ? "#9CA3AF" : "#64748B",
              letterSpacing: "0.1em",
            }}
          >
            {Math.abs(project.lat).toFixed(4)}°
            {project.lat >= 0 ? "N" : "S"}{" "}
            {Math.abs(project.lng).toFixed(4)}°
            {project.lng >= 0 ? "E" : "W"}
          </p>
        </div>

        {/* Project Tour Footer */}
        {onPrev && onNext && typeof currentIndex === "number" && typeof totalCount === "number" && totalCount > 1 && (
          <div
            style={{
              padding: "14px 32px",
              borderTop: `1px solid ${isDay ? "rgba(229, 231, 235, 0.9)" : "rgba(51, 65, 85, 0.9)"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: isDay ? "rgba(249, 250, 251, 0.65)" : "rgba(15, 23, 42, 0.65)",
            }}
          >
            <button
              type="button"
              onClick={onPrev}
              className="micro-btn"
              style={{
                background: "none",
                border: `1px solid ${isDay ? "#D1D5DB" : "#475569"}`,
                color: isDay ? "#374151" : "#E2E8F0",
                padding: "6px 12px",
                fontSize: 10,
                letterSpacing: "0.14em",
                cursor: "pointer",
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              ← PREV
            </button>
            <span
              style={{
                fontSize: 10,
                letterSpacing: "0.18em",
                color: isDay ? "#6B7280" : "#94A3B8",
              }}
            >
              {String(currentIndex + 1).padStart(2, "0")} / {String(totalCount).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={onNext}
              className="micro-btn"
              style={{
                background: "none",
                border: `1px solid ${isDay ? "#D1D5DB" : "#475569"}`,
                color: isDay ? "#374151" : "#E2E8F0",
                padding: "6px 12px",
                fontSize: 10,
                letterSpacing: "0.14em",
                cursor: "pointer",
                fontFamily: "'IBM Plex Mono', monospace",
              }}
            >
              NEXT →
            </button>
          </div>
        )}
      </div>
    </>
  );
}
