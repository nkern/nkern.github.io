// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: the www.parallx.ai footer.
// Modifications copyright 2026 Nicholas Kern: replaced with the footer of
// nkern.github.io, one line under a rule.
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

import { footerText, nav } from './site-brand';

const year = new Date().getFullYear();
const links = nav.map(({ label, href }) => `<a href="${href}">${label}</a>`).join('<span aria-hidden="true">·</span>');

export const footerTemplate = `
<style>
:host {
  display: block;
  margin-top: 48px;
  border-top: 1px solid var(--plx-rule);
  color: var(--plx-ink-2);
  font-family: var(--plx-font-body);
  font-size: 12.8px;
  line-height: 1.6;
}
.footer-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 4px 16px;
  max-width: 800px;
  margin: 0 auto;
  padding: 20px 15px 32px;
  box-sizing: border-box;
}
.links {
  display: flex;
  gap: 8px;
}
a {
  color: var(--plx-link-text);
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
</style>
<div class="footer-container">
  <span>${footerText(year)}</span>
  <nav class="links" aria-label="Footer">${links}</nav>
</div>
`;
