# Halfway — a quiet photo journal

A minimal, single-page photography portfolio for 23 everyday photographs. Built with plain HTML, CSS and JavaScript: no framework, no build step, no external dependencies.

## Live site

https://beau-beau-hhh.github.io/halfway-photo-journal/

## Open the site

- **Double-click `index.html`**, or
- serve this folder locally:

  ```powershell
  python -m http.server 8000
  ```

  Then visit `http://localhost:8000`.

## What is included

- **One quiet opening image** with a short introduction and an understated editorial layout.
- **A three-column photo collection** (two columns on tablet, one on mobile) with three themes: Night, Vista and Detail.
- **Full-screen lightbox** with large images, a short caption, previous / next controls, keyboard navigation (`←`, `→`, `Home`, `End`, `Esc`), swipe gestures, and click-outside-to-close.
- **Random frame** buttons in three places.
- **Responsive, accessible and offline-ready**: reduced-motion support, visible focus states, labelled controls, local assets and responsive WebP images.

## Structure

```text
.
├── index.html                 Page structure and copy
├── style.css                  Visual system and responsive rules
├── app.js                     Gallery, filters, lightbox and random controls
├── preview/                   Final screenshots
├── assets/
│   ├── favicon.svg
│   ├── photos-data.js         Titles, captions, categories and image dimensions
│   └── photos/
│       ├── sm/                Small WebP images
│       ├── md/                Medium WebP images
│       └── full/              Full-size WebP images
└── *.jpg                      Original photographs, untouched
```

## Editing the collection

1. Add a new WebP under `assets/photos/sm/`, `md/` and `full/` using the next number (for example `24.webp`).
2. Append an entry to `assets/photos-data.js` with its number, category (`night`, `vista` or `detail`), title, caption and dimensions.
3. The current copy refers to 23 photographs; update the counts in `index.html` if you add or remove images.

## Design notes

- **Palette:** warm paper `#f5f1e8`, soft charcoal `#1a1a17`, and a single terracotta accent `#c55433` drawn from the rain-lit truck and street lamps.
- **Type:** Georgia for display and caption titles, Helvetica Neue / Arial for small labels.
- **Approach:** fewer elements, generous whitespace, one strong opening photograph and captions kept out of the way until a photo is opened.
- No locations, cameras or dates have been invented for the photographs.
