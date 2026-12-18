# Explainer posts

Long, figure-heavy posts written in Markdown and published as Distill-style pages. Each has numbered sections and equations, margin notes, hover citations, footnotes and interactive figures.

An explainer is an ordinary post with `layout: explainer` in its front matter. When Jekyll builds the site, `_plugins/explainer.rb` renders it with Pandoc instead of kramdown and the post layout. This happens on every `jekyll build` and `jekyll serve`, locally and on GitHub, so there is no separate build step. The blog list, tags and archives show it like any other post.

```
_posts/explainers/
  2026-12-17-my-slug.md    the post, in Pandoc Markdown → /posts/my-slug/
  2026-12-17-my-slug/      its files, copied next to the page
    figures/               static images, and the fallback image of every widget
    widgets/               interactive figures, one script each
    _make_figures.py       names starting with "_" stay off the site

explainers-src/
  _pandoc/                 the Lua filter and page template that Pandoc uses
  _template/               the page scripts (see _template/README.md)
assets/explainers/         the built page scripts, shared by every explainer
```

Keep explainer posts in `_posts/explainers/`. Jekyll reads posts in subfolders as usual, and Prettier skips this folder: it would break Pandoc syntax such as `$$ … $$ {#eq-name}`.

## Writing an explainer

1. Copy the sample, `_posts/explainers/2026-12-17-explainer-demo.md` and its folder `2026-12-17-explainer-demo/`, to a new date and slug. Name the folder exactly like the post, or after its slug alone (`my-slug/`). The slug becomes the URL, `/posts/my-slug/`. It must not be a year, `tag` or `category`, since those URLs belong to the blog archives.
2. Delete `published: false` from the front matter (the sample has it so that it never goes live).
3. Run `bundle exec jekyll serve` and open `http://localhost:4000/posts/my-slug/`. Each time you save, Jekyll rebuilds the page within a few seconds. Pandoc's warnings appear in the server's output, marked `Explainer:`. They report a citation key missing from the .bib, a reference to an id that does not exist, and a figure, widget or fallback image whose file is missing.

As with other posts, a post you haven't committed is not on the live site. To keep one in git without publishing it, set `published: false`, and preview it with `bundle exec jekyll serve --unpublished`.

This needs Pandoc 3.0 or newer (`brew install pandoc`). Without Pandoc, a local build shows a placeholder for each explainer. A production build fails instead, so GitHub never publishes a placeholder. The site's GitHub workflows install Pandoc 3.4.

## Front matter

```yaml
---
layout: explainer
title: "Reading a 21 cm power spectrum"
description: "One or two sentences, shown under the title, on the blog list and in link previews."
date: 2026-12-17
authors:
  - name: Nicholas Kern
    url: https://nkern.github.io
    affiliations:
      - name: An institute
        url: https://example.org
bibliography: ../../_bibliography/papers.bib # relative to the post
tags: [explainer]
links: # optional badges in the byline, two to a line
  - https://arxiv.org/abs/2010.15892 # arXiv icon, "2010.15892"
  - https://github.com/BayesLIM/emupy # GitHub icon, "emupy"
  - name: Slides # or set the name, and the icon (a Font Awesome or Academicons class)
    url: https://example.org/talk.pdf
    icon: fa-solid fa-person-chalkboard
toc: true # the table of contents (default true)
backdrop: widgets/backdrop.js # optional: a script that draws behind the title
image: https://nkern.github.io/posts/my-slug/figures/card.png # optional link-preview image
macros: # optional KaTeX macros
  \R: "\\mathbb{R}"
permalink: /posts/my-slug/ # optional; this is the default
---
```

As for any post, the date comes from the file name unless `date:` sets it. `links:` works the same way in ordinary posts. A badge's icon and name follow from its address unless given: arXiv links show the arXiv logo and number, GitHub links the GitHub logo and repository, DOI links the DOI logo, and anything else a link icon and the host name.

## Markdown

The syntax is Pandoc's Markdown, with Quarto's syntax for cross-references, so a post can also be rendered with Quarto.

