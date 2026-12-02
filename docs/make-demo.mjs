// Generates docs/demo.svg: a looping, Apple-style animated demo for the README.
// Story: a request -> lawsuit exposure climbs into the red -> each trigger closes ->
// exposure drains to green -> a check draws itself -> "Ready to launch."
// Pure SVG + CSS animations (GitHub renders them inside <img>). Run: node docs/make-demo.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const T = 18;                         // loop length, seconds
const END = 16.6;                     // everything fades out after this
const pc = s => ((Math.min(Math.max(s, 0), T) / T) * 100).toFixed(3) + "%";
const W = 1200, H = 800;
const UI = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Segoe UI Variable Display', 'Segoe UI', 'Helvetica Neue', Inter, Arial, sans-serif";
const MONO = "'SF Mono', ui-monospace, Menlo, 'Cascadia Mono', Consolas, 'Liberation Mono', monospace";
const EASE = "cubic-bezier(.22,1,.36,1)";   // Apple-like ease-out

let css = "";
let kf = 0;
/** Visible from a to b (seconds): soft fade + rise in, fade out. */
function show(a, b = END, rise = 10, fadeIn = 0.6) {
  const name = "k" + kf++;
  css += `@keyframes ${name}{0%,${pc(a)}{opacity:0;transform:translateY(${rise}px)}${pc(a + fadeIn)},${pc(b)}{opacity:1;transform:none}${pc(b + 0.5)},100%{opacity:0;transform:none}}\n`;
  return `class="${b >= END ? "fin" : "tmp"}" style="animation:${name} ${T}s ${EASE} infinite;opacity:0"`;
}
/** Free-form keyframes. stops: [[sec, "css"], ...] */
function anim(stops, extra = "", timing = EASE) {
  const name = "k" + kf++;
  css += `@keyframes ${name}{${stops.map(([s, v]) => `${pc(s)}{${v}}`).join("")}}\n`;
  return `animation:${name} ${T}s ${timing} infinite;${extra}`;
}
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---- layout ----
const win = { x: 150, y: 176, w: 900, h: 580, r: 22 };
const cx = win.x + 48;
const right = win.x + win.w - 48;
const prompt = "Make this site safe to launch in Israel and the US.";
const charW = 12.2;
const typeA = 0.8, typeB = 2.6;

const rows = [
  { t: "Meta Pixel fires before cookie consent", sev: "Critical", c: "#ff3b30", bg: "#ffe9e7" },
  { t: "14 images without alt text", sev: "High", c: "#ff9500", bg: "#fff2df" },
  { t: "Newsletter checkbox is pre-ticked", sev: "High", c: "#ff9500", bg: "#fff2df" },
  { t: "No privacy policy or accessibility statement", sev: "High", c: "#ff9500", bg: "#fff2df" },
  { t: "Fake “Only 3 left!” urgency", sev: "Medium", c: "#d4a000", bg: "#fff8d6" },
];
const rowY0 = win.y + 226, rowH = 50;
const findA = 3.4, findStep = 0.4, fixA = 7.4, fixStep = 0.6;
const fixEnd = fixA + (rows.length - 1) * fixStep;     // 9.8
const verdictA = 12.6;

let body = "";

// Ambient glows behind the window: red while exposed, green once closed
const glow = (id, stops, cls = "") => `<ellipse cx="${W / 2}" cy="${win.y + win.h / 2}" rx="580" ry="380" fill="url(#${id})" ${cls} style="${anim(stops)}"/>`;
body += glow("gRed", [[0, "opacity:0"], [3.6, "opacity:0"], [5.4, "opacity:1"], [fixA + 0.4, "opacity:1"], [fixEnd + 0.6, "opacity:0"], [T, "opacity:0"]]);
body += glow("gGreen", [[0, "opacity:0"], [fixEnd, "opacity:0"], [fixEnd + 1.4, "opacity:1"], [END, "opacity:1"], [END + 0.5, "opacity:0"], [T, "opacity:0"]], 'class="finGlow"');

