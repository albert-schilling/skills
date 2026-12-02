// Draws the README's diagrams as SVG and saves each as a light and a dark PNG in docs/images/.
// Needs Playwright, which this repository doesn't install:
//   npm i --prefix /tmp/pw playwright && NODE_PATH=/tmp/pw/node_modules node scripts/render-diagrams.mjs
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "docs", "images");

const themes = {
  light: {
    text: "#0f172a",
    muted: "#64748b",
    line: "#64748b",
    panel: "#94a3b8",
    pill: "#ffffff",
    person: ["#fef3c7", "#d97706"],
    agent: ["#dbeafe", "#2563eb"],
    orch: ["#f1f5f9", "#64748b"],
    store: ["#dcfce7", "#16a34a"],
    stop: ["#fee2e2", "#dc2626"],
    planned: ["#f8fafc", "#94a3b8"],
  },
  dark: {
    text: "#e2e8f0",
    muted: "#94a3b8",
    line: "#94a3b8",
    panel: "#475569",
    pill: "#0d1117",
    person: ["#3b2a0a", "#f59e0b"],
    agent: ["#13254a", "#60a5fa"],
    orch: ["#1e293b", "#94a3b8"],
    store: ["#0b2e1a", "#4ade80"],
    stop: ["#3f1010", "#f87171"],
    planned: ["#111827", "#64748b"],
  },
};

const font = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const esc = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

function shape(n, t) {
  const [fill, stroke] = t[n.kind];
  const { x, y, w, h } = n;
  if (n.kind === "person") {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  }
  if (n.kind === "stop") {
    const k = 18;
    const pts = [[x + k, y], [x + w - k, y], [x + w, y + h / 2], [x + w - k, y + h], [x + k, y + h], [x, y + h / 2]];
    return `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  if (n.kind === "store") {
    const r = 7;
    return (
      `<path d="M${x},${y + r} a${w / 2},${r} 0 0 1 ${w},0 v${h - 2 * r} a${w / 2},${r} 0 0 1 ${-w},0 Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>` +
      `<path d="M${x},${y + r} a${w / 2},${r} 0 0 0 ${w},0" fill="none" stroke="${stroke}" stroke-width="1.5"/>`
    );
  }
  const dash = n.kind === "planned" ? ` stroke-dasharray="6 4"` : "";
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="1.5"${dash}/>`;
}

function node(n, t) {
  const sub = n.sub ? [n.sub].flat() : [];
  const lineH = 15;
  const top = n.kind === "store" ? 5 : 0;
  const cy = n.y + top / 2 + n.h / 2 - (sub.length * lineH) / 2 + 5;
  const shift = n.num ? 12 : 0;
  const cx = n.x + n.w / 2 + shift;
  let s = shape(n, t);
  if (n.num) {
    const [, stroke] = t[n.kind];
    s += `<circle cx="${n.x + 20}" cy="${n.y + n.h / 2}" r="11" fill="${stroke}"/>`;
    s += `<text x="${n.x + 20}" y="${n.y + n.h / 2 + 4.5}" text-anchor="middle" font-size="12" font-weight="700" fill="${t.pill}">${n.num}</text>`;
  }
  const weight = n.kind === "planned" ? 500 : 600;
  s += `<text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" font-weight="${weight}" fill="${t.text}">${esc(n.title)}</text>`;
  sub.forEach((line, i) => {
    s += `<text x="${cx}" y="${cy + 17 + i * lineH}" text-anchor="middle" font-size="12" fill="${t.muted}">${esc(line)}</text>`;
  });
  return s;
}

function label(text, x, y, t) {
  const lines = text.split("\n");
  const w = Math.max(...lines.map((l) => l.length)) * 6.4 + 16;
  const h = lines.length * 15 + 8;
  let s = `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h / 2 > 12 ? 8 : h / 2}" fill="${t.pill}" stroke="${t.panel}" stroke-width="1"/>`;
  lines.forEach((l, i) => {
    s += `<text x="${x}" y="${y - h / 2 + 16 + i * 15}" text-anchor="middle" font-size="12" font-style="italic" fill="${t.muted}">${esc(l)}</text>`;
  });
  return s;
}

