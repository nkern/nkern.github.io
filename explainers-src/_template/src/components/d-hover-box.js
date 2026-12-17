// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: Parallax reading-menu panel style.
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

import { Template } from '../mixins/template.js';

// Pop-ups for footnotes and citations, after simplex.pub: a small white card
// in the text face, above its mark (below when there is no room), with a
// notch pointing at the mark. Where the browser has the Popover API, the card
// is drawn in the top layer, so that no ancestor clips it: a cut-short margin
// note, a table that scrolls sideways.
const T = Template('d-hover-box', `
<style>

:host {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10000;
  display: none;
  box-sizing: border-box;
  width: max-content;
  max-width: min(460px, calc(100vw - 24px));
  white-space: normal;
  text-align: left;
}

/* In the top layer the box is placed against the window, and the browser's
   own popover styles (a centred, bordered box) are undone. */
:host([popover]) {
  position: fixed;
  inset: auto;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: visible;
  background: transparent;
  color: inherit;
}

.panel {
  position: relative;
  box-sizing: border-box;
  padding: 0.7rem 0.85rem;
  border: 1px solid var(--plx-rule);
  border-radius: 3px;
  background: var(--plx-white);
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.12);
  color: var(--plx-ink-1);
  font-family: var(--plx-font-text);
  font-size: 13px;
  font-weight: 400;
  font-style: normal;
  line-height: 1.5;
  letter-spacing: 0;
}

/* The notch, under the box and pointing down at the mark, or above it. */
.panel::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: var(--plx-notch, 50%);
  margin-left: -5px;
  border: 5px solid transparent;
  border-top-color: var(--plx-rule);
}

:host(.below) .panel::after {
  top: -10px;
  bottom: auto;
  border-top-color: transparent;
  border-bottom-color: var(--plx-rule);
}

</style>

<div class="panel">
  <slot></slot>
</div>
`);

const MARGIN = 8;  // between the box and its mark, and the window's edges
const POPOVER = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

export class HoverBox extends T(HTMLElement) {

  constructor() {
    super();
  }

  connectedCallback() {
    if (POPOVER && !this.hasAttribute('popover')) this.setAttribute('popover', 'manual');
  }

  listen(element) {
    // console.log(element)
    this.bindDivEvents(this);
    this.bindTriggerEvents(element);
    // this.style.display = "block";
  }

  bindDivEvents(element) {
    // For mice, same behavior as hovering on links
    element.addEventListener('mouseover', () => {
      if (!this.visible) this.showAtNode(element);
      this.stopTimeout();
    });
    element.addEventListener('mouseout', () => {
      this.extendTimeout(500);
    });
    // Don't trigger body touchstart event when touching within box
    element.addEventListener('touchstart', (event) => {
      event.stopPropagation();
    }, {passive: true});
    // Close box when touching outside box
    document.body.addEventListener('touchstart', () => {
      this.hide();
    }, {passive: true});
  }

  bindTriggerEvents(node) {
    node.addEventListener('mouseover', () => {
      if (this.suppress && this.suppress()) return;
      if (!this.visible) {
        this.showAtNode(node);
      }
      this.stopTimeout();
    });

    node.addEventListener('mouseout', () => {
      this.extendTimeout(300);
    });

    node.addEventListener('touchstart', (event) => {
      if (this.suppress && this.suppress()) return;
      if (this.visible) {
        this.hide();
      } else {
        this.showAtNode(node);
      }
      // Don't trigger body touchstart event when touching link
      event.stopPropagation();
    }, {passive: true});
  }

  showAtNode(node) {
    this.visible = true;
    this.node = node;
    this.style.display = 'block';
    if (this.hasAttribute('popover') && !this.matches(':popover-open')) {
      try { this.showPopover(); } catch (e) { /* drawn in place instead */ }
    }
    this.place(node);
    // Placed against the window, the box follows its mark when the page, or
    // a box around the mark, scrolls.
    if (!this.follow) {
      this.follow = () => {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => {
          if (this.visible) this.place(this.node, this.classList.contains('below'));
        });
      };
    }
    window.addEventListener('scroll', this.follow, { passive: true, capture: true });
    window.addEventListener('resize', this.follow, { passive: true });
  }

  /* Above the mark, centred on it and kept inside the window; below it
     when there is no room above, or when it was already below (as it follows
     a scroll). The box is placed in its containing block, whatever that is,
     by measuring where that block's corner lies. */
  place(node, below) {
    this.style.left = '0px';
    this.style.top = '0px';
    const origin = this.getBoundingClientRect();
    const rect = node.getBoundingClientRect();
    const width = this.offsetWidth;
    const height = this.offsetHeight;
    const viewport = document.documentElement.clientWidth;
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(MARGIN, Math.min(left, viewport - width - MARGIN));
    const notch = rect.left + rect.width / 2 - left;
    this.style.setProperty('--plx-notch', Math.max(12, Math.min(notch, width - 12)) + 'px');
    const above = below === undefined ? rect.top >= height + MARGIN : !below;
    const top = above ? rect.top - height - MARGIN : rect.bottom + MARGIN;
    this.classList.toggle('below', !above);
    this.style.left = Math.round(left - origin.left) + 'px';
    this.style.top = Math.round(top - origin.top) + 'px';
  }

  hide() {
    this.visible = false;
    this.style.display = 'none';
    if (this.hasAttribute('popover') && this.matches(':popover-open')) {
      try { this.hidePopover(); } catch (e) { /* already closed */ }
    }
    if (this.follow) {
      window.removeEventListener('scroll', this.follow, { capture: true });
      window.removeEventListener('resize', this.follow);
      cancelAnimationFrame(this.frame);
    }
    this.stopTimeout();
  }

  stopTimeout() {
    if (this.timeout) {
      clearTimeout(this.timeout);
    }
  }

  extendTimeout(time) {
    this.stopTimeout();
    this.timeout = setTimeout(() => {
      this.hide();
    }, time);
  }

}
