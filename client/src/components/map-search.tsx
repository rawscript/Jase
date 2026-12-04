import { useState, useRef, useEffect } from "react";
import { PROJECTS } from "@/lib/world-data";
import { Search, X } from "lucide-react";

type Project = (typeof PROJECTS)[number];

interface MapSearchProps {
  activeProject: Project | null;
  onSelectProject: (p: Project | null) => void;
  inputRef?: React.RefObject<HTMLInputElement>;
  isDay?: boolean;
}

export default function MapSearch({
  activeProject: _activeProject,
  onSelectProject,
  inputRef,
  isDay = true,
}: MapSearchProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const results = PROJECTS.filter((proj) => {
    const q = query.toLowerCase().trim();
    if (!q) return false;
    return (
      proj.name.toLowerCase().includes(q) ||
      proj.region.toLowerCase().includes(q) ||
      proj.type.toLowerCase().includes(q) ||
      proj.stack.some((tech) => tech.toLowerCase().includes(q))
    );
  });

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      (e.target as HTMLInputElement).blur();
      return;
    }
    if (!isOpen || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < results.length) {
        selectProject(results[focusedIndex]);
      } else if (results.length > 0) {
        selectProject(results[0]);
      }
    }
  };

  const selectProject = (proj: Project) => {
    onSelectProject(proj);
    setQuery("");
    setIsOpen(false);
    setFocusedIndex(-1);
  };

  const glassBg = isDay ? "rgba(255, 255, 255, 0.82)" : "rgba(15, 23, 42, 0.78)";
  const borderColor = isDay ? "rgba(209, 213, 219, 0.9)" : "rgba(71, 85, 105, 0.85)";

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          background: glassBg,
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: `1px solid ${borderColor}`,
          padding: "6px 12px",
          width: "100%",
          boxShadow: isDay ? "0 2px 12px rgba(0,0,0,0.05)" : "0 4px 18px rgba(0,0,0,0.35)",
          transition: "all 0.2s",
        }}
        onFocus={() => setIsOpen(true)}
      >
        <Search size={14} color="#9CA3AF" style={{ marginRight: 8, flexShrink: 0 }} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setFocusedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder="SEARCH PROJECTS OR STACKS..."
          style={{
            border: "none",
            outline: "none",
            width: "100%",
            fontSize: 10,
            fontFamily: "'IBM Plex Mono', monospace",
            letterSpacing: "0.1em",
            color: isDay ? "#111" : "#F8FAFC",
            background: "transparent",
            padding: 0,
          }}
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFocusedIndex(-1);
            }}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#9CA3AF",
            }}
          >
            <X size={12} />
          </button>
        ) : (
          <kbd
            style={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: 9,
              color: isDay ? "#9CA3AF" : "#64748B",
              border: `1px solid ${isDay ? "#E5E7EB" : "#334155"}`,
              padding: "1px 5px",
              lineHeight: 1.2,
              flexShrink: 0,
            }}
          >
            /
          </kbd>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && results.length > 0 && (
        <div
          className="micro-pop-in"
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: 6,
            background: isDay ? "rgba(255, 255, 255, 0.92)" : "rgba(15, 23, 42, 0.92)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: `1px solid ${borderColor}`,
            boxShadow: isDay ? "0 10px 25px rgba(0,0,0,0.08)" : "0 12px 32px rgba(0,0,0,0.45)",
            zIndex: 50,
            maxHeight: 280,
            overflowY: "auto",
          }}
        >
          {results.map((proj, idx) => {
            const isFocused = idx === focusedIndex;
            return (
              <div
                key={proj.id}
                onClick={() => selectProject(proj)}
                onMouseEnter={() => setFocusedIndex(idx)}
                style={{
                  padding: "10px 14px",
                  cursor: "pointer",
                  background: isFocused
                    ? isDay
                      ? "rgba(243, 244, 246, 0.9)"
                      : "rgba(30, 41, 59, 0.9)"
                    : "transparent",
                  borderBottom: `1px solid ${isDay ? "rgba(243, 244, 246, 0.8)" : "rgba(51, 65, 85, 0.6)"}`,
                  transition: "background 0.15s",
                }}
              >
                <div
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontWeight: 700,
                    fontSize: 12,
                    color: isDay ? "#111" : "#F8FAFC",
                  }}
                >
                  {proj.name}
                </div>
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 8,
                    color: "#9CA3AF",
                    marginTop: 3,
                    display: "flex",
                    justifyContent: "space-between",
                    letterSpacing: "0.05em",
                  }}
                >
                  <span>{proj.region}</span>
                  <span style={{ color: isDay ? "#6B7280" : "#CBD5E1" }}>{proj.type}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* No results message */}
      {isOpen && query.trim() !== "" && results.length === 0 && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: 6,
            background: isDay ? "rgba(255, 255, 255, 0.92)" : "rgba(15, 23, 42, 0.92)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
            border: `1px solid ${borderColor}`,
            boxShadow: isDay ? "0 10px 25px rgba(0,0,0,0.08)" : "0 12px 32px rgba(0,0,0,0.45)",
            padding: "12px 14px",
            zIndex: 50,
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: 9,
            color: "#9CA3AF",
            letterSpacing: "0.05em",
            textAlign: "center",
          }}
        >
          NO RESULTS FOUND
        </div>
      )}
    </div>
  );
}
