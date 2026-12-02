# Website Legal Shield

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Claude Code plugin](https://img.shields.io/badge/Claude%20Code-plugin-d97757.svg)](#install)
[![Agent Skills](https://img.shields.io/badge/Agent%20Skills-SKILL.md-555.svg)](https://agentskills.io)
[![Release](https://img.shields.io/github/v/release/eliyaunitay-stack/website-legal-shield)](https://github.com/eliyaunitay-stack/website-legal-shield/releases)

<p align="center">
  <img src="docs/demo.svg" width="900" alt="Demo: an AI agent is asked to make a site safe to launch. Lawsuit exposure climbs into the red as it finds five triggers (Meta Pixel before consent, images without alt text, a pre-ticked newsletter box, no privacy policy or accessibility statement, fake urgency), then drops to low as it closes each one and reports Ready to launch.">
</p>

**For anyone launching a website built with an AI coding agent:** a Claude Code skill (also works in Codex, Cursor and 30+ agents) that finds and fixes the things plaintiff firms scan for, before you go live.

## Install

**Claude Code** (plugin):

```bash
claude plugin marketplace add eliyaunitay-stack/website-legal-shield
claude plugin install website-legal-shield@legal-shield
```

**Any agent** (Codex, Cursor, Antigravity, Gemini CLI, Copilot and 30+ more) with the GitHub CLI:

```bash
gh skill install eliyaunitay-stack/website-legal-shield website-legal-shield
```

or with the `skills` CLI:

```bash
npx skills add eliyaunitay-stack/website-legal-shield
```

**Manual:** copy `skills/website-legal-shield/` into your agent's skills folder: `~/.claude/skills/` (Claude Code), `~/.agents/skills/` or `.agents/skills/` (Codex), `.agents/skills/` in the workspace (Antigravity). For agents without skills support, add to `AGENTS.md` / `GEMINI.md`: *"Before launching any website, follow `path/to/website-legal-shield/SKILL.md`."*

## Why

AI agents build good-looking sites fast, and almost always ship them with a Meta Pixel firing before consent, images without alt text, a pre-ticked newsletter box and a privacy policy that describes some other company. Those are cheap, automatable claims, and they're filed by the thousand. This skill teaches the agent to think like the plaintiff, close every cheap target in code, in the site's own design, then attack its own work before calling it done.

> **Not legal advice, no guarantees.** No site is lawsuit-proof. This removes the high-volume, easy-win claims and tells you plainly when you need a real lawyer. Laws checked as of December 2026.

## Use

Ask:

> "Make this site legally safe to launch in Israel and the US."

When the skill comes up while you're just building ("make me a landing page"), it does a quick pass: follows the rules in what it writes, scans once, and reports the top risks. The full pass runs when you ask for it:

1. Recon (scanner + reading the code)
2. Which laws apply
3. The plaintiff's playbook
4. Fixes in code
5. Honest legal pages
6. Cross-examination: it switches sides, drafts the demand letter against its own work, and fixes what stands
7. A short closing with a verdict and the decisions that are yours

Run the scanner alone (Node 18+, no dependencies):

```bash
node skills/website-legal-shield/scripts/audit-site.mjs ./my-site
node skills/website-legal-shield/scripts/audit-site.mjs ./my-site --fail-on critical   # CI gate
```

## Covers

| | |
|---|---|
| **Israel** | Privacy Amendment 13 (incl. compensation without proof of damage), IS 5568 accessibility, Spam Law s.30A, distance sales s.14C (homepage cancellation link, the chat 4-month trap) |
| **USA** | ADA + California Unruh, CIPA/wiretap pixel suits, CCPA + ~20 state privacy laws, GPC, COPPA, CAN-SPAM + Washington CEMA subject-line suits, TCPA, auto-renewal, FTC reviews rule |
| **EU** | GDPR, ePrivacy cookies, European Accessibility Act, consumer rights incl. the withdrawal button, DSA, AI Act transparency |
| **UK** | UK GDPR + DUA Act 2025, PECR analytics exemption, DMCC Act, Online Safety Act |

## What's inside

```
skills/website-legal-shield/
├── SKILL.md                       # Persona, scope gate, 7-step workflow, non-negotiable rules
├── references/                    # Loaded only when needed
│   ├── lawsuit-vectors.md         # The plaintiff's playbook, ranked
│   ├── jurisdictions.md           # Which law applies + per-market requirements
│   ├── accessibility.md           # WCAG 2.2 AA in code, accessibility statement
│   ├── privacy-and-consent.md     # Consent gating that works, GPC, rights, security
│   ├── commerce-and-marketing.md  # Pricing, checkout, cancellation, email/SMS, reviews
│   ├── content-and-ip.md          # Asset licenses, AI content, trademarks, UGC
│   ├── legal-pages.md             # Writing each legal page from real data
│   └── cross-examination.md       # Attack your own work, then brief the client
├── scripts/audit-site.mjs         # Static scanner
└── assets/consent-gate.{js,css}   # Dependency-free consent gate (HE/EN, GPC, Consent Mode v2)
```

## בעברית

סקיל לסוכני קוד שמגן על אתרים שנבנו עם AI מפני התביעות הנפוצות ביותר אחרי עלייה לאוויר: תביעות נגישות (תקן 5568), חוק הספאם, תיקון 13 לחוק הגנת הפרטיות (כולל פיצוי בלי הוכחת נזק), עוגיות ופיקסלים בלי הסכמה, מכירה מרחוק (קישור ביטול בדף הבית), תמונות ופונטים בלי רישיון, וגם ADA, ‏GDPR ו־CCPA לאתרים שמוכרים לחו"ל. הסוכן חושב כמו עורך הדין של התובע, מתקן בקוד בעיצוב של האתר, תוקף את העבודה של עצמו ומסכם לך בשפה פשוטה מה סגור, מה פתוח ומה ההחלטות שלך. זה לא ייעוץ משפטי ואין הבטחה של 100%.

## License

MIT. Provided as is, without warranty. Not legal advice.

---

If this saved you from a lawsuit, a ⭐ helps others find it.
