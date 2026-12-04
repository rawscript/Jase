import { useState } from "react";
import { PROJECTS, typeColor } from "@/lib/world-data";
import { ChevronDown, ChevronUp, ArrowUpRight } from "lucide-react";

type Project = (typeof PROJECTS)[number];

interface SelectedWorkPanelProps {
  projects?: Project[];
  activeProject: Project | null;
  onSelectProject: (project: Project) => void;
  isDay: boolean;
  isMobile: boolean;
}

const PROOF_METRICS = [
  { label: "SYSTEMS", value: "8+" },
  { label: "CONTINENTS", value: "4" },
  { label: "UPTIME", value: "99.95%" },
];

const RESUME_URL =
  "https://docs.google.com/document/d/1_eIjw06N22s9ItJhmEZSk5qDCKg8pSS1/export?format=pdf";

export default function SelectedWorkPanel({
  projects = PROJECTS,
  activeProject,
  onSelectProject,
  isDay,
  isMobile,
}: SelectedWorkPanelProps) {
  const [collapsed, setCollapsed] = useState(isMobile);
  const [showAll, setShowAll] = useState(false);

  const glassBg = isDay ? "rgba(255, 255, 255, 0.82)" : "rgba(15, 23, 42, 0.80)";
  const border = isDay ? "rgba(209, 213, 219, 0.9)" : "rgba(51, 65, 85, 0.9)";
  const textPrimary = isDay ? "#111827" : "#F8FAFC";
  const textMuted = isDay ? "#6B7280" : "#94A3B8";
  const cardBg = isDay ? "rgba(249, 250, 251, 0.72)" : "rgba(30, 41, 59, 0.65)";

  const displayed = showAll ? projects : projects.slice(0, 4);

  if (isMobile) {
    return (
      <section
        aria-label="Selected work and measurable outcomes"
        className="micro-fade-up"
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          bottom: 70,
          zIndex: 25,
          background: glassBg,
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: `1px solid ${border}`,
          fontFamily: "'IBM Plex Mono', monospace",
          pointerEvents: "auto",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "8px 12px",
            borderBottom: collapsed ? "none" : `1px solid ${border}`,
          }}
        >
          <span style={{ fontSize: 9, letterSpacing: "0.16em", color: textPrimary, fontWeight: 600 }}>
            SELECTED WORK · {projects.length} OUTCOMES
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: 8.5,
                letterSpacing: "0.14em",
                color: textPrimary,
                border: `1px solid ${border}`,
                padding: "2px 6px",
                textDecoration: "none",
              }}
            >
              RESUME ↗
            </a>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand selected work" : "Collapse selected work"}
            style={{
              background: "none",
              border: "none",
              color: textMuted,
              cursor: "pointer",
              padding: 2,
              display: "flex",
              alignItems: "center",
            }}
          >
            {collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          </div>
        </div>

        {!collapsed && (
          <div
            style={{
              display: "flex",
              gap: 8,
              overflowX: "auto",
              padding: "8px 12px 10px",
              scrollSnapType: "x mandatory",
            }}
          >
            {projects.map((proj) => {
              const color = typeColor(proj.type);
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onSelectProject(proj)}
                  style={{
                    flex: "0 0 230px",
                    scrollSnapAlign: "start",
                    textAlign: "left",
                    background: cardBg,
                    border: `1px solid ${activeProject?.id === proj.id ? color : border}`,
                    padding: "8px 10px",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12, color: textPrimary }}>
                      {proj.name}
                    </span>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
                  </div>
                  <p style={{ margin: "4px 0 0", fontSize: 9.5, lineHeight: 1.4, color: textMuted }}>
                    {proj.impact}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Selected work and measurable outcomes"
      className="micro-fade-up"
      style={{
        position: "absolute",
        left: 32,
        bottom: 86,
        width: 344,
        zIndex: 25,
        background: glassBg,
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: `1px solid ${border}`,
        boxShadow: isDay ? "0 12px 36px rgba(0,0,0,0.06)" : "0 16px 40px rgba(0,0,0,0.4)",
        fontFamily: "'IBM Plex Mono', monospace",
        pointerEvents: "auto",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          borderBottom: collapsed ? "none" : `1px solid ${border}`,
        }}
      >
        <div>
          <p style={{ margin: 0, fontSize: 9, letterSpacing: "0.18em", color: textPrimary, fontWeight: 600 }}>
            SELECTED WORK &amp; OUTCOMES
          </p>
          {!collapsed && (
            <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
              {PROOF_METRICS.map((m) => (
                <span key={m.label} style={{ fontSize: 9, color: textMuted, letterSpacing: "0.08em" }}>
                  <strong style={{ color: textPrimary }}>{m.value}</strong> {m.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <a
            href={RESUME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="micro-btn"
            style={{
              fontSize: 8.5,
              letterSpacing: "0.14em",
              color: textPrimary,
              border: `1px solid ${border}`,
              padding: "4px 8px",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            RESUME ↗
          </a>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand selected work" : "Collapse selected work"}
          title={collapsed ? "Expand" : "Collapse"}
          style={{
            background: "none",
            border: `1px solid ${border}`,
            color: textMuted,
            cursor: "pointer",
            width: 24,
            height: 24,
            display: "grid",
            placeItems: "center",
          }}
        >
          {collapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
        </div>
      </div>

      {/* Project list */}
      {!collapsed && (
        <div style={{ padding: "8px 10px", display: "grid", gap: 6, maxHeight: 330, overflowY: "auto" }}>
          {displayed.map((proj) => {
            const color = typeColor(proj.type);
            const isSelected = activeProject?.id === proj.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => onSelectProject(proj)}
                className="micro-btn"
                style={{
                  textAlign: "left",
                  background: cardBg,
                  border: `1px solid ${isSelected ? color : border}`,
                  borderLeft: `3px solid ${color}`,
                  padding: "8px 10px",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  width: "100%",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12, color: textPrimary }}>
                    {proj.name}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 8.5, color: textMuted }}>
                    {proj.year}
                    <ArrowUpRight size={11} />
                  </span>
                </div>
                <p style={{ margin: "4px 0 0", fontSize: 10, lineHeight: 1.45, color: textMuted }}>
                  {proj.impact}
                </p>
              </button>
            );
          })}

          {projects.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              style={{
                background: "none",
                border: "none",
                color: textMuted,
                fontSize: 9,
                letterSpacing: "0.14em",
                padding: "4px 0 2px",
                cursor: "pointer",
                fontFamily: "inherit",
                textAlign: "center",
              }}
            >
              {showAll ? "SHOW LESS ↑" : `VIEW ALL (${projects.length}) ↓`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
