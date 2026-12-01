#!/usr/bin/env node
/**
 * Static legal-risk scanner for website source code (website-legal-shield skill).
 *
 * A first pass: greps source files for patterns that commonly lead to lawsuits or
 * regulator complaints (trackers, missing legal pages, accessibility red flags,
 * risky assets, leaked keys). It cannot prove compliance; confirm every finding in context.
 *
 * Usage:  node audit-site.mjs <project_root> [--out report.md] [--json]
 * No dependencies. Node 18+.
 */
import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set(["node_modules", ".git", ".next", ".nuxt", ".svelte-kit", "dist", "build", "out",
  ".output", ".vercel", ".netlify", "coverage", "vendor", ".venv", "venv", "__pycache__", ".turbo", ".cache"]);
const SOURCE_EXT = new Set([".html", ".htm", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte", ".astro", ".php",
  ".erb", ".ejs", ".hbs", ".liquid", ".njk", ".twig", ".md", ".mdx", ".py", ".rb", ".css", ".scss", ".json", ".mjs", ".cjs"]);
const MARKUP_EXT = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro", ".php", ".erb", ".ejs",
  ".hbs", ".liquid", ".njk", ".twig", ".mdx"]);
const MAX_BYTES = 2_000_000;

const TRACKERS = {
  "Google Analytics / gtag": /googletagmanager\.com\/gtag|gtag\(\s*['"]config|google-analytics\.com|\bga\(\s*['"]create/i,
  "Google Tag Manager": /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/,
  "Meta Pixel": /connect\.facebook\.net\/[^"']*fbevents\.js|\bfbq\(/i,
  "TikTok Pixel": /analytics\.tiktok\.com|\bttq\.(load|page|track)/i,
  "LinkedIn Insight": /snap\.licdn\.com|_linkedin_partner_id/i,
  "X/Twitter pixel": /static\.ads-twitter\.com|\btwq\(/i,
  "Pinterest tag": /s\.pinimg\.com\/ct\/core\.js|\bpintrk\(/i,
  "Snap pixel": /sc-static\.net\/scevent|\bsnaptr\(/i,
  "Hotjar (session replay)": /static\.hotjar\.com|\bhj\(\s*['"]/i,
  "Microsoft Clarity (session replay)": /clarity\.ms\/tag|\bclarity\(\s*['"]/i,
  "FullStory (session replay)": /fullstory\.com|\bFS\.identify/i,
  "LogRocket (session replay)": /logrocket/i,
  "Mixpanel": /mixpanel\.init|cdn\.mxpnl\.com/i,
  "Segment": /cdn\.segment\.com|analytics\.load\(/i,
  "PostHog": /posthog\.init|posthog-js/i,
  "Amplitude": /amplitude\.init|@amplitude\//i,
  "Intercom (chat)": /widget\.intercom\.io|Intercom\(\s*['"]boot/i,
  "Crisp (chat)": /client\.crisp\.chat/i,
  "Tawk.to (chat)": /embed\.tawk\.to/i,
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
const CONSENT_TOOLS = /cookiebot|onetrust|usercentrics|iubenda|termly|complianz|klaro|cookieyes|osano|didomi|axeptio|tarteaucitron|vanilla-cookieconsent|consentmanager|ConsentGate|data-consent=|gtag\(\s*['"]consent/i;
const PATTERNS = {
  overlay: /accessibe|acsbapp\.com|userway\.org|equalweb|audioeye|maxaccess|enable\.co\.il|nagishli|accessibility-?widget/i,
  fonts: /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net/i,
  placeholder: /picsum\.photos|placehold\.co|placeholder\.com|via\.placeholder|source\.unsplash\.com|loremflickr|placekitten|dummyimage\.com|randomuser\.me/i,
  claims: /\b(ada|gdpr|hipaa|wcag)[ -]?(compliant|certified)|fully (accessible|compliant)|100% (secure|safe|compliant)|נגיש לחלוטין/i,
  urgency: /only \d+ left|hurry|ends in \d|countdown|limited time only|נותרו רק|מבצע מסתיים/i,
};
const FAKE = /lorem ipsum|john doe|jane doe|jane smith|john smith|\bacme\b/i;
const PRECHECKED = /<input[^>]*type=["']checkbox["'][^>]*(\bchecked\b|defaultChecked)/gi;
const SECRET = /(sk_live_[0-9a-zA-Z]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_\-]{35}|xox[baprs]-[0-9A-Za-z\-]{10,}|ghp_[0-9A-Za-z]{30,}|-----BEGIN (RSA |EC )?PRIVATE KEY-----|SUPABASE_SERVICE_ROLE|service_role["']?\s*[:=])/;
const MARKETING = /newsletter|subscribe|ניוזלטר|דיוור|הרשמה לעדכונים|promotional/i;
const LEGAL_PAGES = {
  "Privacy policy": /privacy|פרטיות|datenschutz|confidentialit/i,
  "Terms": /\bterms|\btos\b|תקנון|תנאי[- ]שימוש|conditions|agb/i,
  "Accessibility statement": /accessibility|נגישות|barrierefrei|accessibilit/i,
  "Cookie policy / settings": /cookie|עוגיות/i,
  "Refund / returns policy": /refund|return|cancel|ביטול|החזר/i,
};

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
        if (!SOURCE_EXT.has(ext) || e.name.endsWith(".min.js") || e.name === "package-lock.json") continue;
        try { if (fs.statSync(p).size <= MAX_BYTES) yield [p, ext]; } catch { /* skip */ }
      }
    }
  }
}

const lineOf = (text, idx) => text.slice(0, idx).split("\n").length;

export function scan(rootIn) {
  const root = path.resolve(rootIn);
  const hits = {};
  const addHit = (key, rel, text, idx) => (hits[key] ??= []).push(`${rel}:${lineOf(text, idx)}`);
  const L = { lang: [], rtl: [], alt: [], labels: [], clickable: [], outline: [], autoplay: [], prechecked: [], secrets: [], env: [], marketing: [] };
  const allPaths = [];
  let consent = false, files = 0, sawHtmlRoot = false;

  for (const [p, ext] of walk(root)) {
    files++;
    const rel = path.relative(root, p).split(path.sep).join("/");
    allPaths.push(rel.toLowerCase());
    if (ext === ".env") { L.env.push(rel); continue; }
    let text;
    try { text = fs.readFileSync(p, "utf8"); } catch { continue; }
    const isSelf = /audit-site\.mjs$|consent-gate\.js$/.test(rel);
    if (isSelf) continue;

    for (const [name, re] of Object.entries(TRACKERS)) { const m = re.exec(text); if (m) addHit("tracker:" + name, rel, text, m.index); }
    for (const [name, re] of Object.entries(EMBEDS)) { const m = re.exec(text); if (m) addHit("embed:" + name, rel, text, m.index); }
    if (CONSENT_TOOLS.test(text)) consent = true;
    for (const [k, re] of Object.entries(PATTERNS)) { const m = re.exec(text); if (m) addHit(k, rel, text, m.index); }
    if (MARKUP_EXT.has(ext) || [".js", ".ts", ".md"].includes(ext)) { const m = FAKE.exec(text); if (m) addHit("fake", rel, text, m.index); }
    if (ext !== ".md") { const m = SECRET.exec(text); if (m) L.secrets.push(`${rel}:${lineOf(text, m.index)}`); }

    if (MARKUP_EXT.has(ext)) {
      const low = text.toLowerCase();
      if (/<html\b/i.test(text)) {
        sawHtmlRoot = true;
        if (!/<html\b[^>]*\blang\s*=/i.test(text)) L.lang.push(rel);
        if (/[֐-׿؀-ۿ]{4,}/.test(text) && !/\bdir\s*=\s*["']rtl/i.test(text)) L.rtl.push(rel);
      }
      for (const m of text.matchAll(/<img\b(?![^>]*\balt\s*=)[^>]*>/gi)) L.alt.push(`${rel}:${lineOf(text, m.index)}`);
      for (const m of text.matchAll(/<Image\b(?![^>]*\balt\s*=)[^>]*\/?>/g)) L.alt.push(`${rel}:${lineOf(text, m.index)}`);
      const inputs = [...text.matchAll(/<input\b[^>]*>/gi)].map(m => m[0])
        .filter(i => !/type\s*=\s*["'](hidden|submit|button|reset|image)/i.test(i));
      const labels = (text.match(/<label\b/gi) || []).length;
      const aria = inputs.filter(i => /aria-label(ledby)?\s*=/i.test(i)).length;
      if (inputs.length && labels + aria < inputs.length) L.labels.push(`${rel} (${inputs.length} inputs, ${labels} <label>, ${aria} aria-label)`);
      for (const m of text.matchAll(/<(div|span|li|img)\b[^>]*\bon[cC]lick\s*=/g)) {
        const seg = text.slice(m.index, m.index + 300);
        if (!/role\s*=|tabIndex|tabindex|onKeyDown|onkeydown/.test(seg)) L.clickable.push(`${rel}:${lineOf(text, m.index)}`);
      }
      for (const m of text.matchAll(/<(video|audio)\b[^>]*\bautoplay/gi)) {
        if (!/muted/i.test(text.slice(m.index, m.index + 300))) L.autoplay.push(`${rel}:${lineOf(text, m.index)}`);
      }
      for (const m of text.matchAll(PRECHECKED)) L.prechecked.push(`${rel}:${lineOf(text, m.index)}`);
      if (/<form\b|onSubmit|type=["']email/.test(text) && MARKETING.test(text) && !/privacy|פרטיות/i.test(low)) L.marketing.push(rel);
    }
    if (ext === ".css" || ext === ".scss" || MARKUP_EXT.has(ext)) {
      for (const m of text.matchAll(/outline\s*:\s*(none|0)\b/gi)) {
        const seg = text.slice(Math.max(0, m.index - 200), m.index + 200);
        if (!/focus-visible|box-shadow/.test(seg)) L.outline.push(`${rel}:${lineOf(text, m.index)}`);
      }
    }
  }

  const F = [];
  const add = (severity, area, title, detail, locations = []) => F.push({ severity, area, title, detail, locations: locations.slice(0, 15) });
  const pick = prefix => Object.fromEntries(Object.entries(hits).filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k.slice(prefix.length), v]));
  const trackers = pick("tracker:"), embeds = pick("embed:");
  const fmt = o => Object.entries(o).map(([k, v]) => `${k}: ${v.slice(0, 3).join(", ")}`);

  if (Object.keys(trackers).length && !consent)
    add("critical", "Privacy / wiretap", "Tracking scripts with no consent mechanism detected",
      "These load for every visitor: the primary trigger for US CIPA/wiretap pixel suits and EU/UK/Israeli consent complaints. Gate them behind consent (references/privacy-and-consent.md).", fmt(trackers));
  else if (Object.keys(trackers).length)
    add("high", "Privacy / wiretap", "Tracking scripts next to a consent tool: verify they are really blocked",
      "Do the DevTools test (references/lawsuit-vectors.md): no choice → zero vendor requests; click Reject → still zero.", fmt(trackers));
  const replay = Object.keys(trackers).filter(k => k.includes("session replay"));
  if (replay.length) add("high", "Privacy / wiretap", "Session replay tool in use",
    "The most-sued tracking category. Opt-in only, mask all inputs, exclude checkout/account pages, disclose in the policy.", replay);
  if (Object.keys(embeds).length) add("medium", "Privacy", "Third-party embeds load on page view",
    "Embeds set cookies and send IPs before consent. Use click-to-load placeholders.", fmt(embeds));
  if (hits.fonts) add("medium", "Privacy", "Fonts loaded from a third-party CDN",
    "Sends every visitor's IP to the provider (a German court awarded damages over Google Fonts, 2022). Self-host the fonts.", hits.fonts);
  if (hits.overlay) add("high", "Accessibility", "Accessibility overlay/widget detected",
    "Overlays don't make a site compliant or stop suits (~25% of 2026 US ADA web suits hit sites with a widget; FTC fined accessiBe $1M). Fix the markup.", hits.overlay);
  if (L.lang.length) add("high", "Accessibility", "<html> without a lang attribute", "WCAG 3.1.1. Set lang (and dir=\"rtl\" for Hebrew/Arabic).", L.lang);
  if (L.rtl.length) add("medium", "Accessibility", "Hebrew/Arabic text without dir=\"rtl\" in the same file", "Confirm the root/layout sets dir=\"rtl\".", L.rtl);
  if (L.alt.length) add("high", "Accessibility", `${L.alt.length} image(s) without alt`, "WCAG 1.1.1, the most-cited issue in ADA complaints. Meaningful alt, or alt=\"\" if decorative.", L.alt);
  if (L.labels.length) add("high", "Accessibility", "Form inputs that may lack labels", "WCAG 1.3.1/4.1.2. Placeholders are not labels.", L.labels);
  if (L.clickable.length) add("medium", "Accessibility", "Click handlers on non-interactive elements", "Not keyboard accessible. Use <button> or <a href>.", L.clickable);
  if (L.outline.length) add("medium", "Accessibility", "Focus outline removed", "WCAG 2.4.7. Provide a visible :focus-visible style.", L.outline);
  if (L.autoplay.length) add("medium", "Accessibility", "Autoplaying media with sound", "WCAG 1.4.2. Mute or remove autoplay; give pause controls.", L.autoplay);
  if (L.prechecked.length) add("high", "Consent / Spam", "Pre-checked checkbox(es)",
    "If any covers marketing, terms or consent, that consent is invalid (GDPR, Israeli PPA opinion, Spam Law s.30A). Untick.", L.prechecked);
  if (L.marketing.length) add("high", "Spam / Privacy", "Signup/newsletter form with no privacy notice nearby",
    "Add a notice at collection + separate unticked marketing opt-in + consent log (Israel up to NIS 1,000 per message; TCPA/CAN-SPAM).", L.marketing);
  if (hits.placeholder) add("high", "IP / content", "Placeholder or random-stock image services in code", "Replace with licensed assets; record licenses in CREDITS.md.", hits.placeholder);
  if (hits.fake) add("high", "Consumer protection", "Possible fake testimonials or dummy content",
    "Fake reviews breach the FTC reviews rule, EU Omnibus, UK DMCC and Israeli consumer law. Remove or replace with real ones.", hits.fake);
  if (hits.claims) add("high", "Consumer protection", "Compliance or security claims in copy", "\"ADA compliant\", \"100% secure\" and similar create liability. Describe what was done instead.", hits.claims);
  if (hits.urgency) add("medium", "Consumer protection", "Urgency or scarcity copy", "Must reflect real stock or deadlines; fake timers are deceptive.", hits.urgency);
  if (L.secrets.length) add("critical", "Security", "Possible secret keys in source", "Leaked keys → breach → lawsuits. Move to env vars and rotate.", L.secrets);
  if (L.env.length) add("high", "Security", ".env file(s) in the project", "Make sure they are git-ignored and never deployed.", L.env);

  const joined = allPaths.join("\n");
  const missing = Object.entries(LEGAL_PAGES).filter(([, re]) => !re.test(joined)).map(([n]) => n);
  const store = /cart|checkout|stripe|paypal|shopify|woocommerce|product|עגלה|תשלום/i.test(joined + "\n" + Object.keys(hits).join(" "));
  const miss = store ? missing : missing.filter(n => !n.startsWith("Refund"));
  if (files && miss.length) add("high", "Legal pages", "Legal pages not found by file or route name",
    `Not found: ${miss.join(", ")}. They may live in a CMS or under other names; verify. Each must be linked from the footer on every page.`, miss);

  const order = { critical: 0, high: 1, medium: 2, info: 3 };
  F.sort((a, b) => order[a.severity] - order[b.severity]);
  return { root, filesScanned: files, consentToolDetected: consent, trackers, embeds, findings: F };
}

export function toMarkdown(r) {
  const out = ["# Legal-risk scan (automated first pass)", "",
    `Files scanned: ${r.filesScanned}  `, `Consent tool detected: ${r.consentToolDetected ? "yes" : "no"}`, "",
    "> Static pattern matching only. It misses runtime-injected scripts, CMS content and server-side tracking, and can flag false positives. Confirm each item in context, then run the DevTools and keyboard tests.", ""];
  if (!r.findings.length) out.push("No pattern-level findings. That does not mean the site is compliant: run the manual checks.");
  r.findings.forEach((f, i) => {
    out.push(`## ${i + 1}. [${f.severity.toUpperCase()}] ${f.title}`, `*Area:* ${f.area}  `, f.detail);
    if (f.locations.length) out.push("", ...f.locations.map(l => `- \`${l}\``));
    out.push("");
  });
  return out.join("\n");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (isMain) {
  const args = process.argv.slice(2);
  const root = args.find(a => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--out");
  const outIdx = args.indexOf("--out");
  if (!root || !fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    console.error("Usage: node audit-site.mjs <project_root> [--out report.md] [--json]");
    process.exit(2);
  }
  const r = scan(root);
  const text = args.includes("--json") ? JSON.stringify(r, null, 2) : toMarkdown(r);
  if (outIdx > -1 && args[outIdx + 1]) {
    fs.writeFileSync(args[outIdx + 1], text, "utf8");
    console.log(`Report written to ${args[outIdx + 1]} (${r.findings.length} findings)`);
  } else console.log(text);
}
