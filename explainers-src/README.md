# Explainer articles

Long, figure-heavy articles written in Markdown and published as Distill-style pages at `/posts/<slug>/`. Each has numbered sections and equations, margin notes, hover citations, footnotes and interactive figures. They sit outside Jekyll's layouts: Pandoc builds each one into a static page, and Jekyll copies it as it is.

```
explainers-src/
  <slug>/              one folder per article
    index.md           the article
    figures/           static images (and the fallback image of every widget)
    widgets/           interactive figures, one script each
    _make_figures.py   anything starting with "_" stays out of the built page
  _pandoc/             the Lua filter and page template that build an article
  _template/           the page scripts (see _template/README.md)

posts/<slug>/          built article: index.html plus copies of figures/, widgets/...
assets/explainers/     built page scripts, shared by every article
_posts/<date>-<slug>.md  stub post that lists the article in the blog
```

`explainers-src/` is excluded from Jekyll. Commit the built `posts/<slug>/` and `assets/explainers/` along with the sources: the site's deploy does not run Pandoc.

## Writing and building an article

1. Copy `explainer-demo/` to a new folder. The folder name is the URL slug, so use lowercase words and hyphens. A slug must not be a year, `tag` or `category`, since those URLs belong to the blog archives.
2. Write `index.md`. Then build it:

   ```bash
   bin/build-explainers my-slug
   ```

   With no slug, it builds every article. `--strict` turns warnings into a failed build. Warnings cover a citation key missing from the .bib, a reference to an id that does not exist, and a widget or figure whose file is missing.

3. The first build also writes the stub post `_posts/<date>-<slug>.md`, which puts the article in the blog list, its archives and its tags. It sends readers straight to `/posts/<slug>/`. The script never overwrites a stub that exists.
4. Preview with `bundle exec jekyll serve` at `http://localhost:4000/posts/my-slug/`. After you rebuild, Jekyll picks up the change.

It needs Pandoc 3.0 or newer. Rebuilding the page scripts (`bin/build-explainers --template`) also needs Node and npm.

## Front matter

```yaml
---
title: "Reading a 21 cm power spectrum"
description: "One or two sentences, shown under the title and in link previews."
date: 2026-12-17 # published date; also the stub post's date
authors:
  - name: Nicholas Kern
    url: https://nkern.github.io
    affiliations:
      - name: An institute
        url: https://example.org
bibliography: ../../_bibliography/papers.bib # or refs.bib in the article folder
tags: [explainer] # for the stub post
toc: true # the table of contents (default true)
image: https://nkern.github.io/posts/my-slug/figures/card.png # optional link-preview image
macros: # optional KaTeX macros
  \R: "\\mathbb{R}"
---
```

Keep `title` and `description` on one line each: the stub post copies them as they are.

## Markdown

The syntax is Pandoc's Markdown, with Quarto's syntax for cross-references, so an article can also be rendered with Quarto.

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

- **Every widget needs a `fallback` image.** It is a static picture of the widget, shown when JavaScript is off. The build warns if the image is missing. Make it from the same model as the widget, at the widget's starting values (`_make_figures.py` in the sample does this).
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

The page offers two helper classes: `widget-controls` for a row of controls and `widget-readout` for a line of text under them. For colours that follow the theme, read the page's CSS variables. The site accent is `--plx-gold`; chart greys are `--plx-chart-muted`, `--plx-chart-grid` and `--plx-chart-ink`. `src/figures/index.js` in `_template/` lists the toolkit's functions, and each one is documented where it is defined. `explainer-demo/widgets/sensitivity.js` is a complete example.

Data files such as JSON, CSV or `.npy` can go in the article folder (for example `data/`) and be loaded with `plx.load('data/x.json')`.

## Size

GitHub Pages sites can be at most 1 GB. The page scripts take about 1.4 MB, once for all articles. Each article adds its images: keep PNGs to about 200 dpi, and use JPEG or WebP for photographs and large maps. The build prints each article's size.

## Not done yet

- A PDF version through LaTeX. The upstream template has a LaTeX route; its class file is CC BY 4.0, and its licence needs checking before use.
- Building the articles in CI, which would mean adding Pandoc to the deploy workflow.
