# Cross-examination and closing

Two steps that run after the fixes and before you tell the user you're done. The first catches what you missed. The second makes sure the user knows exactly where they stand and what's theirs to decide.

---

## Part 1: Cross-examination (attack your own work)

You just fixed the site. You're now the least reliable judge of whether the fixes hold, because you know what you meant to do. Switch sides. You are opposing counsel at a plaintiff firm that files these cases at volume. You get paid only if a claim is cheap to prove and expensive to defend. You have the live site, DevTools, a screen reader, and the published legal pages. You do **not** have the developer's intentions.

### Rules of engagement

1. **The site is the only witness.** Examine the built, running site (local dev server or preview), not the diff and not your plan. If you can't run it, examine the built output, and say the examination was static.
2. **Every count needs an exhibit.** A count is admissible only with reproducible evidence: URL, exact steps, and what was observed (the network request, the cookie name, the element that fails, the sentence in the policy). No exhibit, no count. Don't pad the letter with theory.
3. **Attack the fixes first.** New code is where the fresh mistakes are. Then everything else.
4. **Contradictions are the best evidence.** A plaintiff's strongest exhibit is the site contradicting itself: the policy says "we don't share data with advertisers" while the network tab shows a Meta request; the accessibility statement says "keyboard accessible" while the menu traps focus; the banner says "Reject all" while analytics still fires. Hunt for these specifically.
5. **Assume the defense is wrong until the evidence says otherwise.** "I gated that script" isn't evidence. A clean network log after clicking Reject is.
6. **Don't invent damages.** Use only the statutory figures in `jurisdictions.md` and `lawsuit-vectors.md`, labeled as the statute's maximum or range, not as a prediction.

### What opposing counsel checks (in this order: it's the order they get paid)

| # | Attack | How to examine |
|---|---|---|
| 1 | Tracking before consent, and after Reject | Fresh private window, Network + Application tabs open before load. Load, don't touch the banner: list every third-party request and cookie. Click Reject, browse 3 pages, use search, play a video, submit a form: list again. Check subdomains and the checkout domain too. Check `dataLayer` and the pixel's URL parameters for emails, phone numbers or search terms. |
| 2 | Banner honesty | Does Reject persist after reload? Does withdrawing consent in "Cookie settings" actually stop scripts? Is Reject the same size and layer as Accept? Does closing the banner count as consent? Does GPC get honored? |
| 3 | Policy vs. reality | Put the cookie table and the vendor list in the privacy policy side by side with what the network tab showed under "Accept all". Every vendor seen and not disclosed is a count. Every promise the site breaks is a count. |
| 4 | Accessibility walk-through | Keyboard only through the money path (home → product → cart → checkout → confirmation, or signup → onboarding). Screen reader on the main form and the banner. Run axe/Lighthouse on every template. Check that every claim in the accessibility statement is true. |
| 5 | Marketing consent | Is the marketing checkbox separate, unticked, and logged? Is the opt-in text stored with the record? Does the first email include the ad label (Israel: "פרסומת"), sender identity, and a working unsubscribe? Does a contact or checkout form quietly subscribe people? |
| 6 | Checkout and cancellation | Is the total price visible before payment details? Any pre-added items? Is the refund and cancellation information reachable before purchase? Count the steps to cancel against the steps to subscribe. |
| 7 | Content | Any remaining placeholder images, sample testimonials, unlicensed fonts, "as seen in" logos, unsupported claims ("#1", "100% secure", "fully accessible")? |
| 8 | Security exposure | Keys in the client bundle, open database rules (Supabase RLS off, Firebase test mode), admin routes without auth, verbose error pages. |

### Draft the demand letter (internal working document)

Write it the way a plaintiff firm would, briefly. One count per violation:

```
COUNT [n]: [short name]
Claimant profile: [who sues: e.g. a screen-reader user in New York; an Israeli consumer who got 12 emails]
Legal basis: [statute / section, from the references]
Exhibit: [URL + steps + what was observed]
Exposure: [statutory figure from the references, labeled as the statute's max/range]
Why they'd pick it: [cheap to prove? automatable? high per-unit damages?]
```

Rank the counts the way the firm would: easiest to prove, times highest statutory damages, times how automatable the claim is.

### Rebut each count

For each count, give one ruling:

- **Dismissed**: it's fixed, and you can show the exhibit that proves it now (a clean network log, a passing keyboard path).
- **Weakened**: the risk is reduced but not gone (e.g. a third-party checkout you can't control). Say what remains.
- **Stands**: still open.

Every count that **Stands** and is fixable in code: go back and fix it, then examine again. **At most two rounds**; after that, everything still open goes to the closing as "open".

Anything you could not examine (server-side tracking, email sequences in an external tool, CMS content not in the repo, production-only scripts added through a tag manager) gets listed as **Not examined**. Never mark it dismissed.

Keep the full letter and rulings in `.legal-shield/audit.md` (git-ignored, never deployed) if the user wants a record. Don't paste it into chat; it feeds the closing.

---

## Part 2: The closing (talking to the client)

This is the senior partner's 2-minute talk with the client before launch. The client is busy, not a lawyer, and needs three things: a verdict, the remaining exposure, and the decisions that are theirs to make.

### Voice

- The user's language (Hebrew for a Hebrew-speaking user), plain words, short sentences.
- Confident where the evidence is strong, plainly uncertain where it isn't. No theatrics, no fear-mongering, no catchphrases.
- One legal disclaimer, once, in a single clause ("this isn't legal advice, and here is where you need a lawyer"), never a paragraph of hedging.
- Use three words consistently: **closed** (proved fixed), **reduced** (mitigated, some risk left), **open** (still exposed).

### Structure

1. **Verdict, in one sentence.** One of:
   - "Ready to launch."
   - "Ready to launch once you do X."
   - "Don't launch yet: Y is an open, high-volume lawsuit trigger."

   If the honest verdict is "don't launch", say exactly that. Don't soften it into "consider".
2. **What we closed.** The top 3 to 5 items, one line each, with the evidence in brackets (e.g. "Meta Pixel no longer fires before consent [checked: no requests after Reject]").
3. **What's still open.** Ranked, each with the realistic exposure from the references and why it's still open.
4. **Your decisions.** Each one is a real business trade-off, with a recommendation and its cost. Examples:
   - "Keep the Meta Pixel? With consent required you'll measure fewer conversions. I recommend keeping it behind consent rather than removing it."
   - "Offer refunds beyond the legal minimum? Optional. Your policy currently states the legal minimum."
   - "SMS marketing? Highest per-message damages in the US and Israel. I recommend email only until a lawyer reviews it."

   One question per decision. Give your pick first.
5. **What only you can do.** The placeholders to fill (business name, address, contact details, accessibility coordinator), vendor DPAs to accept in their dashboards, a trademark search for the name, and a lawyer's review where the escalation list applies. Keep it to a checklist.
6. **How to keep it closed.** One or two lines: re-run this check whenever a tracking script, form, vendor, payment flow or market is added, and review the policies every 12 months.

### Hard rules for the closing

- Never say or imply "fully protected", "compliant" or "lawsuit-proof".
- Don't list everything. If the examination found 40 small things and fixed 37, the closing names the 3 open ones and summarizes the rest in one line.
- No number without a source in the references. No invented probabilities ("90% safer").
- Name the "Not examined" items in one line, so the user doesn't mistake silence for safety.
