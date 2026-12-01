# Privacy and consent that actually works

The single most common technical failure behind privacy suits: **the banner exists, but the scripts load anyway.** Build consent as a gate in front of the network request, then prove it with DevTools.

## 1. Classify every script and storage item

| Category | Examples | Needs consent? |
|---|---|---|
| Strictly necessary | session/auth cookie, cart, CSRF, load balancer, the consent record itself, security/fraud checks | No (disclose them) |
| Functional / preferences | language, theme, remembered settings stored first-party | Usually no if first-party and requested by the user; EU-strict: disclose |
| Analytics | GA4, Plausible, Matomo, PostHog, Vercel Analytics | **Yes** in EU (most states) and Israel if identifying; **UK**: exempt only if solely aggregate stats used by the operator. Cookieless, self-hosted, IP-truncated analytics (e.g. self-hosted Matomo in cookieless mode, Plausible) lowers risk but still disclose it |
| Marketing / ads | Meta Pixel, TikTok, Google Ads, LinkedIn, Pinterest, Taboola, affiliate trackers | **Yes**, everywhere as a policy. US wiretap exposure + "sale/share" under state laws |
| Session replay / heatmaps | Hotjar, Microsoft Clarity, FullStory, LogRocket | **Yes**. Top CIPA target. Mask all inputs by default |
| Third-party embeds | YouTube, Vimeo, Google Maps, X/Instagram/TikTok embeds, Calendly, Disqus | **Yes** (they set cookies and send data on load). Use click-to-load placeholders. YouTube: `youtube-nocookie.com` still needs consent in strict reading |
| Chat widgets | Intercom, Drift, Crisp, Tawk, WhatsApp widget | Load on click/consent. Chat transcripts sent to vendors are a wiretap theory in the US: disclose in the widget ("Chats are recorded and processed by [vendor]") |
| Fonts / CDNs | Google Fonts, Adobe Fonts, font CDNs | Self-host fonts. Avoid sending IPs to third parties for no reason |

## 2. The gate (framework-agnostic pattern)

1. Ship non-essential scripts **inert**: `<script type="text/plain" data-consent="analytics" data-src="…">`, or don't render the component at all until consent.
2. A small consent module stores the choice (first-party cookie or localStorage) with: categories, timestamp, policy version, banner text version. Optionally also log server-side (anonymized ID) for proof.
3. On consent for a category, activate the matching scripts (swap type / inject script / mount component). On withdrawal, stop them and delete their cookies where possible, and reload if needed.
4. Google tags: use **Consent Mode v2** with defaults `denied` (`ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`) set *before* gtag loads. Note: Consent Mode "advanced" still sends cookieless pings before consent, so in strict setups load gtag only after consent ("basic" mode).
5. Meta Pixel: don't load `fbevents.js` before consent; `fbq('consent','revoke')` is not enough if the script already loaded and fired PageView.
6. Server-side tracking (Conversions API, server GTM) must respect the same consent flags. Moving tracking server-side doesn't remove the consent requirement.
7. Embeds: render a placeholder with the vendor name, a one-line notice, and a "Load video / map" button. Clicking loads that embed (and optionally offers "always allow").

### Banner UX rules
- First layer: short explanation, **Accept all**, **Reject all** (same size, same style weight, same layer), **Customize**.
- No pre-ticked categories. No "legitimate interest" toggles hidden on a second screen for ad tracking.
- Closing the banner (X) = reject non-essential (or keep asking), never accept.
- Don't block the whole site behind the banner (cookie walls are unlawful in many EU states). A non-blocking bottom/corner banner is safest; it must not hide the focused element.
- Persistent "Cookie settings" link in the footer to change or withdraw consent at any time.
- Re-ask when vendors/purposes change materially, or after a reasonable period (e.g. 6–12 months). Don't re-ask on every visit after a reject.
- Language of the site; RTL for Hebrew.
- Accessible (see `accessibility.md`).

### Global Privacy Control (GPC)
- Read `navigator.globalPrivacyControl === true` (and the `Sec-GPC: 1` header server-side).
- If set: treat as opt-out of sale/share/targeted advertising (suppress marketing pixels and ad personalization). For California users, show that the signal was honored (e.g. "Your opt-out preference signal was honored").
- Implementing it globally is simpler and safe.

