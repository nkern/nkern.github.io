---
layout: explainer # rendered by Pandoc as an explainer page, not by the post layout
published: false # a demo: shown by `jekyll serve --unpublished`, never on the live site
title: "Reading a 21 cm power spectrum"
description: "A sample explainer. It tries out every feature of the template on a toy model: citations, footnotes, margin notes, numbered equations, figures, tables and an interactive widget."
date: 2026-12-17
authors:
  - name: Nicholas Kern
    url: https://nkern.github.io
    # affiliations:
    #   - name: Your institute
    #     url: https://example.org
bibliography: ../../_bibliography/papers.bib # relative to this file
tags: [explainer]
links: # badges in the byline: bare URLs, or {name, url, icon}
  - https://arxiv.org/abs/1705.04688
  - https://github.com/BayesLIM/emupy
backdrop: widgets/backdrop.js # drawn behind the title
---

**This is a distill-inspired template post, and is an example post for my website (not to actually be published or read by an audience). Thus, it is entirely AI generated (unlike my actual posts). --NK, December 2026.**.

# Why a power spectrum? {#sec-intro}

Before the first galaxies reionized it, the hydrogen between them glowed faintly at a rest wavelength of 21 cm. Radio arrays such as HERA aim to map that glow across cosmic time. The first step is to measure its statistics, above all its power spectrum [@{2022ApJ...925..221A}; @{2023ApJ...945..124H}].

::: aside
This page is a **template demo**. The physics is a toy model, chosen to try out each feature of the format. Its Markdown source is `_posts/explainers/2026-12-17-explainer-demo.md`.
:::

The signal is a brightness temperature[^tb] $\delta T_b(\mathbf{x})$ of a few tens of millikelvin. Foregrounds from our own Galaxy are $10^4$ to $10^5$ times brighter. Two ideas make the measurement possible. The foregrounds are spectrally smooth, so they stay at small line-of-sight wavenumbers. And the power spectrum averages over many modes, so the noise in each $k$ bin drops as we add more of them.

[^tb]: The brightness temperature is the temperature a blackbody would need to give the same specific intensity at that frequency. At radio frequencies the Rayleigh–Jeans law makes it proportional to the intensity.

# Two ways to write the same spectrum {#sec-definitions}

The power spectrum $P(k)$ is the variance of the Fourier modes of the brightness field:

