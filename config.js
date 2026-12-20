/* ==========================================================================
   ORBIT — 3D Portfolio Template
   ---------------------------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT.
   Everything below is demo content. Replace it with your own.
   Full guide: README.md
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. SITE — identity, contact, socials, labels
   -------------------------------------------------------------------------- */
export const SITE = {
  name: 'ORBIT STUDIO',            // used in titles & posters
  wordmark: 'ORBITSTUDIO',         // giant title on the About page (no spaces looks best)
  tagline: 'Branding & Social Media Design',
  year: 2026,                      // footer copyright year
  email: 'hello@orbit.studio',
  phone: '+62 812 0000 0000',      // set to '' to hide the phone block

  // Logo as inline SVG. Use fill/stroke="currentColor" so it follows the theme.
  // Wide logos work best (about 64 × 28).
  logo: `<svg viewBox="0 0 64 28" fill="none" aria-hidden="true"><ellipse cx="31" cy="14.5" rx="27" ry="8.5" transform="rotate(-10 31 14.5)" stroke="currentColor" stroke-width="5"/><circle cx="52" cy="6" r="4.2" fill="currentColor"/></svg>`,

  // Two live clocks in the header. Time zones: https://en.wikipedia.org/wiki/List_of_tz_database_time_zones
  clocks: [
    { label: 'JAKARTA (ID)', tz: 'Asia/Jakarta' },
    { label: 'TOKYO (JP)', tz: 'Asia/Tokyo' },
  ],

  socials: [
    { label: 'INSTAGRAM', url: 'https://instagram.com/' },
    { label: 'X (TWITTER)', url: 'https://x.com/' },
    { label: 'LINKEDIN', url: 'https://linkedin.com/' },
    { label: 'WHATSAPP', url: 'https://wa.me/' },
  ],

  // Every piece of interface text, so the template can be translated.
  labels: {
    nav: { works: 'WORKS', about: 'ABOUT', clients: 'CLIENTS', contact: 'CONTACT' },
    clientsIntro: 'SELECTED CLIENTS',
    viewWork: 'VIEW WORK',
    soundOn: 'SOUND ON',
    soundOff: 'SOUND OFF',
    soundHint: 'CLICK TO ENABLE SOUND',
    scrollHint: 'SCROLL / DRAG TO EXPLORE',
    aboutHint: 'SCROLL TO DISCOVER',
    wave: 'WAVE',
    index: 'INDEX',
    emailLabel: '(EMAIL)',
    phoneLabel: '(DIRECT LINE)',
    copied: 'COPIED TO CLIPBOARD',
    loading: 'LOADING EXPERIENCE',
    meta: { client: '[CLIENT]', category: '[CATEGORY]', year: '[YEAR]' },
  },
};

/* --------------------------------------------------------------------------
   2. THEME — colours & font
   -------------------------------------------------------------------------- */
export const THEME = {
  paper: '#ffffff',     // main background
  ink: '#0a0a0a',       // main text colour
  muted: '#8a8a8a',     // secondary text
  accent: '#d4ff3a',    // background of the Clients page
  accentInk: '#0a0a0a', // text colour on the accent background
  heroAccent: '#ff2d6f',// colour of the small orbiting spheres

  // Font: must be a variable font with a width axis for the best result.
  // To use another font, load it in index.html and change the family here.
  font: 'Archivo',
};

/* --------------------------------------------------------------------------
   3. FEATURES — switch parts of the experience on or off
   -------------------------------------------------------------------------- */
export const FEATURES = {
  loader: true,          // intro counter
  sound: true,           // ambient sound + UI clicks (generated, no audio files)
  clocks: true,          // header clocks
  autoScroll: true,      // works gallery drifts slowly on its own
  darkMode: {            // the "invert" toggle in the footer
    enabled: true,
    label: 'AFTER DARK',
  },
};

/* --------------------------------------------------------------------------
   4. CATEGORIES — filters on the Works page.
      'featured' is special: it shows projects with featured: true.
   -------------------------------------------------------------------------- */
export const CATEGORIES = [
  { id: 'featured', label: 'Featured Work' },
  { id: 'social', label: 'Social Media' },
  { id: 'thumbnails', label: 'Thumbnails' },
  { id: 'music', label: 'Music' },
  { id: 'corporate', label: 'Corporate' },
  { id: 'logos', label: 'Logos' },
];

/* --------------------------------------------------------------------------
   5. PROJECTS
   ---------------------------------------------------------------------------
   slug      unique id, used in the URL (#/project/<slug>). Letters, numbers, dashes.
   client    client name
   title     project title
   cat       one of the category ids above (not 'featured')
   featured  true = also shown under "Featured Work"
   year      number
   desc      short description shown in the project panel
   cover     (optional) image used on the 3D card, e.g. 'assets/projects/my-slug/cover.jpg'
   images    (optional) gallery for the project panel. Images (.jpg .png .webp .gif)
             or videos (.mp4 .webm) — videos autoplay muted & looped.
   colors    [background, text, accent] — only used for the auto-generated poster
             when a project has no cover/images.
   -------------------------------------------------------------------------- */
