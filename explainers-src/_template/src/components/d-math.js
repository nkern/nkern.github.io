// Copyright 2018 The Distill Template Authors
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//      http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

/*global katex */
import { Mutating } from '../mixins/mutating.js';
import { Template } from '../mixins/template.js';

import style from '../styles/d-math.css';
import { templateBase } from '../helpers/fonts.js';

// attaches renderMathInElement to window
import { renderMathInElement } from '../helpers/katex-auto-render';

// KaTeX is self-hosted next to the template, in katex/ (KaTeX 0.16, which
// numbers equations with \tag). Without a known base, the old copy on
// distill.pub is used.
const KATEX_BASE = (templateBase() || 'https://distill.pub/third-party/') + 'katex/';
export const katexJSURL = KATEX_BASE + 'katex.min.js';
export const katexCSSTag = '<link rel="stylesheet" href="' + KATEX_BASE + 'katex.min.css" crossorigin="anonymous">';

const T = Template('d-math', `
${katexCSSTag}
<style>

:host {
  display: inline-block;
  contain: style;
}

:host([block]) {
  display: block;
}

${style}
</style>
<span id='katex-container'></span>
`);

// DMath, not Math, because that would conflict with the JS built-in
export class DMath extends Mutating(T(HTMLElement)) {

  static set katexOptions(options) {
    DMath._katexOptions = options;
    if (!DMath.katexAdded) {
      if (DMath.katexOptions.delimiters) DMath.addKatex();
    } else if (typeof katex !== 'undefined') {
      // KaTeX may have loaded before the front matter was read; render
      // again now that the article's macros are known.
      DMath.katexLoadedCallback();
    }
  }

  static get katexOptions() {
    if (!DMath._katexOptions) {
      DMath._katexOptions = {
        delimiters: [ { 'left':'$$', 'right':'$$', 'display': false } ]
      };
    }
    return DMath._katexOptions;
  }

  static katexLoadedCallback() {
    // Wait for the page, and so the front matter with the article's macros.
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => DMath.katexLoadedCallback(), { once: true });
      return;
    }
    // render all d-math tags
    const mathTags = document.querySelectorAll('d-math');
    for (const mathTag of mathTags) {
      mathTag.renderContent();
    }
    // transform inline delimited math to d-math tags
    if (DMath.katexOptions.delimiters) {
      renderMathInElement(document.body, DMath.katexOptions);
    }
  }

  static addKatex() {
    // css tag can use this convenience function
    document.head.insertAdjacentHTML('beforeend', katexCSSTag);
    // script tag has to be created to work properly
    const scriptTag = document.createElement('script');
    scriptTag.src = katexJSURL;
    scriptTag.async = true;
    scriptTag.onload = DMath.katexLoadedCallback;
    scriptTag.crossorigin = 'anonymous';
    document.head.appendChild(scriptTag);

    DMath.katexAdded = true;
  }

  get options() {
    const localOptions = { displayMode: this.hasAttribute('block') };
    return Object.assign(localOptions, DMath.katexOptions);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!DMath.katexAdded) {
      DMath.addKatex();
    }
  }

  renderContent() {
    if (typeof katex !== 'undefined') {
      const container = this.root.querySelector('#katex-container');
      try {
        katex.render(this.textContent, container, this.options);
      } catch (error) {
        // Show the faulty source in red rather than leaving a gap.
        console.warn('d-math: ' + error.message);
        katex.render(this.textContent, container, Object.assign({}, this.options, { throwOnError: false }));
      }
      if (this.hasAttribute('block')) this.watchNumber();
    }
  }

  // Keeps a display's equation number beside it while there is room, and
  // moves it below otherwise, checking again when the width or fonts change.
  watchNumber() {
    if (this.numberObserver) this.numberObserver.disconnect();
    const html = this.root.querySelector('.katex-display > .katex > .katex-html');
    if (!html || !html.querySelector(':scope > .tag')) return;
    const fit = () => {
      cancelAnimationFrame(this.numberFrame);
      this.numberFrame = requestAnimationFrame(() => DMath.fitNumber(html));
    };
    if (typeof ResizeObserver !== 'undefined') {
      this.numberObserver = new ResizeObserver(fit);
      this.numberObserver.observe(html);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    fit();
  }

  static fitNumber(html) {
    const tag = html.querySelector(':scope > .tag');
    if (!tag) return;
    html.classList.remove('plx-tag-below');
    const box = html.getBoundingClientRect();
    if (!box.width) return;
    let right = box.left;
    for (const child of html.children) {
      if (child !== tag) right = Math.max(right, child.getBoundingClientRect().right);
    }
    const gap = 0.5 * parseFloat(getComputedStyle(html).fontSize);
    if (right - box.left + gap + tag.getBoundingClientRect().width > box.width) {
      let below = html.nextElementSibling;
      if (!below || !below.classList.contains('plx-number-below')) {
        below = document.createElement('span');
        below.className = 'plx-number-below';
        below.setAttribute('aria-hidden', 'true');
        html.after(below);
      }
      const numbers = [...tag.querySelectorAll('.mord.text')].map(n => n.textContent);
      below.textContent = (numbers.length ? numbers : [tag.textContent]).join(', ');
      html.classList.add('plx-tag-below');
    }
  }

}

DMath.katexAdded = false;
DMath.inlineMathRendered = false;
window.DMath = DMath; // TODO: check if this can be removed, or if we should expose a distill global
