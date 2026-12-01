/*!
 * consent-gate.js: minimal, dependency-free consent gate (website-legal-shield skill)
 * MIT License. Not legal advice.
 *
 * This is a reference implementation of the *logic*. Restyle the banner with the host site's
 * own design system (see consent-gate.css); do not ship the default look unchanged.
 *
 * SETUP (plain HTML / server-rendered sites)
 *  1. Load this file FIRST in <head>, before any Google tag or other gated script:
 *       <script src="/consent-gate.js"></script>
 *       <script>ConsentGate.init({ policyVersion: "2026-12-01", privacyUrl: "/privacy", lang: "he" })</script>
 *     Loading it first lets it set Google Consent Mode v2 defaults (all "denied") before gtag runs.
 *  2. Mark every non-essential script inert. Order is preserved, external scripts finish
 *     loading before the next gated script runs:
 *       <script type="text/plain" data-consent="analytics" data-src="https://www.googletagmanager.com/gtag/js?id=G-XXX"></script>
 *       <script type="text/plain" data-consent="analytics">gtag('js', new Date()); gtag('config', 'G-XXX');</script>
 *       <script type="text/plain" data-consent="marketing" data-type="module" data-src="/pixel.js"></script>
 *  3. Third-party embeds become click-to-load placeholders (give the container a size,
 *     e.g. style="aspect-ratio:16/9"):
 *       <div data-consent-embed="marketing" data-src="https://www.youtube-nocookie.com/embed/ID"
 *            data-title="Video title" data-vendor="YouTube" style="aspect-ratio:16/9"></div>
 *  4. Footer link that reopens settings:
 *       <button type="button" data-consent-open>Cookie settings</button>
 *
 * SPA (React / Next / Vue / Svelte)
 *  Don't let this script replace nodes your framework owns. Instead, render vendor components
 *  conditionally on the stored choice:
 *     const [c, setC] = useState(() => window.ConsentGate?.get());
 *     useEffect(() => ConsentGate.init({ ..., onChange: setC }), []);
 *     {c?.analytics && <GoogleAnalytics gaId="G-XXX" />}
 *  For content rendered later that does use the data-attributes above, call ConsentGate.scan(root).
 *
 * BEHAVIOR
 *  - Nothing in a category runs until that category is granted.
 *  - Reject all is on the same layer and has the same style as Accept all.
 *  - Esc on first visit = reject (closing never means consent).
 *  - GPC (navigator.globalPrivacyControl === true) forces "marketing" off and disables its toggle.
 *    Deliberate, conservative choice: under CCPA-style laws GPC is a valid opt-out of sale/sharing.
 *  - Withdrawal deletes known vendor cookies (GA, Google Ads, Meta, TikTok, Hotjar, Clarity,
 *    LinkedIn, Pinterest, Microsoft Ads) and reloads so running scripts stop.
 *  - Choice stored in a first-party cookie (categories, timestamp, policy version, GPC).
 *    For proof of consent (GDPR Art. 7(1)), also log it server-side via onChange:
 *       onChange: s => navigator.sendBeacon("/api/consent-log", JSON.stringify(s))
 */