export const PROJECTS = [
  {
    slug: 'neon-drift-season-2', client: 'Kilat Media', title: 'Neon Drift Season 2', cat: 'social', featured: true, year: 2025,
    desc: 'Art direction for a weekly street-racing web series. Deliverables included episode key visuals, social cutdowns, stream overlays and an animated title card system.',
    cover: 'assets/projects/neon-drift-season-2/cover.jpg',
    images: [
      'assets/projects/neon-drift-season-2/01.jpg',
      'assets/projects/neon-drift-season-2/02.jpg',
      'assets/projects/neon-drift-season-2/03.jpg',
    ],
    colors: ['#1b0f3b', '#f4f1ff', '#ff3dbb'],
  },
  { slug: 'rajawali-esports-worlds', client: 'Rajawali Esports', title: 'Road To Worlds', cat: 'social', featured: true, year: 2026, colors: ['#05214a', '#ffffff', '#3ad1ff'],
    desc: 'Campaign identity for a championship run: matchday posters, roster announcements, LED screen loops and a full toolkit for the social team.' },
  { slug: 'midnight-league-finals', client: 'Titan League', title: 'Midnight League Finals', cat: 'corporate', featured: true, year: 2025, colors: ['#0d0d0d', '#f5f5f5', '#c6ff3d'],
    desc: 'Event branding for a late-night five-a-side tournament, from ticketing and signage to broadcast graphics and end credits.' },
  { slug: 'senja-radio-sessions', client: 'Senja Radio', title: 'Senja Sessions', cat: 'music', featured: true, year: 2024, colors: ['#ff7a2f', '#1a0d05', '#ffd84a'],
    desc: 'Cover art and visual identity for a live acoustic series recorded at sunset. Includes single covers, canvas loops and concert posters.' },
  { slug: 'kaiju-records-monolith', client: 'Kaiju Records', title: 'Monolith', cat: 'music', featured: true, year: 2025, colors: ['#e8e4da', '#111111', '#ff3b30'],
    desc: 'Album artwork and rollout visuals for a debut record: teaser posters, tracklist reveal, merch graphics and vinyl packaging.' },
  { slug: 'pixel-harbor-tierlist', client: 'Pixel Harbor', title: 'The Big Tierlist', cat: 'thumbnails', featured: true, year: 2025, colors: ['#ffe600', '#111111', '#ff2d55'],
    desc: 'A thumbnail system for a long-running talk show, built for click-through: bold type, expressive cut-outs and a reusable template library.' },
  { slug: 'oktaf-gaming-pop-quiz', client: 'Oktaf Gaming', title: 'Pop Quiz Live', cat: 'thumbnails', featured: false, year: 2024, colors: ['#2a7bff', '#ffffff', '#ffcf2a'],
    desc: 'Show packaging for a live trivia stream: thumbnails, waiting screens, score overlays and question cards.' },
  { slug: 'hypernova-launch', client: 'Hypernova', title: 'Introducing Hypernova', cat: 'corporate', featured: true, year: 2024, colors: ['#ffffff', '#0b0b0b', '#5b3dff'],
    desc: 'Launch identity for a creator agency: logo, typography, pitch deck, website art direction and launch film styleframes.' },
  { slug: 'lumen-fc-awards', client: 'Lumen FC', title: 'Lumen Awards 2025', cat: 'corporate', featured: false, year: 2025, colors: ['#151515', '#ffffff', '#ff4d2e'],
    desc: 'Ceremony branding for an annual awards night: stage screens, nominee cards, trophy renders and social recap assets.' },
  { slug: 'jungle-byte-free-wheel', client: 'Jungle Byte', title: 'Free Wheel Season 4', cat: 'social', featured: false, year: 2024, colors: ['#e9203f', '#ffffff', '#ffd2d9'],
    desc: 'Season key art and episode templates for a cycling travel series, designed to scale across YouTube, Instagram and TikTok.' },
  { slug: 'bayu-sound-poster', client: 'Bayu Sound', title: 'Tour Poster', cat: 'music', featured: false, year: 2023, colors: ['#0f0f0f', '#f2f2f2', '#9e9e9e'],
    desc: 'A black and white tour poster series with city-specific variations and a matching ticket design.' },
  { slug: 'echo-park-paranoid', client: 'Echo Park', title: 'Paranoid', cat: 'music', featured: false, year: 2023, colors: ['#3d0b0b', '#ffe9e0', '#ff5a36'],
    desc: 'Single artwork and lyric visualiser frames for an alternative rap release.' },
  { slug: 'velvet-room-vs', client: 'Velvet Room', title: 'Versus', cat: 'thumbnails', featured: true, year: 2026, colors: ['#bfe3ff', '#0a2a66', '#ffffff'],
    desc: 'Thumbnail and key art for a head-to-head challenge format, with a modular VS layout the editors can reuse every week.' },
  { slug: 'circuit-9-hustle', client: 'Circuit 9', title: 'Hustle Games Offline', cat: 'social', featured: true, year: 2025, colors: ['#b6ff3b', '#111111', '#2b6b00'],
    desc: 'Identity for an offline gaming tournament: bracket graphics, top 8 announcements, merch and venue signage.' },
  { slug: 'nimbus-mark', client: 'Nimbus', title: 'Nimbus', cat: 'logos', featured: false, year: 2024, colors: ['#f4f4f4', '#111111', '#4f7cff'],
    desc: 'Logo mark and wordmark for a cloud storage start-up, with a compact icon built for app stores and favicons.' },
  { slug: 'teratai-co-mark', client: 'Teratai & Co', title: 'Teratai', cat: 'logos', featured: false, year: 2025, colors: ['#123d2b', '#f3efe2', '#e8b04a'],
    desc: 'A botanical monogram and brand system for a tea house, from packaging to storefront.' },
  { slug: 'quasar-mark', client: 'Quasar', title: 'Quasar', cat: 'logos', featured: false, year: 2026, colors: ['#0b0b0b', '#ffffff', '#ff3dbb'],
    desc: 'Logo and motion signature for a music-tech label, designed to animate in under one second.' },
  { slug: 'skyline-gg-recap', client: 'Skyline GG', title: 'Year In Review', cat: 'corporate', featured: false, year: 2025, colors: ['#ff2d55', '#ffffff', '#1b1b1b'],
    desc: 'A year-in-review campaign with data-driven posters, a recap film and a shareable stats card generator.' },
];

