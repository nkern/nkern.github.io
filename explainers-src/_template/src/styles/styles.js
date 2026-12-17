// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: Parallax design tokens, plxviz's
// chart colours, contents and section cards.
// Modifications copyright 2026 Nicholas Kern: article-tokens.css (was parallax-tokens.css).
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

import brandTokens from './brand-tokens.css';
import tokens from './article-tokens.css';
import base from './styles-base.css';
import layout from './styles-layout.css';
import print from './styles-print.css';
import byline from './d-byline.css';
import article from './d-article.css';
import title from './d-title.css';
import math from './d-math.css';
import toc from './d-toc.css';
import sectionCards from './d-section-cards.css';
import { chartProperties } from '../figures/colors';

export const styles = brandTokens + tokens + chartProperties() + base + layout + title + sectionCards + byline + article + toc + math + print;

export function makeStyleTag(dom) {

  const styleTagId = 'distill-prerendered-styles';
  const prerenderedTag = dom.getElementById(styleTagId);
  if (!prerenderedTag) {
    const styleTag = dom.createElement('style');
    styleTag.id = styleTagId;
    styleTag.type = 'text/css';
    const cssTextTag = dom.createTextNode(styles);
    styleTag.appendChild(cssTextTag);
    const firstScriptTag = dom.head.querySelector('script');
    dom.head.insertBefore(styleTag, firstScriptTag);
  }

}