(function (w, d) {
  "use strict";
  if (w.ConsentGate) return;

  var COOKIE = "consent_v1";
  var CATS = ["analytics", "marketing"];
  var RTL = { he: 1, ar: 1, fa: 1, ur: 1, yi: 1 };
  var VENDOR_COOKIES = /^(_ga|_gid|_gat|_gcl|_fbp|_fbc|_ttp|_tt_|_hj|_clck|_clsk|_uet|li_|lidc|bcookie|_pin|_pinterest|MUID|IDE|test_cookie)/;
  var T = {
    en: {
      title: "Your privacy choices",
      body: "We use essential cookies to run this site. With your permission we'd also use analytics and marketing cookies. You can change your choice at any time.",
      accept: "Accept all", reject: "Reject all", customize: "Customize", save: "Save choices",
      analytics: "Analytics: helps us understand how the site is used",
      marketing: "Marketing: personalized ads and measuring campaigns",
      essential: "Essential: always on, needed for the site to work",
      policy: "Privacy policy", gpc: "Your browser's Global Privacy Control signal was honored: marketing is off.",
      load: "Load", embedNote: "This content is provided by {v}, which may set cookies and collect data."
    },
    he: {
      title: "הבחירות שלך לגבי פרטיות",
      body: "אנחנו משתמשים בעוגיות הכרחיות להפעלת האתר. בהסכמתך נשתמש גם בעוגיות לניתוח שימוש ולשיווק. אפשר לשנות את הבחירה בכל עת.",
      accept: "אישור הכול", reject: "דחיית הכול", customize: "התאמה אישית", save: "שמירת הבחירות",
      analytics: "ניתוח שימוש: עוזר לנו להבין איך משתמשים באתר",
      marketing: "שיווק: פרסומות מותאמות ומדידת קמפיינים",
      essential: "הכרחיות: תמיד פעילות, נדרשות לפעולת האתר",
      policy: "מדיניות פרטיות", gpc: "אות Global Privacy Control מהדפדפן שלך כובד: עוגיות שיווק כבויות.",
      load: "טעינה", embedNote: "התוכן מסופק על ידי {v}, שעשוי להציב עוגיות ולאסוף מידע."
    }
  };
  var opts = {}, t = T.en, uiLang = "en", state = null, lastFocus = null, inited = false;

  // ---------- storage ----------
  function readCookie() {
    var m = d.cookie.match(new RegExp("(?:^|; )" + COOKIE + "=([^;]*)"));
    if (!m) return null;
    try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; }
  }
  function writeCookie(s) {
    d.cookie = COOKIE + "=" + encodeURIComponent(JSON.stringify(s)) + "; Max-Age=" + 60 * 60 * 24 * 180 +
      "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
  }
  function deleteVendorCookies() {
    var host = location.hostname.split("."), domains = [""];
    for (var i = 0; i < host.length - 1; i++) domains.push("; Domain=." + host.slice(i).join("."));
    d.cookie.split("; ").forEach(function (c) {
      var name = c.split("=")[0];
      if (!VENDOR_COOKIES.test(name)) return;
      domains.forEach(function (dom) { d.cookie = name + "=; Max-Age=0; Path=/" + dom; });
    });
  }
  function gpc() { return w.navigator && w.navigator.globalPrivacyControl === true; }
  function safeUrl(u) {
    if (!u) return null;
    try {
      var url = new URL(u, location.href);
      return url.protocol === "https:" || url.origin === location.origin ? url.href : null;
    } catch (e) { return null; }
  }

  // ---------- Google Consent Mode v2: defaults set at load, before any gtag ----------
  w.dataLayer = w.dataLayer || [];
  if (typeof w.gtag !== "function") w.gtag = function () { w.dataLayer.push(arguments); };
  function consentPayload(s) {
    return {
      analytics_storage: s.analytics ? "granted" : "denied",
      ad_storage: s.marketing ? "granted" : "denied",
      ad_user_data: s.marketing ? "granted" : "denied",
      ad_personalization: s.marketing ? "granted" : "denied"
    };
  }
  var dflt = consentPayload({});
  dflt.wait_for_update = 500;
  w.gtag("consent", "default", dflt);
  state = readCookie();
  if (state && gpc() && state.marketing) { state.marketing = false; writeCookie(state); }
  if (state) w.gtag("consent", "update", consentPayload(state));

  // ---------- activation ----------
  function activate(s, root) {
    root = root || d;
    var queue = [];
    root.querySelectorAll('script[type="text/plain"][data-consent]').forEach(function (old) {
      if (s[old.getAttribute("data-consent")]) queue.push(old);
    });
    runQueue(queue, 0);
    CATS.forEach(function (c) {
      if (s[c]) root.querySelectorAll('[data-consent-embed="' + c + '"]').forEach(loadEmbed);
    });
  }
  function runQueue(q, i) {
    if (i >= q.length) return;
    var old = q[i];
    if (!old.parentNode) return runQueue(q, i + 1);
    var n = d.createElement("script");
    for (var k = 0; k < old.attributes.length; k++) {
      var a = old.attributes[k];
      if (["type", "data-src", "data-consent", "data-type"].indexOf(a.name) === -1) n.setAttribute(a.name, a.value);
    }
    if (old.getAttribute("data-type")) n.type = old.getAttribute("data-type");
    var src = old.getAttribute("data-src");
    if (src) {
      n.async = false;
      n.onload = n.onerror = function () { runQueue(q, i + 1); };
      n.src = src;
      old.parentNode.replaceChild(n, old);
    } else {
      n.text = old.text;
      old.parentNode.replaceChild(n, old);
      runQueue(q, i + 1);
    }
  }

  function loadEmbed(el) {
    if (el.getAttribute("data-loaded")) return;
    var src = safeUrl(el.getAttribute("data-src"));
    if (!src) return;
    var h = el.offsetHeight;
    var f = d.createElement("iframe");
    f.src = src;
    f.title = el.getAttribute("data-title") || el.getAttribute("data-vendor") || "Embedded content";
    f.loading = "lazy";
    f.allowFullscreen = true;
    f.style.cssText = "display:block;width:100%;height:" + (h ? h + "px" : "100%") + ";border:0";
    el.textContent = "";
    el.appendChild(f);
    el.setAttribute("data-loaded", "1");
  }

  function placeholders(root) {
    (root || d).querySelectorAll("[data-consent-embed]").forEach(function (el) {
      if (el.getAttribute("data-loaded") || el.querySelector("[data-embed-load]")) return;
      var v = el.getAttribute("data-vendor") || "a third party";
      var p = d.createElement("div");
      p.className = "cg-embed";
      var note = d.createElement("p");
      note.textContent = t.embedNote.replace("{v}", v);
      var b = d.createElement("button");
      b.type = "button";
      b.setAttribute("data-embed-load", "");
      b.textContent = t.load + (el.getAttribute("data-title") ? ": " + el.getAttribute("data-title") : "");
      b.addEventListener("click", function () { loadEmbed(el); });
      p.appendChild(note); p.appendChild(b); el.appendChild(p);
    });
  }

  // ---------- choice ----------
  function save(s, prev) {
    if (gpc()) s.marketing = false;
    var withdrew = prev && ((prev.analytics && !s.analytics) || (prev.marketing && !s.marketing));
    state = { analytics: !!s.analytics, marketing: !!s.marketing, ts: new Date().toISOString(), v: opts.policyVersion, gpc: gpc() };
    writeCookie(state);
    w.gtag("consent", "update", consentPayload(state));
    close();
    if (typeof opts.onChange === "function") { try { opts.onChange(state); } catch (e) { /* host bug */ } }
    if (withdrew) { deleteVendorCookies(); location.reload(); return; }
    activate(state);
  }

  // ---------- UI ----------
  function el(tag, attrs, text) {
    var e = d.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }

  function open(showDetails) {
    close();
    lastFocus = d.activeElement;
    var prev = state;
    var box = el("section", { id: "cg-banner", role: "region", "aria-labelledby": "cg-title", lang: uiLang, dir: RTL[uiLang] ? "rtl" : "ltr" });
    box.appendChild(el("h2", { id: "cg-title" }, t.title));
    var p = el("p", {}, t.body + " ");
    var href = safeUrl(opts.privacyUrl);
    if (href) p.appendChild(el("a", { href: href }, t.policy));
    box.appendChild(p);
    if (gpc()) box.appendChild(el("p", { role: "status" }, t.gpc));

    var details = el("fieldset", { id: "cg-details" });
    if (!showDetails) details.hidden = true;
    details.appendChild(el("legend", {}, t.customize));
    var ess = el("label", {});
    ess.appendChild(el("input", { type: "checkbox", checked: "", disabled: "" }));
    ess.appendChild(d.createTextNode(" " + t.essential));
    details.appendChild(ess);
    var boxes = {};
    CATS.forEach(function (c) {
      var l = el("label", {});
      var i = el("input", { type: "checkbox", name: c });
      if (prev && prev[c]) i.checked = true; // never pre-ticked on a first visit
      if (c === "marketing" && gpc()) { i.checked = false; i.disabled = true; }
      boxes[c] = i;
      l.appendChild(i); l.appendChild(d.createTextNode(" " + t[c]));
      details.appendChild(l);
    });
    box.appendChild(details);

    var row = el("div", { class: "cg-actions" });
    var rej = el("button", { type: "button", class: "cg-btn" }, t.reject);
    var acc = el("button", { type: "button", class: "cg-btn" }, t.accept);
    var tog = el("button", { type: "button", class: "cg-link", "aria-expanded": String(!!showDetails), "aria-controls": "cg-details" }, t.customize);
    var sav = el("button", { type: "button", class: "cg-btn cg-save" }, t.save);
    if (!showDetails) sav.hidden = true; else tog.hidden = true;
    rej.addEventListener("click", function () { save({ analytics: false, marketing: false }, prev); });
    acc.addEventListener("click", function () { save({ analytics: true, marketing: true }, prev); });
    tog.addEventListener("click", function () {
      details.hidden = false; sav.hidden = false; tog.hidden = true;
      tog.setAttribute("aria-expanded", "true");
      boxes.analytics.focus();
    });
    sav.addEventListener("click", function () {
      save({ analytics: boxes.analytics.checked, marketing: boxes.marketing.checked }, prev);
    });
    row.appendChild(rej); row.appendChild(acc); row.appendChild(sav); row.appendChild(tog);
    box.appendChild(row);
    box.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!state) save({ analytics: false, marketing: false }, null); else close();
    });
    d.body.appendChild(box);
    (showDetails ? boxes.analytics : rej).focus();
  }

  function close() {
    var b = d.getElementById("cg-banner");
    if (!b) return;
    var hadFocus = b.contains(d.activeElement);
    b.parentNode.removeChild(b);
    if (hadFocus && lastFocus && lastFocus.focus && d.contains(lastFocus)) lastFocus.focus();
  }

  function domReady(fn) {
    if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", fn, { once: true });
    else fn();
  }

  w.ConsentGate = {
    init: function (o) {
      opts = Object.assign({ policyVersion: "1", privacyUrl: "/privacy" }, o || {});
      var lang = String(opts.lang || d.documentElement.getAttribute("lang") || "en").slice(0, 2).toLowerCase();
      uiLang = T[lang] || opts.strings ? lang : "en"; // never label English text as another language
      t = Object.assign({}, T.en, T[lang] || {}, opts.strings || {});
      if (state && state.v !== opts.policyVersion) { state = null; w.gtag("consent", "update", consentPayload({})); }
      if (inited) return;
      inited = true;
      domReady(function () {
        placeholders();
        if (state) activate(state); else open(false);
        d.addEventListener("click", function (e) {
          if (e.target.closest && e.target.closest("[data-consent-open]")) { e.preventDefault(); open(true); }
        });
      });
    },
    open: function () { domReady(function () { open(true); }); },
    get: function () { return state; },
    scan: function (root) { placeholders(root); if (state) activate(state, root); }
  };
})(window, document);
