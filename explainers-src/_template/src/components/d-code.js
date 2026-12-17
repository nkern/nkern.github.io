// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: Parallax syntax theme on a light
// gold panel (replaces the default Prism theme), a copy button, wrapped
// blocks, and BibTeX and plain text.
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

import Prism from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-lua';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-julia';

import { Template } from '../mixins/template.js';
import { Mutating } from '../mixins/mutating.js';

// BibTeX, as in the citation at the end of an article: the entry type, its
// key and the field names stand out, braces and commas step back.
Prism.languages.bibtex = {
  comment: /%.*/,
  key: { pattern: /(@\w+\s*\{\s*)[^\s,{}]+/, lookbehind: true, alias: 'tag' },
  entry: { pattern: /@\w+/, alias: 'keyword' },
  field: { pattern: /(^[ \t]*)[A-Za-z][\w-]*(?=\s*=)/m, lookbehind: true, alias: 'atrule' },
  punctuation: [/=(?=\s*[{"\d])/, /,(?=[ \t]*$)/m, /[{}]/],
};
// Plain text: the panel and the copy button, nothing highlighted.
Prism.languages.plain = Prism.languages.plain || {};

const T = Template('d-code', `
<style>

:host {
  letter-spacing: 0;
}

:host([block]) {
  position: relative;
  display: block;
}

code {
  white-space: nowrap;
  font-family: var(--plx-font-mono);
  font-size: 0.88em;
  color: var(--plx-ink);
  background: var(--plx-paper);
  border-radius: 2px;
  padding: 0.1em 0.35em;
  -moz-tab-size: 2;
  tab-size: 2;
}

pre {
  margin: 0 0 1.5em;
}

/* A block of prose, such as a citation, wraps instead of scrolling, and
   keeps clear of the copy button. */
:host([wrap]) pre code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  padding-right: 6.5em;
}

/* A block such as the BibTeX citation wraps instead of scrolling, each line
   under a hanging indent. */
:host([hang]) pre code {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

:host([hang]) pre code .line {
  display: block;
  min-height: 1.6em;
  padding-left: 6ch;
  text-indent: -6ch;
}

pre code {
  display: block;
  white-space: pre;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.6;
  padding: 1.1em 1.4em;
  color: var(--plx-code-text);
  background: var(--plx-code-bg);
  border: 1px solid var(--plx-code-border);
  border-radius: 6px;
}

.copy {
  position: absolute;
  top: 0.55em;
  right: 0.55em;
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  padding: 0.3em 0.6em;
  font: 500 12px/1 var(--plx-font-body);
  color: var(--plx-ink-2);
  background: var(--plx-code-bg);
  border: 1px solid var(--plx-code-border);
  border-radius: 5px;
  cursor: pointer;
}

.copy svg {
  width: 13px;
  height: 13px;
}

.copy:hover {
  color: var(--plx-gold-ink);
  border-color: var(--plx-gold);
}

.copy:focus-visible {
  outline: 2px solid var(--plx-focus);
  outline-offset: 2px;
}

.copy.is-copied {
  color: var(--plx-gold-ink);
}

@media print {
  .copy {
    display: none;
  }
}

/* Highlighting colours are for the light gold block panel, as in the
   PDF; inline code stays in plain ink on paper. */
pre .token.comment,
pre .token.prolog,
pre .token.doctype,
pre .token.cdata {
  color: var(--plx-code-comment);
}

pre .token.punctuation,
pre .token.operator,
pre .token.entity,
pre .token.url {
  color: var(--plx-code-punctuation);
}

pre .token.namespace {
  opacity: 0.75;
}

pre .token.property,
pre .token.boolean,
pre .token.number,
pre .token.constant,
pre .token.symbol,
pre .token.deleted {
  color: var(--plx-code-number);
}

pre .token.selector,
pre .token.attr-name,
pre .token.string,
pre .token.char,
pre .token.builtin,
pre .token.inserted {
  color: var(--plx-code-string);
}

pre .token.atrule,
pre .token.attr-value,
pre .token.keyword {
  color: var(--plx-code-keyword);
}

pre .token.keyword {
  font-weight: 600;
}

pre .token.function,
pre .token.class-name {
  color: var(--plx-code-function);
}

pre .token.tag,
pre .token.regex,
pre .token.important,
pre .token.variable {
  color: var(--plx-code-tag);
}

pre .token.important,
pre .token.bold {
  font-weight: 600;
}

pre .token.italic {
  font-style: italic;
}
</style>

<code id="code-container"></code>

`);

/* Highlighted HTML as one span per line: tokens a line leaves open are
   closed at its end and opened again on the next, so each line can wrap on
   its own. */
function linesOf(html) {
  const lines = [];
  const open = [];
  let line = '';
  const parts = /(<span[^>]*>)|(<\/span>)|(\n)|([^<\n]+|<)/g;
  let m;
  while ((m = parts.exec(html))) {
    if (m[1]) {
      open.push(m[1]);
      line += m[1];
    } else if (m[2]) {
      open.pop();
      line += m[2];
    } else if (m[3]) {
      lines.push(line + '</span>'.repeat(open.length));
      line = open.join('');
    } else {
      line += m[4];
    }
  }
  lines.push(line + '</span>'.repeat(open.length));
  return lines.map(l => '<span class="line">' + l + '</span>').join('');
}

/* Copies text, with the older execCommand route where the Clipboard API is
   missing or refused (in some embedded frames, say). Resolves to success. */
function copyToClipboard(text) {
  const fallback = () => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true, () => fallback());
  }
  return Promise.resolve(fallback());
}

export class Code extends Mutating(T(HTMLElement)) {

  renderContent() {

    // check if language can be highlighted
    this.languageName = this.getAttribute('language');
    if (!this.languageName) {
      console.warn('You need to provide a language attribute to your <d-code> block to let us know how to highlight your code; e.g.:\n <d-code language="python">zeros = np.zeros(shape)</d-code>.');
      return;
    }
    const language = Prism.languages[this.languageName];
    if (language == undefined) {
      console.warn(`The template does not yet support highlighting your code block in "${this.languageName}".`);
      return;
    }

    let content = this.textContent;
    const codeTag = this.shadowRoot.querySelector('#code-container');

    if (this.hasAttribute('block')) {
      // Drop blank lines before the code, then the indent of its first line
      // from every line (so code indented with the HTML around it reads
      // flush left), and trailing whitespace. Blank lines inside stay.
      content = content.replace(/^\s*\n/, '');
      const indent = content.match(/^[ \t]*/)[0];
      if (indent) {
        content = content.split('\n').map(line => line.startsWith(indent) ? line.slice(indent.length) : line).join('\n');
      }
      content = content.replace(/\s+$/, '');
      // wrap code block in pre tag if needed
      if (codeTag.parentNode instanceof ShadowRoot) {
        const preTag = document.createElement('pre');
        this.shadowRoot.removeChild(codeTag);
        preTag.appendChild(codeTag);
        this.shadowRoot.appendChild(preTag);
      }

    }

    codeTag.className = `language-${this.languageName}`;
    const highlighted = Prism.highlight(content, language);
    codeTag.innerHTML = this.hasAttribute('hang') ? linesOf(highlighted) : highlighted;
    if (this.hasAttribute('block')) this.addCopyButton(content);
  }

  /* A button that copies the block's code; it says so for a moment after. */
  addCopyButton(content) {
    this.copyText = content;
    if (this.shadowRoot.querySelector('.copy')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.setAttribute('aria-label', this.getAttribute('copy-label') || 'Copy code');
    button.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' +
      '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5"/></svg>' +
      '<span>Copy</span>';
    const label = button.querySelector('span');
    let timer = null;
    button.addEventListener('click', () => {
      copyToClipboard(this.copyText).then(ok => {
        label.textContent = ok ? 'Copied' : 'Press Ctrl+C';
        button.classList.toggle('is-copied', ok);
        clearTimeout(timer);
        timer = setTimeout(() => {
          label.textContent = 'Copy';
          button.classList.remove('is-copied');
        }, 1600);
      });
    });
    this.shadowRoot.appendChild(button);
  }

}
