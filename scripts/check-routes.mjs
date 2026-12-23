import assert from 'node:assert/strict';

// HTTP integration checks, not browser or visual tests. Run against a local
// development or production server: npm run check:routes -- http://localhost:3001
const base = new URL(process.argv[2] || 'http://localhost:3000');
assert(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'Use a local server for these checks.');
// Listed products appear in the Products menu. Drafts are linked only from other drafts, so they are queued directly.
const listedPaths = ['/products/garmin-mosaic', '/products/stormslicer-radar', '/products/372-strata', '/products/fieldfare'];
const draftPaths = ['/products/parcelwise', '/products/geofara', '/products/leveeguard'];
const isProductPath = path => path === '/products' || path.startsWith('/products/');
const isDraft = path => draftPaths.includes(path);
const queue = ['/', '/capabilities', '/work', '/about', '/talk', '/products', ...draftPaths];
const pages = new Map();
const titles = new Set();
const descriptionValues = new Set();
const productImages = new Set();
const fieldfareIcon = '/products/fieldfare/icon.svg';
const stormIcon = '/products/stormslicer-bookmarks/media/stormslicer.png';
const stormGuide = '/products/stormslicer-guide';
const stormLibrary = '/products/stormslicer-cases';
const stormTerms = '/products/stormslicer-terms';
const stormslicerPolicies = new Map([
  ['/products/stormslicer-android-privacy', 'Android'],
  ['/products/stormslicer-ios-privacy', 'iOS'],
]);
const unescape = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'");
const attribute = (tag, name) => unescape(tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] || '');

