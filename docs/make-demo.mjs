// Generates docs/demo.svg: a looping, Apple-style animated demo for the README.
// Pure SVG + CSS animations (GitHub renders them inside <img>). Run: node docs/make-demo.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const T = 17;                       // loop length, seconds
const pc = s => ((s / T) * 100).toFixed(3) + "%";
const W = 1200, H = 790;
const UI = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI', 'Helvetica Neue', Inter, Arial, sans-serif";
const MONO = "'SF Mono', ui-monospace, Menlo, Consolas, 'Liberation Mono', monospace";
const END = 15.9;                   // everything fades out here

let css = "";
let kf = 0;
/** Visible from `a` to `b` (seconds) with soft fade + rise. */
function show(a, b = END, rise = 8) {
  const name = "k" + kf++;
  css += `@keyframes ${name}{0%,${pc(a)}{opacity:0;transform:translateY(${rise}px)}${pc(a + 0.45)},${pc(b)}{opacity:1;transform:none}${pc(Math.min(b + 0.45, T))},100%{opacity:0;transform:none}}\n`;
  return `class="${b >= END ? "fin" : "tmp"}" style="animation:${name} ${T}s cubic-bezier(.2,.8,.2,1) infinite;opacity:0"`;
}
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---- layout ----
const win = { x: 150, y: 176, w: 900, h: 570, r: 20 };
const cx = win.x + 48;
const prompt = "Make this site safe to launch in Israel and the US.";
const charW = 12.2;                 // ~0.6em at 21px mono
const typeA = 0.7, typeB = 2.5;

const rows = [
  { t: "Meta Pixel fires before cookie consent", sev: "Critical", c: "#ff3b30", bg: "#ffe9e7" },
  { t: "14 images without alt text", sev: "High", c: "#ff9500", bg: "#fff2df" },
  { t: "Newsletter checkbox is pre-ticked", sev: "High", c: "#ff9500", bg: "#fff2df" },
  { t: "No privacy policy or accessibility statement", sev: "High", c: "#ff9500", bg: "#fff2df" },
  { t: "Fake “Only 3 left!” urgency", sev: "Medium", c: "#d4a000", bg: "#fff8d6" },
];
const rowY0 = win.y + 214, rowH = 50;
const findA = 3.3, findStep = 0.38, fixA = 7.2, fixStep = 0.62;

let body = "";

// Headline
body += `<g ${show(0.1, END, 6)}>
  <text x="${W / 2}" y="86" text-anchor="middle" font-family="${UI}" font-size="46" font-weight="700" letter-spacing="-1.2" fill="#1d1d1f">Launch without the lawsuit bait.</text>
  <text x="${W / 2}" y="128" text-anchor="middle" font-family="${UI}" font-size="20" fill="#6e6e73">An agent skill for Claude Code, Codex, Cursor and 30+ more.</text>
</g>`;

// Window chrome
body += `<g filter="url(#shadow)">
  <rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="${win.r}" fill="#ffffff"/>
</g>
<rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="${win.r}" fill="none" stroke="#e5e5ea"/>
<path d="M${win.x} ${win.y + 52}h${win.w}" stroke="#f0f0f3"/>
<circle cx="${win.x + 26}" cy="${win.y + 26}" r="7" fill="#ff5f57"/>
<circle cx="${win.x + 50}" cy="${win.y + 26}" r="7" fill="#febc2e"/>
<circle cx="${win.x + 74}" cy="${win.y + 26}" r="7" fill="#28c840"/>
<text x="${win.x + win.w / 2}" y="${win.y + 32}" text-anchor="middle" font-family="${UI}" font-size="15" font-weight="500" fill="#8e8e93">my-store — claude</text>`;

// Prompt with typing effect
const py = win.y + 104;
const typedW = prompt.length * charW;
css += `@keyframes type{0%,${pc(typeA)}{transform:scaleX(0)}${pc(typeB)},${pc(END)}{transform:scaleX(1)}100%{transform:scaleX(1)}}
@keyframes caret{0%,${pc(typeA)}{transform:translateX(0)}${pc(typeB)},100%{transform:translateX(${typedW}px)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes pfade{0%,${pc(END)}{opacity:1}${pc(END + 0.45)},100%{opacity:0}}
@keyframes spin{to{transform:rotate(360deg)}}\n`;
body += `<g style="animation:pfade ${T}s linear infinite">
  <text x="${cx}" y="${py}" font-family="${MONO}" font-size="21" font-weight="600" fill="#0071e3">❯</text>
  <clipPath id="typeclip"><rect x="${cx + 28}" y="${py - 26}" width="${typedW + 4}" height="36" style="transform-box:fill-box;transform-origin:left;animation:type ${T}s steps(${prompt.length}) infinite"/></clipPath>
  <text x="${cx + 28}" y="${py}" font-family="${MONO}" font-size="21" fill="#1d1d1f" textLength="${typedW}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typeclip)">${esc(prompt)}</text>
  <g class="caret" style="animation:caret ${T}s steps(${prompt.length}) infinite"><rect x="${cx + 30}" y="${py - 20}" width="2.5" height="26" rx="1" fill="#0071e3" style="animation:blink 1s step-end infinite"/></g>
</g>`;

