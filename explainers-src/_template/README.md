# Explainer page template

The scripts behind the explainer posts (`/posts/<slug>/`): `template.v2.js`, which turns the article markup into the page, and `figures.v1.js`, the toolkit for interactive figures (`plx`, with d3).

This is a copy of the [Parallax article template](https://github.com/parallx-ai/article-template) (commit in `UPSTREAM`), which is itself a fork of the [Distill template](https://github.com/distillpub/template). Both are under the Apache License 2.0 (`LICENSE`, `AUTHORS`). Files changed here say so in their headers.

## What is changed from upstream

- **No Parallax branding.** The name, wordmark, logos, favicon and Inter font are removed. The Parallax name and logos are not covered by the code licence.
- **The site's header and footer.** `src/distill-components/site-brand.js` holds the site name, the tabs (blog, home), the footer text and the journal name. `distill-header-template.js` and `distill-footer-template.js` lay them out like the site's navbar and footer.
- **The site's theme.** `src/helpers/theme.js` reads and writes the same `localStorage` key as the main site (`theme`: `system`, `light` or `dark`), so the two stay in step. With nothing stored, both are light. The header has the same three-way toggle.
- **The site's colours and fonts.** `src/styles/brand-tokens.css` and `src/styles/article-tokens.css` (renamed from `parallax-tokens.css`) set the CSS variables. Internal names (`--plx-*`, `plx`) are kept, so upstream changes still merge.
- **A wider text column.** 816px instead of 680px (`--plx-text-width` in `article-tokens.css`). The margin notes, margin footnotes and contents list need a 1280px window instead of 1100–1150px, so the margin stays as wide as upstream.
- **Only the HTML route.** The LaTeX converter, the CLI, the dev server, the examples and the build-time transforms are left out.

## Building

```bash
bin/build-explainers
```

That runs `npm ci` (the first time) and `npm run build` here, then copies `dist/template.v2.js`, `dist/figures.v1.js` and `dist/katex/` to `assets/explainers/`, with the licence and a NOTICE. `dist/` and `node_modules/` are not committed. `assets/explainers/` is.

While working on the template, `npm run dev` rebuilds `dist/` on every change. Run `bin/build-explainers` when you are done.

## Updating from upstream

Clone the upstream repository, diff it against the commit in `UPSTREAM`, and apply the changes that touch the files kept here. Then rebuild, and check the sample post (`_posts/explainers/2026-12-17-explainer-demo.md`, served with `bundle exec jekyll serve --unpublished`) in light and dark mode at desktop and phone widths.
