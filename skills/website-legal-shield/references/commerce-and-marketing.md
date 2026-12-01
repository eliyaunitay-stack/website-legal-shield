# Commerce and marketing

## Business identity (all sites that sell)
Visible, e.g. footer + contact page: legal business name, registration/company number (Israel: ח.פ./ע.מ.), geographic address, email, phone where required, VAT number (EU). Placeholders if unknown.

## Pricing
- Show the **total price** the consumer will pay, including mandatory fees and taxes, as early as the first price display. Shipping: show cost, or a clear "shipping calculated at checkout" with rates visible before entering payment details.
- Israel: prices in ILS including VAT.
- EU: when advertising a discount, the reference "was" price must be the lowest price in the prior 30 days (Omnibus).
- No fake "was" prices, fake countdown timers, or fake scarcity ("Only 2 left!" must come from real stock data). If urgency UI exists, wire it to real data or remove it.
- Personalized pricing (EU): disclose if prices are personalized by automated decision-making.

## Checkout
- Order summary before payment: items, quantities, total, delivery, delivery date/estimate, payment method, cancellation/refund terms (link + key points).
- Terms acceptance: unticked checkbox or explicit "By placing your order you agree to our [Terms] and [Refund Policy]" directly next to the button. Store the terms version accepted with the order.
- EU: the final button must say "Order with obligation to pay" or an unambiguous equivalent ("Buy now", "Pay now"). Not "Continue" or "Submit".
- No pre-added items (insurance, donations, warranty) in the cart. Add-ons are opt-in.
- Confirmation email with order details, total, seller identity, cancellation terms and the terms text/link (EU: on a durable medium; Israel: transaction document under s.14C(b)).

## Cancellation and refunds
- **Israel**: 14-day cancellation for distance sales from the later of receiving goods or the disclosure document; fee max 5% or NIS 100, whichever is lower; refund within 14 days of the cancellation notice; listed exceptions (perishables, custom-made, software/media once unsealed, certain services, **verify** the current list). Cancellation must be possible by every channel the law lists, including online: every Israeli store needs a prominent **cancellation link or form on the homepage** (not only subscription businesses). No cancellation fee at all when the cancellation is due to a defect, non-conformity or late delivery by the seller. **Chat trap:** seniors (65+), people with disabilities and new immigrants get **4 months** to cancel when the sale involved a conversation with a business representative, and live sales chat counts. Adding a sales chat widget extends the store's cancellation exposure; disclose the extended right if a chat is used for sales.
- **EU/UK**: 14-day withdrawal right without reason, model withdrawal form, refund within 14 days; inform about exceptions (digital content after consent + acknowledgment of loss of right, custom goods, perishables, sealed hygiene goods). EU withdrawal function/button from 19 June 2026 (see `jurisdictions.md`).
- **US**: no general federal cooling-off right for online goods, but the stated refund policy must be clear and honored; state laws may require posting it (e.g. California if no refunds are offered).
- Write one refund/returns page that satisfies every market served; make the strictest rule the default if the store ships internationally.

## Subscriptions, trials, auto-renewal
- Before the user subscribes, near the button: price, billing frequency, that it renews automatically until canceled, how to cancel, trial length and what happens when it ends.
- Affirmative consent to the auto-renewal terms (US ROSCA/state ARLs).
- Acknowledgment email with the terms and how to cancel.
- **Cancel online** in the same channel and with no more steps than signup ("Cancel subscription" in account settings; one optional retention offer at most, then cancel). No forced phone call or chat.
- Reminder before a free trial converts and before annual renewals / price increases (California and several states require this).
- Israel: ongoing-transaction cancellation rules (online cancellation, effective within days, **verify** current timeline).

## Dark patterns to remove on sight
Confirmshaming ("No thanks, I hate saving money"), hidden unsubscribe, roach-motel cancellation, sneak-into-basket, disguised ads, forced registration to view prices, nagging pop-ups that reappear after dismissal, misleading toggles, trick double negatives. The FTC, EU regulators (UCPD, DSA Art. 25 for platforms) and the Israeli Consumer Protection Authority all treat these as deceptive.

## Reviews and testimonials
- Only genuine reviews from real customers. No AI-generated or invented reviews/testimonials, no placeholder "John D. ★★★★★" in production. If the site template shipped with sample testimonials, **remove them before launch** and tell the user why: fake reviews violate the FTC rule (civil penalties per violation), EU Omnibus, UK DMCC Act, and Israeli consumer law.
- Don't suppress negative reviews or only show 4–5 stars without saying so.
- Disclose incentives ("Received a free product for review") and how reviews are verified (EU requirement to state whether and how).
- Endorsements by influencers/affiliates: clear disclosure (#ad, "Paid partnership"), affiliate link disclosure near the link.
- Logos of "clients" or "as seen in" press badges must be real and permitted.

## Claims in copy
Superlatives and specific claims ("#1", "clinically proven", "100% secure", "guaranteed results", "eco-friendly", "Made in Israel") need substantiation. Flag them for the user. Health, financial-return, and environmental claims are high risk: escalate. Never write "GDPR certified", "ADA compliant", "HIPAA compliant" badges unless there's an actual certification.

## Email, SMS, WhatsApp marketing

### Signup UI
- A **separate, unticked** checkbox: "Send me news and offers by email" (and separately SMS/WhatsApp if used). Never bundled with "I agree to the Terms".
- State the channel, the sender, the subject matter, and that consent can be withdrawn anytime.
- Double opt-in (confirmation email) is recommended everywhere and the norm in Germany.
- Store proof: identity, timestamp, IP/user agent, the exact consent text and form URL, source.

### Every message
- Israel (s.30A): the word "פרסומת" at the start of the subject line (email) or message (SMS); sender name and address/contact; a simple way to refuse (unsubscribe link, or reply "הסר" for SMS) in every message, honored promptly. Up to NIS 1,000 per message in damages.
- US: CAN-SPAM (physical postal address, clear unsubscribe honored within 10 business days, no deceptive subject). **State subject-line laws are the bigger risk:** after *Brown v. Old Navy* (Wash. Sup. Ct., 2025), any false or misleading subject line or preheader sent to a Washington resident is actionable under CEMA at $500 per email, and dozens of class actions followed; similar claims run under California B&P §17529.5 and other states. Every subject line and preheader must be literally true: no fake deadlines ("Ends tonight!" for a sale that keeps running), no fake "free", no inflated "% off", no "Re:"/"Fwd:" tricks. Apply the site's no-fake-urgency rule to email templates too.
- Email open-tracking pixels have drawn suits in some US states (e.g. Arizona communication-records claims, mixed results; **verify**). Disclose email tracking in the privacy policy and consider disabling open tracking for consumer lists. TCPA for SMS: prior express written consent with a clear disclosure, STOP/HELP keywords, sender ID; **escalate** before any SMS campaign.
- EU/UK: prior consent, except soft opt-in for existing customers about similar products with an opt-out offered at collection and in every message.
- Transactional messages (receipts, password reset) must not carry significant marketing content, or they become marketing messages.

### Never
- Never import purchased or scraped lists.
- Never message people who unsubscribed; sync unsubscribes across tools.
- Never treat a "Contact us" form submission as marketing consent.
