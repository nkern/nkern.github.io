// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: the contents are now the reading
// menu of parallx.ai, numbered, shown in the margin and folded into a
// card that follows the reader.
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
  <d-toc> marks where the contents start. On wide screens they sit in the
  left margin beside the opening of the article. Once they have scrolled
  away, they fold into a small card in the top left corner that names the
  section being read; clicking it opens the full contents below it, in the
  same style. Scrolling back up to the contents unfolds them again. Where
  the margin has no room for them (narrow screens, or a wide figure beside
  them), the card is all there is: it appears once the reader reaches the
  article and stays, fading while the reader sits still on a phone. The
  markup is built by renderTOC (also used when prerendering); enhanceTOC
  adds the card and its panel.
*/

const ICON_OPEN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3v18M9 8h6v13"/><circle cx="9" cy="3" r="1.25"/><circle cx="15" cy="12" r="1.25"/><circle cx="15" cy="18" r="1.25"/></svg>';
const ICON_CHEVRON = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const ICON_UP = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>';

function buildList(dom, sections) {
  const root = dom.createElement('ol');
  let chapter = null;
  let appendix = false;
  for (const section of sections) {
    const item = dom.createElement('li');
    item.setAttribute('data-depth', section.level === 2 ? '1' : '2');
    // A rule sets the appendices apart from the body.
    if (section.appendix && !appendix && section.level === 2) {
      appendix = true;
      if (root.firstChild) item.classList.add('plx-toc__appendix');
    }
    const link = dom.createElement('a');
    link.setAttribute('href', '#' + section.id);
    const num = dom.createElement('span');
    num.className = 'plx-toc__num';
    num.textContent = section.number;
    const text = dom.createElement('span');
    text.className = 'plx-toc__text';
    text.textContent = section.title;
    link.appendChild(num);
    link.appendChild(text);
    item.appendChild(link);

    if (section.level === 2 || !chapter) {
      root.appendChild(item);
      if (section.level === 2) chapter = item;
    } else {
      let branch = chapter.lastElementChild;
      if (!branch || branch.tagName !== 'OL') {
        branch = dom.createElement('ol');
        chapter.appendChild(branch);
      }
      branch.appendChild(item);
    }
  }
  // The end matter, in the order of the page: the footnotes, then the
  // references (the lists d-appendix holds, headed #footnotes and
  // #references), ruled off like the appendices.
  const endMatter = [];
  if (dom.querySelector('d-footnote')) endMatter.push(['footnotes', 'Footnotes']);
  if (dom.querySelector('d-cite')) endMatter.push(['references', 'References']);
  endMatter.forEach(([id, title], index) => {
    const item = dom.createElement('li');
    item.setAttribute('data-depth', '1');
    item.classList.add('plx-toc__end');
    if (index === 0) item.classList.add('plx-toc__end--first');
    const link = dom.createElement('a');
    link.setAttribute('href', '#' + id);
    const text = dom.createElement('span');
    text.className = 'plx-toc__text';
    text.textContent = title;
    link.appendChild(text);
    item.appendChild(link);
    root.appendChild(item);
  });
  // A branch followed by another chapter rejoins the main track; the last
  // one ends in its own terminal, as on the website.
  for (const branch of Array.from(root.querySelectorAll('ol'))) {
    if (branch.parentElement && branch.parentElement.nextElementSibling) {
      branch.classList.add('plx-toc__branch--merges');
    }
  }
  return root;
}

export function renderTOC(dom, element, sections) {
  while (element.firstChild) element.removeChild(element.firstChild);
  element.setAttribute('prerendered', 'true');
  if (sections.length < 2) {
    element.setAttribute('hidden', '');
    return;
  }
  element.removeAttribute('hidden');
  const nav = dom.createElement('nav');
  nav.className = 'plx-toc';
  nav.setAttribute('aria-label', 'Contents');
  nav.appendChild(buildList(dom, sections));
  element.appendChild(nav);
}