/* --------------------------------------------------------------------------
   6. CLIENTS — names on the Clients page and the rotating row on Works
   -------------------------------------------------------------------------- */
export const CLIENTS = [
  'NORTHWIND', 'PIXEL HARBOR', 'KAIJU RECORDS', 'LUMEN FC', 'SATURN MEDIA', 'BLOK ARENA',
  'VANTA LABS', 'HYPERNOVA', 'OKTAF GAMING', 'RIMBA FEST', 'SOLARA', 'MERIDIAN TV',
  'KOI COLLECTIVE', 'ECHO PARK', 'TITAN LEAGUE', 'NEON CARTEL', 'BAYU SOUND', 'ZEPHYR',
  'MONOLITH', 'RAJAWALI ESPORTS', 'AURORA CLUB', 'CIRCUIT 9', 'PAPER PLANE', 'VELVET ROOM',
  'KILAT MEDIA', 'ORCA STUDIOS', 'HALCYON DIGITAL', 'SENJA RADIO', 'QUASAR', 'STATIC FM',
  'BROKEN COMPASS', 'JUNGLE BYTE', 'TERATAI & CO', 'MAJOR ARCADE', 'NIMBUS', 'OASIS LIVE',
  'PRISMATIKA', 'RUANG KOPI', 'SKYLINE GG', 'TERRA NOVA',
];

/* --------------------------------------------------------------------------
   7. ABOUT — text blocks alternate left / right of the 3D object.
      Keep lines short (2–4 words) for the staircase effect.
   -------------------------------------------------------------------------- */
export const ABOUT = {
  blocks: [
    { side: 'l', lines: ['WE ARE AN', 'INDEPENDENT DESIGN', 'STUDIO WORKING', 'BETWEEN JAKARTA', 'AND TOKYO, WITH', 'TEN YEARS OF', 'EXPERIENCE IN THE', 'CREATIVE INDUSTRY.'] },
    { side: 'r', lines: ['IT STARTED IN A', 'BEDROOM, MAKING', 'POSTERS FOR', 'FRIENDS\u2019 BANDS', 'AND LOCAL', 'TOURNAMENTS.'] },
    { side: 'l', lines: ['WHAT BEGAN AS', 'A PLAYGROUND', 'FOR EXPERIMENTS', 'SLOWLY TURNED', 'INTO A PRACTICE', 'SHAPED BY INTERNET', 'CULTURE AND A', 'LOVE FOR IMAGES.'] },
    { side: 'r', lines: ['TODAY WE PARTNER', 'WITH BRANDS, ARTISTS', 'AND CREATORS ACROSS', 'GAMING, MUSIC', 'AND ENTERTAINMENT,', 'BUILDING IDENTITIES', 'THAT FEEL ALIVE', 'ON EVERY SCREEN.'] },
    { side: 'l', lines: ['OUTSIDE THE STUDIO', 'WE CHASE GOOD', 'ARCHITECTURE,', 'STREET FASHION,', 'FILM PHOTOGRAPHY', 'AND LONG', 'NIGHT RUNS.'] },
  ],
  // Columns at the end of the About page. Socials come from SITE.socials.
  columns: [
    { title: '(LANGUAGES)', items: ['INDONESIAN', 'ENGLISH', 'JAPANESE'] },
    { title: '(SERVICES)', items: ['VISUAL IDENTITY', 'ART DIRECTION', 'SOCIAL MEDIA DESIGN', 'TEMPLATE DESIGN', 'YOUTUBE THUMBNAILS', 'PITCH DECKS', 'PRINT DESIGN'] },
  ],
};
