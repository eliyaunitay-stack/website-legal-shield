# Which law applies

Law follows the users. Decide per market, then apply the **strictest common denominator** in the code (one consent flow, one accessibility standard) and add market-specific pieces only where they differ.

Checked as of December 2026. Items marked **verify** were reported by secondary sources only; confirm against the primary text before relying on exact numbers.

## Decision table

| If the site... | Treat as applying |
|---|---|
| Has users anywhere | Global baseline (below) |
| Targets or serves Israelis (Hebrew UI, ILS prices, Israeli business) | Israel |
| Has US users, sells to US consumers, or is a US business | USA (federal + California at minimum, since CA users are almost always present) |
| Offers goods/services to people in the EU/EEA, or monitors their behavior (analytics, ads) | EU (GDPR applies extraterritorially, Art. 3(2)) |
| Same for the UK | UK |
| Is unsure | Global baseline + EU-grade consent + WCAG 2.2 AA. This covers most of the world's strictest rules at once |

## Global baseline (apply to every site)

1. Accurate privacy policy + notice at every point of collection.
2. Consent before non-essential tracking, with an equally easy reject.
3. WCAG 2.2 Level AA as the build target (meets IS 5568 / WCAG 2.0 AA, ADA practice / WCAG 2.1 AA, and EN 301 549 / WCAG 2.2).
4. Accessibility statement + contact channel.
5. Terms of service accepted by clickwrap where there are accounts or purchases.
6. Clear business identity and contact details.
7. Total price up front; easy cancellation; clear refund policy.
8. Explicit, separate opt-in for marketing messages; one-click unsubscribe.
9. Licensed assets only.
10. HTTPS, secure auth, minimal data, documented retention.

---

## Israel

| Topic | Rule | Notes |
|---|---|---|
| Privacy | Protection of Privacy Law 5741-1981 as amended by **Amendment 13** (in force 14 Aug 2025) + Data Security Regulations 2017 | Notice at collection (s.11): purpose, whether providing data is mandatory, consequences of refusal, who receives it, controller identity and contact, rights of access/correction. Authority has administrative-fine powers. Fine levels: **verify** (secondary sources disagree). |
| Consent / cookies | No cookie-specific statute, but identifying cookies are personal data. Privacy Protection Authority consent opinion (Feb 2026): silence ≠ consent, pre-ticked ≠ consent, profiling not needed for the service needs a separate opt-in | An EU-grade consent banner satisfies it. Sensitive data needs prominent notice (pop-up), not just a policy line. |
| Privacy officer / DB registration | Amendment 13 narrowed database registration and added a privacy-officer duty for certain controllers (large-scale, sensitive data, data trading, public bodies) | **Escalate** if the business may be in scope. |
| Accessibility | Equal Rights for Persons with Disabilities Law + Service Accessibility Regulations (reg. 35); standard **IS 5568** (based on WCAG 2.0 AA, with Hebrew/RTL adaptation) | Statutory damages without proof of harm (commonly cited up to NIS 50,000 per suit, **verify**). Class actions common. Accessibility statement required: what was made accessible, what wasn't, contact of accessibility coordinator, date of last review. An update to track WCAG 2.1/2.2 has been signaled; build to 2.2 AA anyway. |
| Spam | Communications (Telecommunications and Broadcasting) Law s.30A | Prior explicit consent (written/electronic) for ads by email, SMS, fax, auto-dialer. Ad must be marked "פרסומת" at the start of the subject/message. Sender name + contact + easy refusal method in every message. Up to NIS 1,000 per message statutory damages. Limited exception: existing customer who gave contact details during a purchase, was told about future marketing, given a chance to refuse, for similar products. |
| E-commerce | Consumer Protection Law 5741-1981, s.14C (distance sales) | Before the deal: seller identity and address, main characteristics, full price incl. delivery, payment terms, delivery date, cancellation terms. Written confirmation by supply time. 14-day cancellation from the later of receipt of goods or the disclosure document; cancellation fee max 5% or NIS 100, whichever is lower (excluding certain goods). Extended period for seniors, people with disabilities, new immigrants in some cases. Cancellation must be possible by the channels the law lists, including online. Websites of businesses with ongoing transactions must show a prominent cancellation option/link. **Verify** the current list of exceptions. |
| Pricing display | Consumer Protection Law + regulations on price display | Prices in ILS including VAT. |

## USA

