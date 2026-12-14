# 372 GeoMedia

The public site has a homepage, four navigation pages (Capabilities, Work, About, and Talk with us), and three Work detail pages. An unlisted Products menu at `/products` links to five product drafts. The supplied `../logo.png` is preserved and copied into `public/logo.png`.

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
- Static export (`output: 'export'` in `next.config.ts`): every route is pre-rendered to HTML at build time and served by nginx in Docker. The Cloudflare and Sites Vite plugins in `vite.config.ts` still run during the build, but the export no longer emits the `wrangler.json` the Sites/Wrangler preview used.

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

Production is a Docker container on the VPS behind the existing host-mode Traefik, the same setup as Hubbub. The image builds the site and serves `dist/client` with nginx; there is no Node runtime in production.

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

All company navigation stays within the local site. The hero's What we do link still reaches the homepage capability section. The navigation is Capabilities, Work, About, and Talk with us; Talk with us renders as the outlined header button (red button in the mobile menu) and is highlighted like the other items when current. `lib/site-content.ts` holds `navigation` and `talk`. The current navigation item remains highlighted on nested detail routes.

| Route | Content |
| --- | --- |
| `/` | Geographic hero, philosophy, capabilities, and team experience |
| `/capabilities` | Six service groups and a connected-information diagram with a feedback loop |
| `/work` | A filterable gallery of ten project screenshots by sector (CSS-only filter, no client JS), then three clearly labeled illustrative workflows |
| `/work/[slug]` | Challenge, sources, approach, operational outputs, and feedback for each workflow |
| `/about` | Company perspective, the 372 name story, working principles, and combined experience |
| `/talk` | Talk with us: published company email, a prefilled email-draft link, and three starting prompts |
| `/products` | Unlisted menu for the five product drafts, three to a row with any leftover cards sharing a row |
| `/products/372-strata`, `/products/parcelwise`, `/products/geofara`, `/products/leveeguard`, `/products/rainsight-radar` | Hero with accent theme and floating callouts, a stat strip, a pitch statement, framed screenshots with full-size views, a worked-example timeline, a capability grid, an optional trial section (Rainsight Radar only), an inquiry call to action and links to the other products |

Share the Products menu or an individual product URL directly. The menu and each product page set `noindex` and are accessible to anyone with the link.

`lib/products.ts` holds the product copy, screenshot captions and source credits. It also holds the marketing fields each page renders: `accent` and `accentInk` (the page's colour on dark and light sections), `motif`, `frame`, `badges`, `callouts`, `highlights` (the stat strip), `pitch`, an `icon` on every feature and an optional `trial` (steps and a closing note, rendered as their own section before the call to action). Keep these factual. Every highlight is a count that can be verified in the product or its README, and none is a performance claim, customer result or testimonial; the LeveeGuard "zero lost records" goal, for example, is a crew-test target and is deliberately not stated. Detail-page styles live in `app/products/product-detail.css` (prefixed `pdp-`); `products.css` keeps only the menu and the shared figure styles. The hero and closing line art come from `components/site/product-motif.tsx`, which draws each motif as inline SVG from fixed numbers, so the pages add no image files and `check:routes` still sees one hero image plus the screenshots. Motion is CSS only: entrance animations, a slow float on the hero callouts and scroll-driven reveals (`animation-timeline: view()`, ignored by browsers without it). The site-wide reduced-motion rule switches all of it off, and the resting state of every element is its finished state. Strata’s screenshots use public Texas datasets and the bundled Stratton survey. The Parcelwise screenshots are captures of the running app (Texas appraisal district profile, 300 invented `9999-` parcels, local stand-ins for CAMA, the tax office and the clerk), switching the demonstration personas to reach each screen; the app's own footer says the records are invented. They are 1.5x captures saved as WebP in `public/products/parcelwise-*.webp`. If the UI changes, recapture them and update the captions and alt text to match. The old `/products/gismaster` URL redirects to `/products/parcelwise` (`nginx.conf` and `vercel.json`). Geofara’s screenshots come from the Android editor’s sample projects. LeveeGuard’s screenshots show the Flood Fight prototype with demonstration records. Rainsight Radar’s copy, highlights, hero and screenshots come from its field guide, `Rainsight-Radar-Pamphlet.pptx`; every figure on the page appears in the guide’s text or speaker notes. The images are the guide’s own captures of the desktop app replaying archived NOAA data: KTLX near Moore on 20 May 2013 (the hero, cropped to 8:5 from the cover scan), KTLX and the KOUN sounding on 6–7 May 2024, and KTBW with National Hurricane Center advisories for Milton on 10 October 2024. They keep the guide’s source credits and basemap attribution (© CARTO, © OpenStreetMap contributors). If the app changes, recapture them and update the captions and alt text to match. The WebP files are in `public/products/`.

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

Build, TypeScript, and lint checks validate authored code. `npm run check:routes` checks the eight public pages, the unlisted Products menu and its five drafts, and four missing-page responses (including the removed `/insights`). It verifies status, unique metadata, shared landmarks, active navigation, fragments, local links, and the email draft. It also checks product menu and breadcrumb links, indexing directives, product images, and the absence of product links on public pages. The `/contact` redirect lives in nginx, so check it against the production container. The script accepts only local origins.

The unmodified generated UI catalog and its unused mobile hook are excluded from lint because the starter ships with lint errors in those files; they remain covered by TypeScript. Browser interaction and device visual QA remain outstanding. The previously shared preview at https://geomedia-372.jasonjordan00.chatgpt.site remains on its earlier published version and is accessible to anyone with the link.
