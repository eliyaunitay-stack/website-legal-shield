# Writing the legal pages

Principles:
- **Written from the inventory**, never from a generic template. Every vendor, purpose and data type named must be real; every real one must be named.
- Plain language, short sections, headings, a table of contents for long pages. Layered: a short summary at the top, details below.
- In the site's language(s). If the site is bilingual, both versions, and state which governs.
- Effective date + version number at the top. Keep old versions (a `/legal/archive` page or the repo history) and log which version each user accepted.
- Use `[PLACEHOLDER]` for unknown facts and list them for the user. Never invent names, addresses, registration numbers, DPOs, dates of audits, or certifications.
- Styled with the site's design system, same layout as content pages. Readable line length, real headings (accessibility applies here too).
- Linked from the footer on every page, and at each point of collection or acceptance.

---

## Privacy Policy: required sections

1. **Who we are**: controller legal name, address, contact email; privacy officer/DPO if any; EU/UK representative if required.
2. **What we collect**, by source: provided by you (forms, account, orders), collected automatically (cookies, device, logs), from third parties (payment, social login).
3. **Why and on what basis**: purpose → data → legal basis (EU/UK: contract, consent, legitimate interests [state which], legal obligation) → retention period. A table works best.
4. **Cookies and tracking**: summary + link to the cookie policy/settings.
5. **Who we share it with**: processors by category with named key vendors (hosting, payments, email, analytics, ads, support, AI providers); whether data is "sold" or "shared" for cross-context behavioral advertising (US definitions); legal disclosures; business transfers.
6. **International transfers**: where data goes and the safeguard (adequacy, DPF, SCCs).
7. **Retention**: concrete periods or criteria per category.
8. **Your rights**: by market: access, correction, deletion, portability, objection, restriction, withdraw consent, opt out of sale/sharing/targeted ads, non-discrimination (CA), appeal (CO, VA, CT, etc.), complaint to the regulator (name them: Israeli Privacy Protection Authority, the relevant EU DPA, ICO, California AG/CPPA). How to exercise: methods and response times; authorized agents (CA).
9. **Notice at collection specifics (Israel s.11)**: whether there's a legal obligation to provide the data, purpose, recipients and purposes of transfer.
10. **Marketing**: how consent is collected and how to unsubscribe.
11. **Children**: whether the site is for children; if not, "not directed to children under [13/16]" and what happens if data is discovered.
12. **Security**: general measures (don't overpromise: avoid "100% secure").
13. **Do Not Track / GPC**: how the site responds (CalOPPA requires a DNT statement; say GPC is honored if it is).
14. **California-specific section** if CCPA applies: categories collected in the last 12 months (using the statutory categories), sources, purposes, categories disclosed, sold/shared, sensitive PI use, retention, "Notice of Financial Incentive" if loyalty/discount programs trade on data.
15. **Changes to this policy**: how users are notified.
16. **Contact**.

## Cookie Policy
Table of every cookie/storage item and third-party script: name, provider, purpose, category, duration, first/third party. Instructions to change consent (link that reopens the banner). Generate the table from the actual inventory (DevTools → Application → Cookies after accepting all), not from memory.

## Terms of Service / Terms of Use
- Parties and acceptance mechanism (clickwrap; versioning).
- Eligibility (age), account rules, security of credentials.
- The service/product description, availability, changes.
- Orders, pricing, payment, delivery, cancellation & refunds (or link to the refund policy), subscriptions/auto-renewal terms if any.
- Acceptable use and content rules; user content license; takedown/repeat-infringer policy.
- IP of the site.
- Disclaimers and limitation of liability, **subject to mandatory consumer law** (state that consumer statutory rights are not limited: required in the EU/UK, and unfair-terms law in Israel, the Standard Contracts Law, voids overreaching clauses).
- Indemnity (B2B mainly).
- Termination.
- Governing law and jurisdiction. Consumers in the EU keep the protection of their home law and courts; don't pretend otherwise. Arbitration / class-action waivers are a US B2C strategy with real enforceability issues and mass-arbitration risk: **escalate**, don't add by default.
- Changes to terms, notice, contact.
- For AI features: outputs may be inaccurate; no professional advice; user responsibility.

## Refund / Returns / Shipping Policy (stores)
Per `commerce-and-marketing.md`: cancellation window and how to cancel (all channels, including the online link/button), fees, exceptions, refund method and timing, who pays return shipping, damaged/wrong items, warranty, delivery times and areas, customs/duties for international orders.

## Accessibility Statement
Per `accessibility.md`.

## Imprint / Legal notice (EU-facing businesses, mandatory in Germany/Austria)
Legal name, legal form, representative, address, email, phone, register court + number, VAT ID, supervisory authority/professional rules where applicable. **Do not add a link to the EU ODR platform**: Regulation (EU) 2024/3228 repealed it and the platform closed on 20 July 2025; remove existing ODR links. Keep any national ADR-body information that national law still requires.

## Do Not Sell or Share / Your Privacy Choices page (US, if applicable)
Explains the opt-out, a toggle or form that actually works (and suppresses pixels for that user), GPC notice. Footer link text: "Do Not Sell or Share My Personal Information" or "Your Privacy Choices" with the CPPA's toggle icon.

---

## Hebrew terminology (for Israeli sites)
- Privacy Policy: מדיניות פרטיות
- Terms of Use: תקנון / תנאי שימוש
- Cookie Policy: מדיניות עוגיות
- Accessibility Statement: הצהרת נגישות
- Accessibility coordinator: רכז/ת נגישות
- Refund & cancellation policy: מדיניות ביטולים והחזרות
- Advertisement label (Spam Law): פרסומת
- Database owner/controller: בעל השליטה במאגר
- Data subject's right of access: זכות עיון

Use gender-neutral or both forms where natural. Write clear modern Hebrew, not legalese translated from English.