| Topic | Rule | Notes |
|---|---|---|
| Accessibility | ADA Title III (private businesses: courts in most circuits apply it to websites, especially with a physical location; WCAG 2.1 AA is the de facto standard). Title II (state/local government): DOJ rule, WCAG 2.1 AA, deadlines moved by interim final rule to **26 April 2027** (≥50k population) and **26 April 2028** (smaller) | ~2,000 federal website suits in H1 2026. Overlays do not protect: the FTC fined accessiBe $1M (2025) over compliance claims. |
| State privacy laws | ~20 comprehensive laws in force (CA, VA, CO, CT, UT, TX, OR, FL, MT, DE, IA, NE, NH, NJ, TN, MN, MD, IN, KY, RI); more signed with 2027/2028 dates (e.g. OK, AL, VT) | Thresholds vary (often 100k consumers, or revenue share from selling data; Texas and Nebraska apply to almost any non-small business). Common rights: access, delete, correct, opt out of sale/sharing/targeted ads. Build the rights flow once for all. |
| California | CCPA/CPRA + CPPA regulations | Applies above $25M+ revenue (inflation-adjusted), 100k consumers, or 50%+ revenue from selling/sharing. "Do Not Sell or Share My Personal Information" link (or the alternative opt-out link), honor **GPC**, show whether the signal was honored (from 1 Jan 2026), notice at collection, privacy policy updated every 12 months. **CalOPPA** applies to any site collecting PII from Californians regardless of size: posted privacy policy, how it responds to Do-Not-Track. |
| Opt-out signals | About 12 states require honoring universal opt-out signals (GPC), incl. CA, CO, CT, TX, OR, MT, NH, NJ, DE, MN, MD | Treat GPC as an opt-out of sale/share/targeted ads everywhere. Cheap and safe. |
| Wiretap / tracking | CIPA §631/632.7 (wiretap), federal Wiretap Act, VPPA (video + pixel), Florida FSCA | Consent before loading pixels/session replay/chat that transmit communications to third parties. SB 690 removes private suits under CIPA §638.51 from 2027 only. |
| Children | COPPA (amended rule; compliance date 22 April 2026) | **Escalate.** |
| Email | CAN-SPAM | Opt-out allowed (no prior consent needed), but: accurate headers, non-deceptive subject, physical postal address, working unsubscribe honored within 10 business days. |
| SMS / calls | TCPA + state mini-TCPAs | Prior express **written** consent for marketing texts, clear disclosure, STOP handling, quiet hours under some state laws. **Escalate** for any SMS marketing program. |
| Subscriptions | ROSCA + state auto-renewal laws (CA ARL strictest: clear terms near the button, affirmative consent, acknowledgment email, online cancellation if signup was online, notice before trial converts / price changes) | FTC click-to-cancel rule vacated (8th Cir., July 2025) but ROSCA and state laws enforce the same ideas. |
| Reviews / ads | FTC Rule on Consumer Reviews and Testimonials (2024), FTC Endorsement Guides | No fake reviews, no suppressing negative ones, disclose material connections. |
| Fees | FTC Rule on Unfair or Deceptive Fees (live events, short-term lodging); state junk-fee laws (e.g. California SB 478: all-in price for nearly everything) | Show total price. |

## European Union / EEA

| Topic | Rule | Notes |
|---|---|---|
| Data protection | GDPR | Lawful basis per purpose; Art. 13 notice; rights (access, rectification, erasure, restriction, portability, objection); records; DPAs with processors; international-transfer mechanism (EU-US Data Privacy Framework for certified US vendors, or SCCs); EU representative (Art. 27) if no EU establishment and processing isn't occasional. |
| Cookies | ePrivacy Directive Art. 5(3) as implemented nationally | Prior consent for any non-strictly-necessary storage/access, including analytics in most member states. Reject must be as easy as accept (regulators, e.g. CNIL, routinely fine missing first-layer reject). Proposed Digital Omnibus may change this; it is a draft, not law. |
| Embedded third parties | CJEU Fashion ID: the site is a joint controller for data a "Like" button/embed sends | Use click-to-load placeholders for YouTube, Maps, social embeds; self-host fonts (a Munich court fined a site for loading Google Fonts from Google's servers, 2022). |
| Accessibility | **European Accessibility Act** (applies since 28 June 2025) | Covers e-commerce, consumer banking, e-books, passenger transport services, electronic communications. Micro-enterprises (<10 staff and ≤€2M turnover) providing services are exempt. Standard: EN 301 549 (v4.1.1 based on WCAG 2.2, published Sept 2026). Accessibility information about the service must be provided (in practice: an accessibility statement). National enforcement varies; first court order in France (2026). |
| Consumer | Consumer Rights Directive (14-day withdrawal + model withdrawal form, pre-contract info), UCPD, Omnibus (prior-lowest-price rule for discounts, review-verification disclosure, personalized-pricing disclosure), Geo-blocking Regulation | "Order with obligation to pay" button label (or equivalent) is mandatory in the CRD Art. 8(2). **Withdrawal function ("withdraw from contract here" button)** for contracts concluded through an online interface: new CRD Art. 11a added by Directive (EU) 2023/2673, applying from 19 June 2026. Label it clearly, keep it available for the whole withdrawal period, then a confirmation step, then an acknowledgment on a durable medium (**verify** national transposition). |
| Platforms / UGC | Digital Services Act | Hosting services: notice-and-action mechanism, statement of reasons, contact point, terms transparency. |
| Imprint | E-Commerce Directive Art. 5 + national (e.g. Germany §5 DDG "Impressum") | Name, geographic address, email, register and VAT number where applicable. |
| AI | AI Act transparency duties (Art. 50: chatbots must disclose they're AI; AI-generated content labeling) phasing in | If the site has an AI chatbot, tell users they're talking to an AI. |

## United Kingdom

| Topic | Rule | Notes |
|---|---|---|
| Data protection | UK GDPR + DPA 2018 as amended by the **Data (Use and Access) Act 2025** (main provisions in force from 5 Feb 2026, the rest by June 2026) | Similar to GDPR with some relaxations; new complaints-handling duty: give data subjects a way to complain to you first. |
| Cookies | PECR as amended | Consent no longer needed for cookies used **solely** for aggregate statistical analytics by the site operator itself (users must still be told and able to object), and for some functionality/security cookies. Advertising and cross-site tracking still need consent. PECR fines raised to GDPR levels. ICO storage-and-access guidance April 2026. |
| Consumer | Consumer Contracts Regulations 2013 (14-day cancellation), DMCC Act 2024 (CMA direct fining power up to 10% of global turnover; drip pricing banned; fake reviews banned; subscription-contract rules phasing in) | |
| Accessibility | Equality Act 2010 (reasonable adjustments) | No EAA, but WCAG 2.2 AA is the expected benchmark. |
