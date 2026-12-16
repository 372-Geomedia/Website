type ProductLink = { label: string; href: string };
type ProductImage = {
  src: string;
  alt: string;
  caption: string;
  credits?: ProductLink[];
};
export type ProductScreenshot = ProductImage & { title: string; width: number; height: number };
export type ScreenshotGroup = {
  title: string;
  sample?: boolean;
  views: ProductScreenshot[];
};
type Feature = { title: string; description: string };

export type ProductIconName =
  | 'layers' | 'file-search' | 'wifi-off' | 'crosshair' | 'waves' | 'fuel'
  | 'search' | 'history' | 'landmark' | 'scale' | 'shield-check' | 'file-spreadsheet'
  | 'clipboard-list' | 'link' | 'pentagon' | 'database' | 'printer'
  | 'activity' | 'construction' | 'truck' | 'clipboard-check' | 'wrench' | 'share'
  | 'route' | 'triangle-alert' | 'cloud-rain' | 'send' | 'wind'
  | 'folder-input' | 'scan-eye' | 'ship' | 'file-check' | 'code';

export type ProductMotifName = 'strata' | 'parcels' | 'field' | 'levee' | 'radar' | 'sonar';

export type Product = {
  slug: string;
  name: string;
  /** App artwork shared by the product labels and the product page favicon. */
  appIcon?: string;
  /**
   * Listed products appear in the Products menu and in search results. The rest are
   * drafts: reachable by URL, set to noindex and linked only from other drafts.
   */
  listed?: boolean;
  /** A free download, offered in place of the email inquiry. Each detail stays on one line under the button. */
  download?: { href: string; label: string; details: string[]; source: ProductLink };
  /**
   * An open beta, joined by email in place of the inquiry. The body opens the email with the
   * details to send, and the product is tagged Beta wherever its category is shown.
   */
  beta?: { label: string; subject: string; body: string };
  /** A short notice under the closing call to action, such as a trademark disclaimer. */
  notice?: string;
  category: string;
  summary: string;
  headline: string;
  introduction: string;
  /** Bright tone for dark backgrounds, and a deeper ink tone for light ones. */
  accent: string;
  accentInk: string;
  motif: ProductMotifName;
  /** Chrome drawn around the screenshots. */
  frame: 'window' | 'tablet';
  frameLabel: string;
  /** Short status and platform chips under the hero introduction. */
  badges: string[];
  /** Two small facts that float beside the hero image. */
  callouts: { label: string; value: string }[];
  /** Verifiable counts for the strip below the hero. */
  highlights: { value: string; label: string }[];
  /** A one-sentence problem, then the product's answer to it. */
  pitch: { lead: string; answer: string };
  image: ProductImage & { cover?: boolean };
  screenshotIntro: string;
  example: Feature & { steps: Feature[] };
  features: (Feature & { icon: ProductIconName })[];
  /** Optional trial terms, shown as their own section before the closing call to action. */
  trial?: { title: string; description: string; steps: Feature[]; note?: string };
  resources?: ProductLink[];
  /** Terms of use and privacy policies, listed under the closing call to action. */
  legalLinks?: ProductLink[];
  inquiryLabel?: string;
  inquiry: string;
} & (
  | { screenshots: ProductScreenshot[]; screenshotGroups?: never }
  | { screenshots?: never; screenshotGroups: ScreenshotGroup[] }
);

