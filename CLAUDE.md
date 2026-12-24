# Ona Restoration — onarestore.com

Marketing site for Ona Restoration & Remodeling LLC (Vancouver, WA / Portland
metro). Next.js 15 App Router, React 19, Tailwind v4, TypeScript strict, SSG.
See README.md for stack and setup; this file is the rules that are easy to
break without knowing them.

## Ship
- `npm run dev` → localhost:3100. `npm run build` must pass before any push.
- Push to `main` deploys to production on Vercel (~1 min). There is no
  staging. After pushing, check the live site, not just the local build.
- `npm run build` overwrites `.next`; a running dev server then fails with
  missing chunks. Stop dev, `rm -rf .next`, restart.
- If a dev page dies with `Cannot read properties of undefined (reading
  'call')`, the browser is holding stale chunks for that port. Use a fresh
  port rather than clearing `.next` again.

## Content admin (/admin)
- **/admin is the visual editor**; the schema-driven forms live at
  `/admin/content` and are the fallback. The editor loads the real site in
  an iframe and ties each piece of text on the page back to the field it
  came from by MATCHING the rendered text against the content this
  deployment was built with (`lib/admin/deployed.ts`), so the site's own
  code knows nothing about the editor and the built HTML is untouched —
  no markers, no stega characters. Template strings ({area}, {service})
  are matched as regex patterns and keep their placeholders when edited.
  See `components/admin/visual/binder.ts`; the editor's own docs are the
  comments there and in `VisualEditor.tsx`.
- Rules that keep the matching working: **every piece of copy must render
  from a content field as its own JSX expression** (React gives each one
  its own text node). Don't concatenate a field with literal text in one
  expression (`{`${t.a}.`}`), don't `.toUpperCase()` in JS (use CSS), and
  keep JSON free of HTML. Anything the page computes (numbers, dates) is
  not editable and should not pretend to be.
- The frame needs `frame-ancestors 'self'` and `X-Frame-Options:
  SAMEORIGIN` (next.config.ts). Both are same-origin only.
- Publishing is one commit for all changed files, then the editor follows
  the Vercel commit status until the new version is live. `store.commit()`
  returns the commit SHA for that; `store.history/commitFiles/deployStatus`
  back the history panel and its "undo this change" (a path-level revert
  applied on top of whatever was published after it — `lib/admin/json-path.ts`).
- **Photos** are fields of kind `image`: the value is a path under
  `/photos`. The picker lists every image in `public/photos` (via
  `store.listMedia`) and can add one: the browser resizes it to 2400px and
  re-encodes it to WebP — which also drops the camera's EXIF, GPS
  included — then `uploadPhoto` commits it to `public/photos/library/`.
  An uploaded photo is only on the site after the next deploy, so the
  editor previews the local copy until then.
- **Appearance** (`content/theme.json`, `lib/theme.ts`): the eight colour
  roles and the corner radius. globals.css defines each themed token as
  `var(--ona-<role>, <designed value>)`, so a role left alone emits NO
  override (pages stay byte-identical) and a changed one also carries its
  tints, because Tailwind compiles `bg-teal/10` to a color-mix over the
  variable rather than a baked literal. Never replace those `var(--ona-…)`
  fallbacks with plain hex values. Chromium keeps the old colour on
  elements with a CSS transition when a variable changes, so the editor
  disables transitions for one frame after writing the theme.
- **"Say what to change"** (`app/admin/ai-actions.ts`): the editor's
  sentence plus the fields of the page they are on go to Claude, which
  returns field edits; they land in the draft (preview updates, undo
  works) and still go through validation and the legal guard on publish.
  Needs `ANTHROPIC_API_KEY`; without it the bar says so and changes
  nothing.
- **Right-click (or long-press) anything on the page** for everything that
  can be done to it: change the words, replace the photo, describe it, move
  the item up or down, add another one like it, delete it, open the block,
  open the page a link points to. Built in `menuItems()` in
  `VisualEditor.tsx` from the field's kind and its list ancestor
  (`listAncestor` in `model.ts`) — add a field kind there when you add one
  to the schema.
