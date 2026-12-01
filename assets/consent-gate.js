/*!
 * consent-gate.js: minimal, dependency-free consent gate (website-legal-shield skill)
 * MIT License.
 *
 * This is a reference implementation of the *logic*. Restyle the banner markup and CSS with
 * the host site's own design system; do not ship the default look unchanged.
 *
 * How it works
 *  1. Mark every non-essential script inert:
 *       <script type="text/plain" data-consent="analytics" data-src="https://..."></script>
 *       <script type="text/plain" data-consent="marketing">/* inline pixel code *\/</script>
 *  2. Mark third-party embeds as click-to-load:
 *       <div data-consent-embed="marketing" data-src="https://www.youtube-nocookie.com/embed/ID"
 *            data-title="Video title" data-vendor="YouTube"></div>
 *  3. Include this file (it is itself essential) and call:
 *       ConsentGate.init({ policyVersion: "2026-12-01", privacyUrl: "/privacy", lang: "he" })
 *  4. Footer link that reopens settings:
 *       <button type="button" data-consent-open>Cookie settings</button>
 *
 * Behavior
 *  - Nothing in a category runs until that category is granted.
 *  - Reject all = same layer, same size as Accept all.
 *  - Closing via Esc = reject (no implied consent).
 *  - navigator.globalPrivacyControl === true → "marketing" is forced off.
 *  - Choice stored in a first-party cookie with timestamp + policy version; re-asks on version change.
 *  - Google Consent Mode v2 defaults are set to denied and updated on choice, if gtag exists.
 */
