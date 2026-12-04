import { useState, useRef, useEffect, useCallback } from "react";
import { PROJECTS } from "@/lib/world-data";
import { applyGlobalTheme } from "@/lib/site-theme";

const TERMINAL_THEME_KEY = "portfolio-terminal-theme";
const TERMINAL_HISTORY_KEY = "portfolio-terminal-cmd-history";
const MAX_SAVED_HISTORY = 50;

// name, background, text, accent, border, header
const THEME_PALETTES: Array<[string, string, string, string, string, string]> = [
  ["default", "#0D1117", "#FFFFFF", "#3FB950", "#30363D", "#161B22"],
  ["dracula", "#282A36", "#F8F8F2", "#50FA7B", "#6272A4", "#21222C"],
  ["monokai", "#272822", "#F8F8F2", "#A6E22E", "#49483E", "#1E1F1C"],
  ["matrix", "#080D09", "#B8FFC8", "#00FF66", "#174A27", "#0B1B10"],
  ["nord", "#2E3440", "#ECEFF4", "#88C0D0", "#4C566A", "#3B4252"],
  ["gruvbox", "#282828", "#EBDBB2", "#FABD2F", "#504945", "#3C3836"],
  ["solarized-dark", "#002B36", "#EEE8D5", "#B58900", "#586E75", "#073642"],
  ["solarized-light", "#FDF6E3", "#586E75", "#268BD2", "#D6CEBA", "#EEE8D5"],
  ["tokyo-night", "#1A1B26", "#C0CAF5", "#7AA2F7", "#3B4261", "#16161E"],
  ["catppuccin-mocha", "#1E1E2E", "#CDD6F4", "#CBA6F7", "#45475A", "#181825"],
  ["catppuccin-latte", "#EFF1F5", "#4C4F69", "#8839EF", "#CCD0DA", "#E6E9EF"],
  ["one-dark", "#282C34", "#ABB2BF", "#61AFEF", "#3E4451", "#21252B"],
  ["github-dark", "#0D1117", "#E6EDF3", "#2F81F7", "#30363D", "#161B22"],
  ["github-light", "#FFFFFF", "#1F2328", "#0969DA", "#D1D9E0", "#F6F8FA"],
  ["cyberpunk", "#100B1D", "#F5E9FF", "#FF2BD6", "#56316D", "#211332"],
  ["synthwave", "#241B2F", "#F8E9FF", "#FF7EDB", "#6B4D7A", "#342542"],
  ["ocean", "#071D2B", "#D7F4FF", "#35C9FF", "#16445A", "#0C2B3D"],
  ["midnight", "#090D1A", "#DDE5FF", "#8AA4FF", "#293454", "#121A30"],
  ["forest", "#101B16", "#E1F1E7", "#75C98B", "#335344", "#19291F"],
  ["emerald", "#06251E", "#D8FFF1", "#35D6A2", "#17624D", "#0B382D"],
  ["rose-pine", "#191724", "#E0DEF4", "#EBBCBA", "#403D52", "#1F1D2E"],
  ["rose-pine-moon", "#232136", "#E0DEF4", "#EA9A97", "#44415A", "#2A273F"],
  ["kanagawa", "#1F1F28", "#DCD7BA", "#98BB6C", "#54546D", "#2A2A37"],
  ["everforest", "#2D353B", "#D3C6AA", "#A7C080", "#4F585E", "#343F44"],
  ["cobalt", "#002240", "#FFFFFF", "#0088FF", "#14517D", "#003355"],
  ["night-owl", "#011627", "#D6DEEB", "#82AAFF", "#23415F", "#0B2942"],
  ["palenight", "#292D3E", "#A6ACCD", "#C792EA", "#444A6A", "#202331"],
  ["material", "#263238", "#EEFFFF", "#80CBC4", "#455A64", "#1E272C"],
  ["ayu-dark", "#0B0E14", "#BFBDB6", "#E6B450", "#2D333B", "#11151C"],
  ["ayu-light", "#FAFAFA", "#575F66", "#399EE6", "#D1D5D8", "#F3F4F5"],
  ["paper", "#F5F0E8", "#3A342E", "#B45A3C", "#D8CFC2", "#EAE3D8"],
  ["sepia", "#30261D", "#F2E3C9", "#D29B58", "#65513D", "#3C3024"],
  ["lavender", "#211B2D", "#F0E8FF", "#B99AFF", "#514269", "#2D243D"],
  ["mint", "#E9FFF6", "#25483A", "#15966A", "#B9E5D2", "#D8F5E8"],
  ["sunset", "#271717", "#FFE8D6", "#FF8A5B", "#704238", "#38221F"],
  ["aurora", "#101A25", "#E3F7F4", "#6DE2C2", "#34535A", "#182B38"],
  ["neon", "#090A12", "#F4F7FF", "#00F5FF", "#393B5C", "#14162A"],
  ["terminal-green", "#020B05", "#B5FFB8", "#39FF14", "#1D4A22", "#07160A"],
  ["terminal-amber", "#110B02", "#FFE7AE", "#FFB000", "#594016", "#211504"],
  ["terminal-cyan", "#041014", "#C7FAFF", "#00D9FF", "#15505A", "#082027"],
  ["high-contrast", "#000000", "#FFFFFF", "#FFFF00", "#777777", "#171717"],
  ["slate", "#1E293B", "#E2E8F0", "#38BDF8", "#475569", "#273449"],
  ["sandstone", "#302B24", "#F1E8D8", "#D9A441", "#625747", "#40392F"],
  ["arctic", "#EAF4F8", "#243746", "#168AAD", "#C5D9E2", "#D8EAF0"],
  ["volcanic", "#1C1111", "#F4E7E5", "#FF5733", "#5C302B", "#2A1918"],
  ["desert", "#30261C", "#F6E7C8", "#E4A94F", "#68523A", "#403222"],
  ["coffee", "#211A17", "#EADBC8", "#C08A5B", "#57463B", "#302620"],
];