### Using the bundled gate
`assets/consent-gate.js` must load **first in `<head>`**, before any Google tag: it creates `dataLayer`/`gtag` and sets Consent Mode v2 defaults to denied at load. Gated scripts keep their order (external ones finish loading before the next one runs). On withdrawal it deletes known vendor cookies and reloads. For proof of consent, log each choice server-side through `onChange` (who, when, which categories, policy version). In React/Next, don't let it rewrite framework-owned nodes: render vendor components conditionally on `ConsentGate.get()` (recipe in the file header).

### Geo-variants
One strict flow worldwide is simplest and safest. If the business insists on lighter US behavior (opt-out model), geo-target by IP: EU/UK/IL and unknown get opt-in; US gets notice + "Do Not Sell or Share" + GPC. Even then, gate session replay and chat recording behind consent everywhere (wiretap risk is opt-in-shaped).

## 3. Notice at the point of collection

Beside every form that collects personal data, a 1–2 line notice:

> We use your details to [purpose]. [Required fields are marked.] See our [Privacy Policy] for how we handle and protect your data and your rights.

Add specifics when relevant: who receives it ("processed by [Stripe] for payment"), whether it's used for marketing (only with separate opt-in), and for Israel, whether providing the data is a legal obligation or voluntary and what happens if not provided.

Sensitive data (health, biometrics, sexual life, political/religious beliefs, criminal records, precise location, ID numbers, financial data, children's data): explicit notice in the flow (not buried in the policy), explicit opt-in where required, and **escalate**.

## 4. Data minimization (the cheapest risk reduction)

- Ask only for fields you use. Phone number "required" on a newsletter form is a finding.
- Don't store full card data; use the payment provider's hosted fields/checkout (keeps you out of most PCI scope).
- Mask inputs in session replay; never send form contents, emails, or search terms in URLs or to analytics (pixels often scrape URL query strings and page titles).
- Don't put personal data in URLs, `dataLayer` events, or page titles.
- Set retention: delete inactive accounts, old leads, logs on a schedule. Document it in the policy.

## 5. Data subject rights flows

Build once, satisfies GDPR, UK GDPR, Israeli law, and US state laws:
- A request channel: form or email listed in the policy (state laws often require two methods for some businesses, including a toll-free number for CCPA unless online-only with a direct consumer relationship).
- In-account: download my data, delete my account (Apple and Google app stores also require in-app deletion for apps with accounts).
- Verify identity proportionately; respond within the legal deadlines (GDPR 1 month; CCPA 45 days; Israel: access request within 21–30 days per regulations, **verify**).
- "Do Not Sell or Share My Personal Information" link (California and similar) if the site uses ad pixels or sells/shares data.
- UK: complaint channel to the business (DUA Act 2025).

## 6. Vendors and transfers

- List every vendor that receives personal data (processors/sub-processors) in the policy by category or name.
- Sign their DPA (usually click-through in the vendor dashboard). Tell the user which dashboards to visit; you can't do this for them.
- EU/UK data to the US: vendor certified under the EU-US Data Privacy Framework (and UK extension), or SCCs in the DPA.
- AI APIs: if user content is sent to an LLM provider, disclose it, use a provider/plan that doesn't train on the data, and avoid sending sensitive data.

## 7. Security baseline (breach = lawsuit)

- HTTPS everywhere, HSTS; secure, HttpOnly, SameSite cookies for sessions.
- Passwords hashed with Argon2id/bcrypt; rate limiting and lockout; MFA option for admins.
- Use the framework's auth or a reputable provider rather than hand-rolled auth.
- Parameterized queries / ORM; output encoding; CSP; dependency updates (`npm audit`, Dependabot).
- Secrets in environment variables, never in the repo or client bundle. Check for committed `.env` files and API keys in frontend code.
- Least-privilege DB/service accounts; database rules (Supabase RLS, Firebase rules) actually enabled. AI-generated apps frequently ship with RLS off or Firebase in test mode: check explicitly.
- Backups; logging without personal data in logs.
- A breach response note: who to call, 72-hour EU/UK regulator notice, Israeli Authority notice for "severe security incidents" under the Data Security Regulations, US state notices.
