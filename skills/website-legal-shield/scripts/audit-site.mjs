#!/usr/bin/env node
/**
 * Static legal-risk scanner for website source code (website-legal-shield skill).
 *
 * A first pass: scans source files for patterns that commonly lead to lawsuits or
 * regulator complaints (trackers without consent gating, missing legal pages,
 * accessibility red flags, risky assets, leaked keys). It cannot prove compliance;
 * confirm every finding in context. Not legal advice.
 *
 * Usage:
 *   node audit-site.mjs <project_root> [--out <file>] [--json] [--fail-on critical|high|medium]
 *
 *   --out      write the report to a file. Keep it OUTSIDE the deployed folder
 *              (e.g. your OS temp dir or a git-ignored .legal-shield/ folder): it lists file locations.
 *   --json     machine-readable output.
 *   --fail-on  exit with code 1 if a finding at or above this severity exists (for CI).
 *
 * No dependencies. Node 18+.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKIP_DIRS = new Set(["node_modules", ".git", ".next", ".nuxt", ".svelte-kit", "dist", "build", "out",
  ".output", ".vercel", ".netlify", "coverage", "vendor", ".venv", "venv", "__pycache__", ".turbo", ".cache",
  ".legal-shield", "website-legal-shield"]);
const SOURCE_EXT = new Set([".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".php",
  ".erb", ".ejs", ".hbs", ".liquid", ".njk", ".twig", ".md", ".mdx", ".py", ".rb", ".css", ".scss", ".json", ".mjs", ".cjs"]);
const MARKUP_EXT = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro", ".php", ".erb", ".ejs",
  ".hbs", ".liquid", ".njk", ".twig", ".mdx"]);
const PAGE_EXT = new Set([...MARKUP_EXT, ".md", ".js", ".ts"]);
const SELF_REPORT = /(^|\/)((legal-audit[^/]*|LEGAL-AUDIT[^/]*)\.(md|json)|audit-site\.mjs|consent-gate\.(js|css))$/i;
const MAX_BYTES = 2_000_000;
const MAX_HITS_PER_FILE = 25;

const TRACKERS = {
  "Google Analytics / gtag": /googletagmanager\.com\/gtag|gtag\(\s*['"]config|google-analytics\.com|\bga\(\s*['"]create|<GoogleAnalytics\b|react-ga4|vue-gtag|ngx-google-analytics/i,
  "Google Tag Manager": /googletagmanager\.com\/gtm\.js|\bGTM-[A-Z0-9]{4,}|<GoogleTagManager\b|react-gtm-module/,
  "Meta Pixel": /connect\.facebook\.net\/[^"']*fbevents\.js|\bfbq\(|react-facebook-pixel|@meta\/pixel/i,
  "TikTok Pixel": /analytics\.tiktok\.com|\bttq\.(load|page|track)/i,
  "LinkedIn Insight": /snap\.licdn\.com|_linkedin_partner_id/i,
  "X/Twitter pixel": /static\.ads-twitter\.com|\btwq\(/i,
  "Pinterest tag": /s\.pinimg\.com\/ct\/core\.js|\bpintrk\(/i,
  "Snap pixel": /sc-static\.net\/scevent|\bsnaptr\(/i,
  "Hotjar (session replay)": /static\.hotjar\.com|\bhj\(\s*['"]|@hotjar\/browser|react-hotjar/i,
  "Microsoft Clarity (session replay)": /clarity\.ms\/tag|\bclarity\(\s*['"]|@microsoft\/clarity/i,
  "FullStory (session replay)": /fullstory\.com|\bFS\.identify|@fullstory\//i,
  "LogRocket (session replay)": /logrocket/i,
  "Mixpanel": /mixpanel\.init|cdn\.mxpnl\.com|mixpanel-browser/i,
  "Segment": /cdn\.segment\.com|analytics\.load\(|@segment\/analytics/i,
  "PostHog": /posthog\.init|posthog-js/i,
  "Amplitude": /amplitude\.init|@amplitude\//i,
  "Intercom (chat)": /widget\.intercom\.io|Intercom\(\s*['"]boot|react-use-intercom/i,
  "Crisp (chat)": /client\.crisp\.chat|crisp-sdk-web/i,
  "Tawk.to (chat)": /embed\.tawk\.to|tawkto-react/i,
  "Drift (chat)": /js\.driftt\.com/i,
  "Zendesk widget": /static\.zdassets\.com/i,
  "Google Ads conversion": /googleadservices\.com|\bAW-\d{6,}/,
  "Taboola / Outbrain": /cdn\.taboola\.com|outbrain\.com\/outbrain\.js/i,
};
const EMBEDS = {
  "YouTube embed": /youtube\.com\/embed\//i,
  "YouTube (nocookie) embed": /youtube-nocookie\.com\/embed\//i,
  "Vimeo embed": /player\.vimeo\.com/i,
  "Google Maps embed": /google\.com\/maps\/embed|maps\.googleapis\.com/i,
  "Instagram/Facebook embed": /instagram\.com\/embed|facebook\.com\/plugins/i,
  "X/Twitter embed": /platform\.twitter\.com\/widgets\.js/i,
  "TikTok embed": /tiktok\.com\/embed/i,
  "Calendly embed": /assets\.calendly\.com/i,
};
// Real gating evidence: a CMP loaded as code, consent-aware script tags, or consent conditions.
const CMP_LOADED = /consent\.cookiebot\.com|cdn\.cookielaw\.org|app\.usercentrics\.eu|web\.cmp\.usercentrics\.eu|cdn\.iubenda\.com|app\.termly\.io|cdn-cookieyes\.com|cmp\.osano\.com|sdk\.privacy-center\.org|static\.axept\.io|tarteaucitron|from\s+['"](vanilla-cookieconsent|@cookieconsent|klaro|react-cookie-consent|@c15t|cookieconsent)|ConsentGate\.init|__tcfapi|cmp\.inmobi\.com|consentmanager\.net/;
const GATE_NEAR = /type=["']text\/plain["']|data-cookieconsent=|data-category=|data-consent=|data-cookiecategory=|data-cookieyes=|class=["'][^"']*optanon-category|\bconsent[\w.?]*\.(analytics|marketing|statistics|ads)\b|hasConsent\(|consentGiven|cookieConsent\?\.|getConsent\(|ConsentGate\.get\(\)/i;
const PATTERNS = {
  overlay: /accessibe|acsbapp\.com|userway\.org|equalweb|audioeye|maxaccess|enable\.co\.il|nagishli|accessibility-?widget/i,
  fonts: /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net/i,
  placeholder: /picsum\.photos|placehold\.co|placeholder\.com|via\.placeholder|source\.unsplash\.com|loremflickr|placekitten|dummyimage\.com|randomuser\.me|i\.pravatar\.cc/i,
  claims: /\b(ada|gdpr|hipaa|wcag)[ -]?(compliant|certified)|fully (accessible|compliant)|100% (secure|safe|compliant)|נגיש לחלוטין/i,
  urgency: /only \d+ left|hurry|ends in \d|countdown|limited time only|נותרו רק|מבצע מסתיים/i,
};
const FAKE = /lorem ipsum|john doe|jane doe|jane smith|john smith|\bacme (inc|corp|co)\b/i;
const SECRET = /(sk_live_[0-9a-zA-Z]{10,}|rk_live_[0-9a-zA-Z]{10,}|AKIA[0-9A-Z]{16}|xox[baprs]-[0-9A-Za-z\-]{10,}|ghp_[0-9A-Za-z]{30,}|github_pat_[0-9A-Za-z_]{30,}|sk-(proj-|ant-)?[A-Za-z0-9_\-]{30,}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----|SUPABASE_SERVICE_ROLE_KEY\s*[:=]\s*["']?ey|service_role["']?\s*[:=]\s*["']ey)/;
const PUBLIC_KEY = /AIza[0-9A-Za-z_\-]{35}/;
const MARKETING = /newsletter|subscribe|ניוזלטר|דיוור|הרשמה לעדכונים|promotional/i;
const LEGAL_PAGES = {
  "Privacy policy": /^(privacy|privacy[-_]?policy|privacy[-_]?notice|datenschutz|confidentialite|politique[-_]de[-_]confidentialite|פרטיות|מדיניות[-_]פרטיות)$/i,
  "Terms": /^(terms|terms[-_]of[-_](service|use)|tos|terms[-_]and[-_]conditions|conditions|agb|legal|תקנון|תנאי[-_]שימוש)$/i,
  "Accessibility statement": /^(accessibility|accessibility[-_]statement|a11y|barrierefreiheit|accessibilite|נגישות|הצהרת[-_]נגישות)$/i,
  "Cookie policy / settings": /^(cookies?|cookie[-_]policy|cookie[-_]settings|עוגיות|מדיניות[-_]עוגיות)$/i,
  "Refund / returns policy": /^(refunds?|refund[-_]policy|returns?|returns[-_]policy|cancellation|shipping[-_]and[-_]returns|ביטולים|החזרות|מדיניות[-_]ביטולים)$/i,
};
const PAGE_FILE = /^(page|index|\+page|route|default)$/i;

function* walk(root) {
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) stack.push(p);
      } else if (e.isFile()) {
        if (e.name.startsWith(".env") && !/\.(example|sample|template)$/.test(e.name)) { yield [p, ".env"]; continue; }
        const ext = path.extname(e.name).toLowerCase();
        if (!SOURCE_EXT.has(ext) || e.name.endsWith(".min.js") || /^(package-lock|pnpm-lock|yarn\.lock|composer\.lock)/.test(e.name)) continue;
        try { if (fs.statSync(p).size <= MAX_BYTES) yield [p, ext]; } catch { /* skip */ }
      }
    }
  }
}