(function (w, d) {
  "use strict";
  var COOKIE = "consent_v1";
  var CATS = ["analytics", "marketing"];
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
  var opts = {}, t, state = null, lastFocus = null;

  function readCookie() {
    var m = d.cookie.match(new RegExp("(?:^|; )" + COOKIE + "=([^;]*)"));
    if (!m) return null;
    try { return JSON.parse(decodeURIComponent(m[1])); } catch (e) { return null; }
  }
  function writeCookie(s) {
    var v = encodeURIComponent(JSON.stringify(s));
    d.cookie = COOKIE + "=" + v + "; Max-Age=" + 60 * 60 * 24 * 180 + "; Path=/; SameSite=Lax" + (location.protocol === "https:" ? "; Secure" : "");
  }
  function gpc() { return w.navigator && w.navigator.globalPrivacyControl === true; }

  function gtagConsent(mode, s) {
    if (typeof w.gtag !== "function") return;
    w.gtag("consent", mode, {
      analytics_storage: s.analytics ? "granted" : "denied",
      ad_storage: s.marketing ? "granted" : "denied",
      ad_user_data: s.marketing ? "granted" : "denied",
      ad_personalization: s.marketing ? "granted" : "denied"
    });
  }

  function activate(s) {
    CATS.forEach(function (c) {
      if (!s[c]) return;
      d.querySelectorAll('script[type="text/plain"][data-consent="' + c + '"]').forEach(function (old) {
        var n = d.createElement("script");
        for (var i = 0; i < old.attributes.length; i++) {
          var a = old.attributes[i];
          if (a.name !== "type" && a.name !== "data-src" && a.name !== "data-consent") n.setAttribute(a.name, a.value);
        }
        if (old.dataset.src) n.src = old.dataset.src; else n.text = old.text;
        old.parentNode.replaceChild(n, old);
      });
      d.querySelectorAll('[data-consent-embed="' + c + '"]').forEach(loadEmbed);
    });
  }

  function loadEmbed(el) {
    if (el.dataset.loaded) return;
    var f = d.createElement("iframe");
    f.src = el.dataset.src;
    f.title = el.dataset.title || el.dataset.vendor || "Embedded content";
    f.loading = "lazy";
    f.allowFullscreen = true;
    f.style.cssText = "width:100%;height:100%;border:0";
    el.innerHTML = "";
    el.appendChild(f);
    el.dataset.loaded = "1";
  }

  function placeholders() {
    d.querySelectorAll("[data-consent-embed]").forEach(function (el) {
      if (el.dataset.loaded || el.querySelector("[data-embed-load]")) return;
      var v = el.dataset.vendor || "a third party";
      var p = d.createElement("div");
      p.className = "cg-embed";
      var note = d.createElement("p");
      note.textContent = t.embedNote.replace("{v}", v);
      var b = d.createElement("button");
      b.type = "button";
      b.setAttribute("data-embed-load", "");
      b.textContent = t.load + (el.dataset.title ? ": " + el.dataset.title : "");
      b.addEventListener("click", function () { loadEmbed(el); });
      p.appendChild(note); p.appendChild(b); el.appendChild(p);
    });
  }

  function save(s) {
    if (gpc()) s.marketing = false;
    state = { analytics: !!s.analytics, marketing: !!s.marketing, ts: new Date().toISOString(), v: opts.policyVersion, gpc: gpc() };
    writeCookie(state);
    gtagConsent("update", state);
    activate(state);
    close();
    if (typeof opts.onChange === "function") opts.onChange(state);
    // A category that was granted and is now withdrawn may already be running: reload to stop it.
    if (s._withdrew) location.reload();
  }

  function el(tag, attrs, text) {
    var e = d.createElement(tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text) e.textContent = text;
    return e;
  }

  function open(showDetails) {
    close();
    lastFocus = d.activeElement;
    var prev = state || {};
    var box = el("section", { id: "cg-banner", role: "dialog", "aria-modal": "false", "aria-labelledby": "cg-title", dir: opts.lang === "he" ? "rtl" : "ltr", lang: opts.lang });
    box.appendChild(el("h2", { id: "cg-title" }, t.title));
    var p = el("p", {}, t.body + " ");
    var a = el("a", { href: opts.privacyUrl }, t.policy);
    p.appendChild(a);
    box.appendChild(p);
    if (gpc()) box.appendChild(el("p", { role: "status" }, t.gpc));

    var details = el("fieldset", { id: "cg-details" });
    if (!showDetails) details.hidden = true;
    details.appendChild(el("legend", {}, t.customize));
    var ess = el("label", {});
    var ei = el("input", { type: "checkbox", checked: "", disabled: "" });
    ess.appendChild(ei); ess.appendChild(d.createTextNode(" " + t.essential));
    details.appendChild(ess);
    var boxes = {};
    CATS.forEach(function (c) {
      var l = el("label", {});
      var i = el("input", { type: "checkbox", name: c });
      if (prev[c]) i.checked = true;            // never pre-ticked on first visit
      if (c === "marketing" && gpc()) { i.checked = false; i.disabled = true; }
      boxes[c] = i;
      l.appendChild(i); l.appendChild(d.createTextNode(" " + t[c]));
      details.appendChild(l);
    });
    box.appendChild(details);

    var row = el("div", { class: "cg-actions" });
    var rej = el("button", { type: "button", class: "cg-btn" }, t.reject);
    var acc = el("button", { type: "button", class: "cg-btn" }, t.accept);
    var cus = el("button", { type: "button", class: "cg-link", "aria-expanded": String(!!showDetails), "aria-controls": "cg-details" }, showDetails ? t.save : t.customize);
    rej.addEventListener("click", function () { save({ analytics: false, marketing: false, _withdrew: prev.analytics || prev.marketing }); });
    acc.addEventListener("click", function () { save({ analytics: true, marketing: true }); });
    cus.addEventListener("click", function () {
      if (details.hidden) { details.hidden = false; cus.textContent = t.save; cus.setAttribute("aria-expanded", "true"); boxes.analytics.focus(); return; }
      var s = { analytics: boxes.analytics.checked, marketing: boxes.marketing.checked };
      s._withdrew = (prev.analytics && !s.analytics) || (prev.marketing && !s.marketing);
      save(s);
    });
    row.appendChild(rej); row.appendChild(acc); row.appendChild(cus);
    box.appendChild(row);
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && !state) save({ analytics: false, marketing: false }); else if (e.key === "Escape") close(); });
    d.body.appendChild(box);
    (showDetails ? boxes.analytics : rej).focus();
  }

  function close() {
    var b = d.getElementById("cg-banner");
    if (b) { b.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  }

  w.ConsentGate = {
    init: function (o) {
      opts = Object.assign({ policyVersion: "1", privacyUrl: "/privacy", lang: d.documentElement.lang || "en" }, o || {});
      opts.lang = opts.lang.slice(0, 2);
      t = Object.assign({}, T.en, T[opts.lang] || {}, opts.strings || {});
      gtagConsent("default", { analytics: false, marketing: false });
      state = readCookie();
      if (state && state.v !== opts.policyVersion) state = null;
      if (state && gpc() && state.marketing) { state.marketing = false; writeCookie(state); }
      placeholders();
      if (state) { gtagConsent("update", state); activate(state); } else open(false);
      d.addEventListener("click", function (e) {
        if (e.target.closest && e.target.closest("[data-consent-open]")) { e.preventDefault(); open(true); }
      });
    },
    open: function () { open(true); },
    get: function () { return state; }
  };
})(window, document);
