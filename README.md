# 372 GeoMedia

The public site has a homepage, five navigation pages (Capabilities, Work, Products, About, and Talk with us), three Work detail pages, and product pages for Garmin Mosaic, 372 Strata, Fieldfare and Stormslicer Radar. Three more product pages are unlisted drafts, reachable by URL only. The supplied `../logo.png` is preserved and copied into `public/logo.png`.

Insights and the separate Contact page were removed. Contact became Talk with us at `/talk`; nginx redirects `/contact` there.

## Architecture

The original workspace had one logo and no code, framework, package manager, or deployment configuration. The app lives in `site/` to leave that original asset intact.

- React 19, TypeScript, Vinext (Next.js App Router conventions), Vite 8.
- npm and the generated `package-lock.json`.
- `app/layout.tsx`: fonts, metadata, shared header, main landmark, skip link, and footer. Pages supply their own content without duplicating the shell.
- `app/globals.css`: visual tokens and responsive styling; Tailwind remains available for the supplied UI primitives.
- `app/page.tsx`: composition only. Components are under `components/site/`.
- Static content and map rendering are server components. Desktop active navigation uses `usePathname`; the mobile navigation also uses client state and a Sheet primitive for keyboard dismissal and focus management. The mobile menu resets on route changes.
- `next/image` handles the supplied logo. Sora and IBM Plex Mono use `next/font`.
- Static export (`output: 'export'` in `next.config.ts`): every route is pre-rendered to HTML at build time in `dist/client`. The Cloudflare and Sites Vite plugins in `vite.config.ts` still run during the build, but the export no longer emits the `wrangler.json` the Sites/Wrangler preview used.

## Development

From this directory:

```sh
npm ci
npm run dev
npm run build
npm run lint
npx tsc --noEmit
npm run check:routes -- http://localhost:3000
```

