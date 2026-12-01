# Accessibility: build it, don't bolt it on

Target **WCAG 2.2 Level AA**. It covers the WCAG success criteria behind Israel's IS 5568 (based on WCAG 2.0 AA, with Israeli adaptations: check the standard itself for anything beyond WCAG, and still produce valid markup even though 2.2 dropped 4.1.1 Parsing), US ADA practice (WCAG 2.1 AA) and the EU's EN 301 549. Note: EN 301 549 v4.1.1 (WCAG 2.2) was published in Sept 2026, but until it is cited in the EU Official Journal, presumption of conformity under the EAA still rests on v3.2.1 (WCAG 2.1 AA). Building to 2.2 covers both.

Automated tools (axe, Lighthouse, WAVE) catch roughly a third of issues. Plaintiffs use the same tools, so passing them is the floor, not the goal. Then check by keyboard and screen reader.

## Never

- Never present an overlay/widget (accessiBe, UserWay, EqualWeb-style toolbars, etc.) as the solution. The FTC fined accessiBe $1M in 2025 over compliance claims, and lawsuit trackers (e.g. UsableNet) keep recording a large share of suits against sites that already had a widget installed. If the user insists on a widget for user preferences, fine, but the markup must be fixed regardless and the widget must not interfere with screen readers.
- Never remove focus outlines without a visible replacement.
- Never convey information by color alone.
- Never use `<div onclick>` for controls.

## Code checklist (fix in this order: it follows the most-sued patterns)

### Structure
- `<html lang="…">` correct (`he`, `en`, `ar`…); `dir="rtl"` for Hebrew/Arabic. Mark inline language changes with `lang` on the element.
- One `<h1>` per page; headings in logical order, no skipped levels for styling.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`; label multiple navs (`aria-label="Main"`, `"Footer"`).
- "Skip to main content" link as the first focusable element, visible on focus.
- Unique, descriptive `<title>` per page (also update it on SPA route change, and move focus to the new page's heading or `<main>`).

### Images & media
- Informative images: `alt` describing purpose/content. Decorative: `alt=""` (or CSS background). Linked images: alt describes the destination.
- Icon-only buttons/links: accessible name via visible text, `aria-label`, or visually-hidden text. Hide the SVG itself with `aria-hidden="true"`.
- Video: captions (not just auto-generated, which must be checked); audio description or a text alternative where the visuals carry information; transcript for audio.
- No autoplay with sound. Any motion that runs more than 5 seconds needs pause/stop. Respect `prefers-reduced-motion`.
- Carousels: pause control, keyboard operable, no auto-advance or pause on focus/hover.

### Forms (the #1 place plaintiffs test)
- Every input has a programmatic label (`<label for>` or wrapping label). Placeholders are not labels.
- Required fields marked in text (not only `*` color) and with `required` / `aria-required`.
- Errors: text message, linked via `aria-describedby`, announced (`role="alert"` or a live region), focus moved to the first error or an error summary. Don't clear the user's input on error.
- `autocomplete` attributes on personal fields (`name`, `email`, `tel`, `street-address`, `cc-number`…), required by WCAG 1.3.5.
- Group radios/checkboxes in `<fieldset>` with `<legend>`.
- Don't rely on CAPTCHA alone: offer an alternative (or use invisible/behavioral checks). WCAG 2.2 3.3.8 Accessible Authentication: no cognitive tests to log in; allow paste and password managers.
- WCAG 2.2 3.3.7 Redundant Entry: don't make users retype info already given in the same flow (e.g. "shipping = billing" checkbox).

### Keyboard & focus
- Everything operable by keyboard; logical tab order (no positive `tabindex`).
- Visible focus indicator with ≥3:1 contrast. WCAG 2.2 2.4.11: focused element not fully hidden by sticky headers, cookie banners or chat bubbles (use `scroll-padding-top`).
- Modals/dialogs: use `<dialog>` or proper `role="dialog"` + `aria-modal`, trap focus inside, close on Esc, return focus to the trigger.
- Menus, tabs, accordions, comboboxes: follow WAI-ARIA Authoring Practices patterns, or use a library that does (Radix, React Aria, Headless UI).
- WCAG 2.2 2.5.7 Dragging: any drag action has a single-pointer alternative.
- WCAG 2.2 2.5.8 Target size: interactive targets at least 24×24 CSS px (or enough spacing).

### Visual
- Contrast: text 4.5:1, large text (≥24px or ≥18.66px bold) 3:1, UI components and graphical objects 3:1. Check text on images and gradients, and placeholder text, disabled-looking-but-active buttons, and links in body text (distinguishable by more than color, e.g. underline).
- Reflow at 320 CSS px width with no horizontal scrolling (except tables/maps); zoom to 200% without loss.
- Text spacing overrides must not break layout (don't fix heights on text containers).
- WCAG 2.2 3.2.6 Consistent Help: if help (contact, chat, FAQ) exists, it's in the same place on each page.

### Dynamic content
- Status messages ("Added to cart", "Saved") announced via `role="status"` / `aria-live="polite"` without moving focus.
- Time limits: warn and allow extending (session timeouts on checkout).
- Infinite scroll: footer reachable, or "load more" button.

### Documents
- PDFs offered for download (menus, price lists, forms) must be tagged accessible PDFs, or offer the same content as HTML.

### The cookie banner itself
- The consent banner must be accessible: keyboard reachable first, real buttons, readable contrast, doesn't trap focus forever, doesn't cover the focused element. Plaintiffs test this first because it's on every page.

## Accessibility statement (required in Israel; expected under EAA; strong evidence of good faith in the US)

Linked from every page's footer (Hebrew: "הצהרת נגישות"). Include:
- Commitment and the standard targeted (WCAG 2.2 AA; in Israel also cite IS 5568 and the regulations).
- What was made accessible and how it was checked (manual + automated, browsers/screen readers tested).
- **Known limitations**, honestly listed, with planned fix dates or alternatives.
- Third-party content not under the site's control.
- Accessibility contact: name/role of the accessibility coordinator (רכז/ת נגישות), phone, email, and a way to request content in an accessible alternative format. Response commitment (e.g. within X business days).
- Date of last review. Do not invent dates or people: use placeholders.
- For physical businesses in Israel: physical accessibility arrangements of the premises (placeholder for the user).

Never write "this site is fully accessible" or "fully compliant". Write what was done and what is known not to be.

## Testing protocol to run before reporting

1. `npx @axe-core/cli <url>` or Lighthouse accessibility audit on every template (home, listing, detail, cart, checkout, forms, account, 404).
2. Keyboard-only pass through every critical flow.
3. Screen reader pass (NVDA + Firefox/Chrome on Windows, VoiceOver + Safari on Mac/iOS) on forms, menus, modals, checkout.
4. 200% zoom and 320px width.
5. Contrast check of the palette (and dark mode if any).
Report what you ran and what you couldn't (e.g. "screen-reader test not run: no screen reader available in this environment").