function edge(e, t) {
  const color = e.color ? t[e.color][1] : t.line;
  const dash = e.dash ? ` stroke-dasharray="5 4"` : "";
  const start = e.both ? ` marker-start="url(#a-${e.color ?? "line"})"` : "";
  const end = e.noArrow ? "" : ` marker-end="url(#a-${e.color ?? "line"})"`;
  let s = `<polyline points="${e.pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"${dash}${start}${end}/>`;
  if (e.label) s += label(e.label, ...e.at, t);
  return s;
}

function panel(p, t) {
  return (
    `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="14" fill="none" stroke="${t.panel}" stroke-width="1.2" stroke-dasharray="2 4"/>` +
    `<text x="${p.x + 16}" y="${p.y + 24}" font-size="13" font-weight="700" letter-spacing="0.08em" fill="${t.muted}">${esc(p.title.toUpperCase())}</text>`
  );
}

function band(b, t) {
  const [fill, stroke] = t.stop;
  return (
    `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="7 5"/>` +
    `<text x="${b.x + b.w / 2}" y="${b.y + b.h / 2 + 5}" text-anchor="middle" font-size="14" fill="${t.text}">${b.text}</text>`
  );
}

const legendNames = {
  person: "Person",
  agent: "Phase agent",
  orch: "Orchestrator",
  store: "Where results are kept",
  stop: "Stop",
  planned: "Planned",
};

function legend(kinds, y, t) {
  let x = 20;
  let s = "";
  for (const kind of kinds) {
    const n = { kind, x, y: y - 9, w: 26, h: 18, title: "" };
    s += shape(kind === "stop" ? { ...n, w: 30 } : n, t);
    s += `<text x="${x + 36}" y="${y + 4.5}" font-size="12.5" fill="${t.muted}">${legendNames[kind]}</text>`;
    x += 36 + legendNames[kind].length * 7 + 28;
  }
  return s;
}

function svg(d, t) {
  const markers = ["line", "stop", "agent", "person"]
    .map((k) => {
      const c = k === "line" ? t.line : t[k][1];
      return `<marker id="a-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${c}"/></marker>`;
    })
    .join("");
  const body = [
    ...(d.panels ?? []).map((p) => panel(p, t)),
    ...(d.bands ?? []).map((b) => band(b, t)),
    ...d.edges.map((e) => edge({ ...e, label: undefined }, t)),
    ...d.nodes.map((n) => node(n, t)),
    ...d.edges.filter((e) => e.label).map((e) => label(e.label, ...e.at, t)),
    legend(d.legend, d.h - 18, t),
  ].join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w}" height="${d.h}" viewBox="0 0 ${d.w} ${d.h}" font-family="${font}"><defs>${markers}</defs>${body}</svg>`;
}

// From idea to merge.
const ideaToMerge = {
  w: 1200,
  h: 230,
  nodes: [
    { id: "g", kind: "person", x: 20, y: 26, w: 150, h: 56, title: "Grilling", sub: "stress-test the idea" },
    { id: "s", kind: "person", x: 188, y: 26, w: 150, h: 56, title: "Spec", sub: "what to build" },
    { id: "sp", kind: "person", x: 356, y: 26, w: 150, h: 56, title: "Split into issues", sub: "by hand, for now" },
    { id: "l", kind: "person", x: 524, y: 26, w: 150, h: 56, title: "Label the issue", sub: "ready-for-agent" },
    { id: "f", kind: "agent", x: 692, y: 26, w: 150, h: 56, title: "/factory <issue>", sub: "one run, below" },
    { id: "p", kind: "store", x: 860, y: 22, w: 150, h: 64, title: "Pull request", sub: "evidence, Risk Tier" },
    { id: "m", kind: "person", x: 1028, y: 26, w: 150, h: 56, title: "Merge", sub: "always a person" },
    { id: "d", kind: "store", x: 20, y: 126, w: 290, h: 60, title: "Glossary and decision records", sub: "settled terms and decisions" },
    { id: "t", kind: "planned", x: 356, y: 130, w: 150, h: 48, title: "factory-tickets", sub: "planned" },
  ],
  edges: [
    { pts: [[170, 54], [188, 54]] },
    { pts: [[338, 54], [356, 54]] },
    { pts: [[506, 54], [524, 54]] },
    { pts: [[674, 54], [692, 54]] },
    { pts: [[842, 54], [860, 54]] },
    { pts: [[1010, 54], [1028, 54]] },
    { pts: [[95, 82], [95, 126]], label: "writes", at: [95, 104] },
    { pts: [[431, 130], [431, 82]], dash: true, label: "will split", at: [431, 106] },
  ],
  legend: ["person", "agent", "store", "planned"],
};

