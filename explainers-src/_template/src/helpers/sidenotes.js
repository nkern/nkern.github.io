// Copyright 2026 Parallax
// Modifications copyright 2026 Nicholas Kern: the margin (asides, footnotes, contents) from 1280px, for a wider text column.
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

/*
  Footnotes in the margin. Every footnote of the article is also shown in
  the right margin, level with its mark, where the window has room for it
  (the stylesheet decides: 1280px and wider); the list at the end of the
  article keeps them all too. A note longer than a few lines is cut short
  and unrolls while the pointer is on it or on its mark. Notes never
  overlap each other, nor a figure that reaches into the margin: they move
  down instead. The margin copies are hidden from screen readers, which
  have the list at the end.

  Browser only, like enhanceTOC: the notes are built and placed after the
  page has loaded, and placed again whenever the article's layout changes.
*/

const GAP = 12;  // between two notes, or a note and a figure

let state = null;

function build(doc) {
  const article = doc.querySelector('d-article');
  if (!article) return null;
  let layer = article.querySelector(':scope > .plx-sidenotes');
  if (!layer) {
    layer = doc.createElement('div');
    layer.className = 'plx-sidenotes';
    layer.setAttribute('aria-hidden', 'true');
    article.appendChild(layer);
  }
  while (layer.firstChild) layer.removeChild(layer.firstChild);

  const notes = [];
  const footnotes = Array.from(doc.querySelectorAll('d-footnote'));
  footnotes.forEach((footnote, index) => {
    if (!article.contains(footnote)) return;
    const note = doc.createElement('aside');
    note.className = 'plx-sidenote';
    const body = doc.createElement('div');
    body.className = 'plx-sidenote__body';
    const number = doc.createElement('span');
    number.className = 'plx-sidenote__num';
    number.textContent = String(index + 1);
    body.appendChild(number);
    const text = doc.createElement('span');
    text.innerHTML = footnote.innerHTML;
    body.appendChild(text);
    note.appendChild(body);
    layer.appendChild(note);

    const activate = on => {
      note.classList.toggle('is-active', on);
      footnote.classList.toggle('plx-footnote--active', on);
    };
    note.addEventListener('mouseenter', () => activate(true));
    note.addEventListener('mouseleave', () => activate(false));
    if (!footnote.plxSidenoteBound) {
      footnote.plxSidenoteBound = true;
      footnote.addEventListener('mouseenter', () => footnote.plxActivate && footnote.plxActivate(true));
      footnote.addEventListener('mouseleave', () => footnote.plxActivate && footnote.plxActivate(false));
    }
    footnote.plxActivate = activate;
    footnote.plxSidenote = note;
    notes.push({ footnote, note, body });
  });
  return { article, layer, notes };
}

/* Is the margin showing the notes? (The stylesheet hides them otherwise.) */
function shown(doc) {
  return Boolean(state && state.layer.isConnected &&
    doc.defaultView.getComputedStyle(state.layer).display !== 'none');
}

function place(doc) {
  if (!state) return;
  const on = shown(doc);
  doc.documentElement.toggleAttribute('data-plx-sidenotes', on);
  if (!on) return;
  const { article, layer, notes } = state;
  const origin = layer.getBoundingClientRect();

  // What already reaches into the right margin: notes must keep clear.
  const blocks = [];
  for (const el of Array.from(article.children)) {
    if (el === layer || el.tagName === 'D-TOC') continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.height && r.right > origin.right + 1) {
      blocks.push({ top: r.top - origin.top, bottom: r.bottom - origin.top });
    }
  }

  // Cut short notes that are longer than the limit, then stack them.
  let floor = -Infinity;
  for (const { footnote, note, body } of notes) {
    note.classList.remove('is-clamped');
    note.style.setProperty('--plx-sn-full', body.scrollHeight + 'px');
    if (body.scrollHeight > body.clientHeight + 1) note.classList.add('is-clamped');

    const mark = footnote.getBoundingClientRect();
    // The note's first line sits on the line of its mark.
    let top = Math.max(mark.top - origin.top, floor);
    const height = note.offsetHeight;
    let moved = true;
    while (moved) {
      moved = false;
      for (const b of blocks) {
        if (top < b.bottom + GAP && top + height > b.top - GAP) {
          top = b.bottom + GAP;
          moved = true;
        }
      }
    }
    note.style.top = Math.round(top) + 'px';
    floor = top + height + GAP;
  }
}

/* Builds (or rebuilds, when footnotes change) the notes in the margin. */
export function renderSidenotes(doc) {
  const built = build(doc);
  if (!built) return;
  const first = !state;
  state = built;
  place(doc);
  if (!first) return;

  const win = doc.defaultView;
  let frame = 0;
  const schedule = () => {
    if (!frame) {
      frame = win.requestAnimationFrame(() => {
        frame = 0;
        place(doc);
      });
    }
  };
  win.addEventListener('resize', schedule, { passive: true });
  win.addEventListener('load', schedule);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(schedule);
  if (win.ResizeObserver) new win.ResizeObserver(schedule).observe(state.article);
}

/* Whether a footnote's text is in the margin now (no pop-up needed). */
export function inMargin(footnote) {
  return Boolean(footnote.plxSidenote && footnote.ownerDocument.documentElement.hasAttribute('data-plx-sidenotes'));
}