- **SEO** (the button in the toolbar): every page of the site measured
  against what Google can actually show — title and description length,
  two pages saying the same thing, a placeholder left unfilled, a photo
  nobody described, a page from a template with nothing of its own to say,
  no reviews, a stale sitemap date. Each line names the page and opens the
  exact field, or hands the sentence to the assistant. It scores the
  DRAFT, so the count moves as the editor types.
  Two tabs: what to fix, and every page with its numbers — search, filter
  by kind, title/description lengths, target phrase, words of its own,
  the schema.org types that page emits, and "copy the report" for whoever
  asks for one. The Google preview measures the text in Google's own font
  and greys out what falls past 600px of title / 920px of description,
  because a character count is not what gets cut (`cutToWidth`).
  `lib/seo-pages.ts` works out what each of the 91 routes sends Google
  **without loading them** — it is a mirror of the `generateMetadata`
  exports, and `npm run check:seo` (after a build, or against a running
  server: `npm run check:seo -- http://localhost:3100`) reads the real
  HTML of every route and fails if the two disagree. Run it whenever you
  touch a page's metadata or that file. `lib/seo-audit.ts` is the rules —
  every one of them a fact about the content, never a guess at rankings.
- **"What Google sees"** (fifth tab) is the only screen in the admin whose
  numbers come from Google rather than from the site: impressions, clicks,
  average position and the searches behind them, for the last 28 complete
  days (Search Console lags ~3 days, so asking for yesterday returns
  zeros). `app/admin/search-console-actions.ts` signs a JWT for a service
  account with `node:crypto` — no Google SDK — and reads
  searchAnalytics/query twice, by page and by page × query;
  `lib/search-console.ts` turns that into the findings only data can
  support: a page shown 400 times and never clicked (its title is not
  earning the click — and the finding opens that title), searches sitting
  just off the first page, two pages Google shows for one search, pages it
  has never shown at all. Needs `GSC_CLIENT_EMAIL` / `GSC_PRIVATE_KEY`
  (and `GSC_PROPERTY` for a domain property); without them the tab prints
  the four setup steps and nothing else in the admin notices.
- **"Live site"** (fourth tab of the SEO screen) walks the deployed site
  the way a crawler does — `app/admin/crawl-actions.ts` fetches a dozen
  pages per request (never one long one), `lib/crawl.ts` reads each page
  and turns the lot into the same findings cards. It is the half the
  content checks cannot do: a link to a page that errors, a page nothing
  links to, an address that redirects, a missing or duplicated h1, a page
  missing from the sitemap (it found /start-project that way), slow or
  heavy pages. It reads the PUBLISHED site, so unpublished edits are not
  in it; the last run is kept in the browser, not committed. Same-origin
  only: every path is resolved against `site.url` and anything else is
  refused.
- **The SEO settings are content** (`content/seo.json`, schema in
  `lib/admin/pages/seo.ts`, third tab of the SEO screen) — everything an
  SEO would otherwise have to ask a developer for, each wired to one
  place: `verification` → the Search Console / Bing tags in
  `app/layout.tsx`; `robots` → extra Disallow paths and the AI-crawler
  policy in `app/robots.ts` (the built-in list there is not editable);
  `pages` → per-page noindex and canonical in `buildMetadata`
  (`lib/seo.ts`), which also drops hidden pages from `app/sitemap.ts` and
  from the SEO count; `redirects` → `next.config.ts`, which drops a
  malformed one rather than serving it (the four `/remodeling` and `/mold`
  redirects stay in code); `topics` → `knowsAbout` in `lib/jsonld.ts`;
  `structureUpdated` → the sitemap's lastmod; `targets` → what the audit
  measures each page against. A rule can only ADD noindex — pages the code
  hides stay hidden. Every one of these changes the live site on publish,
  so the audit checks them too (a redirect onto a real page, a chain, a
  canonical pointing nowhere).
