# The plaintiff's playbook: how websites actually get sued

Ranked roughly by volume of real claims (as of late 2026). Most website suits are not bespoke. They come from firms that scan thousands of sites automatically and send template demand letters. Your job is to make the site a bad target for the scanners.

For each vector: **trigger** (what they look for), **where it bites**, **the fix**.

---

## 1. Inaccessible website

- **Trigger:** missing alt text, unlabeled form fields, buttons with no accessible name, keyboard traps, no visible focus, low contrast, auto-playing media, CAPTCHAs with no alternative, checkout that can't be completed with a screen reader, PDFs that are scanned images.
- **Where:** USA: ADA Title III (Seyfarth counted 3,117 federal website suits in 2025; UsableNet, counting state courts too, over 5,000; plus far more demand letters). Circuits are split on whether a website without a physical location is covered (the 3rd, 6th, 9th and 11th generally require a nexus to a physical place), so plaintiffs file where coverage is broad, especially New York, and in California state court under the **Unruh Act ($4,000 minimum statutory damages per violation)**. Sites that *already had an overlay widget* are sued routinely. Israel: Equal Rights for Persons with Disabilities Law + accessibility regulations; individuals can sue for statutory damages without proving harm (commonly cited up to NIS 50,000), and class actions are common. EU: European Accessibility Act, applying since 28 June 2025 to e-commerce, banking, e-books, transport and communications services. First court order: Carrefour (Caen, France, June 2026, an interim order now under appeal; a parallel claim against Auchan was dismissed).
- **Fix:** `accessibility.md`. Real WCAG 2.2 AA in markup, an accessibility statement, an accessibility contact channel.

## 2. Tracking without valid consent ("wiretap" and pixel suits)

- **Trigger:** Meta Pixel, TikTok pixel, Google Ads/Analytics, LinkedIn Insight, session replay (Hotjar, Clarity, FullStory), chat widgets, or search bars that send data to third parties **before** consent, or **after the user clicked Reject**. Plaintiffs literally open DevTools, click Reject, and record the network tab.
- **Where:** USA: California Invasion of Privacy Act (CIPA) wiretap claims ($5,000 per violation), federal Wiretap Act, the Video Privacy Protection Act (any site with video plus a pixel), Florida's FSCA. Thousands of claims and demand letters since 2022. California SB 690 removes private suits under the CIPA *pen-register* section (§638.51) for website tracking (reported effective 1 Jan 2027; **verify** the date and whether it reaches pending cases), but the wiretap sections remain. EU/UK: ePrivacy/PECR plus GDPR, with regulator fines and mass complaints. Israel: after Amendment 13 (in force 14 Aug 2025), the Privacy Protection Authority's 2026 consent opinion says silence is not consent and non-essential profiling needs opt-in, and **courts can award compensation of up to NIS 10,000 per violation without proof of damage**, which opens the door to individual and class actions.
- **Fix:** `privacy-and-consent.md`. Gate scripts behind consent at the network level, honor Reject and GPC, and test by actually clicking Reject.

## 3. Unsolicited marketing messages

- **Trigger:** sending newsletters, SMS or WhatsApp promos to people who didn't explicitly opt in; a pre-ticked "send me offers" box; bundling marketing consent with the terms; no working unsubscribe; buying lists.
- **Where:** Israel: Communications Law s.30A ("Spam Law"). Up to NIS 1,000 statutory damages **per message** without proof of harm, a very active small-claims and class-action area, and criminal exposure. USA: TCPA for texts/calls (huge class actions, $500 to $1,500 per text), state "mini-TCPA" laws (Florida, Oklahoma), CAN-SPAM for email, and **misleading subject lines**: Washington's CEMA ($500 per email, class actions surged after *Brown v. Old Navy*, 2025) and California B&P §17529.5. Fake deadlines or "free" in a subject line is a cheap, automatable claim. EU/UK: ePrivacy/PECR (soft opt-in only for existing customers and similar products).
- **Fix:** `commerce-and-marketing.md`. Separate unticked opt-in, consent log, one-click unsubscribe, and a sender identity in every message.

## 4. Privacy policy missing, generic, or false