// How a run works.
const runFlow = {
  w: 1200,
  h: 600,
  panels: [
    { x: 20, y: 20, w: 300, h: 440, title: "Plan" },
    { x: 520, y: 20, w: 400, h: 440, title: "Build" },
    { x: 960, y: 20, w: 220, h: 440, title: "Ship" },
  ],
  bands: [
    {
      x: 20,
      y: 494,
      w: 1160,
      h: 48,
      text: "Any phase can return blocked: the orchestrator asks the person, records the answer, and resumes the phase.",
    },
  ],
  nodes: [
    { kind: "orch", num: 1, x: 45, y: 62, w: 250, h: 52, title: "Intake", sub: "label, template, dependencies" },
    { kind: "orch", num: 2, x: 45, y: 144, w: 250, h: 52, title: "Worktree", sub: "one branch per issue" },
    { kind: "agent", num: 3, x: 45, y: 226, w: 250, h: 52, title: "Research", sub: "facts, without the issue" },
    { kind: "agent", num: 4, x: 45, y: 308, w: 250, h: 52, title: "Alignment Document", sub: "design, tests, Risk Tier" },
    { kind: "stop", x: 336, y: 300, w: 168, h: 68, title: "5  Stop", sub: "the person reviews" },
    { kind: "agent", num: 6, x: 545, y: 62, w: 240, h: 52, title: "Tests, first pass", sub: "from the acceptance criteria" },
    { kind: "agent", num: 7, x: 545, y: 144, w: 240, h: 52, title: "Implementation", sub: "can't change the tests" },
    { kind: "agent", num: 8, x: 545, y: 226, w: 240, h: 52, title: "Tests, second pass", sub: "what the code adds" },
    { kind: "agent", num: 9, x: 545, y: 308, w: 240, h: 52, title: "Review rounds", sub: "spec, standards; up to 3" },
    { kind: "agent", x: 805, y: 308, w: 105, h: 52, title: "Security", sub: "High tier" },
    { kind: "orch", num: 10, x: 545, y: 390, w: 240, h: 52, title: "Verify", sub: "what CI runs" },
    { kind: "orch", num: 11, x: 980, y: 62, w: 180, h: 52, title: "Pull request", sub: "evidence, merge danger" },
    { kind: "agent", num: 12, x: 980, y: 144, w: 180, h: 52, title: "Retro", sub: "lessons, friction" },
    { kind: "person", x: 980, y: 226, w: 180, h: 52, title: "Person merges", sub: "agents never merge" },
  ],
  edges: [
    { pts: [[170, 114], [170, 144]] },
    { pts: [[170, 196], [170, 226]] },
    { pts: [[170, 278], [170, 308]] },
    { pts: [[295, 334], [336, 334]] },
    { pts: [[420, 368], [420, 400], [230, 400], [230, 360]], color: "stop", label: "changes requested", at: [325, 400] },
    { pts: [[420, 300], [420, 88], [545, 88]], color: "stop", label: "approved", at: [420, 190] },
    { pts: [[665, 114], [665, 144]] },
    { pts: [[665, 196], [665, 226]] },
    { pts: [[665, 278], [665, 308]] },
    { pts: [[785, 334], [805, 334]], dash: true },
    { pts: [[857, 360], [857, 375], [760, 375], [760, 390]], dash: true },
    { pts: [[665, 360], [665, 390]] },
    { pts: [[785, 416], [940, 416], [940, 88], [980, 88]] },
    { pts: [[1070, 114], [1070, 144]] },
    { pts: [[1070, 196], [1070, 226]] },
    { pts: [[170, 460], [170, 494]], dash: true, color: "stop" },
    { pts: [[720, 460], [720, 494]], dash: true, color: "stop" },
    { pts: [[1070, 460], [1070, 494]], dash: true, color: "stop" },
  ],
  legend: ["person", "orch", "agent", "stop"],
};