const THEMES = Object.fromEntries(
  THEME_PALETTES.map(([name, bg, text, primary, border, header]) => [
    name,
    { bg, text, primary, border, header },
  ])
) as Record<string, { bg: string; text: string; primary: string; border: string; header: string }>;

const ALL_COMMANDS = [
  "about",
  "skills",
  "projects",
  "project",
  "focus",
  "experience",
  "contact",
  "theme",
  "themes",
  "ask",
  "day",
  "night",
  "goto",
  "clear",
  "help",
];

const QUICK_CHIPS = ["help", "projects", "skills", "theme", "contact", "day", "night"];

const HELP_TEXT = [
  "Available commands:",
  "  about             — Who is James Mwaura",
  "  skills            — Technical skills & stack",
  "  projects          — List all projects",
  "  project <id>      — Detail on a project (e.g. project msitubora)",
  "  focus <id>        — Open a project directly on the 3D globe",
  "  experience        — Work history",
  "  contact           — How to reach James",
  "  theme [-g] [name] — Browse or apply 47 terminal/global themes",
  "  day / night       — Switch globe lighting mode",
  "  goto <about|contact> — Jump to About page or Contact form",
  "  ask <question>    — Search James's projects, stack & background",
  "  clear (Ctrl+L)    — Clear terminal  |  Tab — Autocomplete",
  "  help              — Show this menu",
];