function targetId(link) {
  const hash = (link.getAttribute('href') || '').replace(/^#/, '');
  try {
    return decodeURIComponent(hash);
  } catch (e) {
    return hash;
  }
}

let enhanced = false;

/* Browser only: the card, its panel and the section being read. */
export function enhanceTOC(doc) {
  const toc = doc.querySelector('d-toc');
  const sidebar = toc ? toc.querySelector('.plx-toc') : null;
  if (enhanced || !toc || !sidebar || toc.hasAttribute('hidden')) return;
  enhanced = true;

  const win = doc.defaultView;
  const article = doc.querySelector('d-article');
  const header = doc.querySelector('distill-header');

  // The panel is a copy of the contents, outside the article: d-article's
  // layout containment would otherwise hold a fixed panel inside it.
  const panel = sidebar.cloneNode(true);
  panel.id = 'plx-toc-panel';
  panel.classList.add('plx-toc--panel');
  const actions = doc.createElement('div');
  actions.className = 'plx-toc__actions';
  actions.innerHTML = '<button type="button" class="plx-toc__top">' + ICON_UP + 'Back to top</button>';
  panel.appendChild(actions);

  const card = doc.createElement('button');
  card.type = 'button';
  card.className = 'plx-toc-card';
  card.setAttribute('aria-controls', panel.id);
  card.setAttribute('aria-expanded', 'false');
  card.innerHTML =
    '<span class="plx-toc-card__icon">' + ICON_OPEN + '</span>' +
    '<span class="plx-toc-card__label"></span>' +
    '<span class="plx-toc-card__chevron">' + ICON_CHEVRON + '</span>';
  const label = card.querySelector('.plx-toc-card__label');

  doc.body.appendChild(card);
  doc.body.appendChild(panel);

  const links = Array.from(doc.querySelectorAll('.plx-toc a[href^="#"]'));
  // Headings are looked up as the reader goes: the end matter's lists
  // (footnotes, references) are filled in after the contents are built.
  const entries = Array.from(sidebar.querySelectorAll('a[href^="#"]'))
    .map(link => ({ link, id: targetId(link), heading: null }));
  const headingOf = entry => {
    if (!entry.heading || !entry.heading.isConnected) entry.heading = doc.getElementById(entry.id);
    return entry.heading;
  };

  /* inline: the contents are in the margin, the card is hidden;
     collapsed: the card shows; expanded: the card and the panel show. */
  let state = 'inline';
  const setState = next => {
    state = next;
    doc.documentElement.setAttribute('data-plx-toc', next);
    card.setAttribute('aria-expanded', String(next === 'expanded'));
    card.setAttribute('aria-label', (next === 'expanded' ? 'Close' : 'Open') + ' contents: ' + label.textContent);
    if (next !== 'collapsed') wake();
  };

  const headerBottom = () => header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
  const GAP = 12;  // between the header and the card

  /* Whether the contents have room in the margin: the stylesheet shows them
     there on wide screens, unless a wide element beside them is in the way.
     That changes only with the layout, so it is measured here and not on
     every scroll. The card lines up with the header's wordmark. */
  let inMargin = false;
  const measure = () => {
    toc.classList.remove('is-squeezed');
    inMargin = win.getComputedStyle(toc).display !== 'none';
    if (inMargin && article) {
      const box = sidebar.getBoundingClientRect();
      for (const el of Array.from(article.children)) {
        if (el === toc) continue;
        const r = el.getBoundingClientRect();
        if (r.width && r.height && r.left < box.right - 1 && r.bottom > box.top && r.top < box.bottom) {
          inMargin = false;
          toc.classList.add('is-squeezed');
          break;
        }
      }
    }
    const logo = header ? header.querySelector('.logo') : null;
    const left = Math.max(12, Math.round(logo ? logo.getBoundingClientRect().left : 0));
    const root = doc.documentElement.style;
    root.setProperty('--plx-toc-card-left', left + 'px');
    // Where the margin is wide enough, the card stays out of the text
    // column (a long section title is cut short instead).
    const text = article ? article.querySelector(':scope > p, :scope > .plx-abstract') : null;
    const room = text ? Math.floor(text.getBoundingClientRect().left - left - 16) : 0;
    if (room >= 180) root.setProperty('--plx-toc-card-max', room + 'px');
    else root.removeProperty('--plx-toc-card-max');
  };

  // The section being read: the last heading above a line a quarter of the
  // way down the window (under the header).
  const currentEntry = () => {
    const top = headerBottom();
    const line = top + (win.innerHeight - top) * 0.25;
    let current = null;
    for (const entry of entries) {
      const heading = headingOf(entry);
      if (!heading) continue;
      const box = heading.getBoundingClientRect();
      if (!box.width && !box.height) continue;
      if (box.top <= line) current = entry;
      else break;
    }
    return current;
  };

  let shownFor = null;
  const setLabel = entry => {
    if (entry === shownFor && label.firstChild) return;
    shownFor = entry;
    while (label.firstChild) label.removeChild(label.firstChild);
    if (entry) {
      const num = entry.link.querySelector('.plx-toc__num');
      const text = entry.link.querySelector('.plx-toc__text');
      if (num && num.textContent) {
        const n = doc.createElement('span');
        n.className = 'plx-toc-card__num';
        n.textContent = num.textContent;
        label.appendChild(n);
      }
      label.appendChild(doc.createTextNode(text ? text.textContent : entry.link.textContent));
    } else {
      label.appendChild(doc.createTextNode('Contents'));
    }
    card.setAttribute('aria-label', (state === 'expanded' ? 'Close' : 'Open') + ' contents: ' + label.textContent);
  };

  // On a phone the card fades while the reader sits still, and comes back
  // as soon as they scroll.
  let idleTimer = 0;
  const IDLE_DELAY = 1000;
  function wake() {
    if (idleTimer) win.clearTimeout(idleTimer);
    idleTimer = 0;
    card.classList.remove('is-idle');
  }
  const narrow = () => win.matchMedia('(max-width: 767px)').matches;

  // Without room in the margin, the card appears once the article has
  // reached the header and then stays, whichever way the reader scrolls.
  let revealed = false;

  let cardTop = -1;
  let frame = 0;
  const update = () => {
    frame = 0;
    const top = headerBottom();
    const nextTop = Math.round(top + GAP);
    if (nextTop !== cardTop) {
      cardTop = nextTop;
      doc.documentElement.style.setProperty('--plx-toc-card-top', cardTop + 'px');
    }
    const current = currentEntry();
    setLabel(current);
    for (const link of links) {
      if (current && targetId(link) === current.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }

    if (inMargin) {
      revealed = false;
      const past = sidebar.getBoundingClientRect().bottom < top + GAP;
      if (past && state === 'inline') setState('collapsed');
      else if (!past && state !== 'inline') setState('inline');
      wake();
    } else {
      if (!revealed && article && article.getBoundingClientRect().top < top + GAP) revealed = true;
      if (revealed && state === 'inline') setState('collapsed');
      else if (!revealed && state !== 'inline') setState('inline');
      wake();
      if (state === 'collapsed' && narrow()) {
        idleTimer = win.setTimeout(() => {
          idleTimer = 0;
          if (state === 'collapsed') card.classList.add('is-idle');
        }, IDLE_DELAY);
      }
    }
  };
  const schedule = () => {
    if (!frame) frame = win.requestAnimationFrame(update);
  };
  const relayout = () => {
    measure();
    update();
  };

  card.addEventListener('click', () => {
    const open = state !== 'expanded';
    setState(open ? 'expanded' : 'collapsed');
    if (open) {
      const link = panel.querySelector('a[aria-current]') || panel.querySelector('a');
      if (link) {
        link.scrollIntoView({ block: 'nearest' });
        link.focus({ preventScroll: true });
      }
    } else {
      update();
    }
  });

  const onNavigate = event => {
    const link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    if (state === 'expanded') setState('collapsed');
    const heading = doc.getElementById(targetId(link));
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  };
  sidebar.addEventListener('click', onNavigate);
  panel.addEventListener('click', onNavigate);

  panel.querySelector('.plx-toc__top').addEventListener('click', () => {
    const reduceMotion = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setState('collapsed');
    win.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    const title = doc.querySelector('d-title h1');
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  });

  doc.addEventListener('click', event => {
    if (state !== 'expanded') return;
    if (!panel.contains(event.target) && !card.contains(event.target)) setState('collapsed');
  });
  doc.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || state !== 'expanded') return;
    setState('collapsed');
    card.focus();
  });

  // Printed contents should not mark the section being read.
  win.addEventListener('beforeprint', () => {
    for (const link of links) link.removeAttribute('aria-current');
  });

  win.addEventListener('scroll', schedule, { passive: true });
  win.addEventListener('resize', relayout, { passive: true });
  win.addEventListener('load', relayout);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(relayout);
  if (win.ResizeObserver && article) new win.ResizeObserver(relayout).observe(article);
  setState('inline');
  relayout();
}

export class TOC extends HTMLElement {
  static get is() { return 'd-toc'; }
}