/** Fast line lookup: precomputed newline offsets + binary search. */
function lineIndex(text) {
  const nl = [];
  for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1)) nl.push(i);
  return idx => { let lo = 0, hi = nl.length; while (lo < hi) { const m = (lo + hi) >> 1; if (nl[m] < idx) lo = m + 1; else hi = m; } return lo + 1; };
}

/** Extract opening tags of a given (case-sensitive) name, aware of JSX braces and quotes. */
function* tags(text, name) {
  const re = new RegExp(`<${name}(?=[\\s/>])`, "g");
  let m;
  while ((m = re.exec(text))) {
    let i = m.index + name.length + 1, depth = 0, q = null;
    for (; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === q && text[i - 1] !== "\\") q = null; continue; }
      if (c === '"' || c === "'" || c === "`") { q = c; continue; }
      if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth <= 0) break;
    }
    yield { index: m.index, tag: text.slice(m.index, i + 1) };
    re.lastIndex = i;
  }
}
const hasAttr = (tag, attr) => new RegExp(`[\\s{]${attr}(\\s*=|[\\s/>])`, "i").test(tag);
const stripComments = t => t.replace(/<!--[\s\S]*?-->/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:"'`])\/\/[^\n]*/g, "$1");

export function scan(rootIn) {
  const root = path.resolve(rootIn);
  const hits = {};
  const L = { lang: [], rtl: [], alt: [], labels: [], clickable: [], outline: [], autoplay: [], prechecked: [], secrets: [], publicKeys: [], env: [], marketing: [] };
  const trackerGated = {};
  const pagesFound = new Set();
  const linkedPages = new Set();
  let cmp = false, files = 0, store = false;

  const push = (arr, item) => { if (arr.length < 500) arr.push(item); };

  for (const [p, ext] of walk(root)) {
    const rel = path.relative(root, p).split(path.sep).join("/");
    if (SELF_REPORT.test(rel)) continue;
    files++;
    if (ext === ".env") { L.env.push(rel); continue; }

    // Legal page detection by route/file name
    const segs = rel.replace(/\.[^./]+$/, "").split("/");
    const base = segs[segs.length - 1];
    const pageSeg = PAGE_FILE.test(base) && segs.length > 1 ? segs[segs.length - 2].replace(/^\(|\)$/g, "") : base;
    const isRoute = MARKUP_EXT.has(ext) || ext === ".md" || PAGE_FILE.test(base) || /(^|\/)(pages|routes|content)\//.test(rel);
    if (PAGE_EXT.has(ext) && isRoute) for (const [n, re] of Object.entries(LEGAL_PAGES)) if (re.test(pageSeg) || re.test(base)) pagesFound.add(n);
    if (/cart|checkout|stripe|paypal|shopify|woocommerce|\bproducts?\b|עגלה|תשלום/i.test(rel)) store = true;

    let raw;
    try { raw = fs.readFileSync(p, "utf8"); } catch { continue; }
    const text = ext === ".json" || ext === ".md" ? raw : stripComments(raw);
    const lineOf = lineIndex(text);
    const at = idx => `${rel}:${lineOf(idx)}`;
    const add = (key, idx) => { const a = (hits[key] ??= []); if (a.filter(x => x.startsWith(rel + ":")).length < MAX_HITS_PER_FILE) a.push(at(idx)); };

    if (ext !== ".md") {
      if (CMP_LOADED.test(text)) cmp = true;
      if (/stripe|paypal|checkout|addToCart|cart/i.test(text)) store = store || MARKUP_EXT.has(ext);
      for (const [name, re] of Object.entries(TRACKERS)) {
        const m = re.exec(text);
        if (!m) continue;
        add("tracker:" + name, m.index);
        const near = text.slice(Math.max(0, m.index - 600), m.index + 200);
        const gated = GATE_NEAR.test(near);
        trackerGated[name] = trackerGated[name] === undefined ? gated : trackerGated[name] && gated;
      }
      for (const [name, re] of Object.entries(EMBEDS)) { const m = re.exec(text); if (m) add("embed:" + name, m.index); }
      for (const [k, re] of Object.entries(PATTERNS)) { const m = re.exec(text); if (m) add(k, m.index); }
      const s = SECRET.exec(text); if (s) push(L.secrets, at(s.index));
      const pk = PUBLIC_KEY.exec(text); if (pk) push(L.publicKeys, at(pk.index));
      for (const m of text.matchAll(/href=\{?["'`]\/([a-z֐-׿\-_]+)\/?["'`]/gi))
        for (const [n, re] of Object.entries(LEGAL_PAGES)) if (re.test(m[1])) linkedPages.add(n);
    }

    if (MARKUP_EXT.has(ext) || [".js", ".ts", ".md"].includes(ext)) {
      const noAttrs = text.replace(/\b(placeholder|alt|aria-label|title|name|id|className|class)\s*=\s*("[^"]*"|'[^']*'|\{[^}]*\})/g, "");
      const m = FAKE.exec(noAttrs); if (m) add("fake", text.indexOf(m[0]) >= 0 ? text.indexOf(m[0]) : 0);
    }

    if (MARKUP_EXT.has(ext)) {
      for (const { tag } of tags(text, "html")) {
        if (!/\slang\s*=/.test(tag)) push(L.lang, rel);
        if (/[֐-׿؀-ۿ]{4,}/.test(text) && !/\sdir\s*=/.test(tag)) push(L.rtl, rel);
      }
      for (const { index, tag } of tags(text, "img")) if (!hasAttr(tag, "alt") && !/\{\s*\.\.\./.test(tag)) push(L.alt, at(index));
      for (const { index, tag } of tags(text, "Image")) if (/from\s+['"]next\/image['"]/.test(text) && !hasAttr(tag, "alt") && !/\{\s*\.\.\./.test(tag)) push(L.alt, at(index));

      const inputs = [...tags(text, "input")].filter(({ tag }) => !/type\s*=\s*["'{]?\s*["']?(hidden|submit|button|reset|image)/i.test(tag));
      const unlabeled = inputs.filter(({ tag }) => !/aria-label(ledby)?\s*=/i.test(tag) && !/\{\s*\.\.\./.test(tag));
      const labels = [...tags(text, "label")].length;
      if (unlabeled.length > labels) push(L.labels, `${rel} (${inputs.length} native <input>, ${labels} <label>, ${inputs.length - unlabeled.length} aria-label)`);
      for (const { index, tag } of inputs) {
        if (!/type\s*=\s*["']?checkbox/i.test(tag)) continue;
        if (/\sdefaultChecked(\s|=|\/|>)|\schecked\s*=\s*(\{\s*true\s*\}|["']checked["']|["']true["'])|\schecked(?=[\s/>])/i.test(tag)) push(L.prechecked, at(index));
      }
      for (const t of ["div", "span", "li", "img", "td", "section", "p"]) for (const { index, tag } of tags(text, t)) {
        if (/\son[cC]lick\s*=/.test(tag) && !/\srole\s*=|tabIndex|tabindex|onKeyDown|onkeydown|onKeyUp/.test(tag)) push(L.clickable, at(index));
      }
      for (const t of ["video", "audio"]) for (const { index, tag } of tags(text, t)) if (/\sautoplay|\sautoPlay/i.test(tag) && !/\smuted/i.test(tag)) push(L.autoplay, at(index));
      if (/<form\b|onSubmit|type=["']email/.test(text) && MARKETING.test(text) && !/privacy|פרטיות/i.test(text)) push(L.marketing, rel);
      for (const m of text.matchAll(/(^|[\s"'`])(focus:)?outline-none(?=[\s"'`])/g)) {
        const cls = text.slice(Math.max(0, m.index - 300), m.index + 300);
        if (!/focus-visible:(ring|outline)|focus:ring|focus:outline-(?!none)|focus-visible:shadow|focus:shadow/.test(cls)) push(L.outline, at(m.index));
      }
    }
    if (ext === ".css" || ext === ".scss" || MARKUP_EXT.has(ext)) {
      for (const m of text.matchAll(/outline\s*:\s*(none|0)\b/gi)) {
        const seg = text.slice(Math.max(0, m.index - 200), m.index + 200);
        if (!/focus-visible|box-shadow/.test(seg)) push(L.outline, at(m.index));
      }
    }
  }

  const F = [];
  const add = (severity, area, title, detail, locations = []) => F.push({ severity, area, title, detail, locations: locations.slice(0, 15) });
  const pick = prefix => Object.fromEntries(Object.entries(hits).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]));
  const trackers = pick("tracker:"), embeds = pick("embed:");
  const fmt = (o, flag) => Object.entries(o).map(([k, v]) => `${k}${flag ? (trackerGated[k] ? " [gating evidence nearby]" : " [NO gating evidence]") : ""}: ${v.slice(0, 3).join(", ")}`);
  const ungated = Object.keys(trackers).filter(k => !trackerGated[k]);

  if (ungated.length && !cmp)
    add("critical", "Privacy / wiretap", "Tracking scripts with no consent gating found",
      "These appear to load for every visitor: the primary trigger for US CIPA/wiretap pixel suits and EU/UK/Israeli consent complaints. Gate them behind consent (references/privacy-and-consent.md).", fmt(trackers, true));
  else if (ungated.length)
    add("high", "Privacy / wiretap", "A consent platform is loaded, but some trackers show no gating evidence",
      "A CMP only helps if each tag is blocked until consent (CMP blocking mode, text/plain tags, or consent conditions). Verify with the DevTools test in references/lawsuit-vectors.md.", fmt(trackers, true));
  else if (Object.keys(trackers).length)
    add("medium", "Privacy / wiretap", "Trackers appear gated: verify at runtime",
      "Static gating evidence was found next to every tracker. Confirm with the DevTools test: no choice → zero vendor requests; Reject → still zero.", fmt(trackers, true));
  const replay = Object.keys(trackers).filter(k => k.includes("session replay"));
  if (replay.length) add("high", "Privacy / wiretap", "Session replay tool in use",
    "The most-sued tracking category. Opt-in only, mask all inputs, exclude checkout/account pages, disclose in the policy.", replay);
  if (Object.keys(embeds).length) add("medium", "Privacy", "Third-party embeds",
    "Embeds set cookies and send IPs on load. Use click-to-load placeholders unless already gated.", fmt(embeds));
  if (hits.fonts) add("medium", "Privacy", "Fonts loaded from a third-party CDN",
    "Sends every visitor's IP to the provider (a Munich court awarded damages over Google Fonts in 2022). Self-host the fonts.", hits.fonts);
  if (hits.overlay) add("high", "Accessibility", "Accessibility overlay/widget detected",
    "Overlays don't make a site compliant and don't stop suits; sites with widgets are sued regularly, and the FTC fined accessiBe $1M (2025). Fix the markup.", hits.overlay);
  if (L.lang.length) add("high", "Accessibility", "<html> without a lang attribute", "WCAG 3.1.1. Set lang (and dir=\"rtl\" for Hebrew/Arabic).", L.lang);
  if (L.rtl.length) add("medium", "Accessibility", "Hebrew/Arabic content but <html> has no dir", "Set dir=\"rtl\" on the root element (or confirm it's set in a layout).", L.rtl);
  if (L.alt.length) add("high", "Accessibility", `${L.alt.length >= 500 ? "500+" : L.alt.length} image(s) without alt`, "WCAG 1.1.1, the most-cited issue in ADA complaints. Meaningful alt, or alt=\"\" if decorative.", L.alt);
  if (L.labels.length) add("high", "Accessibility", "Native inputs that may lack labels",
    "WCAG 1.3.1/4.1.2. Placeholders are not labels. (Design-system <Input>/<Label> components aren't counted; check them by hand.)", L.labels);
  if (L.clickable.length) add("medium", "Accessibility", "Click handlers on non-interactive elements", "Not keyboard accessible. Use <button> or <a href>.", L.clickable);
  if (L.outline.length) add("medium", "Accessibility", "Focus outline removed without a visible replacement", "WCAG 2.4.7. Provide a visible :focus-visible style (e.g. focus-visible:ring-2).", L.outline);
  if (L.autoplay.length) add("medium", "Accessibility", "Autoplaying media with sound", "WCAG 1.4.2. Mute or remove autoplay; give pause controls.", L.autoplay);
  if (L.prechecked.length) add("high", "Consent / Spam", "Pre-checked checkbox(es)",
    "If any covers marketing, terms or consent, that consent is invalid (GDPR, Israeli PPA opinion, Spam Law s.30A). Untick.", L.prechecked);
  if (L.marketing.length) add("high", "Spam / Privacy", "Signup/newsletter form with no privacy notice in the same file",
    "Add a notice at collection + separate unticked marketing opt-in + consent log (Israel up to NIS 1,000 per message; TCPA/CAN-SPAM; Washington CEMA for subject lines).", L.marketing);
  if (hits.placeholder) add("high", "IP / content", "Placeholder or random-stock image services in code", "Replace with licensed assets; record licenses in CREDITS.md.", hits.placeholder);
  if (hits.fake) add("high", "Consumer protection", "Possible fake testimonials or dummy content",
    "Fake reviews breach the FTC reviews rule, EU Omnibus, UK DMCC and Israeli consumer law. Remove or replace with real ones.", hits.fake);
  if (hits.claims) add("high", "Consumer protection", "Compliance or security claims in copy", "\"ADA compliant\", \"100% secure\" and similar create liability. Describe what was done instead.", hits.claims);
  if (hits.urgency) add("medium", "Consumer protection", "Urgency or scarcity copy", "Must reflect real stock or deadlines; fake timers are deceptive. Same for email subject lines.", hits.urgency);
  if (L.secrets.length) add("critical", "Security", "Possible secret keys in source", "Leaked keys → breach → lawsuits. Move to server-side env vars and rotate them.", L.secrets);
  if (L.publicKeys.length) add("info", "Security", "Public client API keys (Google/Firebase style)",
    "These are public by design. Make sure they are restricted (HTTP referrers / API restrictions) and that Firebase security rules are not in test mode.", L.publicKeys);
  if (L.env.length) add("high", "Security", ".env file(s) in the project", "Make sure they are git-ignored and never deployed.", L.env);

  const required = Object.keys(LEGAL_PAGES).filter(n => store || !n.startsWith("Refund"));
  const missing = required.filter(n => !pagesFound.has(n));
  if (files && missing.length) add("high", "Legal pages", "Legal pages not found as routes/files",
    `Not found: ${missing.map(n => n + (linkedPages.has(n) ? " (linked, but no page file: CMS?)" : "")).join(", ")}. Each must exist and be linked from the footer on every page. A Cookie page can be replaced by a cookie section in the privacy policy plus a "Cookie settings" link.`, missing);

  const order = { critical: 0, high: 1, medium: 2, info: 3 };
  F.sort((a, b) => order[a.severity] - order[b.severity]);
  return { root, filesScanned: files, consentPlatformDetected: cmp, trackers, trackerGated, embeds, legalPagesFound: [...pagesFound], findings: F };
}

export function toMarkdown(r) {
  const out = ["# Legal-risk scan (automated first pass)", "",
    `Files scanned: ${r.filesScanned}  `, `Consent platform loaded: ${r.consentPlatformDetected ? "yes" : "no"}  `,
    `Legal pages found: ${r.legalPagesFound.join(", ") || "none"}`, "",
    "> Static pattern matching only. It misses runtime-injected scripts, CMS content and server-side tracking, and can flag false positives. Confirm each item in context, then run the DevTools and keyboard tests. Not legal advice.", ""];
  if (!r.findings.length) out.push("No pattern-level findings. That does not mean the site is compliant: run the manual checks.");
  r.findings.forEach((f, i) => {
    out.push(`## ${i + 1}. [${f.severity.toUpperCase()}] ${f.title}`, `*Area:* ${f.area}  `, f.detail);
    if (f.locations.length) out.push("", ...f.locations.map(l => `- \`${l}\``));
    out.push("");
  });
  return out.join("\n");
}

function main(argv) {
  const usage = "Usage: node audit-site.mjs <project_root> [--out <file>] [--json] [--fail-on critical|high|medium]";
  let root, out, json = false, failOn = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") { out = argv[++i]; if (!out || out.startsWith("--")) { console.error("--out needs a file path\n" + usage); return 2; } }
    else if (a === "--json") json = true;
    else if (a === "--fail-on") { failOn = argv[++i]; if (!["critical", "high", "medium"].includes(failOn)) { console.error("--fail-on must be critical, high or medium\n" + usage); return 2; } }
    else if (a === "-h" || a === "--help") { console.log(usage); return 0; }
    else if (!a.startsWith("--") && !root) root = a;
    else { console.error(`Unknown argument: ${a}\n${usage}`); return 2; }
  }
  if (!root || !fs.existsSync(root) || !fs.statSync(root).isDirectory()) { console.error(usage); return 2; }
  const r = scan(root);
  const text = json ? JSON.stringify(r, null, 2) : toMarkdown(r);
  if (out) {
    const abs = path.resolve(out);
    if (abs.startsWith(path.resolve(root) + path.sep) && !/[\\/]\.legal-shield[\\/]/.test(abs))
      console.error("Warning: the report is inside the project. Keep it out of deployed folders (it lists file locations); .legal-shield/ is skipped by the scanner.");
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, text, "utf8");
    console.log(`Report written to ${abs} (${r.findings.length} findings)`);
  } else console.log(text);
  if (failOn) {
    const rank = { critical: 0, high: 1, medium: 2, info: 3 };
    if (r.findings.some(f => rank[f.severity] <= rank[failOn])) return 1;
  }
  return 0;
}

let isMain = false;
try { isMain = !!process.argv[1] && fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(fileURLToPath(import.meta.url)); } catch { isMain = false; }
if (isMain) process.exitCode = main(process.argv.slice(2));