const STATIC_COMMANDS: Record<string, string[]> = {
  about: [
    "James Mwaura",
    "Full-Stack · Cloud · Data Engineer — Nairobi, Kenya",
    "",
    "Builds high-throughput data pipelines, cloud-native infrastructure,",
    "and full-stack products deployed across multiple continents.",
    "Works at the intersection of data engineering and cloud architecture.",
  ],
  skills: [
    "CLOUD        AWS · GCP · Docker · Kubernetes · CI/CD",
    "DATA         PostgreSQL · PostGIS · Python · GDAL · GIS",
    "LANGUAGES    TypeScript · JavaScript · Node.js · Python · SQL",
    "DATABASES    PostgreSQL · Redis · MongoDB · BigQuery",
    "FULL-STACK   Next.js · React · Node.js · REST · GraphQL",
    "AI/ML        GenAI · LLM integration · Model monitoring",
    "BLOCKCHAIN   Smart contracts · IoT · Satellite API",
  ],
  experience: [
    "Full-Stack Engineer       2022–present   (Remote, global clients)",
    "Cloud Solutions Architect 2022–2023      (Nairobi + Cape Town)",
    "Full-Stack Engineer       2020–2022      (Nairobi)",
    "Data Analyst              2018–2020      (Nairobi)",
  ],
  projects: PROJECTS.map(
    (p) => `  ${p.id.padEnd(14)} ${p.name.padEnd(22)} ${p.region}`
  ),
  contact: [
    "Email     jasemwaura@gmail.com",
    "Phone     +254 114 841 437",
    "GitHub    github.com/rawscript",
    "LinkedIn  linkedin.com/in/jase-mwaura",
    "Location  Nairobi, Kenya (UTC+3)",
  ],
};

function answerPortfolioQuestion(questionRaw: string): string[] {
  const q = questionRaw.toLowerCase();
  const tokens = q.split(/[^a-z0-9+#.]+/).filter((t) => t.length > 1);

  const scoredProjects = PROJECTS.map((p) => {
    const haystack = [
      p.id,
      p.name,
      p.type,
      p.region,
      p.year,
      p.impact,
      p.description,
      ...p.stack,
    ]
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 1;
      if (p.stack.some((s) => s.toLowerCase() === tok)) score += 2;
      if (p.name.toLowerCase().includes(tok) || p.id.toLowerCase() === tok) score += 3;
    }
    return { project: p, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scoredProjects.length > 0 && !q.includes("contact") && !q.includes("email")) {
    const top = scoredProjects.slice(0, 3);
    const lines = [
      `Found ${scoredProjects.length} matching project${scoredProjects.length > 1 ? "s" : ""}:`,
      "",
    ];
    for (const { project: p } of top) {
      lines.push(`• ${p.name} (${p.region}, ${p.year}) — ${p.type}`);
      lines.push(`  Impact: ${p.impact}`);
      lines.push(`  Stack:  ${p.stack.join(" · ")}`);
      lines.push(`  Tip:    run 'project ${p.id}' or 'focus ${p.id}'`);
      lines.push("");
    }
    return lines;
  }

  if (q.includes("skill") || q.includes("tech") || q.includes("stack")) {
    return STATIC_COMMANDS.skills;
  }
  if (q.includes("experience") || q.includes("work") || q.includes("history") || q.includes("career")) {
    return STATIC_COMMANDS.experience;
  }
  if (q.includes("contact") || q.includes("reach") || q.includes("email") || q.includes("phone") || q.includes("hire")) {
    return STATIC_COMMANDS.contact;
  }
  if (q.includes("project") || q.includes("built") || q.includes("portfolio")) {
    return [
      `James has built ${PROJECTS.length} featured projects across ${new Set(PROJECTS.map((p) => p.region)).size} regions:`,
      "",
      ...STATIC_COMMANDS.projects,
    ];
  }

  return [
    "James Mwaura — Full-Stack, Cloud & Data Engineer based in Nairobi, Kenya.",
    "Try asking about a technology (e.g. 'ask AWS', 'ask React', 'ask PostGIS'),",
    "or run 'projects', 'skills', 'experience', or 'contact'.",
  ];
}

function longestCommonPrefix(items: string[]): string {
  if (items.length === 0) return "";
  let prefix = items[0];
  for (let i = 1; i < items.length; i++) {
    while (!items[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return "";
    }
  }
  return prefix;
}

type BlockType = "banner" | "cmd" | "output" | "error" | "loading" | "projects" | "project" | "themes";

interface HistoryBlock {
  type: BlockType;
  text?: string;
  lines?: string[];
  project?: (typeof PROJECTS)[number];
}

function BlinkCursor({ color }: { color: string }) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setOn((v) => !v), 530);
    return () => clearInterval(t);
  }, []);
  return <span style={{ color }}>{on ? "█" : "\u00A0"}</span>;
}

