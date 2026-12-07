# UX//Raw portfolio

Nadir Shaikh's portfolio, built with [Astro](https://astro.build) as a static site (`https://uxraw.vercel.app`).

## Commands

```bash
npm install        # once
npm run dev        # local dev server
npm run build      # static site into dist/
npm run preview    # serve dist/ locally
```

## Structure

```
public/                 served as-is at the site root
  assets/               CSS, JS, images, logos (same URLs as before: /assets/...)
  resume/               Nadir-Shaikh-Resume.pdf / .docx / .txt
  robots.txt, llms.txt, sitemap.xml, favicon.ico, 404.html
  play/                 Pixel Valley game, served at /play/ (plain HTML/JS, no build; copy of portfolio-game-og)
src/
  layouts/Base.astro    <head> (SEO, social cards, JSON-LD, fonts, CSS), preloader, menu, footer, scripts
  components/           Header, PopupMenu, Footer, Preloader, ProjectCard
  data/projects.js      every project once, in importance order. Drives the Work grid,
                        the home page Featured Work rail and each "Next projects" block
  pages/
    index.astro         home
    contact/index.astro
    work/index.astro    Work page (project grid generated from data/projects.js)
    work/<slug>.astro   one file per case study  ->  /work/<slug>/
vercel.json             security headers + build settings
resume-src/             source and build script for the resume (see its README)
```

## Common edits

- **Change the header, menu, footer, preloader or scripts**: edit the component or `Base.astro` once.
- **Reorder projects, rename one, change a logo cover or a year**: edit `src/data/projects.js`.
- **Add a project**: copy an existing file in `src/pages/work/`, edit its text, and add one entry to
  `src/data/projects.js`. Then add its URL to `public/sitemap.xml`.
- **Page title, description and social-card text**: the `meta` block at the top of each page file.

The animation scripts (GSAP, jQuery, Lenis, jarallax) are loaded from `public/assets/js/` exactly as before.