// Headline
body += `<g ${show(0.1, END, 8, 0.8)}>
  <text x="${W / 2}" y="88" text-anchor="middle" font-family="${UI}" font-size="48" font-weight="700" letter-spacing="-1.4" fill="#1d1d1f">Launch without the lawsuit bait.</text>
  <text x="${W / 2}" y="130" text-anchor="middle" font-family="${UI}" font-size="20" fill="#6e6e73">An agent skill for Claude Code, Codex, Cursor and 30+ more.</text>
</g>`;

// Window chrome
body += `<g filter="url(#shadow)"><rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="${win.r}" fill="#ffffff"/></g>
<rect x="${win.x + 0.5}" y="${win.y + 0.5}" width="${win.w - 1}" height="${win.h - 1}" rx="${win.r}" fill="none" stroke="#e5e5ea"/>
<path d="M${win.x} ${win.y + 52}h${win.w}" stroke="#f0f0f3"/>
<circle cx="${win.x + 26}" cy="${win.y + 26}" r="7" fill="#ff5f57"/>
<circle cx="${win.x + 50}" cy="${win.y + 26}" r="7" fill="#febc2e"/>
<circle cx="${win.x + 74}" cy="${win.y + 26}" r="7" fill="#28c840"/>
<text x="${win.x + win.w / 2}" y="${win.y + 32}" text-anchor="middle" font-family="${UI}" font-size="15" font-weight="500" fill="#8e8e93">my-store — claude</text>`;

// Prompt with typing effect
const py = win.y + 106;
const typedW = prompt.length * charW;
css += `@keyframes type{0%,${pc(typeA)}{transform:scaleX(0)}${pc(typeB)},100%{transform:scaleX(1)}}
@keyframes caret{0%,${pc(typeA)}{transform:translateX(0)}${pc(typeB)},100%{transform:translateX(${typedW}px)}}
@keyframes pfade{0%,${pc(END)}{opacity:1}${pc(END + 0.5)},100%{opacity:0}}
@keyframes spin{to{transform:rotate(360deg)}}\n`;
const caretFade = anim([[0, "opacity:1"], [typeB + 1.0, "opacity:1"], [typeB + 1.4, "opacity:0"], [T, "opacity:0"]], "", "linear");
body += `<g style="animation:pfade ${T}s linear infinite">
  <text x="${cx}" y="${py}" font-family="${MONO}" font-size="21" font-weight="600" fill="#0071e3">❯</text>
  <clipPath id="typeclip"><rect x="${cx + 28}" y="${py - 26}" width="${typedW + 4}" height="36" style="transform-box:fill-box;transform-origin:left;animation:type ${T}s steps(${prompt.length}) infinite"/></clipPath>
  <text x="${cx + 28}" y="${py}" font-family="${MONO}" font-size="21" fill="#1d1d1f" textLength="${typedW}" lengthAdjust="spacingAndGlyphs" clip-path="url(#typeclip)">${esc(prompt)}</text>
  <g class="caret" style="animation:caret ${T}s steps(${prompt.length}) infinite"><rect x="${cx + 30}" y="${py - 20}" width="2.5" height="26" rx="1" fill="#0071e3" style="${caretFade}"/></g>
</g>`;