while (queue.length) {
  const path = queue.shift();
  if (pages.has(path)) continue;
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, `${path}: expected a successful route`);
  const raw = await response.text();
  const html = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  assert.doesNotMatch(html, /rainsight/i, `${path}: current product name and links`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${path}: one H1`);
  assert.equal((html.match(/<main\b/g) || []).length, 1, `${path}: one main landmark`);
  const stormPage = path === '/products/stormslicer-radar' || path === stormGuide || path === stormLibrary || path === stormTerms || stormslicerPolicies.has(path);
  const favicons = [...html.matchAll(/<link\b[^>]*rel="icon"[^>]*>/g)].map(([tag]) => attribute(tag, 'href'));
  const fieldfarePage = path === '/products/fieldfare';
  assert.deepEqual(favicons, [stormPage ? stormIcon : fieldfarePage ? fieldfareIcon : '/logo.png'], `${path}: correct favicon`);
  if (fieldfarePage || path === '/products') {
    assert(html.includes(`src="${fieldfareIcon}"`), `${path}: Fieldfare app icon`);
    productImages.add(new URL(fieldfareIcon, base).href);
  }
  if (stormPage || path === '/products') {
    assert(html.includes(`src="${stormIcon}"`), `${path}: Stormslicer app icon`);
    productImages.add(new URL(stormIcon, base).href);
  }
  if (path === stormGuide) {
    assert(response.headers.get('content-type')?.startsWith('text/html'), `${path}: guide is served as HTML`);
    const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
    assert.match(title, /Stormslicer Radar/i, 'Guide title names the app');
    assert.match(title, /user guide/i, 'Guide title describes the page');
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${path}: unique DOM IDs`);
    const links = [...html.matchAll(/<a\b[^>]*>/g)].map(([tag]) => attribute(tag, 'href'));
    assert(links.includes('/products/stormslicer-radar'), 'Guide links back to Stormslicer');
    assert(links.includes(stormLibrary), 'Guide links to the storm case library');
    assert(links.includes('mailto:support@372geomedia.com'), 'Guide links to support');
    for (const href of links) {
      if (href.startsWith('#')) assert(ids.includes(href.slice(1)), `${path}: existing fragment ${href}`);
    }
    const styles = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(([tag]) => attribute(tag, 'href'));
    const scripts = [...raw.matchAll(/<script\b[^>]*>/g)].map(([tag]) => attribute(tag, 'src'));
    for (const { urls, href, mime } of [
      { urls: styles, href: `${stormGuide}.css`, mime: /^text\/css/ },
      { urls: scripts, href: `${stormGuide}.js`, mime: /^(text|application)\/javascript/ },
    ]) {
      assert(urls.includes(href), `${path}: references ${href}`);
      const asset = await fetch(new URL(href, base));
      assert.equal(asset.status, 200, href);
      assert.match(asset.headers.get('content-type') || '', mime, href);
      assert((await asset.text()).trim(), `${href}: nonempty asset`);
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      const src = attribute(tag, 'src');
      assert(src, `${path}: image has a source`);
      const image = new URL(src, new URL(path, base));
      assert.equal(image.origin, base.origin, `${path}: guide image is hosted locally`);
      productImages.add(image.href);
    }
    continue;
  }
  if (path === stormLibrary) {
    assert(html.includes('Stormslicer Radar'), 'Library names the app');
    assert(html.includes('href="/products/stormslicer-radar"'), 'Library links back to Stormslicer');
    const downloads = [...html.matchAll(/<a\b[^>]*\sdownload\b[^>]*>/g)].map(([tag]) => attribute(tag, 'href'));
    const videos = html.match(/<video\b[^>]*>/g) ?? [];
    const replayMinutes = new Map([
      ['oklahoma-city-hail-2026-12-05', 80],
      ['kerr-county-flood-2025-07-04', 420],
      ['harvey-2017', 60],
      ['buffalo-2022', 120],
      ['mayfield-2021', 60],
      ['milton-2024', 60],
      ['moore-2013', 60],
      ['iowa-2020', 60],
    ]);
    assert.equal(downloads.length, replayMinutes.size, 'One download per case');
    assert.equal(new Set(downloads).size, downloads.length, 'Distinct storm bookmarks');
    assert.equal(videos.length, downloads.length, 'One preview per bookmark');
    for (const [name, minutes] of replayMinutes) {
      const href = `/products/stormslicer-bookmarks/${name}.stormslicer.json`;
      assert(downloads.includes(href), `Missing download: ${href}`);
      const file = await fetch(new URL(href, base));
      assert.equal(file.status, 200, href);
      const bookmark = await file.json();
      assert.equal(bookmark.format, 'rainsight-case', href);
      assert.equal(bookmark.version, 1, href);
      const start = Date.parse(bookmark.start);
      const end = Date.parse(bookmark.end);
      const at = Date.parse(bookmark.at);
      assert.equal(end - start, minutes * 60_000, href);
      assert(start <= at && at <= end, `${href}: opening scan within replay`);
    }
    for (const video of videos) {
      for (const [key, mime] of [['src', 'video/mp4'], ['poster', 'image/webp']]) {
        const href = attribute(video, key);
        const asset = await fetch(new URL(href, base), { method: 'HEAD' });
        assert.equal(asset.status, 200, href);
        assert(asset.headers.get('content-type')?.startsWith(mime), href);
      }
    }
    continue;
  }
  // The terms and policies are standalone pages without the site's shared layout.
  if (path === stormTerms) {
    assert(response.headers.get('content-type')?.startsWith('text/html'), `${path}: terms are served as HTML`);
    assert(html.includes('<title>Stormslicer Radar Terms of Use</title>'), `${path}: terms title`);
    assert(html.includes('href="mailto:support@372geomedia.com"'), `${path}: contact link`);
    for (const [policyPath, platform] of stormslicerPolicies) {
      assert(html.includes(`href="${policyPath}"`), `${path}: links to the ${platform} privacy policy`);
    }
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${path}: unique DOM IDs`);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.includes(id), `${path}: existing fragment #${id}`);
    continue;
  }
  const platform = stormslicerPolicies.get(path);
  if (platform) {
    assert(response.headers.get('content-type')?.startsWith('text/html'), `${path}: policy is served as HTML`);
    assert(html.includes(`<title>Stormslicer Radar Privacy Policy${platform === 'iOS' ? ' for iOS' : ''}</title>`), `${path}: policy title`);
    assert(html.includes(`Stormslicer Radar for ${platform}`), `${path}: correct platform`);
    assert(html.includes('href="mailto:support@372geomedia.com"'), `${path}: privacy contact link`);
    if (platform === 'iOS') {
      assert(html.includes('App Store') && html.includes('Location Services'), 'iOS purchase and location details');
      assert.doesNotMatch(html, /Android|Google Play/i, 'iOS policy excludes Android instructions');
    }
    continue;
  }
  assert.equal((html.match(/<header\b[^>]*class="site-header"/g) || []).length, 1, `${path}: one shared header`);
  assert.equal((html.match(/<footer\b[^>]*class="site-footer"/g) || []).length, 1, `${path}: one shared footer`);
  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  assert(title?.includes('372 GeoMedia'), `${path}: branded page title`);
  assert(!titles.has(title), `${path}: page-specific title`);
  titles.add(title);
  const metaTags = [...html.matchAll(/<meta\b[^>]*>/g)].map(match => match[0]);
  const descriptionTag = metaTags.find(tag => attribute(tag, 'name') === 'description');
  const description = attribute(descriptionTag || '', 'content');
  assert(description.length > 30, `${path}: useful metadata description`);
  assert(!descriptionValues.has(description), `${path}: page-specific description`);
  descriptionValues.add(description);
  const noindex = metaTags.some(tag => attribute(tag, 'name') === 'robots' && /\bnoindex\b/i.test(attribute(tag, 'content')));
  assert.equal(noindex, isDraft(path), `${path}: only product drafts should specify noindex`);

  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, `${path}: unique DOM IDs`);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || '';
  // Decorative app icons sit beside product labels and aren't screenshots or hero images.
  const images = [...main.matchAll(/<img\b[^>]*>/g)].map(match => match[0]).filter(tag => ![stormIcon, fieldfareIcon].includes(attribute(tag, 'src')));
  const imageLinks = new Set(images.map(tag => attribute(tag, 'src')));
  const links = [...html.matchAll(/<a\b[^>]*>/g)].map(match => attribute(match[0], 'href'));
  if (path === '/products/stormslicer-radar') {
    assert(title.includes('Stormslicer Radar'), 'Product title includes the full name');
    assert(links.some(href => href.startsWith('mailto:') && new URL(href).searchParams.get('subject') === 'Join the Stormslicer Radar beta'), 'Stormslicer beta inquiry');
    assert(links.includes(stormGuide), 'Stormslicer links to the user guide');
    assert(links.includes(stormLibrary), 'Stormslicer links to the storm case library');
    assert(links.includes(stormTerms), 'Stormslicer links to its terms of use');
    for (const [policyPath, platform] of stormslicerPolicies) {
      assert(links.includes(policyPath), `Stormslicer links to the ${platform} privacy policy`);
    }
  }
  if (fieldfarePage) {
    assert(title.includes('Fieldfare'), 'Fieldfare page title');
    assert.doesNotMatch(main, /invitation|launch pricing|opens an email|public launch/i, 'Fieldfare offers direct signup');
    assert.match(main, /one free report, no card required/i);
    assert(main.includes('$9.99 per month or $99 per year') && main.includes('one user and renews automatically until canceled'), 'Fieldfare pricing and renewal terms');
    const signup = [...main.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].filter(([, tag]) => attribute(tag, 'href') === 'https://farm.372geo.com/');
    assert.equal(signup.length, 3, 'Fieldfare signup in hero, section navigation and closing section');
    for (const [, , content] of signup) assert.equal(content.replace(/<[^>]*>/g, '').trim(), 'Get your free report');
    for (const url of ['#trial', 'https://farm.372geo.com/login', 'https://farm.372geo.com/account', 'https://farm.372geo.com/terms', 'https://farm.372geo.com/privacy']) {
      assert(links.includes(url), `Fieldfare links to ${url}`);
    }
  }
  if (path === '/products/372-strata') {
    const actions = [...main.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)]
      .filter(([, tag]) => /\b(button-red|pdp-nav-cta)\b/.test(attribute(tag, 'class')));
    assert.equal(actions.length, 3, 'Strata has inquiry links in the hero, section navigation and closing section');
    for (const [, tag, content] of actions) {
      assert.equal(unescape(content.replace(/<[^>]*>/g, '')).trim(), 'Ask us about 372 Strata');
      const inquiry = new URL(attribute(tag, 'href'), base);
      assert.equal(inquiry.protocol, 'mailto:');
      assert.equal(inquiry.pathname, 'support@372geomedia.com');
      assert.equal(inquiry.searchParams.get('subject'), 'Inquiry about 372 Strata');
    }
  }
  for (const href of links) {
    assert(href, `${path}: no empty link destinations`);
    if (href.startsWith('#')) assert(ids.includes(href.slice(1)), `${path}: existing fragment ${href}`);
    const target = new URL(href, new URL(path, base));
    if (target.origin === base.origin) {
      if (!isDraft(path)) assert(!isDraft(target.pathname), `${path}: only drafts may link to the draft ${target.pathname}`);
      if (!imageLinks.has(href) && !pages.has(target.pathname)) queue.push(target.pathname);
    }
    assert(!/^https?:\/\/372geomedia\.com/.test(href), `${path}: company navigation should stay local`);
  }
  const nav = html.match(/<nav\b[^>]*aria-label="Main navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert(nav, `${path}: desktop navigation rendered`);
  const navTags = [...nav.matchAll(/<a\b[^>]*>/g)].map(match => match[0]);
  assert(navTags.some(tag => attribute(tag, 'href') === '/products'), `${path}: Products in the main navigation`);
  const currentLink = navTags.find(tag => attribute(tag, 'aria-current') === 'page');
  if (path === '/') assert(!currentLink, `${path}: no unrelated active tab`);
  else assert.equal(attribute(currentLink || '', 'href'), `/${path.split('/')[1]}`, `${path}: correct active navigation`);

  if (isProductPath(path)) {
    const menu = path === '/products';
    const navLabel = menu ? 'Products' : 'Breadcrumb';
    const productNav = [...html.matchAll(/<nav\b([^>]*)>([\s\S]*?)<\/nav>/g)].find(match => attribute(match[1], 'aria-label') === navLabel);
    assert(productNav, `${path}: ${navLabel} navigation rendered`);
    const navHrefs = [...productNav[2].matchAll(/<a\b[^>]*>/g)].map(match => attribute(match[0], 'href'));
    for (const dest of menu ? listedPaths : ['/products']) {
      assert(navHrefs.includes(dest), `${path}: ${navLabel} links to ${dest}`);
    }

    if (menu) {
      assert.equal(images.length, listedPaths.length, 'The menu includes one image per listed product');
    } else {
      const screenshots = [...main.matchAll(/<a\b[^>]*class="screen-link"[^>]*>([\s\S]*?)<\/a>/g)];
      assert(screenshots.length >= 2, `${path}: multiple interface views`);
      assert.equal(imageLinks.size, screenshots.length + 1, `${path}: distinct screenshots and a hero image`);
      for (const [link, content] of screenshots) {
        const src = attribute(content.match(/<img\b[^>]*>/)?.[0] || '', 'src');
        assert(src && attribute(link, 'href') === src, `${path}: each screenshot opens at full size`);
      }
    }
    for (const image of images) {
      const src = attribute(image, 'src');
      assert(src && attribute(image, 'alt').trim(), `${path}: product imagery has a source and a description`);
      const imageUrl = new URL(src, new URL(path, base));
      assert.equal(imageUrl.origin, base.origin, `${path}: product image is hosted locally`);
      productImages.add(imageUrl.href);
    }
  }

  if (path === '/talk') {
    const draftHref = links.find(href => href.startsWith('mailto:') && href.includes('?'));
    assert(draftHref, 'Talk with us: email draft link exists');
    const draft = new URL(draftHref);
    assert.equal(draft.pathname, 'support@372geomedia.com');
    assert(draft.searchParams.get('subject')?.includes('372 GeoMedia'));
    const questions = [...html.matchAll(/<h3>([^<]+\?)<\/h3>/g)].map(match => unescape(match[1]));
    assert.equal(questions.length, 3, 'Talk page includes the three project questions');
    assert(questions.every(question => draft.searchParams.get('body')?.includes(question)), 'Email draft includes each project question');
  }
  pages.set(path, html);
}

assert.equal([...pages.keys()].filter(path => !isProductPath(path)).length, 8, 'The home page, four section pages and three work pages should be reachable.');
assert.deepEqual(new Set([...pages.keys()].filter(isProductPath)), new Set(['/products', ...listedPaths, ...draftPaths]), 'The Products menu, its listed products and every draft should be reachable.');
for (const url of productImages) {
  const image = await fetch(url);
  assert.equal(image.status, 200, `${url}: product image is available`);
  assert(image.headers.get('content-type')?.startsWith('image/'), `${url}: product image has an image content type`);
  assert((await image.arrayBuffer()).byteLength > 0, `${url}: product image is nonempty`);
}
// /insights was removed; /contact is redirected to /talk by nginx, not the dev server.
for (const path of ['/work/does-not-exist', '/products/does-not-exist', '/insights', '/does-not-exist']) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 404, `${path}: return an actual 404 status`);
  assert((await response.text()).includes('<h1>Page not found</h1>'), `${path}: recovery heading`);
}
console.log(`Passed: ${pages.size} pages, product listing and drafts, ${productImages.size} product images, Stormslicer guide, storm bookmarks and previews, metadata, fragments, email draft and 4 missing-page responses.`);
