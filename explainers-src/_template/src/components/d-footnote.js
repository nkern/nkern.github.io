// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: themed footnote marks.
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
import { inMargin } from '../helpers/sidenotes.js';

// No space between the parts: the mark must sit right against its word.
const T = Template('d-footnote', `<style>

d-math[block] {
  display: block;
}

:host {

}

sup {
  line-height: 1em;
  font-size: 0.75em;
  position: relative;
  top: -.5em;
  vertical-align: baseline;
}

span {
  color: var(--plx-gold-ink);
  font-family: var(--plx-font-body);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  cursor: default;
  transition: color 140ms ease;
}

/* While its note in the margin is pointed at, or the mark itself. */
:host(.plx-footnote--active) span {
  color: var(--plx-ink);
}

.footnote-container ::slotted(p) {
  margin: 0;
}

</style><d-hover-box>
  <div class="footnote-container">
    <slot id="slot"></slot>
  </div>
</d-hover-box><sup><span id="fn-" data-hover-ref=""></span></sup>`);

export class Footnote extends T(HTMLElement) {

  constructor() {
    super();

    const options = {childList: true, characterData: true, subtree: true};
    const observer = new MutationObserver(this.notify);
    observer.observe(this, options);
  }

  notify() {
    const options = { detail: this, bubbles: true };
    const event = new CustomEvent('onFootnoteChanged', options);
    document.dispatchEvent(event);
  }

  connectedCallback() {
    // listen and notify about changes to slotted content
    // const slot = this.shadowRoot.querySelector('#slot');
    // console.warn(slot.textContent);
    // slot.addEventListener('slotchange', this.notify);
    this.hoverBox = this.root.querySelector('d-hover-box');
    // No pop-up while the note is shown in the margin (sidenotes.js).
    this.hoverBox.suppress = () => inMargin(this);
    window.customElements.whenDefined('d-hover-box').then(() => {
      this.hoverBox.listen(this);
    });
    // create numeric ID
    Footnote.currentFootnoteId += 1;
    const IdString = Footnote.currentFootnoteId.toString();
    this.root.host.id = 'd-footnote-' + IdString;

    // set up hidden hover box
    const id = 'dt-fn-hover-box-' + IdString;
    this.hoverBox.id = id

    // set up visible footnote marker
    const span = this.root.querySelector('#fn-');
    span.setAttribute('id', 'fn-' + IdString);
    span.setAttribute('data-hover-ref', id);
    span.textContent = IdString;
  }

}

Footnote.currentFootnoteId = 0;