// Status line (left)
const sy = win.y + 166;
const spinner = (x, y) => `<g transform="translate(${x} ${y})"><g style="animation:spin .9s linear infinite;transform-origin:center"><circle r="8" fill="none" stroke="#e5e5ea" stroke-width="2.5"/><path d="M0 -8a8 8 0 0 1 8 8" fill="none" stroke="#0071e3" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
const status = (a, b, text, spin = true, strong = false) =>
  `<g ${show(a, b, 0, 0.4)}>${spin ? spinner(cx + 8, sy - 6) : ""}<text x="${cx + (spin ? 28 : 0)}" y="${sy}" font-family="${UI}" font-size="18" ${strong ? 'font-weight="600" fill="#1d1d1f"' : 'fill="#6e6e73"'}>${text}</text></g>`;
body += status(2.9, 5.1, "Scanning the site like a plaintiff’s lawyer…");
body += status(5.4, 7.0, "5 lawsuit triggers found", false, true);
body += status(7.2, 10.4, "Closing them in your site’s own design…");
body += status(10.7, 12.2, "Cross-examining its own fixes…");

// Exposure meter (right): climbs as findings appear, drains as they close, turns green
const mW = 170, mX = right - mW, mY = sy - 11;
const lvl = [[0, 0], [findA, 0]];
rows.forEach((_, i) => lvl.push([findA + i * findStep + 0.35, (i + 1) / rows.length]));
lvl.push([fixA, 1]);
rows.forEach((_, i) => lvl.push([fixA + i * fixStep + 0.35, Math.max(0.08, 1 - (i + 1) / rows.length)]));
lvl.push([END, 0.08], [T, 0.08]);
const level = () => anim(lvl.map(([s, v]) => [s, `transform:scaleX(${v})`]), "transform-box:fill-box;transform-origin:left");
const redFade = anim([[0, "opacity:1"], [fixEnd - 0.2, "opacity:1"], [fixEnd + 0.5, "opacity:0"], [T, "opacity:0"]], "", "linear");
body += `<g ${show(3.1, END, 0, 0.5)}>
  <text x="${mX - 14}" y="${sy}" text-anchor="end" font-family="${UI}" font-size="14" font-weight="500" fill="#8e8e93">Lawsuit exposure</text>
  <rect x="${mX}" y="${mY}" width="${mW}" height="8" rx="4" fill="#f0f0f3"/>
  <rect x="${mX}" y="${mY}" width="${mW}" height="8" rx="4" fill="#34c759" class="lowbar" style="${level()}"/>
  <g class="tmp" style="${redFade}"><rect x="${mX}" y="${mY}" width="${mW}" height="8" rx="4" fill="url(#gBar)" style="${level()}"/></g>
