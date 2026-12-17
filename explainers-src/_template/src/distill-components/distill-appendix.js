// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: Parallax citation text, set in
// code blocks with a copy button, and an optional, front-matter driven
// "Reuse" note; no "Updates and Corrections" section.
// Modifications copyright 2026 Nicholas Kern: cited under the site's name.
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

import { JOURNAL } from './site-brand';
import { serializeFrontmatterToBibtex } from '../helpers/bibtex';

const styles = `
<style>
  distill-appendix {
    contain: layout style;
  }

  /* The citations are code blocks, as in the article, pulled up to the
     line that introduces them. */
  distill-appendix d-code.citation {
    margin-top: -0.35em;
  }

  distill-appendix > * {
    grid-column: text;
  }
</style>
`;

function escapeHTML(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function appendixTemplate(frontMatter) {
  let html = styles;

  const license = frontMatter.license;
  if (license && license.name) {
    const licenseName = license.url ? `<a href="${license.url}">${license.name}</a>` : license.name;
    const source = frontMatter.githubUrl ? ` with the <a class="github" href="${frontMatter.githubUrl}">source available on GitHub</a>` : '';
    html += `
    <h3 id="reuse">Reuse</h3>
    <p>Diagrams and text are licensed under ${licenseName}${source}, unless noted otherwise. Figures reused from other sources are not covered by this licence and are marked in their captions.</p>
    `;
  }

  if (typeof frontMatter.publishedDate !== 'undefined') {
    const journal = (frontMatter.journal && frontMatter.journal.title) || JOURNAL;
    html += `
    <h3 id="citation">Citation</h3>
    <p>For attribution in academic contexts, please cite this work as</p>
    <d-code block wrap class="citation short" language="plain" copy-label="Copy citation">${escapeHTML(`${frontMatter.concatenatedAuthors}, "${frontMatter.title}", ${journal}, ${frontMatter.publishedYear}.`)}</d-code>
    <p>BibTeX citation</p>
    <d-code block hang class="citation long" language="bibtex" copy-label="Copy BibTeX">${escapeHTML(serializeFrontmatterToBibtex(frontMatter))}</d-code>
    `;
  }

  return html;
}

export class DistillAppendix extends HTMLElement {

  static get is() { return 'distill-appendix'; }

  set frontMatter(frontMatter) {
    this.innerHTML = appendixTemplate(frontMatter);
  }

}