const strattonCredit = [{ label: 'Bureau of Economic Geology, UT Austin · SEG', href: 'https://wiki.seg.org/wiki/Stratton_3D_survey' }];
const basemapCredits = [
  { label: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
  { label: 'OpenMapTiles', href: 'https://openmaptiles.org/' },
  { label: 'OpenFreeMap', href: 'https://openfreemap.org/' },
];
// The no-break spaces keep each © on the same line as its name.
const cartoCredits = [
  { label: '©\u00a0CARTO', href: 'https://carto.com/attributions' },
  { label: '©\u00a0OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
];

export const products: Product[] = [
  {
    // \u00a0 keeps each number on the same line as its unit.
    slug: 'garmin-mosaic',
    name: 'Garmin Mosaic',
    listed: true,
    category: 'Sidescan sonar mapping',
    summary: 'Turn Garmin RSD sidescan sonar recordings into georeferenced GeoTIFF mosaics, depth grids and an offline quality report. Free and open source for Windows.',
    headline: 'Turn Garmin sidescan recordings into maps your GIS can open.',
    introduction: 'Garmin Mosaic is a free, open-source Windows app that reads Garmin RSD sidescan sonar recordings. Each recording becomes its own georeferenced GeoTIFF mosaic, with optional texture and depth layers and an offline quality report that shows what the sonar observed and what the app reconstructed.',
    accent: '#46dcc5',
    accentInk: '#08685d',
    motif: 'sonar',
    frame: 'window',
    frameLabel: 'Garmin Mosaic',
    badges: ['Free and open source', 'Portable Windows app', 'No Python needed'],
    callouts: [
      { label: 'Reads', value: 'Garmin RSD sidescan recordings' },
      { label: 'Writes', value: 'GeoTIFF · JSON · offline HTML report' },
    ],
    highlights: [
      { value: '1', label: 'GeoTIFF mosaic and offline quality report for every recording in a batch' },
      { value: '3', label: 'support classes mark each pixel as observed, mixed or reconstructed' },
      { value: '5', label: 'meter depth grid, built from the soundings in the recording' },
      { value: '0', label: 'separate Python installations needed on a 64-bit Windows PC' },
    ],
    pitch: {
      lead: 'A Garmin sidescan recording holds a picture of the bottom, in a file your GIS can’t open.',
      answer: ' Garmin Mosaic turns it into georeferenced GeoTIFFs, and shows which parts of the picture the sonar actually saw.',
    },
    image: {
      src: '/products/garmin-mosaic.webp',
      alt: 'Grayscale sidescan sonar mosaic. A pale area of stronger echoes in the upper right gives way to darker returns, and narrow diagonal lines run along the survey tracks.',
      caption: 'Detail of the April 23 intensity mosaic. Light and dark patches show differences in the strength of the returning signal.',
    },
    screenshotIntro: 'Five views from Garmin Mosaic 1.0 follow three recordings from April and May, from the batch queue to the quality report.',
    screenshots: [
      {
        title: 'Queue a batch of recordings',
        src: '/products/garmin-mosaic-batch.webp', width: 972, height: 626,
        alt: 'Garmin Mosaic with three 1.1 GB RSD recordings queued, a pixel size of 20\u00a0cm, five products selected and the files the first recording will produce.',
        caption: 'Add files or a whole folder, then set the pixel size and products once for the batch. Select a recording to list the files it will produce before you choose Run batch.',
      },
      {
        title: 'Open the finished mosaic',
        src: '/products/garmin-mosaic-intensity.webp', width: 1340, height: 520,
        alt: 'The April 23 intensity mosaic in the map viewer: a long strip of parallel survey lines, light gray at the left and dark at the right, with a relative dB legend and a 100\u00a0m scale bar.',
        caption: 'The April 23 mosaic combines port and starboard returns on a 20\u00a0cm grid and covers 33.3 hectares. Brighter areas show stronger echoes, on a grayscale relative to this recording. The pixel spacing alone does not establish positional accuracy.',
      },
      {
        title: 'Look for changes in texture',
        src: '/products/garmin-mosaic-texture.webp', width: 884, height: 655,
        alt: 'The May 6 texture layer in the map viewer: parallel survey lines with rounded ends, mostly dark, with brighter streaks along the lines.',
        caption: 'Texture measures local variation in echo strength. Edges, shadows and changes in bottom roughness all raise it, so a bright mark alone cannot identify the material on the bottom.',
      },
      {
        title: 'Read depth from the soundings',
        src: '/products/garmin-mosaic-depth.webp', width: 960, height: 674,
        alt: 'The May 8 depth grid in the map viewer, shaded from pale green in the shallows to dark blue, with 0.1\u00a0m contours, hillshade and a status line reading 1.09\u00a0m, interpolated, 8.57\u00a0m to the nearest sounding.',
        caption: 'Contours at 0.1\u00a0m and hillshade show the shape of the bottom without changing the depth values. At the pointer, the status line reads 1.09\u00a0m, interpolated, with the nearest sounding 8.57\u00a0m away. Depths include no correction for tide, draft or vessel motion.',
      },
      {
        title: 'Review the quality report',
        src: '/products/garmin-mosaic-report.webp', width: 1699, height: 1429,
        alt: 'The quality report for recording 08MAY26-1242-01.RSD, listing Preserve features, 20\u00a0cm per pixel, EPSG 32615 and 27.54 hectares rendered, with two warnings and the depth preview selected.',
        caption: 'The report opens in a browser without an internet connection. Its tabs switch between image and depth checks, and its warnings say what to check next: here, too little overlap to estimate the boat offsets, and starboard returns that stayed near 0.73\u00a0m as the depth changed.',
      },
    ],
    example: {
      title: 'Check a depth survey before you share it',
      description: 'The May 8 recording includes soundings, so the run can add a depth grid. Before sending the files on, check which depths the boat measured and what the quality report flagged.',
      steps: [
        { title: 'Add the depth grid', description: 'Select Bathymetric DEM under Products, then run the batch. For May 8, the app used 156,601 soundings to map depth on a 5\u00a0m grid, from 0.69\u00a0m to 1.40\u00a0m.' },
        { title: 'Separate soundings from estimates', description: 'Open the depth support layer. Of the 10,115 populated cells, 2,767 contain soundings. The app interpolated the other 72.6%, up to 15.3\u00a0m from the nearest sounding.' },
        { title: 'Read the warnings', description: 'Open the quality report in a browser, even offline. It flags a starboard echo that stayed near 0.73\u00a0m as the depth changed. With 103\u00a0m² of usable overlap, short of the 1,500\u00a0m² it needs, the app used zero offsets: check the antenna and transducer positions.' },
      ],
    },
    features: [
      { icon: 'folder-input', title: 'Convert a folder of recordings', description: 'Add files or a whole folder of RSD recordings, set the pixel size once and choose the products. Each recording gets its own mosaic, beside the recording or in a destination you choose. Stop after file leaves the rest of the queue for later.' },
      { icon: 'scan-eye', title: 'See what the sonar observed', description: 'Repairs under the boat and across signal dropouts can fill gaps the sonar never saw. The image support layer marks every pixel as observed, mixed or reconstructed, so you can check a feature before you rely on it.' },
      { icon: 'waves', title: 'Map depth from the same recording', description: 'When a recording includes soundings, add a 5\u00a0m depth grid with contours and hillshade. Companion layers show which cells hold a sounding and how far each estimate lies from one. Depths keep the instrument’s reference, with no tide, draft or vessel-motion correction.' },
      { icon: 'ship', title: 'Account for the transducer position', description: 'The recording stores the GPS antenna’s position, not the transducer’s. Enter measured offsets in a boat profile, or let Auto estimate them from passes run in opposite directions. Without enough overlap, Auto uses zero and the report says so.' },
      { icon: 'file-check', title: 'Share a report that opens offline', description: 'Each recording gets an HTML quality report with previews and warnings. Send it with the GeoTIFFs: recipients can open the maps in their GIS, or drop one onto GarminMosaic.exe to view it on a 64-bit Windows PC.' },
      { icon: 'code', title: 'Open source, from the file reader up', description: 'Garmin Mosaic reads RSD files natively, checks each record’s CRC and skips damaged data. It writes tiled, LZW-compressed GeoTIFFs in the survey’s UTM zone. The source is on GitHub, with a command-line processor for Python users.' },
    ],
    download: {
      href: 'https://github.com/geoJaSON/garmin_rsd_to_tif/releases/download/Portable/GarminMosaic.exe',
      label: 'Download for Windows',
      details: ['GarminMosaic.exe', 'version 1.0', '64-bit Windows'],
      source: { label: 'Source on GitHub', href: 'https://github.com/geoJaSON/garmin_rsd_to_tif' },
    },
    notice: 'Garmin Mosaic is an independent project from 372 GeoMedia, LLC. Garmin does not sponsor or endorse it.',
    inquiry: 'Put your next sidescan survey on the map.',
  },
  {
    slug: '372-strata',
    name: '372 Strata',
    listed: true,
    category: 'Texas geology and prospect screening',
    summary: 'Screen Texas tracts for oil and gas activity, compare groundwater records and explore seismic sections in 3D on Windows.',
    headline: 'See what lies beneath a Texas tract.',
    introduction: 'Find a tract by legal description or draw a boundary. Check nearby wells and permits, compare groundwater levels and track new drilling activity between reviews.',
    accent: '#7ddfc9',
    accentInk: '#116758',
    motif: 'strata',
    frame: 'window',
    frameLabel: '372 Strata',
    badges: ['Windows', 'County atlas', 'Offline review'],
    callouts: [
      { label: 'Yellow markers', value: 'Sand tops at wells' },
      { label: 'Mapped surface', value: 'Estimated sand depth' },
    ],
    highlights: [
      { value: '254', label: 'Texas counties to choose from in the atlas' },
      { value: '7.7', label: 'square miles in the Stratton teaching survey' },
      { value: '21', label: 'wells with logs in the survey' },
      { value: '10', label: 'sand tops picked in the Stratton data' },
    ],
    pitch: {
      lead: 'A well outside your tract may still pass beneath it.',
      answer: ' Strata flags possible crossings, even across county lines, so you know which directional surveys to check.',
    },
    image: {
      src: '/products/strata-stratton.webp',
      cover: true,
      alt: 'Intersecting seismic sections with yellow well markers above a green, yellow and purple map of a sand layer.',
      caption: 'Stratton field, South Texas. The mapped sand layer runs between wells beneath two seismic sections.',
      credits: strattonCredit,
    },
    screenshotIntro: 'Choose a view to explore each task. The seismic images use the Stratton teaching survey. The county records and prospect results are fictional examples.',
    screenshotGroups: [
      {
        title: 'Explore the subsurface',
        views: [
          {
            title: 'Stratton in 3D',
            src: '/products/strata-seismic-3d.webp', width: 2560, height: 1277,
            alt: 'Two perpendicular seismic sections intersect a field of numbered wells in the 3D viewer.',
            caption: 'Rotate the Stratton survey and move either section to see how the reflections line up with nearby wells.',
            credits: strattonCredit,
          },
          {
            title: 'Sand depth between wells',
            src: '/products/strata-sand-depth.webp', width: 2560, height: 1277,
            alt: 'The guided tour shows a colored sand surface beneath yellow markers at the wells.',
            caption: 'The guided tour follows a seismic reflection outward from a known sand top. Yellow shows where Strata estimates the sand is shallower. Purple shows greater depth.',
            credits: strattonCredit,
          },
          {
            title: 'Section through Well 9',
            src: '/products/strata-well-9.webp', width: 2560, height: 1277,
            alt: 'Green well logs and colored sand picks overlay seismic reflections along the line through Well 9.',
            caption: 'Follow the yellow B46 sand trace along a 2.4-mile line near five wells. Compare it with the green log curves and the sand tops marked at each well.',
            credits: strattonCredit,
          },
        ],
      },
      {
        title: 'Find a tract',
        sample: true,
        views: [
          {
            title: 'County atlas',
            src: '/products/strata-texas-atlas.webp', width: 2560, height: 1277,
            alt: 'Texas county atlas with Palo Pinto County selected and saved counties shaded dark green.',
            caption: 'Choose a county and download the layers you need for site screening or oil and gas exploration. Darker counties already have records saved on this computer.',
            credits: [{ label: 'County boundaries from the U.S. Census Bureau', href: 'https://tigerweb.geo.census.gov/arcgis/rest/services/Generalized_ACS2024/State_County/MapServer/11' }],
          },
          {
            title: 'Wells and geology in 3D',
            src: '/products/strata-wells-3d.webp', width: 2560, height: 1277,
            alt: 'Tilted map of Palo Pinto County showing wells over bands of surface geology and a list of saved layers.',
            caption: 'Tilt the map, filter wells by reported depth and switch on aquifers, faults or surface geology to see how the layers line up.',
          },
          {
            title: 'Legal description',
            src: '/products/strata-tract-search.webp', width: 2560, height: 1277,
            alt: 'A rectangular tract outline on the map for abstract A-844, block 12, section 18.',
            caption: 'Search by abstract, block, section or survey name. Here, abstract A-844 highlights the tract you can use as the boundary for a new prospect.',
          },
        ],
      },
      {
        title: 'Review a prospect',
        sample: true,
        views: [
          {
            title: 'Wells and permits',
            src: '/products/strata-brazos-bend.webp', width: 2560, height: 1277,
            alt: 'Brazos Bend boundary over a geology map with a tally of wells and permits at left.',
            caption: 'Draw an area, use a survey outline or import a boundary. The Brazos Bend example contains 34 well locations, five drilling permits and ten water wells.',
          },
          {
            title: 'Crossings between counties',
            src: '/products/strata-cedar-divide.webp', width: 2560, height: 1277,
            alt: 'Six dashed lines cross the blue outline of the Cedar Divide prospect on a two-county map.',
            caption: 'Strata connects each surface location to its mapped bottom hole with a straight line. Six paths may cross Cedar Divide. Check directional surveys to confirm where the wells actually run.',
          },
          {
            title: 'Prospect watchlist',
            src: '/products/strata-watchlist.webp', width: 2560, height: 1277,
            alt: 'Watchlist of eight saved prospects with a list of changes for Brazos Bend on the right.',
            caption: 'See new permits, wells, completions and status changes since your last review. Select a change to locate it on the map or export the filtered list as CSV.',
          },
          {
            title: 'Production and decline',
            src: '/products/strata-production.webp', width: 2560, height: 1277,
            alt: 'Monthly oil and gas production charts with dashed decline curves alongside a 3D view of well paths.',
            caption: 'Compare monthly oil and gas volumes with fitted Arps decline curves. An oil lease can include several wells. The curves help screen a reporting unit and do not establish reserves.',
          },
        ],
      },
      {
        title: 'Site and groundwater screening',
        sample: true,
        views: [
          {
            title: 'One-mile site brief',
            src: '/products/strata-site-brief.webp', width: 2560, height: 1277,
            alt: 'A circular search area over mapped rock units with a list of nearby records and conditions at the pin.',
            caption: 'Drop a pin to identify the soil, rock unit and aquifer. This one-mile search finds 28 records across installed layers, including layers hidden on the map.',
          },
          {
            title: 'Groundwater section',
            src: '/products/strata-water-section.webp', width: 2560, height: 1277,
            alt: 'Cross section with four well depths, water levels and orange screen intervals below a map of the section line.',
            caption: 'Compare four wells along a 2.1-mile section. Each depth starts at local ground level. Orange bars mark the intervals where water can enter each well.',
          },
          {
            title: 'Water level history',
            src: '/products/strata-water-history.webp', width: 2560, height: 1277,
            alt: 'A selected Trinity aquifer well with a chart of depth to water and a table of dated measurements.',
            caption: 'Follow 30 measurements at a Trinity aquifer well from 2022 through 2026. Check the date and method for each observation, then reopen the saved history offline.',
          },
        ],
      },
    ],
    example: {
      title: 'What changed at Brazos Bend?',
      description: 'A land team is revisiting a prospect in Palo Pinto County. In this fictional example, the watchlist flags 13 changes since the team last checked the tract.',
      steps: [
        { title: 'Start with the watchlist', description: 'Filter saved prospects to those with changes. Open Brazos Bend to see which wells, permits and completions account for the updates.' },
        { title: 'Locate each change', description: 'Select a record to find it on the map. Check whether the surface location falls inside the boundary or whether a well outside it could pass underneath.' },
        { title: 'Share the review', description: 'Export the changes as a CSV or prepare a one-page prospect report. Mark the prospect reviewed so the next comparison starts from today.' },
      ],
    },
    features: [
      { icon: 'layers', title: 'Compare wells with the geology', description: 'View a county from above or tilt the map to see wells against mapped faults, aquifers and rock units. Use the Stratton tour to explore how a seismic reflection can help trace a sand layer between wells.' },
      { icon: 'pentagon', title: 'Screen both sides of a county line', description: 'Use one prospect boundary to search records in both counties. Flag possible crossings for a closer look at the directional surveys.' },
      { icon: 'history', title: 'Keep a record of changes', description: 'Save prospects and use the last review date for each one to find new filings and changes in well status.' },
      { icon: 'fuel', title: 'Read production by reporting unit', description: 'Compare reported monthly volumes with decline curves. Check which wells share an oil lease before attributing its production to one well.' },
      { icon: 'waves', title: 'Compare groundwater wells', description: 'Draw a section to compare well depths and screen intervals. Open an individual well to review measurements over time, even offline once saved.' },
      { icon: 'printer', title: 'Take the results with you', description: 'Export a site brief as a printable HTML report or CSV. For a prospect, share a one-page report or spatial files for use in your GIS.' },
    ],
    inquiryLabel: 'Ask us about 372 Strata',
    inquiry: 'Which Texas tract are you studying?',
  },
  {
    slug: 'parcelwise',
    name: 'Parcelwise',
    category: 'Parcel ownership records',
    summary: 'Keep parcel ownership, recorded deeds and every split or combination in one record for an appraisal district.',
    headline: 'One record of who owns every parcel, and how they got it.',
    introduction: 'Parcelwise is the record an appraisal district’s mapping and ownership staff keep beside its CAMA system. It takes in the deeds the county clerk records, keeps every change to a parcel and passes each change on to the offices that need it.',
    accent: '#6fcfa8',
    accentInk: '#1f6b4f',
    motif: 'parcels',
    frame: 'window',
    frameLabel: 'Parcelwise',
    badges: ['Texas appraisal districts', 'ASP.NET Core · SQL Server'],
    callouts: [
      { label: 'Each morning', value: 'The clerk’s new deeds, queued' },
      { label: 'On every transfer', value: 'Exemption review flagged' },
    ],
    highlights: [
      { value: '3', label: 'offices kept in step: CAMA, the tax office and the county clerk' },
      { value: '5', label: 'starter roles, assigned through the district’s own directory groups' },
      { value: '8', label: 'parts available in a parcel ID format, set before loading' },
      { value: '1', label: 'transaction applies a deed to every parcel it covers' },
    ],
    pitch: {
      lead: 'When a deed is recorded, the owner, the exemptions and three other offices’ records all have to catch up.',
      answer: ' Parcelwise keeps one record and passes each change on, with nothing failing silently.',
    },
    image: {
      src: '/products/parcelwise.svg',
      alt: 'An illustrated parcel division showing two successor lots inside the original boundary.',
      caption: 'Illustrative parcel division. A new boundary creates two successor parcels.',
    },
    screenshotIntro: 'These screens come from Parcelwise running on invented demonstration records. CAMA, the tax office and the county clerk are stand-ins.',
    screenshots: [
      {
        title: 'Match the deed to its parcels',
        src: '/products/parcelwise-deed-intake.webp', width: 1980, height: 1500,
        alt: 'Deed intake showing a special warranty deed with four candidate parcels listed. The parcel that shares the deed’s legal description is checked and the Apply button is ready.',
        caption: 'The queue lists each parcel a deed might concern, with the evidence behind the match: the owner on record, the lot and block, the abstract. The clerk ticks every parcel the deed covers, chooses what it does and applies it.',
      },
      {
        title: 'See the new owner and the exemption flag',
        src: '/products/parcelwise-parcel.webp', width: 1980, height: 1320,
        alt: 'Parcel page for a demonstration parcel showing its new owner, the vesting deed, and a flag reading Exemption review after ownership change.',
        caption: 'Once the deed is applied, the parcel shows its new owner and vesting document. It carries an “Exemption review after ownership change” flag, because an exemption the seller had does not pass to the buyer.',
      },
      {
        title: 'Follow each handoff',
        src: '/products/parcelwise-exchange.webp', width: 1980, height: 1500,
        alt: 'Exchange page listing four delivered updates for one parcel: an exemption-review flag and a sale record for CAMA, the transfer for the tax office, and an index entry for the county clerk.',
        caption: 'Each change another office needs is queued with the deed, then delivered. The Exchange page lists what went to CAMA, the tax office and the county clerk, and what each one reported back.',
      },
      {
        title: 'Prepare the split',
        src: '/products/parcelwise-split.webp', width: 1980, height: 1320,
        alt: 'Divide form for a demonstration parcel proposing two new parcels labelled Lots A and B, with a reason entered and the option to retire the parent selected.',
        caption: 'Preview the new parcel IDs in the district’s own format, label the lots and record the reason. The new parcels start with the parent’s owner, taxing units and history, and the parent can be retired.',
      },
    ],
    example: {
      title: 'From a recorded deed to updated records',
      description: 'A deed is recorded at the county clerk. The district needs the owner changed, the exemption reviewed and CAMA told, with a record of how each step happened.',
      steps: [
        { title: 'Match the deed to its parcels', description: 'The clerk’s recordings arrive each morning, oldest first. For each one, the queue lists possible parcels with the evidence behind each match, and the clerk chooses every parcel the deed covers.' },
        { title: 'Apply it as a transfer', description: 'Choose a transfer, additional vesting or history only. Applying saves every selected parcel’s history, ownership changes, outgoing notices and the intake decision together. A failed save leaves the deed available to retry.' },
        { title: 'Review the exemption and follow the handoff', description: 'The parcel is flagged for exemption review, because an exemption the seller had does not pass to the buyer. The Exchange page shows what each office received, and retries anything that failed.' },
      ],
    },
    features: [
      { icon: 'file-search', title: 'Work the clerk’s recordings', description: 'Each morning’s recordings land in a queue, oldest first. For every instrument the queue lists candidate parcels with the evidence behind each match, so the clerk can choose every parcel a deed covers.' },
      { icon: 'pentagon', title: 'Divide, combine and retire without losing history', description: 'New parcels start with the parent’s owner, situs, taxing units and history for the mapper to correct. Combined parcels link both ways. Nothing is deleted, and a parcel with past-due taxes is refused.' },
      { icon: 'history', title: 'Ask who owned it, and when', description: 'Look up the ownership in effect on a chosen date, or on January 1 of a tax year, with its source and document number. Earlier dates without enough evidence show an empty result.' },
      { icon: 'landmark', title: 'Catch exemptions at the transfer', description: 'A change of owner flags the parcel for exemption review, because an exemption the seller had does not pass to the buyer, and CAMA is told.' },
      { icon: 'shield-check', title: 'Keep protected owners protected', description: 'Owners whose records are confidential are masked in every screen, export, report and look-up for anyone without the protected-records permission. Every unmasked view is audited.' },
      { icon: 'share', title: 'Hand each change to the next office', description: 'A change another office needs is queued in the same transaction that saves it, then delivered through an adapter for CAMA, the tax office or the county clerk. Staff can see what failed and why, then retry or correct it.' },
    ],
    inquiry: 'How does your district track parcel changes?',
  },
  {
    slug: 'geofara',
    name: 'Geofara',
    category: 'Field mapping',
    summary: 'Map assets, edit boundaries and record inspections in the field on an Android tablet.',
    headline: 'Bring the map to the inspection.',
    introduction: 'Geofara puts GIS editing tools in the hands of field crews. Draw a feature, record what you see and attach a photo while you’re still on site. The Android tablet workspace keeps the map, layers and inspection form within reach.',
    accent: '#c6e266',
    accentInk: '#566b0c',
    motif: 'field',
    frame: 'tablet',
    frameLabel: 'Geofara',
    badges: ['Android tablet', 'Offline-ready', 'PostGIS sync'],
    callouts: [
      { label: 'Capture on site', value: 'GPS · photo · barcode' },
      { label: 'Hand back', value: 'GeoPackage with photos' },
    ],
    highlights: [
      { value: '8', label: 'typed field kinds, from choice lists to JSON' },
      { value: '1', label: 'tap to save a feature and start the next one' },
      { value: '3', label: 'north references for bearings: true, UTM grid or magnetic' },
    ],
    pitch: {
      lead: 'The inspection happens in the field. The record shouldn’t have to wait for the office.',
      answer: ' Geofara puts the map, the form and the camera in one tablet workspace.',
    },
    image: {
      src: '/products/geofara.webp',
      alt: 'Geofara’s layer panel beside a street map with two labeled valves, a dashed trail and a parcel boundary.',
      caption: 'Valves, a trail and a parcel in the Geofara tablet workspace.',
      credits: basemapCredits,
    },
    screenshotIntro: 'Three views from the Android tablet editor show how field observations become features, records and printed maps.',
    screenshots: [
      {
        title: 'Inspect a mapped tree',
        src: '/products/geofara-inspector.webp', width: 1280, height: 800,
        alt: 'Tree T01 selected on the Golden Gate Park sample map, with a highlighted table row and its feature inspector open.',
        caption: 'Select a tree in the sample inventory to see its species, height, trunk diameter and condition alongside its location on the map.',
        credits: basemapCredits,
      },
      {
        title: 'Shape a trail alignment',
        src: '/products/geofara-curve.webp', width: 1440, height: 900,
        alt: 'An orange arc previews a bend in the selected trail segment, with radius, length and an Apply curve control.',
        caption: 'The vertex editor keeps both endpoints fixed while you set the bend. Read the radius and arc length before applying the curve.',
      },
      {
        title: 'Lay out a field map',
        src: '/products/geofara-layout.webp', width: 1440, height: 900,
        alt: 'Page one of a two-page layout with a Golden Gate Park map, a tree legend, a scale bar and a selected notes box.',
        caption: 'Arrange the map, legend and field notes on a printable sheet. The project saves the layout for its next PDF export.',
      },
    ],
    example: {
      title: 'Inspect a row of assets in one visit',
      description: 'For a valve survey, the crew needs a map it can take offline, a consistent inspection form and a file the office can reopen with the photos attached.',
      steps: [
        { title: 'Prepare the area', description: 'Download the basemap while connected. Set up the asset inspection layer with the fields the crew needs at each stop, including condition and photos.' },
        { title: 'Collect the next observation', description: 'Capture the valve’s position, record its condition and take a photo. “Save & collect next” can keep the inspector’s name and clear the observation fields for the next valve.' },
        { title: 'Return the inspection', description: 'Review the records in the attribute table. Export the layer to GeoPackage to hand over the geometry, attributes and photos together.' },
      ],
    },
    features: [
      { icon: 'crosshair', title: 'Capture the location', description: 'Use the tablet’s GPS or a paired GNSS receiver to collect a point or track. Snap a new boundary to an existing vertex or trace a shared edge.' },
      { icon: 'clipboard-list', title: 'Build a form for the job', description: 'Define required fields and choices, scan an asset barcode or show a follow-up question when an inspection response calls for one.' },
      { icon: 'link', title: 'Keep repeat inspections together', description: 'Link each visit to its parent asset. Open the asset to see its related records, then add a new inspection with its own date, observations and attachments.' },
      { icon: 'pentagon', title: 'Edit shared boundaries', description: 'Move a common corner or insert a vertex on a shared edge. Preview the neighboring polygons involved and apply the edits together.' },
      { icon: 'database', title: 'Sync field edits to PostGIS', description: 'Edit a supported PostGIS layer directly, or take an editable copy offline. On reconnect, compare conflicting tablet and database edits before syncing.' },
      { icon: 'printer', title: 'Print a map for the crew', description: 'Set the paper size and map extent, place a legend and scale bar, and add field notes. Export the saved layout to PDF.' },
    ],
    inquiry: 'What does your crew need to capture in the field?',
  },
  {
    slug: 'leveeguard',
    name: 'LeveeGuard',
    category: 'Flood fight operations',
    summary: 'Record levee patrol observations offline and prepare a daily flood fight log from the district’s event records.',
    headline: 'See what changed since the last levee patrol.',
    introduction: 'LeveeGuard gives field crews and district coordinators a shared record of high water. Crews can photograph what they see on patrol, even without cell service. After sync, the district can review reports by levee station and see which response measures are still in place.',
    accent: '#f4a259',
    accentInk: '#9a4a07',
    motif: 'levee',
    frame: 'window',
    frameLabel: 'Flood Fight · prototype',
    badges: ['Prototype', 'Offline-first', 'Field crews + coordinators'],
    callouts: [
      { label: 'No signal needed', value: 'Saved on the device until sync' },
      { label: 'River stage', value: 'USGS gauge · NWS forecast' },
    ],
    highlights: [
      { value: '39', label: 'items on the demonstration district’s routine inspection checklist' },
      { value: '3', label: 'public data sources: USGS gauges, NWS forecasts and the National Levee Database' },
      { value: '2', label: 'map export formats for observations and measures: GeoJSON and KML' },
    ],
    pitch: {
      lead: 'On a levee, the next shift needs to know what the last one saw.',
      answer: ' LeveeGuard keeps every observation, measure and delivery in one shared record, even when the signal drops.',
    },
    image: {
      src: '/products/leveeguard.webp',
      alt: 'An orange flood barrier and sandbags follow a brick walkway beside the high Mississippi River in Baton Rouge.',
      caption: 'Temporary barriers along the Baton Rouge levee during the Mississippi River flood of May 2011.',
      credits: [{ label: 'U.S. Geological Survey', href: 'https://www.usgs.gov/media/images/tiger-dams-reinforce-baton-rouge-levees' }],
    },
    screenshotIntro: 'The prototype displays the name Flood Fight. These screens use demonstration records to show how a district documents its work.',
    screenshots: [
      {
        title: 'See what needs attention',
        src: '/products/leveeguard-overview.webp', width: 1580, height: 960,
        alt: 'Flood Fight coordinator dashboard for a demonstration district, with event counts, maintenance totals and recent activity.',
        caption: 'The district overview shows three open observations, one response measure in place and an overdue maintenance item. Each count opens the records behind it.',
      },
      {
        title: 'Record an inspection finding',
        src: '/products/leveeguard-inspection.webp', width: 1360, height: 960,
        alt: 'Field inspection checklist showing four rated items and an expanded finding marked minimally acceptable.',
        caption: 'The crew has rated four of 39 items on a routine district inspection. For a finding rated minimally acceptable, the crew can record the station, notes and recommended follow-up.',
      },
      {
        title: 'Compare field reports with river stage',
        src: '/products/leveeguard-event-summary.webp', width: 1360, height: 960,
        alt: 'Printable exercise summary with a Missouri River stage chart and two fictional observations listed by levee station.',
        caption: 'This exercise pairs fictional field reports with June 2019 gauge readings at Hermann, Missouri. The chart marks event activation, the river crest and when the exercise threat passed.',
        credits: [
          { label: 'USGS Hermann gauge', href: 'https://waterdata.usgs.gov/monitoring-location/USGS-06934500/' },
          { label: 'National Weather Service flood stages', href: 'https://water.noaa.gov/gauges/HRNM7' },
        ],
      },
    ],
    example: {
      title: 'Hand off the evening patrol',
      description: 'Two crews can report the same spot hours apart. The next shift needs both accounts, the location along the levee and a record of what the district did that day.',
      steps: [
        { title: 'Record what the crew saw', description: 'Open the event on the field device. With a GPS fix, select the observation type and severity, add a note or photo, and save. The device keeps the record until it can sync.' },
        { title: 'Compare reports at the station', description: 'After sync, the coordinator checks the location, time and severity. If an earlier patrol reported the same feature, link the two observations so the next crew can follow both accounts.' },
        { title: 'Prepare the shift handoff', description: 'Choose the event and date for the daily log. Review the observations, measures placed or removed and material deliveries, then print the log or export its CSV for the incoming shift.' },
      ],
    },
    features: [
      { icon: 'activity', title: 'Read the river gauge', description: 'View recent readings on a hydrograph alongside flood stages and the available forecast crest. The observation time tells the coordinator how current the reading is.' },
      { icon: 'construction', title: 'Track temporary measures', description: 'Keep a record of measures placed during an event and follow their removal status. The next shift can distinguish work still in place from work already removed.' },
      { icon: 'truck', title: 'Account for material deliveries', description: 'Record the supplier, ticket number, material and delivered quantity. Keep the ticket photo and its materials cost entry with the event for later review.' },
      { icon: 'clipboard-check', title: 'Turn findings into follow-up work', description: 'Walk a levee segment with the district inspection checklist. Attach notes and photos to individual findings so a coordinator can review them, record deficiencies and sign off on the inspection.' },
      { icon: 'wrench', title: 'Keep an asset’s maintenance history', description: 'Find a gate, culvert or pump station by levee segment and station. Open its record to review work orders, outstanding deficiencies and past maintenance.' },
      { icon: 'share', title: 'Share an event summary', description: 'Coordinators can issue a read-only guest link to an event summary. District staff can also export mapped observations and measures as GeoJSON or KML.' },
    ],
    inquiry: 'What does your district need for the next patrol handoff?',
  },
  {
    slug: 'stormslicer-radar',
    name: 'Stormslicer Radar',
    appIcon: '/products/stormslicer-bookmarks/media/stormslicer.png',
    listed: true,
    category: 'Weather radar',
    summary: 'Watch live radar or replay a past storm, with storm tracks, hail reports and hurricane advisories on one map.',
    headline: 'Watch a storm live, or replay one scan by scan.',
    introduction: 'Stormslicer Radar puts NOAA radar on one map with the storm reports, outlooks and hurricane advisories around it. Follow the latest scans on desktop, iOS, or Android, or load a past storm, pause on any scan and open it in 3D.',
    accent: '#5cc8e2',
    accentInk: '#0a6580',
    motif: 'radar',
    frame: 'window',
    frameLabel: 'Stormslicer Radar',
    badges: ['Desktop + iOS + Android', 'Live and replay', '10-day desktop trial'],
    callouts: [
      { label: 'Live or replay', value: 'Latest scans or a past storm' },
      { label: 'On the same map', value: 'Warnings · reports · storm tracks' },
    ],
    highlights: [
      { value: '30', label: 'minutes ahead, the furthest projection on a tracked storm cell' },
      { value: '72', label: 'hours, the longest radar rainfall estimate you can map' },
      { value: '3', label: 'hurricane wind radii, for winds of 34, 50 and 64 knots' },
      { value: '10', label: 'days of trial on desktop, starting the first time you open the app' },
    ],
    pitch: {
      lead: 'Radar, warnings and storm reports rarely share a screen.',
      answer: ' Stormslicer Radar puts them on one map, and can rewind the radar to the time of a report.',
    },
    image: {
      src: '/products/stormslicer-radar.webp',
      alt: 'Radar reflectivity near Moore, Oklahoma. A band of green, yellow and red echoes runs southwest to northeast and ends in a hook with a pink core west of the KTLX radar site.',
      caption: 'KTLX 0.5° reflectivity near Moore, Oklahoma, 20 May 2013 at 20:08 UTC. Returns from 15 dBZ, north up.',
      credits: [{ label: 'NOAA NEXRAD Level II · KTLX', href: 'https://unidata-nexrad-level2.s3.amazonaws.com/2013/05/20/KTLX/KTLX20130520_200811_V06.gz' }],
    },
    screenshotIntro: 'Five views from the desktop app replay archived NOAA data from the Oklahoma storms of 6 May 2024 and Hurricane Milton.',
    screenshots: [
      {
        title: 'Compare reflectivity and velocity',
        src: '/products/stormslicer-reflectivity-velocity.webp', width: 2310, height: 1333,
        alt: 'Two linked radar panes over western Oklahoma. Reflectivity on the left shows the storms’ echoes; base velocity on the right shows motion toward and away from the radar.',
        caption: 'Choose 2-up to link both maps as you pan, zoom or move through time. Reflectivity shows echo strength, and velocity shows motion toward or away from the radar. Check the timestamps: this KTLX velocity scan came 1 minute 58 seconds before the reflectivity.',
        credits: cartoCredits,
      },
      {
        title: 'Check a hail report against radar',
        src: '/products/stormslicer-hail-report.webp', width: 2145, height: 1268,
        alt: 'A storm report for 1.75-inch hail at Oakwood, Oklahoma, open beside reflectivity, an orange one-hour hail swath and two square hail report symbols.',
        caption: 'An emergency manager estimated 1.75-inch hail in Oakwood. Select the report and choose Show radar at report time: the closest scan came 51 seconds later. The NOAA MRMS swath shows radar estimates of maximum hail size for the hour before.',
        credits: [
          { label: 'NWS Norman local storm report', href: 'https://mesonet.agron.iastate.edu/wx/afos/p.php?pil=LSROUN&e=202405062258' },
          ...cartoCredits,
        ],
      },
      {
        title: 'Compare two forecasts for a hurricane',
        src: '/products/stormslicer-milton-advisories.webp', width: 1250, height: 863,
        alt: 'Radar around Tampa Bay under Hurricane Milton’s forecast cone. The newer forecast track is a solid blue line and the earlier one is a dashed gold line.',
        caption: 'Open Tropical in replay, choose Milton and compare advisory 19A with advisory 17. For 06:00 UTC on 10 October, the newer forecast placed the center 56 nautical miles farther northeast and lowered its wind estimate from 115 to 80 knots.',
        credits: [
          { label: 'National Hurricane Center', href: 'https://www.nhc.noaa.gov/archive/2024/al14/' },
          ...cartoCredits,
        ],
      },
      {
        title: 'Slice through a storm in 3D',
        src: '/products/stormslicer-3d-section.webp', width: 2205, height: 1328,
        alt: 'Three storms drawn in 3D over western Oklahoma, with a line from A to B through the middle storm and its reflectivity cross-section in a panel below.',
        caption: 'In 3D, choose Section and pick two endpoints. The lower panel shows a 34-nautical-mile slice from A to B. When the Level II file includes them, the field menu also offers velocity, differential reflectivity, correlation coefficient and differential phase.',
        credits: [
          { label: 'NOAA NEXRAD Level II · KTLX', href: 'https://unidata-nexrad-level2.s3.amazonaws.com/2024/05/06/KTLX/KTLX20240506_230154_V06' },
          ...cartoCredits,
        ],
      },
      {
        title: 'Read a weather balloon briefing',
        src: '/products/stormslicer-sounding-summary.webp', width: 2040, height: 1331,
        alt: 'The Sounding panel’s summary of the Norman balloon launch, rating severe potential as extreme, beside reflectivity from storms in western Oklahoma.',
        caption: 'Open Sounding and choose Summary. The Norman balloon found strong instability and 54 knots of deep-layer wind shear; expand a topic to see how the observations support it. The radar shows the storms 27 minutes after launch.',
        credits: [
          { label: 'NWS Norman sounding via the Iowa Environmental Mesonet', href: 'https://mesonet.agron.iastate.edu/json/raob.py?ts=202405070000&station=KOUN' },
          ...cartoCredits,
        ],
      },
    ],
    example: {
      title: 'Replay Moore, Oklahoma',
      description: 'The scan at the top of this page came from KTLX near Norman at 20:08 UTC on 20 May 2013. Replay the hour that led up to it, then open the same radar volume in 3D.',
      steps: [
        { title: 'Choose KTLX', description: 'Open the station list and search for Norman or KTLX. Select the radar, then open Review time…' },
        { title: 'Set the end time', description: 'Enter 20 May 2013 at 20:09 UTC. The time you enter ends the window, so choose Previous 1 hour, then Load history.' },
        { title: 'Open the volume in 3D', description: 'Find the 20:08 UTC volume and open 3D. The Level II archive can supply this scan even if the ground map has no data. Choose Section to draw your own west-to-east slice.' },
      ],
    },
    features: [
      { icon: 'history', title: 'Replay a storm from the archive', description: 'Set an end time in UTC with Review time… and pick how much history to load. Pause to inspect a scan, or save the case with Bookmarks… to reopen it later.' },
      { icon: 'route', title: 'Follow a storm cell', description: 'Turn on SCIT and Motion, select a cell and choose Follow storm to keep it centered. Dots mark its past positions, and labels show where it would be in 10, 20 and 30 minutes at the same speed and heading. A trend panel tracks its peak reflectivity, echo top and hail estimates.' },
      { icon: 'triangle-alert', title: 'Check the outlook and the warnings', description: 'In Live, turn on the SPC Day 1 outlook and switch between the overall risk and the tornado, hail or wind probabilities. Open Watches & warnings to check an alert’s area and expiration time, and any hail size or wind speed it lists.' },
      { icon: 'cloud-rain', title: 'Map rotation and rainfall', description: 'Turn on Rotation for peak low-level wind shear over 30 or 60 minutes, or Rainfall for radar estimates over 1 to 72 hours. Both come from NOAA’s Multi-Radar Multi-Sensor system. Rotation alone cannot confirm a tornado.' },
      { icon: 'send', title: 'Send an mPING report', description: 'In Live, turn on mPING to see the past hour of reports. To add yours, pick the point or use your location, choose what you see, review the coordinates and UTC time, and send it to the University of Oklahoma’s mPING project.' },
      { icon: 'wind', title: 'Check hurricane wind risk beyond the cone', description: 'In Tropical, turn on Wind radii and choose a forecast time to see how far winds of 34, 50 or 64 knots may reach, or compare the five-day wind probabilities for a listed location. In Live, Watches & warnings lists hurricane, tropical storm and storm surge alerts, including coastal zones with no shaded area on the map.' },
    ],
    trial: {
      title: 'Your first 10 days with Stormslicer',
      description: 'A new desktop installation starts with a 10-day trial, and you can activate it at any point.',
      steps: [
        { title: 'Start without a key', description: 'The trial starts the first time you open the installed app, even without an internet connection. It runs for 10 consecutive days, including time when the app is closed.' },
        { title: 'Activate when you’re ready', description: 'Choose Enter key during the trial, or enter your key on the Unlock Stormslicer screen after it ends. The trial banner and License settings show how much time is left.' },
        { title: 'Keep the license offline', description: 'Activation happens online. After that, the license works without a connection. Live and archived weather data still need the internet.' },
      ],
      note: 'For safety decisions, follow official National Weather Service warnings and local emergency guidance.',
    },
    resources: [
      { label: 'User guide', href: '/products/stormslicer-guide' },
      { label: 'Storm case library', href: '/products/stormslicer-cases' },
    ],
    // Android testers are added in Google Play by the email of their Google account.
    beta: {
      label: 'Join the beta',
      subject: 'Join the Stormslicer Radar beta',
      body: 'Hello 372 GeoMedia,\n\nPlease add me to the Stormslicer Radar beta.\n\nPlatforms (desktop, iOS, Android): \nGoogle Play account email (Android only): ',
    },
    legalLinks: [
      { label: 'Terms of use', href: '/products/stormslicer-terms' },
      { label: 'Android privacy policy', href: '/products/stormslicer-android-privacy' },
      { label: 'iOS privacy policy', href: '/products/stormslicer-ios-privacy' },
    ],
    inquiry: 'Which storm would you replay first?',
  },
];

export const listedProducts = products.filter(product => product.listed);
