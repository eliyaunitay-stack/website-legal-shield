# Website Legal Shield

An agent skill that hardens AI-built websites against the lawsuits and regulator complaints that hit sites right after launch: tracking without consent, inaccessible UI, spam signups, missing or false policies, dark patterns, unlicensed assets.

AI coding agents (Claude Code, Codex, Antigravity, Cursor…) build good-looking sites fast, and almost always ship them with a Meta Pixel firing before consent, images without alt text, a pre-ticked newsletter box and a copy-pasted privacy policy. Plaintiff firms scan for exactly those things by the thousand. This skill teaches the agent to think like that plaintiff, find every cheap target, and fix it in code so it fits the site's own design.

**Covers:** global baseline · Israel (Amendment 13, IS 5568 accessibility, Spam Law s.30A, Consumer Protection s.14C) · USA (ADA, CIPA/wiretap pixel suits, CCPA + state privacy laws, GPC, COPPA, CAN-SPAM, TCPA, auto-renewal, FTC reviews rule) · EU (GDPR, ePrivacy cookies, European Accessibility Act, consumer rights, DSA, AI Act transparency) · UK (UK GDPR, PECR as amended by the DUA Act 2025, DMCC Act).

> **Honest limits.** No site is 100% lawsuit-proof, and this is not legal advice. The skill removes the high-volume, easy-win claims and tells you when something needs a real lawyer. Laws were checked as of December 2026.

## What's inside

```
website-legal-shield/
├── SKILL.md                         # Persona, workflow, non-negotiable rules
├── references/
│   ├── lawsuit-vectors.md           # The plaintiff's playbook, ranked by real claim volume
│   ├── jurisdictions.md             # Which law applies + per-market requirements
│   ├── accessibility.md             # WCAG 2.2 AA in code, accessibility statement
│   ├── privacy-and-consent.md       # Consent gating that works, GPC, rights, security
│   ├── commerce-and-marketing.md    # Pricing, checkout, cancellation, spam, reviews
│   ├── content-and-ip.md            # Asset licenses, AI content, trademarks, UGC
│   ├── legal-pages.md               # How to write each legal page from real data
│   └── cross-examination.md         # Attack your own fixes as opposing counsel, then the client closing
├── scripts/
│   └── audit-site.mjs               # Static scanner (Node 18+, no dependencies)
└── assets/
    ├── consent-gate.js              # Dependency-free consent gate (HE/EN, GPC, Consent Mode v2)
    └── consent-gate.css             # Neutral styles to restyle with the site's tokens
```

## Install

**Claude Code**: copy the folder into your skills directory:

```bash
git clone https://github.com/eliyaunitay-stack/website-legal-shield ~/.claude/skills/website-legal-shield
```

(or into `.claude/skills/` inside a project to scope it to that project).

**Codex, Antigravity and other agents that support the Agent Skills (`SKILL.md`) format**: clone it into that agent's skills directory. For agents without skills support, add a line to `AGENTS.md` / `GEMINI.md`: *"Before launching or finishing any website, follow `path/to/website-legal-shield/SKILL.md`."*

## Use

Just build or finish a site; the skill triggers on launch/compliance/privacy/accessibility topics. Or ask directly:

> "Make this site legally safe to launch in Israel and the US."

Run the scanner on its own:

```bash
node scripts/audit-site.mjs ./my-site --out legal-audit.md
```

## בעברית

סקיל לסוכני קוד שמגן על אתרים שנבנו עם AI מפני התביעות הנפוצות ביותר אחרי עלייה לאוויר: תביעות נגישות (תקן 5568), חוק הספאם, תיקון 13 לחוק הגנת הפרטיות, עוגיות ופיקסלים בלי הסכמה, הגנת הצרכן במכירה מרחוק, תמונות ופונטים בלי רישיון, וגם ADA, ‏GDPR ו־CCPA לאתרים שמוכרים לחו"ל. הסוכן חושב כמו עורך הדין של התובע, מוצא כל נקודת תורפה ומתקן אותה בקוד בעיצוב של האתר עצמו. הסקיל לא מבטיח 100% ואינו ייעוץ משפטי: הוא סוגר את התביעות הזולות והנפוצות ואומר מתי צריך עורך דין אמיתי.

## License

MIT
