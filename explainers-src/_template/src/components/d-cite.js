// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: themed citation marks and hover box.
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

import { Template } from "../mixins/template";
import { hover_cite, bibliography_cite } from "../helpers/citation";

const T = Template(
  "d-cite",
  `
<style>

:host {
  display: inline-block;
}

.citation {
  color: var(--plx-gold-ink);
}

strong,
b {
  font-weight: 600;
}

.citation-number {
  cursor: default;
  white-space: nowrap;
  font-family: var(--plx-font-body);
  font-size: 75%;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0;
  color: var(--plx-gold-ink);
  display: inline-block;
  line-height: 1.1em;
  text-align: center;
  position: relative;
  top: -2px;
  margin: 0 2px;
}

ul {
  margin: 0;
  padding: 0;
  list-style-type: none;
}

ul li {
  padding: 14px 16px;
  border-bottom: 1px solid var(--plx-rule-soft);
}

ul li:last-of-type {
  border-bottom: none;
}

ul .title {
  font-weight: 600;
  color: var(--plx-ink);
}

ul a {
  color: var(--plx-gold-ink);
  text-decoration: none;
}

ul a:hover {
  color: var(--plx-ink);
  text-decoration: underline;
  text-decoration-color: var(--plx-gold);
  text-underline-offset: 3px;
}

</style>

<d-hover-box id="hover-box"></d-hover-box>

<div id="citation-" class="citation">
  <span class="citation-number"></span>
</div>
`
);

export class Cite extends T(HTMLElement) {
  /* Lifecycle */
  constructor() {
    super();
    this._numbers = [];
    this._entries = [];
  }

  connectedCallback() {
    this.outerSpan = this.root.querySelector("#citation-");
    this.innerSpan = this.root.querySelector(".citation-number");
    this.hoverBox = this.root.querySelector("d-hover-box");
    window.customElements.whenDefined("d-hover-box").then(() => {
      this.hoverBox.listen(this);
    });
    // in case this component got connected after values were set
    if (this.numbers) {
      this.displayNumbers(this.numbers);
    }
    if (this.entries) {
      this.displayEntries(this.entries);
    }
  }

  //TODO This causes an infinite loop on firefox with polyfills.
  // This is only needed for interactive editing so no priority.
  // disconnectedCallback() {
  // const options = { detail: [this, this.keys], bubbles: true };
  // const event = new CustomEvent('onCiteKeyRemoved', options);
  // document.dispatchEvent(event);
  // }

  /* observe 'key' attribute */

  static get observedAttributes() {
    return ["key", "bibtex-key"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    const eventName = oldValue ? "onCiteKeyChanged" : "onCiteKeyCreated";
    const keys = newValue.split(",").map(k => k.trim());
    const options = { detail: [this, keys], bubbles: true };
    const event = new CustomEvent(eventName, options);
    document.dispatchEvent(event);
  }

  set key(value) {
    this.setAttribute("key", value);
  }

  get key() {
    return this.getAttribute("key") || this.getAttribute("bibtex-key");
  }

  get keys() {
    const result = this.key.split(",");
    console.log(result);
    return result;
  }

  /* Setters & Rendering */

  set numbers(numbers) {
    this._numbers = numbers;
    this.displayNumbers(numbers);
  }

  get numbers() {
    return this._numbers;
  }

  displayNumbers(numbers) {
    if (!this.innerSpan) return;
    const numberStrings = numbers.map(index => {
      return index == -1 ? "?" : index + 1 + "";
    });
    const textContent = "[" + numberStrings.join(", ") + "]";
    this.innerSpan.textContent = textContent;
  }

  set entries(entries) {
    this._entries = entries;
    this.displayEntries(entries);
  }

  get entries() {
    return this._entries;
  }

  displayEntries(entries) {
    if (!this.hoverBox) return;
    this.hoverBox.innerHTML = `<ul>
      ${entries
        .map(hover_cite)
        .map(html => `<li>${html}</li>`)
        .join("\n")}
    </ul>`;
  }
}
