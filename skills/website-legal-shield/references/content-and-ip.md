# Content and intellectual property

AI coding agents routinely fill sites with stock photos from random URLs, hot-linked images, copied copy, and fonts from wherever. Agencies run reverse-image bots and send invoices per image. Audit every asset.

## Asset audit

For each image, video, audio, font, icon set, illustration, and code snippet, record: source, license, whether commercial use is allowed, attribution required. Put the result in `ASSETS.md` or `CREDITS.md`.

| Asset | Safe | Risky / replace |
|---|---|---|
| Photos | User's own; licensed stock with the license on file; Unsplash/Pexels (check their license limits: no selling unaltered copies, no implied endorsement by people pictured, trademarks in photos) | Images pulled from Google Images, Pinterest, competitor sites, hot-linked URLs; "free wallpaper" sites |
| Placeholder images | Local generated placeholders | `picsum`, `placehold.co`, Unsplash Source URLs left in production: replace before launch |
| Fonts | Google Fonts (OFL, **self-host** them), fonts with a purchased *web* license | Desktop-licensed commercial fonts embedded via `@font-face`; fonts copied from another site |
| Icons | Lucide, Heroicons, Material Symbols, Font Awesome Free (attribution per license), Tabler | Icons ripped from apps; brand logos used beyond identification |
| Code | MIT/BSD/Apache dependencies (keep notices); GPL/AGPL only with a conscious decision (AGPL on a SaaS backend has source-disclosure consequences) | Code copied from tutorials/sites with no license; snippets from paid themes reused elsewhere |
| Music / video | Licensed tracks, royalty-free libraries with the license on file | Commercial music in background videos |
| Maps / data | Use under the provider's terms with attribution (OpenStreetMap requires "© OpenStreetMap contributors") | Scraped datasets |

## AI-generated content
- Avoid generating images that reproduce recognizable characters, artworks, logos, or real people's likeness. Generic, original compositions only.
- Don't generate or publish photos of "real customers", "our team" or "our office" that are fake. That's deceptive. Use real photos or clearly illustrative imagery.
- Pure AI output may not be protected by copyright (US Copyright Office position), so the business may not own it exclusively. Tell the user if brand assets (logo) are AI-generated: they should have a human designer modify it or consider registration advice.
- AI chatbots on the site: disclose that users are talking to an AI (EU AI Act Art. 50 transparency duties, applicable from 2 Aug 2026; check whether the Digital Omnibus changed Art. 50(2) labeling; several US state laws such as California and Utah for certain contexts), add "answers may be inaccurate" for informational bots, and never let it give binding offers (airline chatbot liability, Moffatt v. Air Canada, 2024).

## Trademarks and names
- Don't use competitors' brand names in copy, meta tags, or ad keywords in a misleading way. Comparative claims must be true and verifiable.
- Check the business/product name and domain aren't confusingly similar to an existing mark in the target markets (tell the user to search the Israeli ILPO, USPTO, EUIPO/TMview databases). This is a user task; flag it.
- "Partner"/"certified" logos (Google Partner, Shopify Partner, payment-card logos) only with permission and per brand guidelines.

## User-generated content (comments, reviews, uploads, marketplaces)
- Terms: users grant a license to the content, warrant they own it, and agree to content rules.
- A **report/flag** button on UGC and a published notice-and-takedown process.
- US: register a DMCA designated agent with the Copyright Office (small fee, renew every 3 years) and publish the agent's contact. Without registration, no safe harbor.
- UK Online Safety Act: user-to-user services with UK users need illegal-content and children's risk assessments, reporting tools and (for adult content) age assurance. **Escalate.**
- EU DSA (hosting services): notice-and-action mechanism, statement of reasons to users when removing content, single point of contact, terms explaining moderation.
- Moderate before publication where defamation or harassment risk is high (reviews of named people, forums).
- Image uploads: strip EXIF location metadata.

## Links and embeds
- Linking is generally fine; framing others' content or embedding pirated content isn't.
- Affiliate links: disclose (see `commerce-and-marketing.md`).
- External links to sites that sell regulated goods: escalate.

## Open-source notices
If the site redistributes code (e.g. a downloadable app, or a JS bundle including licensed code), keep the license notices. Most bundlers preserve them with a `/*! … */` comment or a third-party notices file.
