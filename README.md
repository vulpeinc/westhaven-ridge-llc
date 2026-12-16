# WESTHAVEN RIDGE LLC — Corporate Website

Static website (HTML/CSS/JS, no build step, no external requests). Font: Newsreader, self-hosted (SIL OFL).
Domain: **www.westhavenridge.com**

## Data used (source)
| Field | Value | Source |
|---|---|---|
| Legal name | WESTHAVEN RIDGE LLC | Articles of Organization (WY SOS, filed Dec 3, 2026, ID 2026-002150425) and IRS LTR 147C (Dec 7, 2026) |
| Entity / State | Limited liability company / Wyoming | Articles |
| Principal office & mailing | 525 Randall Ave, Ste 100-1542, Cheyenne, WY 82001 | Articles + IRS letter (same address) |
| Registered agent | Registered Agents Inc, 30 N Gould St, Ste R, Sheridan, WY 82801 | Articles |
| Activity / NAICS | Website development and e-commerce solutions / 541511 | Articles (Additional Article VI) + client brief |
| E-mail | supportwhrllc@gmail.com | Client |
| Domain | westhavenridge.com | Client |

## Not published (on purpose)
EIN, member/organizer name, passport data, phone number (+52, foreign — publish only if the client confirms).

## What is on the page
- **Hero:** the name with a live miniature storefront set between the two words (it mirrors what the visitor builds).
- **The ridge:** layered mountain silhouettes drawn in canvas, moving with scroll and pointer.
- **Live storefront builder:** name, product type, colour, layout and currency change a real storefront (cart works); a Code tab shows the generated HTML/CSS; "Send this store to us" opens an e-mail with the configuration. Products and prices are labelled as samples.
- **Services:** six rows with real interface fragments.
- **Process (Plan / Design / Build / Launch / Maintain):** sticky verbs; each panel shows a real artefact of this site (its map, its tokens, its own script scrolling, its real load timing, its files checked live).
- All motion respects `prefers-reduced-motion`; content is visible without JavaScript.

## Structure
```
index.html  about.html  privacy.html  terms.html
style.css   script.js   vercel.json   README.md
assets/  logo.svg favicon.svg apple-touch-icon.png og-image.png fonts/
```

## Deploy — GitHub + Vercel
1. Create a GitHub repository and upload all files in this folder (keep the structure).
2. Vercel → Add New → Project → import the repo. Framework Preset: **Other**; Root Directory `./`; Build/Output/Install: **empty**.
3. Settings → Domains: `www.westhavenridge.com` (Production) and `westhavenridge.com` (redirect 308 → www).

## DNS (at the registrar)
| Type | Name | Value |
|---|---|---|
| A | `@` | `216.198.79.1` |
| CNAME | `www` | `cname.vercel-dns.com` |

Use the exact DNS values shown by Vercel if Vercel provides project-specific records.
Do not delete MX, SPF, DKIM, DMARC or Google verification records used for email.

## Notes for KYC
- 525 Randall Ave, Ste 100-1542 is a virtual/mail-handling address; it matches the IRS letter. Use the same address on bank/fintech applications.
- E-mail is @gmail.com. Recommended: create contact@westhavenridge.com and update the site (footer display line included).