- **Trigger:** no policy; a copy-pasted template naming tools the site doesn't use or omitting the ones it does; no notice at the point of collection; promises the site breaks ("we never share your data" next to a Meta Pixel).
- **Where:** everywhere. In the USA, a false policy is a deceptive practice (FTC Act s.5 and state UDAP laws), and CalOPPA requires a policy for any site collecting data from Californians. GDPR Art. 13. Israel: s.11 notice duty, strengthened by Amendment 13, with compensation without proof of damage (up to NIS 10,000 per violation).
- **Fix:** `legal-pages.md`. Write the policy from the real inventory.

## 5. Consumer protection on checkout and subscriptions

- **Trigger:** drip pricing (fees revealed at the last step), fake countdown timers, fake "only 2 left", hidden auto-renewal, cancellation only by phone or chat maze, no refund/cancellation info, fake or incentivized reviews without disclosure.
- **Where:** USA: FTC Act, FTC Rule on Unfair or Deceptive Fees (live-event tickets and short-term lodging, in force May 2025), FTC Rule on Consumer Reviews and Testimonials (2024), ROSCA plus state automatic-renewal laws (California's ARL is the strictest; the FTC's federal click-to-cancel rule was vacated by the 8th Circuit in July 2025, but state laws and ROSCA still apply). EU: Consumer Rights Directive (14-day withdrawal), Unfair Commercial Practices Directive, Omnibus Directive (price-reduction rules, review verification). Israel: Consumer Protection Law s.14C (distance sales: disclosures, 14-day cancellation, total price) and the online cancellation-link requirement.
- **Fix:** `commerce-and-marketing.md`.

## 6. Copyright and trademark

- **Trigger:** stock photos used without a license (agencies run reverse-image bots and send invoices for thousands per image), web fonts served without a web license, scraped text, music in videos, competitor trademarks in copy or ads, AI-generated images that reproduce a recognizable character or artwork.
- **Where:** everywhere. US statutory damages up to $150,000 per willful infringement. Israel: statutory damages up to NIS 100,000 per infringement without proof of damage.
- **Fix:** `content-and-ip.md`.

## 7. Children's data

- **Trigger:** a site or app that appeals to under-13s (US) or under 16 (some EU states; 13 to 16 range) collecting any personal data, including persistent identifiers for ads.
- **Where:** USA: COPPA (amended rule, compliance date 22 April 2026: separate parental consent for third-party disclosure, written retention policy, biometrics now personal info), state age-appropriate-design and social-media laws. EU/UK: GDPR Art. 8, UK Children's Code.
- **Fix:** escalate to a lawyer. In code: age gate where appropriate, no ad pixels on child-directed pages.

## 8. Data breach

- **Trigger:** the site gets hacked and personal data leaks. Plaintiffs then argue negligent security.
- **Where:** everywhere. GDPR Art. 32/33 (72-hour notice). Israel: Data Security Regulations (2017) plus Amendment 13 enforcement. US: state breach laws, class actions, and California's private right of action for breaches.
- **Fix:** `privacy-and-consent.md` → Security baseline. The cheapest legal defense is boring security done right.

## 9. Terms of service that don't bind anyone

- **Trigger:** browsewrap ("by using this site you agree"), terms hidden in the footer only, unconscionable clauses, missing limitation of liability, no governing law. Not usually a lawsuit cause in itself, but it decides whether your defenses (arbitration, liability cap, venue) hold up when you are sued.
- **Fix:** clickwrap at signup/checkout: an unticked checkbox or clear "By clicking X you agree to [Terms]" next to the button, plus a log of the version accepted. See `legal-pages.md`.

## 10. User-generated content

- **Trigger:** comments, reviews, uploads, forums, or marketplaces hosting defamation, infringement or illegal content, with no way to report it.
- **Where:** USA: DMCA safe harbor requires a registered designated agent and a takedown process; Section 230 helps for third-party speech but not IP. EU: Digital Services Act (notice-and-action, point of contact, terms transparency). Israel: case law on host liability.
- **Fix:** `content-and-ip.md`.

---

## Quick DevTools test (do it like a plaintiff)

1. Open the site in a fresh private window. Open the Network tab and the Application → Storage tab **before** loading.
2. Don't touch the banner. Record every third-party request and cookie. Anything non-essential = finding.
3. Click **Reject**. Navigate three pages, submit the search, play a video. Anything non-essential = critical finding.
4. Enable GPC (Brave/DuckDuckGo/Firefox with GPC on) and reload. For US sites that sell/share data: did the opt-out apply?
5. Unplug the mouse. Tab through home → product → cart → checkout → confirmation. Can you see focus? Can you finish?
6. Run a screen reader (NVDA / VoiceOver) over the main form.
