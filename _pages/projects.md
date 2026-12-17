---
layout: profiles
permalink: /research/
title: research
description: <p>My research interests lie at the interface of cosmology, astrophysical observations, statistical inference, and AI for science. Broadly, I am interested in challenging statistical inference problems spanning the physical sciences, with a particular interest in understanding how ML/AI techniques can be reliably and robustly adopted within scientific settings. I am also interested in the development of real-world, end-to-end analysis pipelines for astrophysical surveys, and the robust connection of data to cosmological models to infer the fundamental properties of our universe. See below for some of my recent and ongoing projects and their selected publications. See my <a href='https://ui.adsabs.harvard.edu/search/p_=0&q=author%3A%22Kern%2C%20Nicholas%20S%22%20year%3A2010-2030&sort=date%20desc%2C%20bibcode%20desc' target='_blank'>ADS library</a> for a full list of publications. Scroll to the bottom for some of my selected talks.</p>
nav: true
nav_order: 1
use_math: true

profiles:
  # if you want to include more than one profile, just replicate the following block
  # and create one content file for each profile inside _pages/
  # This first entry has no image or content, so the layout renders the page body here: the research map.
  - align: right

  - align: right
    image: manifold.png
    content: profile_diffusion.md
    more_info: <p>In this toy case, a denoising diffusion model, s(x), memorizes its training data and thus fails to learn the true data distribution, p(x), leading to biased estimation of the posterior, p(x|y), when presented with observational data, y.</p>

  - align: left
    image: movie_ps_beam15deg.gif
    content: profile_bayeslim.md
    more_info: <p>Mock foreground and instrument optimization, revealing an underlying cosmological 21 cm signal.</p>

  - align: right
    image: eor_limits.png
    content: profile_hera22.md

  - align: left
    image: tri_plot_Apr15_13_11_24.png
    content: profile_kern17.md
    more_info: <p> Emulated posterior distributions on LCDM, EoR star formation and Cosmic Dawn X-ray heating parameters with a 1000-hour mock HERA observation.</p>

  - align: right
    image: gpr_window_low_noise_ell075.png
    content: profile_gpr.md
    more_info: <p>Simulated recovery of the 21 cm power spectrum with Gaussian process modeling, showing that without careful normalization it is difficult to recover the power spectrum robustly (i.e. large horizontal errorbars).</p>

  - align: left
    image: gleam02_MFS_XX.png
    content: profile_abscal.md
    more_info: <p>A calibrated HERA image of the radio sky, showing a collection of radio galaxies.</p>

  - align: right
    content: profile_talks.md
---

{% comment %}
AI for Science feature card: hidden until /ai-for-science/ is published. To show it,
delete these comment tags and add a first `profiles:` entry with only `- align: right`
(no image or content), so the profiles layout renders this body above the projects.
<div class="ai4s-card-wrap">
  <a class="ai4s-card" href="{{ '/ai-for-science/' | relative_url }}">
    <video class="ai4s-card__sun" src="{{ '/assets/video/sun171_disk_480.mp4' | relative_url }}" poster="{{ '/assets/img/sun171_disk_poster_480.jpg' | relative_url }}" muted loop playsinline autoplay aria-hidden="true"></video>
    <span class="ai4s-card__body">
      <span class="ai4s-card__title">AI for Science</span>
      <span class="ai4s-card__text">How to build generative models into trustworthy instruments for astrophysical inference, and how to accelerate science with agentic pipelines without losing reproducibility and the scientists themselves.</span>
      <span class="ai4s-card__cta">Read more &rarr;</span>
    </span>
  </a>
</div>
{% endcomment %}

<section class="rmap" aria-labelledby="rmap-title">
  <h2 class="rmap-title" id="rmap-title">research topic map</h2>
  <div class="rmap-plate">
    <svg id="rmap-sky" role="group" aria-label="Research map: topics drawn as stars, grouped into constellations by research area"></svg>
  </div>
  <div class="rmap-detail" id="rmap-detail" aria-live="polite"></div>
</section>
<script id="rmap-data" type="application/json">{{ site.data.research_map | jsonify }}</script>
<script src="{{ '/assets/js/research-map.js' | relative_url }}" defer></script>
