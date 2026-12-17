// Copyright 2026 Parallax
// Modifications copyright 2026 Nicholas Kern: no bundled fonts (the site's system fonts).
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

// Inter is bundled next to the template. The shared editorial serif uses
// the reader’s installed fonts.

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

export const FONT_DIRECTORY = 'fonts/';


// Articles use the site's system fonts, so no faces are bundled. To bundle
// one, put its WOFF2 files and licence in src/assets/fonts/<family>/ and list
// them here, e.g.
//   { family: 'Inter', weight: '100 900', file: 'inter-latin-wght-normal.woff2',
//     style: 'normal', range: LATIN, preload: true },
const FACES = [];

// Must run while the template script is executing: document.currentScript is
// only set during that synchronous evaluation.
function findTemplateBase() {
  if (typeof document === 'undefined') return null;
  let script = document.currentScript;
  if (!script || !script.src) {
    script = document.querySelector('script[src*="template.v2.js"]');
  }
  if (!script || !script.src) return null;
  try {
    return new URL('.', script.src).href;
  } catch (_) {
    return null;
  }
}

const TEMPLATE_BASE = findTemplateBase();

/* The folder template.v2.js is served from, or null if unknown. */
export function templateBase() {
  return TEMPLATE_BASE;
}

export function fontFaceCSS(base) {
  return FACES.map(({ family, weight, file, style, range }) => `@font-face {
  font-family: "${family}";
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url("${base}${FONT_DIRECTORY}${file}") format("woff2");
  unicode-range: ${range};
}`).join('\n');
}

export function addFonts(dom = document, base = TEMPLATE_BASE) {
  if (!FACES.length || !base || !dom.head || dom.getElementById('template-fonts')) return;
  for (const face of FACES.filter(face => face.preload)) {
    const preload = dom.createElement('link');
    preload.rel = 'preload';
    preload.as = 'font';
    preload.type = 'font/woff2';
    preload.crossOrigin = 'anonymous';
    preload.href = base + FONT_DIRECTORY + face.file;
    dom.head.appendChild(preload);
  }
  const style = dom.createElement('style');
  style.id = 'template-fonts';
  style.textContent = fontFaceCSS(base);
  dom.head.appendChild(style);
}