</g>`;
body += `<g ${show(4.6, fixEnd + 0.1, 0, 0.3)}><text x="${right}" y="${sy + 26}" text-anchor="end" font-family="${UI}" font-size="13" font-weight="700" letter-spacing=".6" fill="#ff3b30">HIGH</text></g>`;
body += `<g ${show(fixEnd + 0.4, END, 0, 0.4)}><text x="${right}" y="${sy + 26}" text-anchor="end" font-family="${UI}" font-size="13" font-weight="700" letter-spacing=".6" fill="#1f9d48">LOW</text></g>`;

// Findings
rows.forEach((r, i) => {
  const y = rowY0 + i * rowH;
  const a = findA + i * findStep, f = fixA + i * fixStep;
  const sevW = r.sev.length * 9.2 + 26, okW = 82;
  body += `<g ${show(a, f, 10, 0.55)}>
    <circle cx="${cx + 8}" cy="${y - 6}" r="7" fill="${r.c}"/>
    <text x="${cx + 30}" y="${y}" font-family="${UI}" font-size="19" fill="#1d1d1f">${esc(r.t)}</text>
    <rect x="${right - sevW}" y="${y - 22}" width="${sevW}" height="30" rx="15" fill="${r.bg}"/>
    <text x="${right - sevW / 2}" y="${y - 2}" text-anchor="middle" font-family="${UI}" font-size="15" font-weight="600" fill="${r.c}">${r.sev}</text>
  </g>`;
  const pop = anim([[0, "transform:scale(0)"], [f, "transform:scale(0)"], [f + 0.25, "transform:scale(1.18)"], [f + 0.45, "transform:scale(1)"], [T, "transform:scale(1)"]], "transform-box:fill-box;transform-origin:center", "cubic-bezier(.34,1.56,.64,1)");
  body += `<g ${show(f, END, 0, 0.35)}>
    <g class="pop" style="${pop}"><circle cx="${cx + 8}" cy="${y - 6}" r="10" fill="#34c759"/>
    <path d="M${cx + 3.5} ${y - 6}l3 3.2 6-6.4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>
    <text x="${cx + 30}" y="${y}" font-family="${UI}" font-size="19" fill="#8e8e93">${esc(r.t)}</text>
    <rect x="${right - okW}" y="${y - 22}" width="${okW}" height="30" rx="15" fill="#e3f9e8"/>
    <text x="${right - okW / 2}" y="${y - 2}" text-anchor="middle" font-family="${UI}" font-size="15" font-weight="600" fill="#1f9d48">Closed</text>
  </g>`;
});

// Verdict with a self-drawing check
const vy = win.y + win.h - 66;
const ic = { x: cx + 14, y: vy - 8 };
const ring = anim([[0, "stroke-dashoffset:101"], [verdictA + 0.15, "stroke-dashoffset:101"], [verdictA + 0.85, "stroke-dashoffset:0"], [T, "stroke-dashoffset:0"]]);
const tick = anim([[0, "stroke-dashoffset:26"], [verdictA + 0.7, "stroke-dashoffset:26"], [verdictA + 1.15, "stroke-dashoffset:0"], [T, "stroke-dashoffset:0"]]);
const fill = anim([[0, "opacity:0"], [verdictA + 0.75, "opacity:0"], [verdictA + 1.1, "opacity:1"], [T, "opacity:1"]], "", "linear");
body += `<g ${show(verdictA, END, 14, 0.7)}>
  <rect x="${cx - 16}" y="${vy - 44}" width="${win.w - 64}" height="76" rx="18" fill="#f2fbf4" stroke="#d3f0db"/>
  <circle cx="${ic.x}" cy="${ic.y}" r="16" fill="#34c759" class="fill" style="${fill}"/>
  <circle cx="${ic.x}" cy="${ic.y}" r="16" fill="none" stroke="#34c759" stroke-width="3" stroke-dasharray="101" stroke-linecap="round" transform="rotate(-90 ${ic.x} ${ic.y})" class="draw" style="${ring}"/>
  <path d="M${ic.x - 7} ${ic.y + 0.5}l4.8 4.8 9.5-10" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26" class="draw" style="${tick}"/>
  <text x="${ic.x + 30}" y="${vy + 1}" font-family="${UI}" font-size="28" font-weight="700" letter-spacing="-0.6" fill="#1d1d1f">Ready to launch.</text>
  <text x="${right - 4}" y="${vy}" text-anchor="end" font-family="${UI}" font-size="16" fill="#6e6e73">0 open · cross-examined · not legal advice</text>
</g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d">
<title id="t">website-legal-shield demo</title>
<desc id="d">An AI coding agent is asked to make a site safe to launch. Lawsuit exposure climbs into the red as it finds five triggers: a Meta Pixel firing before consent, images without alt text, a pre-ticked newsletter box, a missing privacy policy and accessibility statement, and fake urgency. It closes each one, exposure drops to low, it cross-examines its own fixes and reports: Ready to launch. Not legal advice.</desc>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbfd"/><stop offset="1" stop-color="#eef0f5"/></linearGradient>
  <linearGradient id="gBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff9500"/><stop offset="1" stop-color="#ff3b30"/></linearGradient>
  <radialGradient id="gRed"><stop offset="0" stop-color="#ff3b30" stop-opacity=".16"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>
  <radialGradient id="gGreen"><stop offset="0" stop-color="#34c759" stop-opacity=".2"/><stop offset="1" stop-color="#34c759" stop-opacity="0"/></radialGradient>
  <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="26" stdDeviation="30" flood-color="#1d1d1f" flood-opacity=".13"/></filter>
</defs>
<style>
g{transform-box:fill-box}
${css}@media (prefers-reduced-motion: reduce){*{animation:none!important}.fin,.finGlow,.fill{opacity:1!important;transform:none!important}.draw{stroke-dashoffset:0!important}.lowbar{transform:scaleX(.08)!important}.tmp,.caret{display:none}}
</style>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${body}
</svg>
`;

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), "demo.svg");
fs.writeFileSync(out, svg);
console.log(`wrote ${out} (${(svg.length / 1024).toFixed(1)} KB)`);