interface TerminalProps {
  onClose: () => void;
  onFocusProject?: (project: (typeof PROJECTS)[number]) => void;
  onSetDay?: (isDay: boolean) => void;
  onOpenContact?: () => void;
  onOpenAbout?: () => void;
}

export default function AITerminal({
  onClose,
  onFocusProject,
  onSetDay,
  onOpenContact,
  onOpenAbout,
}: TerminalProps) {
  const [themeKey, setThemeKey] = useState<string>(() => {
    try {
      const saved = window.localStorage.getItem(TERMINAL_THEME_KEY);
      return saved && THEMES[saved] ? saved : "default";
    } catch {
      return "default";
    }
  });
  const activeTheme = THEMES[themeKey] || THEMES.default;
  const [leavingProject, setLeavingProject] = useState<(typeof PROJECTS)[number] | null>(null);
  const navigationTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [history, setHistory] = useState<HistoryBlock[]>([
    {
      type: "banner",
      lines: [
        "╔══════════════════════════════════════════════════════════╗",
        "║      JAMES MWAURA — PORTFOLIO TERMINAL v1.1.0            ║",
        "║      Full-Stack · Cloud · Data Engineer                  ║",
        "╚══════════════════════════════════════════════════════════╝",
        "",
        'Type "help" for commands, or press Tab to autocomplete.',
        "",
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [cmdHistory, setCmdHistory] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(TERMINAL_HISTORY_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [histIdx, setHistIdx] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(TERMINAL_THEME_KEY, themeKey);
    } catch {
      // ignore storage errors
    }
  }, [themeKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        TERMINAL_HISTORY_KEY,
        JSON.stringify(cmdHistory.slice(0, MAX_SAVED_HISTORY))
      );
    } catch {
      // ignore storage errors
    }
  }, [cmdHistory]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => () => {
    if (navigationTimer.current) clearTimeout(navigationTimer.current);
  }, []);

  const push = (cmd: string, lines: string[], type: BlockType = "output") => {
    setHistory((h) => [
      ...h,
      { type: "cmd", text: cmd },
      { type, lines },
    ]);
  };

  const openProject = useCallback((project: (typeof PROJECTS)[number]) => {
    if (navigationTimer.current) clearTimeout(navigationTimer.current);
    setLeavingProject(project);
    navigationTimer.current = setTimeout(() => {
      window.open(project.link, "_blank", "noopener,noreferrer");
      setLeavingProject(null);
      navigationTimer.current = null;
    }, 1500);
  }, []);

  const run = useCallback(async (command?: string) => {
    const raw = (command ?? input).trim();
    if (!raw) return;
    setInput("");
    setCmdHistory((h) => [raw, ...h.filter((item) => item !== raw)].slice(0, MAX_SAVED_HISTORY));
    setHistIdx(-1);

    const parts = raw.split(/\s+/);
    const cmd = parts[0].toLowerCase();

    if (cmd === "clear") {
      setHistory([]);
      return;
    }
    if (cmd === "help") {
      push(raw, HELP_TEXT);
      return;
    }

    if (cmd === "day" || cmd === "night") {
      const nextDay = cmd === "day";
      if (onSetDay) {
        onSetDay(nextDay);
        push(raw, [`Globe lighting switched to ${cmd} mode.`]);
      } else {
        push(raw, [`Globe lighting control unavailable in this view.`], "error");
      }
      return;
    }

    if (cmd === "goto") {
      const target = (parts[1] || "").toLowerCase();
      if (target === "about" && onOpenAbout) {
        onClose();
        onOpenAbout();
        return;
      }
      if (target === "contact" && onOpenContact) {
        onClose();
        onOpenContact();
        return;
      }
      push(raw, ["Usage: goto <about|contact>"], "error");
      return;
    }

    if (cmd === "focus") {
      const args = parts.slice(1).join(" ").trim().toLowerCase();
      const proj = PROJECTS.find((p) => p.id.toLowerCase() === args);
      if (!proj) {
        push(raw, [`focus: unknown id '${args}'. Run 'projects' to list all.`], "error");
        return;
      }
      if (onFocusProject) {
        onFocusProject(proj);
        onClose();
      } else {
        push(raw, [`Focused on ${proj.name}.`]);
      }
      return;
    }

    // Theme Command Handling
    if (cmd === "theme" || cmd === "themes") {
      const themeArgs = parts.slice(1).map((part) => part.toLowerCase());
      const isGlobal = themeArgs.includes("-g");
      const targetTheme = themeArgs.find((part) => part !== "-g");

      if (!targetTheme) {
        setHistory((h) => [
          ...h,
          { type: "cmd", text: raw },
          { type: "themes" },
        ]);
        return;
      }

      if (!THEMES[targetTheme]) {
        push(
          raw,
          [
            `Error: Unknown theme '${targetTheme}'.`,
            `Run 'theme' to browse all ${THEME_PALETTES.length} themes interactively.`,
          ],
          "error"
        );
        return;
      }

      setThemeKey(targetTheme);
      if (isGlobal) {
        applyGlobalTheme(THEMES[targetTheme]);
        push(raw, [`Global theme updated to '${targetTheme}'.`]);
      } else {
        push(raw, [`Terminal theme changed to '${targetTheme}'.`]);
      }
      return;
    }

    if (cmd === "projects") {
      setHistory((h) => [
        ...h,
        { type: "cmd", text: raw },
        { type: "projects" },
      ]);
      return;
    }

    if (STATIC_COMMANDS[cmd]) {
      push(raw, STATIC_COMMANDS[cmd]);
      return;
    }

    if (cmd === "project") {
      const args = parts.slice(1).join(" ");
      const proj = PROJECTS.find((p) => p.id.toLowerCase() === args.trim().toLowerCase());
      if (!proj) {
        push(
          raw,
          [`project: unknown id '${args}'. Run 'projects' to list all.`],
          "error"
        );
        return;
      }
      setHistory((h) => [
        ...h,
        { type: "cmd", text: raw },
        { type: "project", project: proj },
      ]);
      return;
    }

    if (cmd === "ask") {
      const args = parts.slice(1).join(" ");
      if (!args) {
        push(raw, ["Usage: ask <your question>"], "error");
        return;
      }

      setHistory((h) => [
        ...h,
        { type: "cmd", text: raw },
        { type: "loading", lines: [] },
      ]);
      setLoading(true);

      setTimeout(() => {
        try {
          const lines = answerPortfolioQuestion(args);
          setHistory((h) => [
            ...h.slice(0, -1),
            { type: "output", lines },
          ]);
        } catch {
          setHistory((h) => [
            ...h.slice(0, -1),
            {
              type: "error",
              lines: ["Unable to process query."],
            },
          ]);
        } finally {
          setLoading(false);
        }
      }, 60);

      return;
    }

    push(
      raw,
      [`${cmd}: command not found. Type 'help' for available commands.`],
      "error"
    );
  }, [input, onClose, onFocusProject, onOpenAbout, onOpenContact, onSetDay]);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setHistory([]);
      return;
    }

    if (e.key === "Tab") {
      e.preventDefault();
      const endsWithSpace = /\s$/.test(input);
      const trimmed = input.trimStart();
      const parts = trimmed.split(/\s+/);

      if (parts.length <= 1 && !endsWithSpace) {
        const prefix = (parts[0] || "").toLowerCase();
        const matches = ALL_COMMANDS.filter((c) => c.startsWith(prefix));
        if (matches.length === 1) {
          setInput(matches[0] + " ");
        } else if (matches.length > 1) {
          const common = longestCommonPrefix(matches);
          if (common.length > prefix.length) {
            setInput(common);
          } else {
            push(input || prefix, [matches.join("   ")]);
          }
        }
        return;
      }

      const cmd = parts[0].toLowerCase();
      const argPrefix = endsWithSpace ? "" : (parts[parts.length - 1] || "").toLowerCase();

      let candidates: string[] = [];
      if (cmd === "project" || cmd === "focus") {
        candidates = PROJECTS.map((p) => p.id.toLowerCase());
      } else if (cmd === "theme" || cmd === "themes") {
        candidates = Object.keys(THEMES);
      } else if (cmd === "goto") {
        candidates = ["about", "contact"];
      }

      if (candidates.length > 0) {
        const matches = candidates.filter((c) => c.startsWith(argPrefix));
        const baseParts = endsWithSpace ? parts : parts.slice(0, -1);
        const base = baseParts.join(" ") + " ";
        if (matches.length === 1) {
          setInput(base + matches[0]);
        } else if (matches.length > 1) {
          const common = longestCommonPrefix(matches);
          if (common.length > argPrefix.length) {
            setInput(base + common);
          } else {
            push(input, [matches.slice(0, 12).join("   ") + (matches.length > 12 ? "   …" : "")]);
          }
        }
      }
      return;
    }

    if (e.key === "Enter") {
      run();
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const idx = Math.min(histIdx + 1, cmdHistory.length - 1);
      setHistIdx(idx);
      setInput(cmdHistory[idx] || "");
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const idx = Math.max(histIdx - 1, -1);
      setHistIdx(idx);
      setInput(idx === -1 ? "" : cmdHistory[idx] || "");
    }
  };

  // Theme-aware syntax highlighting parser for command input
  const renderHighlightedCommand = (fullText: string) => {
    const words = fullText.split(" ");
    return words.map((word, idx) => (
      <span key={idx} style={{ color: idx === 0 ? activeTheme.primary : activeTheme.text }}>
        {word}{idx < words.length - 1 ? " " : ""}
      </span>
    ));
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: isMobile ? "100dvh" : "100vh",
        zIndex: 100,
        background: isMobile ? activeTheme.bg : "rgba(0,0,0,0.75)",
        backdropFilter: isMobile ? "none" : "blur(8px)",
        display: "flex",
        alignItems: isMobile ? "stretch" : "center",
        justifyContent: isMobile ? "stretch" : "center",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: isMobile ? "100%" : "min(820px, 96vw)",
          height: isMobile ? "100%" : "auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 0,
        }}
      >
        {/* Terminal Window with Rounded Corners */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio terminal"
          style={{
            width: "100%",
            height: isMobile ? "100%" : "min(560px, 90vh)",
            maxHeight: "100%",
            background: activeTheme.bg,
            border: isMobile ? "none" : `1px solid ${activeTheme.border}`,
            borderRadius: isMobile ? "0px" : "12px",
            boxShadow: isMobile ? "none" : "0 32px 96px rgba(0,0,0,0.8)",
            display: "flex",
            flexDirection: "column",
            fontFamily: "'DejaVu Sans Mono', 'Liberation Mono', 'Ubuntu Mono', 'Courier New', monospace",
            fontSize: isMobile ? 12 : 13,
            overflow: "hidden",
          }}
        >
          {/* Title bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 16px",
              background: activeTheme.header,
              borderBottom: `1px solid ${activeTheme.border}`,
              userSelect: "none",
            }}
          >
            <div style={{ display: "flex", gap: 6 }}>
              <button
                onClick={onClose}
                aria-label="Close terminal"
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: "#FF5F57",
                  border: "none",
                  cursor: "pointer",
                }}
              />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#FEBC2E" }} />
              <div style={{ width: 12, height: 12, borderRadius: "50%", background: "#28C840" }} />
            </div>
            <span
              style={{
                flex: 1,
                textAlign: "center",
                color: "#8B949E",
                fontSize: 12,
                letterSpacing: "0.05em",
              }}
            >
              jm — portfolio terminal ({themeKey})
            </span>
          </div>

          {leavingProject && (
            <div role="status" style={{ padding: "8px 14px", background: activeTheme.primary, color: activeTheme.bg, fontSize: isMobile ? 11 : 12, fontWeight: 700 }}>
              Leaving this portfolio for {leavingProject.name}… opening in a new tab.
            </div>
          )}

          {/* Output area */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
              padding: isMobile ? "10px 12px" : "16px 20px",
              lineHeight: "1.6",
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}
            onClick={() => inputRef.current?.focus()}
          >
            {history.map((block, bi) => {
              if (block.type === "banner") {
                return (
                  <div key={bi} style={{ color: activeTheme.primary, marginBottom: 8, overflowX: "auto", whiteSpace: "pre" }}>
                    {block.lines!.map((l, li) => (
                      <div key={li}>{l || "\u00A0"}</div>
                    ))}
                  </div>
                );
              }
              if (block.type === "cmd") {
                return (
                  <div key={bi} style={{ marginTop: 6 }}>
                    <span style={{ color: activeTheme.primary }}>jm</span>
                    <span style={{ color: "#8B949E" }}>@portfolio</span>
                    <span style={{ color: activeTheme.text }}>:~$ </span>
                    {renderHighlightedCommand(block.text || "")}
                  </div>
                );
              }
              if (block.type === "loading") {
                return (
                  <div key={bi} style={{ marginTop: 2 }}>
                    <BlinkCursor color={activeTheme.primary} />
                  </div>
                );
              }
              if (block.type === "themes") {
                return (
                  <div key={bi} style={{ marginTop: 8 }}>
                    <div style={{ color: activeTheme.text, marginBottom: 8 }}>
                      Select a theme ({THEME_PALETTES.length} palettes) — or run <span style={{ color: activeTheme.primary }}>theme -g &lt;name&gt;</span> to apply globally:
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {THEME_PALETTES.map(([name, bg, text, primary, border]) => {
                        const isActive = name === themeKey;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              run(`theme ${name}`);
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              background: bg,
                              color: text,
                              border: `1px solid ${isActive ? primary : border}`,
                              boxShadow: isActive ? `0 0 0 1px ${primary}` : "none",
                              borderRadius: 5,
                              padding: "4px 8px",
                              fontSize: 11,
                              fontFamily: "inherit",
                              cursor: "pointer",
                            }}
                          >
                            <span
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                background: primary,
                                flexShrink: 0,
                              }}
                            />
                            {name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              if (block.type === "projects") {
                return (
                  <div key={bi} style={{ marginTop: 8, display: "grid", gap: 7 }}>
                    <div style={{ color: activeTheme.text }}>Select a project to visit its website, or focus it on the 3D globe:</div>
                    {PROJECTS.map((project) => (
                      <div
                        key={project.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                          background: activeTheme.header,
                          border: `1px solid ${activeTheme.border}`,
                          borderRadius: 6,
                          padding: "8px 10px",
                        }}
                      >
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => { event.preventDefault(); openProject(project); }}
                          style={{
                            color: activeTheme.primary,
                            cursor: "pointer",
                            font: "inherit",
                            fontSize: "inherit",
                            textDecoration: "none",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          <strong>{project.name}</strong> <span style={{ color: activeTheme.text }}>— {project.region}</span>
                        </a>
                        {onFocusProject && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              run(`focus ${project.id}`);
                            }}
                            style={{
                              flexShrink: 0,
                              background: "transparent",
                              border: `1px solid ${activeTheme.border}`,
                              color: activeTheme.text,
                              borderRadius: 4,
                              padding: "2px 8px",
                              fontSize: 10,
                              fontFamily: "inherit",
                              cursor: "pointer",
                            }}
                          >
                            GLOBE ↗
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                );
              }
              if (block.type === "project" && block.project) {
                const project = block.project;
                return (
                  <div key={bi} style={{ color: activeTheme.text, marginTop: 6, lineHeight: 1.55 }}>
                    <div style={{ color: activeTheme.primary, fontWeight: 700 }}>{project.name} — {project.type}</div>
                    <div>Region   {project.region}</div>
                    <div>Year     {project.year}</div>
                    <div>Stack    {project.stack.join(" · ")}</div>
                    <div>Impact   {project.impact}</div>
                    <div style={{ marginTop: 6 }}>{project.description}</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                      <a href={project.link} target="_blank" rel="noreferrer" onClick={(event) => { event.preventDefault(); openProject(project); }} style={{ display: "inline-block", color: activeTheme.primary, background: "transparent", border: `1px solid ${activeTheme.primary}`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", font: "inherit", fontSize: "inherit", textDecoration: "none" }}>
                        Visit project ↗ {project.link}
                      </a>
                      {onFocusProject && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            run(`focus ${project.id}`);
                          }}
                          style={{ display: "inline-block", color: activeTheme.text, background: "transparent", border: `1px solid ${activeTheme.border}`, borderRadius: 6, padding: "6px 9px", cursor: "pointer", font: "inherit", fontSize: "inherit" }}
                        >
                          Focus on globe
                        </button>
                      )}
                    </div>
                  </div>
                );
              }
              if (block.type === "error") {
                return (
                  <div key={bi} style={{ color: "#F85149", marginTop: 2 }}>
                    {block.lines!.map((l, li) => (
                      <div key={li}>{l || "\u00A0"}</div>
                    ))}
                  </div>
                );
              }
              // Default output
              return (
                <div key={bi} style={{ color: activeTheme.text, marginTop: 2 }}>
                  {block.lines!.map((l, li) => (
                    <div key={li}>{l || "\u00A0"}</div>
                  ))}
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {/* Quick command chips */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: isMobile ? "6px 12px" : "6px 20px",
              borderTop: `1px solid ${activeTheme.border}`,
              background: activeTheme.header,
              overflowX: "auto",
            }}
          >
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => run(chip)}
                style={{
                  background: activeTheme.bg,
                  color: activeTheme.text,
                  border: `1px solid ${activeTheme.border}`,
                  borderRadius: 4,
                  padding: "2px 8px",
                  fontSize: 10,
                  fontFamily: "inherit",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input row */}
          <div
            style={{
              borderTop: `1px solid ${activeTheme.border}`,
              padding: isMobile ? "8px 12px" : "10px 20px",
              display: "flex",
              alignItems: "center",
              background: activeTheme.bg,
            }}
          >
            {!isMobile && (
              <>
                <span style={{ color: activeTheme.primary, fontSize: 13, whiteSpace: "nowrap" }}>
                  jm
                </span>
                <span style={{ color: "#8B949E", fontSize: 13 }}>
                  @portfolio
                </span>
              </>
            )}
            <span
              style={{
                color: isMobile ? activeTheme.primary : activeTheme.text,
                fontSize: isMobile ? 12 : 13,
                marginRight: 6,
              }}
            >
              {isMobile ? "$ " : ":~$"}
            </span>
            <div style={{ position: "relative", flex: 1, minWidth: 0, height: 20, overflow: "hidden" }}>
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  overflow: "hidden",
                  whiteSpace: "pre",
                  fontSize: isMobile ? 12 : 13,
                  pointerEvents: "none",
                }}
              >
                {renderHighlightedCommand(input)}
              </div>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                disabled={loading}
                autoComplete="off"
                spellCheck={false}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  boxSizing: "border-box",
                  padding: 0,
                  background: "none",
                  border: "none",
                  outline: "none",
                  color: "transparent",
                  WebkitTextFillColor: "transparent",
                  fontSize: isMobile ? 12 : 13,
                  caretColor: activeTheme.primary,
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