| Write | You get |
| --- | --- |
| `# Section {#sec-name}` | a numbered section (`#` is the top level; the title is above it) |
| `## Subsection` | a numbered subsection |
| `# Heading {.unnumbered}` | a section without a number, not in the contents |
| `# Heading {.appendix}` | starts the lettered appendices (A, B...) at the end of the article |
| `[@key]`, `[@a; @b]` | a numbered citation; hover shows the reference |
| `@key` | "Kern et al. [1]": the authors' names from the .bib, then the citation |
| `[-@key]` | the citation without names |
| `@{2017ApJ...848...23K}` | braces around keys with dots in a row, as ADS keys have |
| `[^1]` and `[^1]: text` | a footnote (in the margin on wide screens) |
| `$x$`, `$$x$$` | inline and display maths (KaTeX) |
| `$$x$$ {#eq-name}` | a numbered equation |
| `@eq-name` | "Eq. (2)", a link to it |
| `![caption](figures/x.png){#fig-name}` | a numbered figure; add `fig-alt="..."` for alt text, `width=80%` to shrink it |
| `@fig-name` | "Figure 1", a link to it |
| a table, then `: caption {#tbl-name}` | a numbered table; `@tbl-name` gives "Table 1" |
| `@sec-name` | "Section 2", a link to it |
| `::: aside` ... `:::` | a margin note |
| `::: {.l-page}` ... `:::` | wider content; see layouts below |
| `::: acknowledgements` ... `:::` | moved to the end of the article, under "Acknowledgements" |
| ` ```python ` | highlighted code: python, javascript (js), bash (sh), html, css, lua, go, julia, markdown, bibtex |

A margin note goes beside the element just before it. Put it after the paragraph it belongs to, not after a wide figure: a figure that reaches into the margin leaves the note on a row of its own, with a gap in the text.

Paths to figures and widgets are relative to the post's folder: write `figures/x.png`, not `2026-12-17-my-slug/figures/x.png`.

**Citations.** Only the cited entries go into the page. In the reference list, author lists longer than 10 are cut to the first three and "et al.", and AAS journal macros (`\apj`, `\mnras`...) are spelled out.

### Layouts

Add a class to a figure or a `:::` div to set its width:

| Class | Width |
| --- | --- |
| (none) | the text column |
| `.l-body-outset` | slightly wider than the text |
| `.l-page` | the text column plus both margins |
| `.l-page-outset` | a little wider than that |
| `.l-screen` | the whole window |
| `.l-screen-inset` | the whole window, less a small inset |
| `.l-gutter` | the right margin only |

## Interactive figures (widgets)

```markdown
::: {#fig-name .widget .l-page src="widgets/name.js" fallback="figures/name.png" height="420px"}
The caption, with $maths$ and [@citations] as usual.
:::
```

- **Every widget needs a `fallback` image.** It is a static picture of the widget, shown when JavaScript is off, and the build warns if it is missing. Make it from the same model as the widget, at the widget's starting values (the sample's `_make_figures.py` does this).
- `height` keeps space for the widget before it draws, so the page does not jump.
- `fig-alt="..."` sets the fallback image's alt text; the default is the caption.

A widget is a plain script that loads after its figure. `figures.v1.js` (`plx`, and `d3`) is already loaded, and the script reads its mount point from `document.currentScript.dataset.mount`:

```js
(() => {
  const mount = document.currentScript.dataset.mount;
  const state = plx.state({ amplitude: 1 });
  const fig = plx.figure(mount, (el, context) => {
    // Draws when the figure comes into view, and again when its width changes.
    // context.width is the width; context.watch(state, fn) follows the controls.
    const controls = d3.select(el).append('div').attr('class', 'widget-controls');
    plx.slider(controls.node(), { state, key: 'amplitude', min: 0, max: 2, step: 0.1, label: 'Amplitude' });
    const c = plx.chart(el, { height: 300 });
    plx.axes(c, { xLabel: 'x', yLabel: 'y' });
    context.watch(state, ({ amplitude }) => { /* update the chart */ });
  });
  document.addEventListener('themechange', () => fig.redraw()); // follow the light/dark toggle
})();
```

The page offers two helper classes: `widget-controls` for a row of controls and `widget-readout` for a line of text under them. For colours that follow the theme, read the page's CSS variables. The site accent is `--plx-gold`; chart greys are `--plx-chart-muted`, `--plx-chart-grid` and `--plx-chart-ink`. `src/figures/index.js` in `_template/` lists the toolkit's functions, and each one is documented where it is defined. The sample's `widgets/sensitivity.js` is a complete example.

Data files such as JSON, CSV or `.npy` can go in the post's folder (for example `data/`) and be loaded with `plx.load('data/x.json')`. Don't start a file name in the folder with a date (`2026-01-01-...`): Jekyll would take it for a post.

## A backdrop behind the title

`backdrop: widgets/name.js` in the front matter puts a drawing behind the title, the standfirst and the "← posts" link. It can move and respond to the reader. Leave it out for a plain header.

The page gives the header a layer (`#title-backdrop`) that fills it, behind the text, and fades out towards the byline. A soft halo in the page colour keeps the title readable over it. The page then loads the script, deferred, with the layer in `document.currentScript.dataset.mount`. Nothing else is set up: the script adds its own `<canvas>` or SVG.

- **Size.** The layer is as big as the header, which grows with the title and standfirst. Watch it with a `ResizeObserver` and redraw at the new size.
- **Pointer.** Events over empty parts of the header reach the layer. Over the text they go to the text, and then bubble up to `<d-title>`. So to follow the pointer across the whole header, listen on `mount.closest('d-title')`.
- **Colours.** Read the theme's colours from the page's CSS variables, such as `--plx-gold` (the accent), `--plx-ink-2` (muted text) and `--plx-page` (the background). The page fires a `themechange` event on `document` when the reader switches between light and dark.
- **Motion.** Keep it quiet: low contrast and slow change, so it doesn't compete with the title. If the reader's system asks for reduced motion (`prefers-reduced-motion: reduce`), draw a single still frame and redraw only in response to the reader. Stop animating while the header is off screen (an `IntersectionObserver` on the layer).
- **No JavaScript.** Without JavaScript the header is plain, so a backdrop needs no fallback image.

The sample's `widgets/backdrop.js` is a complete example. It draws a toy 21 cm field as dots, and ionized bubbles grow around its peaks. The pointer ionizes the gas around it, and a click leaves a bubble behind.

## The page template

Changes to the look of the pages (header, colours, fonts) go in `explainers-src/_template`. Then run `bin/build-explainers` to rebuild the page scripts into `assets/explainers/`, and commit them. That needs Node and npm. See `_template/README.md`.

Changes to how Markdown is turned into the page go in `explainers-src/_pandoc/explainer.lua` (the filter) and `explainer.html` (the page around the article). They take effect on the next Jekyll build.

## Size

GitHub Pages sites can be at most 1 GB. The page scripts take about 1.4 MB, once for all explainers. Each explainer adds its images: keep PNGs to about 200 dpi, and use JPEG or WebP for photographs and large maps.

## Not done yet

- A PDF version through LaTeX. The upstream template has a LaTeX route; its class file is CC BY 4.0, and its licence needs checking before use.
