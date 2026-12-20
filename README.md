# ORBIT — 3D Portfolio Template

An interactive portfolio for designers, studios and creators. Your work floats in a 3D ring around a liquid-chrome object. The template includes animated pages for About, Clients and Contact. No build step, no framework, no database: it is plain HTML, CSS and JavaScript.

**Everything you need to edit is in one file: `config.js`.**

---

## 1. Quick start

The site uses JavaScript modules, so browsers will not run it if you double-click `index.html`. Open it through a small local server instead:

```bash
# in this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

Any of these also works: `npx serve`, the VS Code "Live Server" extension, or MAMP/XAMPP.

## 2. Folder structure

```
index.html          page skeleton + SEO tags
config.js           ← YOUR CONTENT, COLOURS AND SETTINGS
css/style.css       styles
js/main.js          3D scene & animations (no need to edit)
assets/
  favicon.svg       browser tab icon
  og-image.jpg      preview image for WhatsApp / X / LinkedIn shares
  projects/<slug>/  your project images & videos
vendor/             three.js, GSAP and the Archivo font (bundled locally; no CDN)
```

## 3. Editing content (`config.js`)

| Section | What it controls |
|---|---|
| `SITE` | Studio name, wordmark, email, phone, logo (SVG), header clocks, social links, every UI label |
| `THEME` | Colours (background, text, Clients-page accent, sphere accent) and font |
| `FEATURES` | Turn the loader, sound, clocks, auto-scroll and dark-mode toggle on or off |
| `CATEGORIES` | Filter list on the Works page |
| `PROJECTS` | Your projects |
| `CLIENTS` | Client names (Clients page + rotating logo row) |
| `ABOUT` | About text blocks and the info columns at the bottom |

Save the file and refresh the browser to see your changes.

### Adding a project

1. Make a folder: `assets/projects/my-project/`
2. Put your images in it, e.g. `cover.jpg`, `01.jpg`, `02.jpg`, `03.mp4`
3. Add an entry to `PROJECTS`:

```js
{
  slug: 'my-project',              // unique, used in the URL: #/project/my-project
  client: 'Client Name',
  title: 'Project Title',
  cat: 'social',                   // a category id from CATEGORIES
  featured: true,                  // also show under "Featured Work"
  year: 2026,
  desc: 'One or two sentences about the project.',
  cover: 'assets/projects/my-project/cover.jpg',
  images: [
    'assets/projects/my-project/01.jpg',
    'assets/projects/my-project/02.jpg',
    'assets/projects/my-project/03.mp4',   // videos autoplay, muted and looped
  ],
},
```

**Image tips**
- **Cover** (the 3D card): any ratio works. The card follows the image's shape. About 1000 px on the long side is plenty.
- **Gallery images**: 1600–2000 px wide, JPG or WebP, ideally under 400 KB each. Compress them with [squoosh.app](https://squoosh.app).
- **Videos**: MP4 (H.264), short loops, ideally under 5 MB.
- If you leave out `cover` and `images`, the template draws a placeholder poster from `colors`, which is handy while you prepare real images.

### Changing the logo

Replace `SITE.logo` with your own SVG code. Use `fill="currentColor"` / `stroke="currentColor"` so it follows the theme colours. Also replace `assets/favicon.svg`.

### Changing colours

Edit `THEME` in `config.js`. `accent` is the background of the Clients page. Pick a colour that reads well with `accentInk`, the text colour on top of it.

### Changing the font

1. Put your `.woff2` files in `vendor/fonts/` and add `@font-face` rules to `vendor/fonts/fonts.css`. You can also link a Google Fonts stylesheet in `index.html`.
2. Set `THEME.font` to the family name.

The giant About title and the posters look best with a **variable font that has a width axis** (such as Archivo, Roboto Flex or Bricolage Grotesque).

## 4. SEO & sharing

In `index.html`, update `<title>`, `meta description`, the `og:` tags and `theme-color`. Replace `assets/og-image.jpg` with a 1200 × 630 image of your own.

## 5. Publishing

Because the site is static, you can upload the whole folder to any host:

- **Netlify**: drag the folder onto app.netlify.com/drop
- **Vercel**: `npx vercel` in this folder
- **GitHub Pages**: push to a repo, then go to Settings → Pages
- **Shared hosting / cPanel**: upload everything to `public_html`

You can use your own domain on all of the above.

## 6. Performance & compatibility

- **Phones and low-power devices** automatically get a lighter 3D scene (fewer polygons, lower pixel ratio, no antialiasing).
- **No WebGL** (very old devices, or WebGL switched off): the site shows a plain, scrollable grid of your projects instead of the 3D gallery. To preview it, open `index.html?nowebgl`.
- **Reduced motion**: when the visitor's OS asks for less motion, auto-scroll and most animation are toned down.
- **Supported browsers**: current Chrome, Edge, Safari and Firefox on desktop and mobile.

## 7. Keyboard & accessibility

- `↑` / `↓` scroll the Works gallery and the Clients list. `Esc` closes a project.
- The project panel traps focus while it is open. Screen readers get a plain list of every project with links.

## 8. Credits & licences

| Component | Licence |
|---|---|
| [three.js](https://threejs.org) r170 | MIT (`vendor/three/LICENSE`) |
| [GSAP](https://gsap.com) 3.13 | GSAP Standard "no charge" license: https://gsap.com/standard-license |
| [Archivo](https://fonts.google.com/specimen/Archivo) font | SIL Open Font License 1.1 (`vendor/fonts/OFL.txt`) |

All demo content (studio name, clients, projects, posters and images) is fictional placeholder material. Replace it with your own.