// What happens at a Stop.
const stops = {
  w: 1200,
  h: 340,
  nodes: [
    { kind: "agent", x: 20, y: 110, w: 180, h: 60, title: "A phase returns", sub: "blocked, with questions" },
    { kind: "stop", x: 236, y: 106, w: 130, h: 68, title: "Stop" },
    { kind: "person", x: 402, y: 110, w: 210, h: 60, title: "The person answers", sub: "recommended answer first" },
    { kind: "orch", x: 648, y: 110, w: 180, h: 60, title: "Record the answer" },
    { kind: "store", x: 900, y: 18, w: 280, h: 50, title: "The issue and its run log" },
    { kind: "store", x: 900, y: 80, w: 280, h: 50, title: "Conventions" },
    { kind: "store", x: 900, y: 142, w: 280, h: 50, title: "Glossary or decision records" },
    { kind: "store", x: 900, y: 204, w: 280, h: 50, title: "An issue on the Factory" },
    { kind: "orch", x: 648, y: 230, w: 180, h: 52, title: "Resume the phase" },
  ],
  edges: [
    { pts: [[200, 140], [236, 140]] },
    { pts: [[366, 140], [402, 140]] },
    { pts: [[612, 140], [648, 140]] },
    { pts: [[828, 140], [864, 140], [864, 44], [900, 44]], dash: true },
    { pts: [[864, 106], [900, 106]], dash: true },
    { pts: [[864, 140], [864, 168], [900, 168]], dash: true },
    { pts: [[864, 168], [864, 230], [900, 230]], dash: true },
    { pts: [[738, 170], [738, 230]], label: "then", at: [738, 200] },
    { pts: [[648, 256], [110, 256], [110, 170]], label: "with the answer", at: [380, 256] },
  ],
  legend: ["person", "orch", "agent", "stop", "store"],
};

// Who does what.
const roles = {
  w: 1200,
  h: 510,
  panels: [
    { x: 600, y: 20, w: 580, h: 100, title: "Fast tier" },
    { x: 600, y: 140, w: 580, h: 110, title: "Strong tier" },
  ],
  nodes: [
    { kind: "person", x: 20, y: 186, w: 150, h: 60, title: "Person" },
    { kind: "orch", x: 330, y: 176, w: 170, h: 80, title: "Orchestrator", sub: "the main session" },
    { kind: "agent", x: 620, y: 54, w: 190, h: 48, title: "researcher" },
    { kind: "agent", x: 830, y: 54, w: 190, h: 48, title: "implementer" },
    { kind: "agent", x: 620, y: 172, w: 120, h: 56, title: "planner" },
    { kind: "agent", x: 752, y: 172, w: 120, h: 56, title: "test-writer" },
    { kind: "agent", x: 884, y: 172, w: 170, h: 56, title: "reviewers", sub: "spec, standards, security" },
    { kind: "agent", x: 1066, y: 172, w: 100, h: 56, title: "retro" },
    { kind: "store", x: 600, y: 290, w: 280, h: 70, title: "Issue comments", sub: "run log, research, Alignment Document" },
    { kind: "store", x: 900, y: 290, w: 280, h: 70, title: "Pull request", sub: "findings, evidence" },
  ],
  edges: [
    { pts: [[170, 216], [330, 216]], both: true, label: "questions, answers,\napproval", at: [250, 182] },
    { pts: [[500, 216], [550, 216], [550, 78], [600, 78]] },
    { pts: [[550, 195], [600, 195]] },
    { pts: [[380, 256], [380, 325], [600, 325]], label: "keeps the state", at: [530, 325] },
    { pts: [[440, 256], [440, 400], [1040, 400], [1040, 360]], label: "opens", at: [750, 400] },
    { pts: [[95, 246], [95, 444], [1120, 444], [1120, 360]], color: "person", label: "merges", at: [600, 444] },
  ],
  legend: ["person", "orch", "agent", "store"],
};
roles.edges[1].label = "starts, checks";
roles.edges[1].at = [550, 132];

const diagrams = { "idea-to-merge": ideaToMerge, "run": runFlow, "stops": stops, "roles": roles };

const { chromium } = require("playwright");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2 });
for (const [name, d] of Object.entries(diagrams)) {
  for (const [theme, t] of Object.entries(themes)) {
    await page.setViewportSize({ width: d.w, height: d.h });
    await page.setContent(`<html><body style="margin:0;background:transparent">${svg(d, t)}</body></html>`);
    await page.locator("svg").screenshot({ path: join(out, `${name}-${theme}.png`), omitBackground: true });
  }
}
await browser.close();
console.log(`Rendered ${Object.keys(diagrams).length * 2} images to docs/images/`);
