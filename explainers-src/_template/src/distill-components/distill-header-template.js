// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: the www.parallx.ai navigation bar.
// Modifications copyright 2026 Nicholas Kern: replaced with the navbar of
// nkern.github.io (site name, blog and home tabs, theme toggle).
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

import { SITE_NAME, SITE_NAME_BOLD, SITE_URL, nav } from './site-brand';

const rest = SITE_NAME.startsWith(SITE_NAME_BOLD) ? SITE_NAME.slice(SITE_NAME_BOLD.length) : '';
const brand = rest ? `<b>${SITE_NAME_BOLD}</b>${rest}` : SITE_NAME;

const tabs = nav.map(({ label, href }) => `<a class="nav-link" href="${href}">${label}</a>`).join('');

// Icons for the three theme settings; the one for the current setting shows.
const icon = (name, body) => `<svg class="icon icon-${name}" viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">${body}</svg>`;
const icons = [
  icon('system', '<circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor"/>'),
  icon('light', '<circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.55 1.55M17.15 17.15l1.55 1.55M5.3 18.7l1.55-1.55M17.15 6.85l1.55-1.55"/></g>'),
  icon('dark', '<path fill="currentColor" d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a.6.6 0 0 0-.77-.73A9.4 9.4 0 1 0 20.93 15.4a.6.6 0 0 0-.73-.8z"/>'),
].join('');

// The site's navbar, at the same height and width (59px, an 800px column),
// except that it scrolls away with the article instead of staying at the
// top of the window.
export const headerTemplate = `
<style>
distill-header {
  position: relative;
  z-index: 50;
  display: block;
  width: 100%;
  height: var(--plx-nav-height);
  box-sizing: border-box;
  color: var(--plx-ink);
  font-family: var(--plx-font-body);
  background-color: var(--plx-page);
  border-bottom: 1px solid var(--plx-rule);
}
distill-header .content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  max-width: 800px;
  height: 100%;
  margin: 0 auto;
  padding: 0 15px;
  box-sizing: border-box;
}
distill-header a {
  text-decoration: none;
  border-bottom: none;
}
distill-header .brand {
  flex-shrink: 0;
  color: var(--plx-ink);
  font-size: 20px;
  font-weight: 300;
  line-height: 1;
  white-space: nowrap;
}
distill-header .brand b {
  font-weight: 700;
}
distill-header .nav {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 16px;
  line-height: 1.5;
}
distill-header .nav-link {
  padding: 8px 8px;
  color: var(--plx-ink);
  font-weight: 400;
}
distill-header .nav-link:hover,
distill-header .brand:hover {
  color: var(--plx-link-text);
}
distill-header .theme-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin-left: 4px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--plx-ink);
  cursor: pointer;
}
distill-header .theme-toggle:hover {
  color: var(--plx-link-text);
}
distill-header .theme-toggle .icon {
  display: none;
}
html[data-theme-setting="system"] distill-header .icon-system,
html[data-theme-setting="light"] distill-header .icon-light,
html[data-theme-setting="dark"] distill-header .icon-dark {
  display: block;
}
@media (max-width: 400px) {
  distill-header .brand {
    font-size: 18px;
  }
  distill-header .nav-link {
    padding: 8px 6px;
  }
}
@media print {
  distill-header {
    display: none;
  }
}
</style>
<div class="content">
  <a href="${SITE_URL}" class="brand">${brand}</a>
  <nav class="nav" aria-label="Site">
    ${tabs}
    <button class="theme-toggle" type="button" title="Change theme" aria-label="Change colour theme">${icons}</button>
  </nav>
</div>
`;