// Status lines (crossfading)
const sy = win.y + 158;
const spinner = (x, y) => `<g transform="translate(${x} ${y})"><g style="animation:spin .9s linear infinite"><circle r="8" fill="none" stroke="#d1d1d6" stroke-width="2.5"/><path d="M0 -8a8 8 0 0 1 8 8" fill="none" stroke="#0071e3" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
body += `<g ${show(2.8, 4.9, 0)}>${spinner(cx + 8, sy - 6)}<text x="${cx + 28}" y="${sy}" font-family="${UI}" font-size="18" fill="#6e6e73">Scanning the site like a plaintiff’s lawyer…</text></g>`;
body += `<g ${show(5.2, 6.7, 0)}><text x="${cx}" y="${sy}" font-family="${UI}" font-size="18" font-weight="600" fill="#1d1d1f">5 lawsuit triggers found</text></g>`;
body += `<g ${show(7.0, 10.6, 0)}>${spinner(cx + 8, sy - 6)}<text x="${cx + 28}" y="${sy}" font-family="${UI}" font-size="18" fill="#6e6e73">Fixing them in your site’s own design…</text></g>`;
body += `<g ${show(10.9, 12.0, 0)}>${spinner(cx + 8, sy - 6)}<text x="${cx + 28}" y="${sy}" font-family="${UI}" font-size="18" fill="#6e6e73">Cross-examining its own work…</text></g>`;

// Findings
const pillX = win.x + win.w - 48;
rows.forEach((r, i) => {
  const y = rowY0 + i * rowH;
  const a = findA + i * findStep, f = fixA + i * fixStep;
  const sevW = r.sev.length * 9.2 + 26, okW = 82;
  // severity state (visible until fixed)
  body += `<g ${show(a, f, 6)}>
    <circle cx="${cx + 8}" cy="${y - 6}" r="7" fill="${r.c}"/>
    <text x="${cx + 30}" y="${y}" font-family="${UI}" font-size="19" fill="#1d1d1f">${esc(r.t)}</text>
    <rect x="${pillX - sevW}" y="${y - 22}" width="${sevW}" height="30" rx="15" fill="${r.bg}"/>
    <text x="${pillX - sevW / 2}" y="${y - 2}" text-anchor="middle" font-family="${UI}" font-size="15" font-weight="600" fill="${r.c}">${r.sev}</text>
  </g>`;
  // closed state
  body += `<g ${show(f, END, 0)}>
    <circle cx="${cx + 8}" cy="${y - 6}" r="10" fill="#34c759"/>
    <path d="M${cx + 3.5} ${y - 6}l3 3.2 6-6.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="${cx + 30}" y="${y}" font-family="${UI}" font-size="19" fill="#8e8e93">${esc(r.t)}</text>
    <rect x="${pillX - okW}" y="${y - 22}" width="${okW}" height="30" rx="15" fill="#e3f9e8"/>
    <text x="${pillX - okW / 2}" y="${y - 2}" text-anchor="middle" font-family="${UI}" font-size="15" font-weight="600" fill="#1f9d48">Closed</text>
  </g>`;
});

// Verdict
const vy = win.y + win.h - 62;
body += `<g ${show(12.3, END, 10)}>
  <rect x="${cx - 16}" y="${vy - 40}" width="${win.w - 64}" height="68" rx="16" fill="#f5f5f7"/>
  <text x="${cx + 4}" y="${vy + 3}" font-family="${UI}" font-size="26" font-weight="700" letter-spacing="-0.5" fill="#1d1d1f">Ready to launch.</text>
  <text x="${pillX - 4}" y="${vy + 1}" text-anchor="end" font-family="${UI}" font-size="16" fill="#6e6e73">5 closed · 0 open · not legal advice</text>
</g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">website-legal-shield demo</title>
<desc id="d">An AI coding agent is asked to make a site safe to launch. It finds five lawsuit triggers (a Meta Pixel firing before consent, images without alt text, a pre-ticked newsletter box, missing privacy policy and accessibility statement, fake urgency), fixes each one, cross-examines its work, and reports: Ready to launch.</desc>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfd"/><stop offset="1" stop-color="#eef0f5"/></linearGradient>
  <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="#1d1d1f" flood-opacity=".14"/></filter>
</defs>
<style>
g{transform-box:fill-box}
${css}@media (prefers-reduced-motion: reduce){*{animation:none!important}.fin{opacity:1!important;transform:none!important}.tmp,.caret{display:none}}
</style>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${body}
</svg>
`;

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "demo.svg");
fs.writeFileSync(out, svg);
console.log(`wrote ${out} (${(svg.length / 1024).toFixed(1)} KB)`);