The development server prints its local URL (normally http://localhost:3000). If that port is occupied, use the exact alternative URL it prints for previewing and route checks.

## Deployment

The public website at `www.372geomedia.com` deploys from `main` through Vercel. The build and redirects are in `vercel.json`. After publishing, check the Vercel status on the commit and verify the public URLs.

### Alternative Docker deployment

The Docker image builds the site and serves `dist/client` with nginx behind Traefik.

- `Dockerfile`: builds on Debian, because the Cloudflare Vite plugin's workerd binary does not run on Alpine, then serves with `nginx:alpine`.
- `nginx.conf`: serves exported pages (`/about` → `about.html`). For requests carrying an `RSC: 1` header it serves the matching `.rsc` payload as `text/x-component` instead. The client router requests the page URL with that header during in-site navigation and rejects any other content type, so without this rule every link silently becomes a full page load.
- `docker-compose.yml`: Traefik labels and no published port. Set `SITE_DOMAIN` in `.env` (see `.env.example`); the router answers on the domain and its `www` subdomain.
- `docker-compose.preview.yml`: temporary review access by IP before DNS is ready. It publishes the site over plain HTTP on port 8081 (`PREVIEW_PORT` in `.env` changes it) and disables the Traefik router, so Traefik does not request a certificate for a domain that does not point here yet. Run `docker compose -p geomedia -f docker-compose.yml -f docker-compose.preview.yml up -d --build`, then browse `http://<vps-ip>:8081`. Once DNS is live, the normal command below removes the port.

Preview the production container locally, then run the route checks against it:

```sh
npm run preview
npm run check:routes -- http://localhost:4173
```

First deploy: clone the repository into `/docker/geomedia` on the VPS and create `.env` from `.env.example`. Point DNS for the domain and `www` at the VPS; if the domain is on Cloudflare, keep both records DNS-only (grey cloud) or the Let's Encrypt HTTP challenge fails. Hostinger's Docker panel cannot build images, so deploy over SSH. To deploy or update:

```sh
git pull
docker compose -p geomedia up -d --build
```

## Visual system

Vermilion `#BD2B29`, charcoal `#151D1C`, ivory `#F7F6F2`, and neutral cartographic tones. Shared width/gutter and typography tokens live in `app/globals.css`. Red identifies information layers and primary actions. The hero map displays the complete analytical composition statically, with hotspots, a concentration grid, and highlighted footprints. It has no playback panel, animation, or client-side map state.

The map uses real OpenStreetMap geometry for Galveston Bay. `lib/geography/proximity-analysis.ts` derives an illustrative proximity field from three synthetic observations placed inside checked mapped footprints. The grid and candidate footprints are restricted to land outside mapped water. These editorial hotspots are not live observations or measured operational risks. See `lib/geography/README.md` for data provenance, licensing, extent, simplification, and reproduction details. Visible OSM attribution appears beneath the hero. The graphic is SVG; no map SDK or WebGL runtime is loaded.

## Navigation and content

All company navigation stays within the local site. The hero's What we do link still reaches the homepage capability section. The navigation is Capabilities, Work, Products, About, and Talk with us; Talk with us renders as the outlined header button (red button in the mobile menu) and is highlighted like the other items when current. `lib/site-content.ts` holds `navigation` and `talk`. The current navigation item remains highlighted on nested detail routes, so Products is current on every product page, drafts included.

| Route | Content |
| --- | --- |
| `/` | Geographic hero, philosophy, capabilities, and team experience |
| `/capabilities` | Six service groups and a connected-information diagram with a feedback loop |
| `/work` | A filterable gallery of ten project screenshots by sector (CSS-only filter, no client JS), then three clearly labeled illustrative workflows |
| `/work/[slug]` | Challenge, sources, approach, operational outputs, and feedback for each workflow |
| `/about` | Company perspective, the 372 name story, working principles, and combined experience |
| `/talk` | Talk with us: published company email, a prefilled email-draft link, and three starting prompts |
| `/products` | Menu of the listed products. Cards share the available rows in groups of two or three. Products in beta carry a Beta tag beside their category |
| `/products/garmin-mosaic` | Listed and indexed. Hero with accent theme, floating callouts and download and source links, a stat strip, a pitch statement, framed screenshots with full-size views, a worked-example timeline, a capability grid, and a free-download call to action with the support email and the Garmin notice |
| `/products/stormslicer-radar` | Listed and indexed, in beta. Includes a Join the beta email, links to the storm case library, a desktop trial section, and its terms of use and Android and iOS privacy policies |
| `/products/stormslicer-guide` | [Stormslicer Radar user guide](https://www.372geomedia.com/products/stormslicer-guide) for desktop, iOS and Android. Keep this URL stable for About → Support. Edit `public/products/stormslicer-guide.html` and the styles and script alongside it. The guide reuses the product screenshots and case library fonts and imagery. |
| `/products/stormslicer-cases` | Standalone Stormslicer Radar storm case library in `public/products/stormslicer-cases.html`. The bookmarks, radar previews, styles, script and licensed fonts live in `public/products/stormslicer-bookmarks/`. Keep each `.stormslicer.json` file at a stable URL so links continue to work when the product page changes. |
| `/products/372-strata` | Listed and available for indexing. Four groups of screenshots and an email inquiry about 372 Strata |
| `/products/fieldfare` | Listed and indexed. Invitation request, customer sign-in, planned subscriptions, terms and privacy. The screenshots in `public/products/fieldfare` show the Boone County demonstration from `farmer_app/fields/iowa-boone.json`. Keep the launch copy and prices in `lib/products.ts` aligned with the portal plans. When registration opens, update the invitation links and route checks. |
| `/products/parcelwise`, `/products/geofara`, `/products/leveeguard` | Unlisted drafts on the same template, with an inquiry call to action in place of the download and links to the other drafts |
| `/products/stormslicer-android-privacy` | Standalone Android privacy policy linked from Stormslicer Radar. Keep the app URL stable at `https://www.372geomedia.com/products/stormslicer-android-privacy` and edit the policy in `public/products/stormslicer-android-privacy.html`. |
| `/products/stormslicer-ios-privacy` | Standalone iOS privacy policy in `public/products/stormslicer-ios-privacy.html`. |
| `/products/stormslicer-terms` | Standalone Stormslicer Radar terms of use, covering desktop, Android, iPhone and iPad, in `public/products/stormslicer-terms.html`. The Stormslicer page links to it with the privacy policies (`legalLinks` in `lib/products.ts`). Change the effective date whenever the terms change. |

Vercel and nginx redirect the original Rainsight product, case, download and privacy links to their Stormslicer equivalents, including both earlier iOS policy URLs. New bookmark filenames end in `.stormslicer.json`. Keep the version 1 JSON format identifier `rainsight-case` so earlier builds can still read them.

Products is in the main navigation. The menu lists only the products marked `listed` in `lib/products.ts`, and their pages are indexed. Drafts set `noindex, nofollow`, are linked only from the other drafts' More from 372 GeoMedia section, and stay accessible to anyone with the link. To publish a draft, set `listed: true`, update the menu's description and metadata in `app/products/page.tsx`, and move its path from `draftPaths` to `listedPaths` in `scripts/check-routes.mjs`.

`lib/products.ts` holds the product copy, screenshot captions and source credits. It also holds the marketing fields each page renders: `accent` and `accentInk` (the page's colour on dark and light sections), `motif`, `frame`, `badges`, `callouts`, `highlights` (the stat strip), `pitch`, an `icon` on every feature and an optional `trial` (steps and a closing note, rendered as their own section before the call to action). `listed` publishes a product. An optional `download` (link, button label, file details and source link) replaces the email inquiry in the hero, the section navigation and the closing call to action, and an optional `notice` is printed under that call to action. An optional `beta` (button label, email subject and body) turns the inquiry into a request to join the beta and tags the product Beta in the menu, its hero and the More from 372 GeoMedia cards; remove it when the product leaves beta. Stormslicer Radar's beta email asks for the platform and, for Android, the Google Play account email, because Play testers are added by their Google account. Its trial copy says desktop because, per the Stormslicer README, Android is sold through Google Play with no trial or key. Keep these factual. Every highlight is a count that can be verified in the product or its README, and none is a performance claim, customer result or testimonial; the LeveeGuard "zero lost records" goal, for example, is a crew-test target and is deliberately not stated. Detail-page styles live in `app/products/product-detail.css` (prefixed `pdp-`); `products.css` keeps only the menu and the shared figure styles. The hero and closing line art come from `components/site/product-motif.tsx`, which draws each motif as inline SVG from fixed numbers, so the pages add no image files and `check:routes` still sees one hero image plus the screenshots. Motion is CSS only: entrance animations, a slow float on the hero callouts and scroll-driven reveals (`animation-timeline: view()`, ignored by browsers without it). The site-wide reduced-motion rule switches all of it off, and the resting state of every element is its finished state. Strata uses the cover image and 13 desktop captures from `372 Strata features.pptx`. The Stratton teaching survey is real. County records and prospect examples are fictional. Keep the sample labels and survey credits with their images. `screenshotGroups` organizes the views by task, using native radio buttons and CSS. `inquiryLabel` changes the wording of the email links. The Parcelwise screenshots are captures of the running app (Texas appraisal district profile, 300 invented `9999-` parcels, local stand-ins for CAMA, the tax office and the clerk), switching the demonstration personas to reach each screen; the app's own footer says the records are invented. They are 1.5x captures saved as WebP in `public/products/parcelwise-*.webp`. If the UI changes, recapture them and update the captions and alt text to match. The old `/products/gismaster` URL redirects to `/products/parcelwise` (`nginx.conf` and `vercel.json`). Geofara’s screenshots come from the Android editor’s sample projects. LeveeGuard’s screenshots show the Flood Fight prototype with demonstration records.

Stormslicer Radar’s copy is based on `../rainsight/marketing/Description.txt`. The hero and 14 gallery images in `public/products/stormslicer/` are full-resolution WebP exports from `marketing/screenshots/0.9.13/` in the same project. The phone and tablet views show archived weather data in the touch interface. Use that version’s capture notes for scan times and attribution, including the U.S. Census Bureau and Natural Earth basemaps. The Iowa walkthrough links to the library’s matching case. Keep the older desktop images used by the standalone guide in `public/products/`.

Garmin Mosaic’s copy, highlights and images come from its presentation, `Garmin Mosaic v1.0.pptx`, and the repository README at https://github.com/geoJaSON/garmin_rsd_to_tif; every figure on the page appears in the deck’s text or speaker notes. The hero is the deck’s cover detail of the April 23 intensity mosaic, cropped to 8:5. The four app screenshots are the deck’s captures of version 1.0 with the Windows title bar and window border trimmed, because the page draws its own window frame; the screen recorder’s cursor highlight was also painted out of the batch queue’s empty header. The quality report appears as captured. The download buttons point at the `Portable` release asset on GitHub, so update `download` when a release changes the file name or version. The closing section carries the deck’s notice that Garmin Mosaic is an independent project and that Garmin does not sponsor or endorse it. The WebP files are in `public/products/`.

`lib/work.ts` holds the detail records. Dynamic pages use async parameters, `generateStaticParams`, `dynamicParams = false`, and `notFound()` for unknown slugs. `app/not-found.tsx` provides a recovery page. Each route has its own title and description; no publication dates or authors are fabricated.

The original site's Projects page did not provide usable project records. Work therefore displays **illustrative workflows**, with explicit labels on both the index and detail pages. These are not claimed client engagements, testimonials, or measured results. Replace them with approved project material when available.

The About page links to Mount Vernon's Culper Code Book transcript for the 372 = map origin.

Talk with us uses the previously published `support@372geomedia.com`. Its draft link opens the visitor's email app with project prompts; the page does not submit messages or claim successful delivery. No contact API, credentials, phone number, or address has been invented.

Confirmed experience wording: **50+ years of combined team experience.** The company owner confirmed that the original site's 50+ years claim refers to the team's combined experience. This wording is displayed in the experience section; the figure does not represent the company's age or years working in GeoAI. Specific project outcomes, team biographies, and credentials still need their own supporting details.

`lib/capabilities.ts` holds the six requested capability groups and concrete applications. Their small decorative SVG motifs illustrate GIS primitives: incident networks, layers, raster analysis, application geometry, integration and feedback, and parcels. All new content is server-rendered and adds no client dependencies. Original service details retained include Blue Roof, debris and temporary power, GIS optimization, site selection and property analysis, public engagement, and ongoing support. Additional technical capabilities come from the user's redesign brief.

## Remaining homepage extensions

Extend the current hierarchy, in order:

1. Integrate the connected-information story further into the homepage; a responsive `InformationCycle` is now available on the Capabilities page.
2. `EmergencyManagementFeature`: a Gulf Coast example with verified imagery and clearly identified scenario data.
3. A collaboration section with approved photography of people actively working.
4. `SelectedWork`: reusable challenge / information / approach / outcome records, with optional extent, sources, method, product, and verified results.
5. `BrandStory`, `ContactCTA`, and an expanded `Footer`.

Assets needed for those increments: approved case-study details and results; project imagery with usage rights; suitable hurricane imagery and forecast source/time; active field/team photography. No additional assets were needed for the first increment. Company contact address and phone on the old site appear to be placeholders and have not been copied.

## Accessibility and validation

Semantic landmarks, a skip link, one H1 per page, visible focus, contrast-conscious text, reduced motion, and a focus-managed mobile menu. The menu closes on ordinary link activation and resets on route changes, including Back/Forward. Content and navigation are readable without animation. Grids stack at narrower breakpoints; diagrams use readable single-column states on small screens. No carousel, auto-playing media, or data-entry form is included.

Build, TypeScript, and lint checks validate authored code. `npm run check:routes` checks the eight public pages, the Products menu and its listed products, the three drafts, the Stormslicer terms of use and Android and iOS privacy policies, and four missing-page responses (including the removed `/insights`). It verifies status, unique metadata, shared landmarks, active navigation, fragments, local links, and the email draft. It also checks Products in the main navigation, product menu and breadcrumb links, indexing directives (`noindex` on drafts only), product images, and that no page but a draft links to a draft. Check the redirects in `vercel.json` and `nginx.conf` against the deployed site. The script accepts only local origins.

The unmodified generated UI catalog and its unused mobile hook are excluded from lint because the starter ships with lint errors in those files; they remain covered by TypeScript. Browser interaction and device visual QA remain outstanding. The previously shared preview at https://geomedia-372.jasonjordan00.chatgpt.site remains on its earlier published version and is accessible to anyone with the link.
