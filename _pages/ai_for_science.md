---
layout: default
title: AI for Science
permalink: /ai-for-science/
description: Generative models for scientific inference, and causal agentic pipelines for scalable, reproducible science.
nav: false
published: false # kept in the repo but not built; set to true (or delete this line) to publish
---

<!-- Full-bleed hero (styles in assets/css/main.scss, "AI for Science" section).
     Video: SDO/AIA 171 A, 9 May 2024 00:00-12:00 UT, 15-min cadence, crossfaded into a seamless loop. -->
<div class="ai4s-hero">
  <div class="ai4s-hero__media">
    <video src="{{ '/assets/video/sun171_limb.mp4' | relative_url }}" poster="{{ '/assets/img/sun171_limb_poster.jpg' | relative_url }}" muted loop playsinline autoplay aria-label="Looping extreme-ultraviolet video of the Sun's edge, with bright coronal loops"></video>
    <div class="ai4s-hero__credit">SDO/AIA 171 &Aring; &middot; 9 May 2024 &middot; 12 h loop</div>
  </div>
  <div class="ai4s-hero__text">
    <div class="ai4s-hero__crumb"><a href="{{ '/research/' | relative_url }}">research</a> / ai for science</div>
    <h1>AI for Science</h1>
    <p class="ai4s-hero__sub"><b>Generative models</b> for scientific inference. <b>Causal, agentic pipelines</b> for science that scales and reproduces.</p>
  </div>
</div>

Science is entering a regime where data, simulations, and AI agents are all abundant. What stays scarce is inference we can trust: calibrated, traceable, and reproducible. This page lays out where my research is headed, and why.
{: .ai4s-lede}

<div class="ai4s-arc" role="list" aria-label="The research arc">
  <div class="ai4s-arc__step" role="listitem"><div class="ai4s-arc__k">input</div><div class="ai4s-arc__t">observations &amp; simulations</div><div class="ai4s-arc__d">terabytes a night, simulators that cost millions of CPU hours</div></div>
  <div class="ai4s-arc__arrow" aria-hidden="true">&rarr;</div>
  <div class="ai4s-arc__step is-core" role="listitem"><div class="ai4s-arc__k">act i</div><div class="ai4s-arc__t">generative models</div><div class="ai4s-arc__d">learn the distribution, then calibrate the inference</div></div>
  <div class="ai4s-arc__arrow" aria-hidden="true">&rarr;</div>
  <div class="ai4s-arc__step is-core" role="listitem"><div class="ai4s-arc__k">act ii</div><div class="ai4s-arc__t">causal agentic pipelines</div><div class="ai4s-arc__d">execute, trace, intervene, re-run</div></div>
  <div class="ai4s-arc__arrow" aria-hidden="true">&rarr;</div>
  <div class="ai4s-arc__step" role="listitem"><div class="ai4s-arc__k">outcome</div><div class="ai4s-arc__t">science 2.0</div><div class="ai4s-arc__d">results you can inspect, reproduce, and extend</div></div>
</div>

## the bottleneck moved

The Solar Dynamics Observatory, which took the images above, sends down about 1.5 terabytes of data every day. The Vera C. Rubin Observatory will collect around 20 terabytes a night. Simulations have grown just as quickly, and AI agents can now write and run analysis code in hours. Collecting data is no longer the hard part. The hard part is drawing conclusions from it that hold up: knowing what a model has actually learned, how confident to be, and exactly how a result was produced.

## <span class="ai4s-eyebrow">act i</span>generative models for scientific inference

Generative models such as diffusion models and normalizing flows can learn the high-dimensional distributions that physics produces: maps of the early universe, images of galaxies, the turbulent corona of the Sun. Used well, they become priors, emulators, and likelihoods inside a Bayesian analysis, and they keep information that a handful of summary statistics would throw away.

Used carelessly, they mislead. A model trained on a few hundred expensive simulations can memorize them, pass the usual checks, and then bias the very parameters it was meant to measure. My work asks:

- When does a generative model generalize rather than memorize, and how can we tell from the data we have?
- How do we calibrate its probability densities so that a posterior means what it claims?
- How do we detect model misspecification before it shows up as a false discovery?

Related: Pan & Kern 2026, <a href="https://arxiv.org/abs/2610.37825" target="_blank">arXiv:2610.37825</a> · <a href="{{ '/bayeslim/' | relative_url }}">BayesLIM</a>, a differentiable forward model for 21 cm intensity mapping
{: .ai4s-related}

## <span class="ai4s-eyebrow">act ii</span>causal, agentic pipelines

AI agents can now plan and execute multi-step analyses that would take a person months. Without structure, they also produce results nobody can fully trace. I am building pipelines in which every step is a node in a causal graph: the data that went in, the assumptions made, the code that ran, and the numbers and figures that came out. Every claim carries its lineage.

That structure makes three things possible:

- **Reproducibility by construction.** Anyone can re-run the graph and get the same result, or see exactly where theirs differs.
- **Interventions.** Change one assumption, such as a noise model or a prior, and the pipeline knows which downstream results to recompute.
- **Scale.** Agents can explore thousands of analysis variants while the graph records what was tried and why.

## science 2.0

Put the two together and the unit of science changes. Instead of a PDF that describes an analysis, the output is the analysis itself: a calibrated model plus a pipeline that can be inspected, re-run, and extended. Peer review can test the pipeline rather than trust the prose, and results become easier to build on and harder to fake.

None of this takes people out of the loop. Agents are good at execution. Choosing which questions matter, noticing when a result is surprising, and deciding what to do next remain the scientist's job, and the tools should be built to keep it that way.

## principles

<ul class="ai4s-principles">
  <li><b>calibrated before clever</b>A model's uncertainty matters as much as its accuracy.</li>
  <li><b>provenance by default</b>If a number can't be traced to its inputs, it isn't finished.</li>
  <li><b>humans set the questions</b>Agents execute. Scientists decide what matters and what comes next.</li>
  <li><b>open by default</b>Code, pipelines, and trained models are released alongside the papers.</li>
</ul>

## writing on this

<!-- Lists every post tagged "ai", newest first. The wrapper div matters: the theme's
     JS adds overflow:auto to a table's parent, which would clip the full-bleed hero. -->
<div>
<table class="ai4s-posts">
  {% for post in site.posts %}{% if post.tags contains 'ai' %}
  <tr><th>{{ post.date | date: '%b %-d, %Y' }}</th><td><a href="{{ post.url | relative_url }}">{{ post.title }}</a></td></tr>
  {% endif %}{% endfor %}
</table>
</div>

## get involved

If you are a student or collaborator interested in these questions, email me at <a href="mailto:nkern@umich.edu">nkern@umich.edu</a>.

---

Header: the Sun in extreme-ultraviolet light on 9 May 2024, the week of the May 2024 geomagnetic superstorm. The 171 &Aring; channel shows ~600,000 K plasma tracing coronal magnetic loops; the 12-hour loop includes an X-class flare from active region 13664. Courtesy of NASA/SDO and the AIA science team; frames rendered with <a href="https://helioviewer.org" target="_blank">Helioviewer</a>.
{: .ai4s-credit}