$$
\left\langle \widetilde{\delta T}_b(\mathbf{k})\, \widetilde{\delta T}_b^{*}(\mathbf{k}') \right\rangle
  = (2\pi)^3\, \delta_D(\mathbf{k} - \mathbf{k}')\, P(k).
$$ {#eq-ps}

Plots in 21 cm papers usually show the *dimensionless* power spectrum instead:

$$
\Delta^2(k) = \frac{k^3}{2\pi^2}\, P(k),
$$ {#eq-delta}

in mK². It is the contribution to the variance of $\delta T_b$ per logarithmic interval in $k$, which is why it is the more readable of the two. @eq-delta turns a steeply falling $P(k)$ into a gently rising $\Delta^2(k)$, as @fig-ps shows. Wavenumbers are in $h\,\mathrm{Mpc}^{-1}$.

::: aside
Distances are in $h^{-1}\,\mathrm{Mpc}$, so the results do not depend on the Hubble constant.
:::

![The same toy model written as $P(k)$ (left) and $\Delta^2(k)$ (right). The factor $k^3$ in @eq-delta turns a power law of slope $-2.5$ into one of slope $+0.5$.](figures/power-spectrum.png){#fig-ps .l-body-outset fig-alt="Two log-log plots: P(k) falls steeply with k; Delta squared rises gently."}

@tbl-symbols lists the symbols used on this page.

| Symbol | Meaning | Units |
|:-------|:--------|:------|
| $\delta T_b$ | 21 cm brightness temperature fluctuation | mK |
| $k$ | wavenumber | $h\,\mathrm{Mpc}^{-1}$ |
| $P(k)$ | power spectrum, @eq-ps | mK² $h^{-3}\,\mathrm{Mpc}^3$ |
| $\Delta^2(k)$ | dimensionless power spectrum, @eq-delta | mK² |

: Symbols on this page. {#tbl-symbols}

In code, @eq-delta is one line:

```python
import numpy as np

def dimensionless(k, pk):
    """Delta^2(k) in mK^2 from P(k) in mK^2 h^-3 Mpc^3."""
    return k**3 * pk / (2 * np.pi**2)
```

# Where the signal comes from {#sec-lightcone}

Reionization does not happen everywhere at once. Ionized bubbles grow around the first galaxies and merge, until the neutral gas that emits at 21 cm is gone. @fig-lightcone shows a toy version of this along the line of sight. Each slice at a given redshift has its own power spectrum, and the bubbles add power on their own size scale.

![A toy lightcone: brightness temperature along the line of sight, from early times (left, $z = 12$) to late times (right, $z = 6$). Black regions are ionized. The `.l-screen` layout lets it span the whole window.](figures/lightcone.png){#fig-lightcone .l-screen fig-alt="A long strip of bright, mottled neutral gas on the left, broken up by growing black ionized bubbles towards the right."}

# When can we detect it? {#sec-widget}

Whether a given $k$ mode can be detected comes down to signal against noise. @fig-sensitivity uses a toy sensitivity curve. Thermal noise grows as $k^3$ toward high $k$, and foreground leakage rises steeply toward low $k$. Between the two is a window where the signal can be measured. Move the sliders to see how the window depends on the signal's amplitude and slope.

::: {#fig-sensitivity .widget .l-page src="widgets/sensitivity.js" fallback="figures/sensitivity.png" height="420px"}
A toy signal $\Delta^2(k) = A\,(k/k_0)^{n}$ with $k_0 = 0.2\,h\,\mathrm{Mpc}^{-1}$ (blue), against a toy noise curve (dashed). The shading marks where the signal is above the noise. Without JavaScript, the page shows a static image at the starting values.
:::

Real analyses are much harder than this toy suggests. Instrument systematics such as internal reflections and cross-coupling spread foreground power to higher $k$, and these have to be modelled and removed first [@{2020ApJ...888...70K}]. @{2021MNRAS.501.1463K} treat foreground subtraction as Gaussian process regression. Upper limits like those from HERA [-@{2023ApJ...945..124H}] already rule out some models of how the early intergalactic medium was heated.

> **The idea in one line.** A power spectrum compresses a map that is too noisy to make into a few numbers per $k$ bin, and each of those numbers can be measured.

# Turning limits into physics {#sec-inference}

Turning a measured $\Delta^2(k)$ into constraints on astrophysics needs a model to compare with. Running a full simulation for each set of parameters is too slow. @{2017ApJ...848...23K} trained emulators to stand in for the simulations, which makes a full Bayesian analysis practical. @sec-widget is the forward model in miniature: choose parameters, predict $\Delta^2(k)$, and compare with the sensitivity.

# How this page is written {.appendix #sec-howto}

The page is a post written in Pandoc Markdown, with Quarto's syntax for cross-references. Its front matter says `layout: explainer`, so Jekyll renders it with Pandoc into this page. The main pieces are:

- `[@key]` and `@key` cite from the BibTeX file (use `@{2017ApJ...848...23K}` for ADS keys). Only the cited entries reach the page.
- `$$ … $$ {#eq-name}` numbers an equation, and `@eq-name` refers to it.
- `![caption](file.png){#fig-name .l-page}` makes a numbered figure. A div with the class `.widget` and attributes `src` and `fallback` makes an interactive one.
- `::: aside` puts a note in the margin, and `[^1]` makes a footnote.

See `explainers-src/README.md` for the full list.

::: acknowledgements
The page template is adapted from the Parallax article template, a fork of the Distill template. Both are under the Apache License 2.0.
:::