- The admin is English only, like the site. Its wording lives in
  `components/admin/visual/i18n.tsx`; `useLang()` is kept as the single
  place to add a translation later if one is ever wanted.
- **Adding a city** is an admin job now (`/admin/s/areas/new`, or "Add a city
  we serve" in the panel): everything a city page needs is in
  `content/areas.json`, so one item there becomes six pages — its own and
  one per service — plus its sitemap entries, its structured data and the
  links to it. `create` on a `SectionDef` is what allows it; Services do
  NOT have it (a service also needs an icon and a place in the nav).
  Removing one takes those six pages off the site, strips the city out of
  every other city's `nearby`, and tells the editor to add redirects.
- **Which pages link to which** is content: `refs` fields (`kind: "refs",
  of: "areas"`) are picked as tick boxes from another collection, in the
  order clicked. Cities → `nearby` and services → `related` drive the
  blocks at the foot of every city × service page; with nothing picked,
  cities fall back to the nearest by drive time (not to file order, which
  is what it used to be) and services to the rest in order. The blog
  template's three cities are `helpCities`. The choices come from
  `lib/admin/collections.ts` (forms) and from the draft (visual editor),
  so a city added a minute ago is already pickable.
- **Google Analytics / Tag Manager**: paste an ID in SEO → Measurement.
  `lib/measurement.ts` validates it against `G-…` / `GTM-…` before it ever
  reaches a script URL, and the CSP in next.config.ts opens
  googletagmanager/google-analytics **only while an ID is set** — with the
  fields empty the policy is exactly what it was. Plausible stays as it is
  (env vars, cookieless). GA sets cookies, so the audit refuses to be quiet
  until the privacy policy names it.
- Blog posts → `content/posts/<slug>.json`; remodeling gallery →
  `content/work/<slug>.json` + `public/photos/projects/<slug>/image.*`.
  `lib/posts.ts` and `lib/work.ts` read them at build time. The file format
  lives in `lib/content-format.ts` and nowhere else — the build and the
  admin both use it. Keep it byte-stable (2-space JSON, raw UTF-8, empty
  dates omitted) so admin saves produce minimal diffs.
- **Sign-in:** Google only (Auth.js, `auth.ts`), and only the addresses in
  `ADMIN_EMAILS`. Fails closed: empty list = nobody. The allowlist is
  re-checked on every request, so removing an address locks that person
  out on their next click.
- **Every server action calls `requireAdmin()` first.** Actions are plain
  POST endpoints; the layout's check does not protect them. Keep it that
  way for any new action.
- **Writes:** in production the server commits to `main` through the
  GitHub API with one token (`GITHUB_CONTENT_TOKEN`); editors never need
  GitHub. Each save is one atomic commit (JSON + image together), which
  deploys. Saves carry the file's SHA from when the form opened and are
  refused if it changed since — never remove that check. Read GitHub by
  commit SHA, never by branch name: its API caches branch-keyed responses
  for 60 s (see `lib/admin/store.ts`).
- **File tracing — this has already failed a deploy.** Any `fs` call whose
  path is `process.cwd()` + something the tracer can't read statically
  (a variable, an imported constant) makes it pack the WHOLE project —
  `.git`, `node_modules` — into every function that imports it. The admin
  function hit 383 MB against Vercel's 250 MB limit. Rules: `fs` paths are
  `process.cwd()` + a string literal (`lib/posts.ts`, `lib/work.ts`); the
  local store lives in `lib/admin/store-local.ts` and is only ever reached
  through the dev-only dynamic import in `getStore()` — never import it
  statically. After touching any of this, build and check that no
  `.next/server/**/*.nft.json` lists `.git/HEAD`.
- **Local:** `npm run dev` edits the files on disk. `ADMIN_DEV_BYPASS=1`
  skips Google sign-in in development only — it is compiled out of
  production builds. `ADMIN_STORAGE=github` + `ADMIN_CONTENT_BRANCH=<test
  branch>` exercises the GitHub path without touching `main`.
- **Site content sections** (company details, services, cities, privacy &
  terms, reviews, and all page copy — see below) are described once in
  `lib/admin/sections.ts`; the form (`SchemaForm`) and the server
  validation (`validateBySchema`) both come from that description. Each lives in one JSON file under `content/`,
  imported statically by `lib/site.ts`, `lib/services.ts`, `lib/areas.ts`,
  `lib/legal.ts`, `lib/reviews.ts` — whose exports did not change. Static
  imports because `lib/site.ts` is used by client components. Adding a
  field = add it to the schema and the JSON, then read it in the lib module.
- **Legal guard** (`lib/admin/legal-guard.ts`) runs on every admin save and
  stops text that breaks the legal rules below until the editor explicitly
  acknowledges it; acknowledged saves say so in the commit message. It
  must report zero findings on existing copy — keep it that way when
  changing rules or copy.
- Privacy/terms text uses `{phone}`, `{email}`, `{legalName}` …
  placeholders filled from company details (`lib/placeholders.ts`).
- **All page copy is in the admin.** Every page, page template, the header,
  footer and shared blocks read their text from `content/pages/*.json` /
  `content/chrome.json`; each has a schema in `lib/admin/pages/<id>.ts`
  registered in `SECTIONS`. Pages: `const t = fillPlaceholdersDeep(json)`;
  templates (service, city, city × service, gallery project, post) use
  `fillVarsDeep(json, { service, area, … })` — the placeholders each one
  accepts are listed in its section description. **Changing copy = edit the
  JSON (or use the admin), never re-hardcode it in JSX**, or the admin
  silently stops controlling that text. New copy = add a field to the
  schema and the JSON. No HTML/markdown in JSON: a sentence with a link is
  split into before/link/after fields.
- What deliberately stays in code: the sample data inside demo mockups
  (project page demo, phone feed), route structure and hrefs of navigation,
  icons, and anything computed from data.
- After any change to content files or schemas: `npm run check:content`.
  Each file must equal what the admin would write back (`serializeContent`
  of `validateBySchema`), or the next admin save produces a noisy diff; it
  also lists legal-guard findings (an editor may have published one after
  acknowledging the warning — review those).

### Admin environment (Vercel → Settings → Environment Variables)
| Variable | What |
|---|---|
| `AUTH_SECRET` | random; `openssl rand -base64 33` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google Cloud OAuth client (Web). Redirect URI: `https://www.onarestore.com/api/auth/callback/google` |
| `ADMIN_EMAILS` | comma-separated Google addresses allowed in. Never in code — the repo is public |
| `GITHUB_CONTENT_TOKEN` | fine-grained PAT, repository `dmitzin-web/ona` only, **Contents: Read and write** |
| `ANTHROPIC_API_KEY` | optional. Without it "Say what to change" and "Write it for me" say they are not connected |
| `GSC_CLIENT_EMAIL`, `GSC_PRIVATE_KEY` | optional. A Google service account with read access to the Search Console property — that is the "What Google sees" tab. `GSC_PROPERTY` too if the property is `sc-domain:…` |

Adding or removing an editor = editing `ADMIN_EMAILS` and redeploying.
Without these the admin says it is not set up; the site still builds.

## Legal — do not edit these away
Washington contractor rules and FTC substantiation. Each has bitten before.
- **Oregon:** the CCB registration is PENDING. Nothing may say we are
  licensed, registered or bonded in Oregon until the number is issued.
- **"Bonded and insured"** may not be advertised (RCW 18.27.100(4)). Use the
  WA registration number instead — it is required in advertising anyway
  (RCW 18.27.100(3)): `ONARER*748K8`, verifiable at secure.lni.wa.gov/verify.
- **Deductibles:** never offer to absorb or waive one (RCW 48.30.230).
  The approved line is now "We work with your insurance company on covered
  repairs" (+ "Your deductible is set by your policy") — it promises no
  amount before coverage is checked. "You pay your deductible, nothing
  more" is still legal but no longer used.
- **No unsubstantiated claims:** no response-time promises we can't keep
  (e.g. Spokane is ~350 miles away), no invented review counts, project
  counts, client names, casualty or structure figures.
- **Photos:** only our own completed work — never stock, never another
  contractor's. Captions describe only what is visible in the frame: no
  materials, brands, sizes, timelines, budgets, places or clients.
- The header of `components/services/SpokaneFireDeployment.tsx` lists the
  constraints for that page. Read it before touching the page.

## Design system
- **Navy & orange since Dec 2026**, set in `content/theme.json` (the admin's
  Appearance roles), not by editing classes: ink/surface navy #0f2340,
  band #eef3f9, accent (small type, links) burnt orange #b8430a, action
  (Call fills, white type) #cc4a08, `coral-bright` #ff6a13 for marks on
  navy, radius 4 (overrides every `rounded-[2px]`). Headings are bold —
  thin light headings and mono labels read as an engineering office.
- **Homepage = the rainy window** (`components/film/Film.tsx`, owner's
  choice Dec 2026 after tidier layouts had "no soul"): our own kitchen seen
  at night through wet glass; the scroll tells the job in exactly three
  steps (`story` in new.json) while the rain stops and day comes. WebGL over
  a plain photo, with fallbacks for no WebGL and reduced motion. Headings on
  this page are Young Serif (`app/font-serif.ts`); `lamp` (#ffb765, dark
  type) is the Call fill on navy and on the photo. The header lies clear over
  the film (`data-over`). No card grids or icon rows here.
- **Mold and remodeling lead** (owner, Dec 2026): first in the menu, two big
  doors on the homepage, and a page each (`components/services/MoldPage.tsx`,
  `RemodelingPage.tsx`) instead of the service template. Same `Film`, other
  scenes in `components/film/shaders.ts`: a wall by flashlight (DRAWN — we
  have no mold photos, and the page says so) and our kitchen as a pencil
  drawing that becomes the photo. Stills of them are in `public/art/`, kept
  out of `public/photos`, which is only real finished work.
- `/start-project` posts to an endpoint that only logs. Until it reaches
  somebody, don't link new pages to it — use `tel:` / `sms:`.
- Token names are from older palettes; read by role:
  `ivory` = ink, `charcoal` = ground (#fff), `charcoal-soft` = band,
  `teal`/`gold` = the accent (now orange), `coral` = Call, `brand` = the
  navy surface. Renaming them would touch ~1100 classes for no gain — don't.
- Coral (`coral`) fills are for calls to act. Navy (`brand`) is a
  full-bleed surface. No opacity masks on ink — use `warm-gray`.
- Satoshi for everything except the homepage's headings, headings in its heaviest weights — it matches
  the geometric wordmark. The one exception is the phone number, set in
  Barlow Condensed (`font-cond`, app/fonts.ts) like sign lettering;
  condensed caps headings were tried and fought the thin logo. `.eyebrow`
  is Satoshi bold small caps.
- A fixed Call / Text bar sits at the bottom on phones and tablets
  (`components/MobileBar.tsx`); globals.css pads the body for it. Anything
  fixed to the bottom of the screen must sit above it.
- Logo (`components/Logo.tsx`): the wordmark is **ONA in capitals with a
  chevron as the letter A** — per the brand book. It only works in caps.
  Running copy, titles and metadata say "Ona Restoration" (pronounced
  OH-nuh). Geometry is derived from type size; don't hand-tune numbers.
- `--chrome-h` in `globals.css` is the sticky strip + header height, used by
  the mobile drawer. If anything in the header changes size, measure it in
  the browser at 375px and 900px and update it. Never estimate it.
- CSP is strict (`next.config.ts`). New third-party hosts need adding there;
  `/admin` differs only in `form-action`, which must allow
  accounts.google.com for the sign-in redirect.
