(function (factory) {
  typeof define === 'function' && define.amd ? define(factory) :
  factory();
}((function () { 'use strict';

  // Copyright 2026 Nicholas Kern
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

  // Everything that names the site lives here: its name, the header's tabs,
  // the footer line and the name articles are cited under. It replaces
  // parallax-brand.js of the Parallax article template, whose name, wordmark
  // and logos are not licensed for reuse and are not included.

  // The site's navbar shows the first name in bold and the rest light.
  const SITE_NAME = 'Nicholas Kern';
  const SITE_NAME_BOLD = 'Nicholas';
  const SITE_URL = '/';

  // Tabs on the right of the header, in order.
  const nav = [
    { label: 'blog', href: '/posts/' },
    { label: 'home', href: '/' },
  ];

  // How articles are cited ("…", <journal>, <year>) unless the front matter
  // names a journal.
  const JOURNAL = 'nkern.github.io';

  // The footer line, as on the rest of the site.
  const footerText = year => `© Copyright ${year} ${SITE_NAME}.`;

  // Hostnames where draft password screens (<d-interstitial>) are never shown.
  const PRODUCTION_HOSTNAMES = ['nkern.github.io'];

  // Copyright 2018 The Distill Template Authors
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  const monthsLong = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const zeroPad = n => n < 10 ? '0' + n : n;

  const RFC = function(date) {
    const day = days[date.getDay()].substring(0, 3);
    const paddedDate = zeroPad(date.getDate());
    const month = months[date.getMonth()].substring(0,3);
    const year = date.getFullYear().toString();
    const hours = date.getUTCHours().toString();
    const minutes = date.getUTCMinutes().toString();
    const seconds = date.getUTCSeconds().toString();
    return `${day}, ${paddedDate} ${month} ${year} ${hours}:${minutes}:${seconds} Z`;
  };

  const objectFromMap = function(map) {
    const object = Array.from(map).reduce((object, [key, value]) => (
      Object.assign(object, { [key]: value }) // Be careful! Maps can have non-String keys; object literals can't.
    ), {});
    return object;
  };

  const mapFromObject = function(object) {
    const map = new Map();
    for (var property in object) {
      if (object.hasOwnProperty(property)) {
        map.set(property, object[property]);
      }
    }
    return map;
  };

  class Author {

    // constructor(name='', personalURL='', affiliation='', affiliationURL='') {
    //   this.name = name; // 'Chris Olah'
    //   this.personalURL = personalURL; // 'https://colah.github.io'
    //   this.affiliation = affiliation; // 'Google Brain'
    //   this.affiliationURL = affiliationURL; // 'https://g.co/brain'
    // }

    constructor(object) {
      this.name = object.author; // 'Chris Olah'
      this.personalURL = object.authorURL; // 'https://colah.github.io'
      this.affiliation = object.affiliation; // 'Google Brain'
      this.affiliationURL = object.affiliationURL; // 'https://g.co/brain'
      this.affiliations = object.affiliations || []; // new-style affiliations
      // Parallax byline marks: * core contributor, † corresponding author.
      this.core = Boolean(object.core);
      this.corresponding = Boolean(object.corresponding);
      this.email = object.email;
      // The first author of a new group of authors, on a new line in the byline.
      this.newGroup = Boolean(object.newGroup);
    }

    // 'Chris'
    get firstName() {
      const names = this.name.split(' ');
      return names.slice(0, names.length - 1).join(' ');
    }

    // 'Olah'
    get lastName() {
      const names = this.name.split(' ');
      return names[names.length -1];
    }
  }

  function mergeFromYMLFrontmatter(target, source) {
    target.title = source.title;
    if (source.published) {
      if (source.published instanceof Date) {
        target.publishedDate = source.published;
      } else if (source.published.constructor === String) {
        target.publishedDate = new Date(source.published);
      }
    }
    if (source.publishedDate) {
      if (source.publishedDate instanceof Date) {
        target.publishedDate = source.publishedDate;
      } else if (source.publishedDate.constructor === String) {
        target.publishedDate = new Date(source.publishedDate);
      } else {
        console.error('Don\'t know what to do with published date: ' + source.publishedDate);
      }
    }
    target.description = source.description;
    target.authors = source.authors.map( (authorObject) => new Author(authorObject));
    target.katex = source.katex;
    target.password = source.password;
    if (source.doi) {
      target.doi = source.doi;
    }
    // For the byline: tags [{"name", "url"}] and links [{"name", "url", "icon"}]
    // (the icon is a Font Awesome or Academicons class, such as "ai ai-arxiv").
    if (Array.isArray(source.tags)) {
      target.tags = source.tags.filter(item => item && item.name);
    }
    if (Array.isArray(source.links)) {
      target.links = source.links.filter(item => item && item.url);
    }
    // Optional Parallax additions to the JSON front matter:
    //   "url": canonical address, used in the citation block and BibTeX
    //   "journal": {"title": "..."} to cite under a name other than the site's
    //   "githubPath": "org/repo" to link the source from "Reuse"
    //   "license": {"name": "CC-BY 4.0", "url": "..."} to show a "Reuse" note
    if (source.url) {
      target.url = source.url;
    }
    if (source.journal) {
      target.journal = Object.assign({}, target.journal, source.journal);
    }
    if (source.githubPath) {
      target.githubPath = source.githubPath;
    }
    if (source.license) {
      target.license = typeof source.license === 'string' ? { name: source.license } : source.license;
    }
  }

  class FrontMatter {
    constructor() {
      this.title = 'unnamed article'; // 'Attention and Augmented Recurrent Neural Networks'
      this.description = ''; // 'A visual overview of neural attention...'
      this.authors = []; // Array of Author(s)

      this.bibliography = new Map();
      this.bibliographyParsed = false;
      //  {
      //    'gregor2015draw': {
      //      'title': 'DRAW: A recurrent neural network for image generation',
      //      'author': 'Gregor, Karol and Danihelka, Ivo and Graves, Alex and Rezende, Danilo Jimenez and Wierstra, Daan',
      //      'journal': 'arXiv preprint arXiv:1502.04623',
      //      'year': '2015',
      //      'url': 'https://arxiv.org/pdf/1502.04623.pdf',
      //      'type': 'article'
      //    },
      //  }

      // Citation keys should be listed in the order that they are appear in the document.
      // Each key refers to a key in the bibliography dictionary.
      this.citations = []; // [ 'gregor2015draw', 'mercier2011humans' ]
      this.citationsCollected = false;

      //
      // Assigned from posts.csv
      //

      //  publishedDate: 2016-09-08T07:00:00.000Z,
      //  tags: [ 'rnn' ],
      //  distillPath: '2016/augmented-rnns',
      //  githubPath: 'distillpub/post--augmented-rnns',
      //  doiSuffix: 1,

      //
      // Assigned from journal
      //
      // Articles are cited under the site's name unless the front matter
      // names another journal.
      this.journal = { title: JOURNAL };
      //  journal: {
      //    'title': 'Distill',
      //    'full_title': 'Distill',
      //    'abbrev_title': 'Distill',
      //    'url': 'http://distill.pub',
      //    'doi': '10.23915/distill',
      //    'publisherName': 'Distill Working Group',
      //    'publisherEmail': 'admin@distill.pub',
      //    'issn': '2476-0757',
      //    'editors': [...],
      //    'committee': [...]
      //  }
      //  volume: 1,
      //  issue: 9,

      this.katex = {};

      //
      // Assigned from publishing process
      //

      //  githubCompareUpdatesUrl: 'https://github.com/distillpub/post--augmented-rnns/compare/1596e094d8943d2dc0ea445d92071129c6419c59...3bd9209e0c24d020f87cf6152dcecc6017cbc193',
      //  updatedDate: 2017-03-21T07:13:16.000Z,
      //  doi: '10.23915/distill.00001',
      this.doi = undefined;
      this.publishedDate = undefined;
    }

    // Example:
    // title: Demo Title Attention and Augmented Recurrent Neural Networks
    // published: Jan 10, 2017
    // authors:
    // - Chris Olah:
    // - Shan Carter: http://shancarter.com
    // affiliations:
    // - Google Brain:
    // - Google Brain: http://g.co/brain

    //
    // Computed Properties
    //

    // 'http://distill.pub/2016/augmented-rnns',
    set url(value) {
      this._url = value;
    }
    get url() {
      if (this._url) {
        return this._url;
      } else if (this.distillPath && this.journal.url) {
        return this.journal.url + '/' + this.distillPath;
      } else if (this.journal.url) {
        return this.journal.url;
      }
    }

    // 'https://github.com/distillpub/post--augmented-rnns',
    get githubUrl() {
      if (this.githubPath) {
        return 'https://github.com/' + this.githubPath;
      } else {
        return undefined;
      }
    }

    // TODO resolve differences in naming of URL/Url/url.
    // 'http://distill.pub/2016/augmented-rnns/thumbnail.jpg',
    set previewURL(value) {
      this._previewURL = value;
    }
    get previewURL() {
      if (this._previewURL) return this._previewURL;
      return this.url ? this.url + '/thumbnail.jpg' : undefined;
    }

    // 'Thu, 08 Sep 2016 00:00:00 -0700',
    get publishedDateRFC() {
      return RFC(this.publishedDate);
    }

    // 'Thu, 08 Sep 2016 00:00:00 -0700',
    get updatedDateRFC() {
      return RFC(this.updatedDate);
    }

    // 2016,
    get publishedYear() {
      return this.publishedDate.getFullYear();
    }

    // 'Sept',
    get publishedMonth() {
      return months[this.publishedDate.getMonth()];
    }

    // 'September',
    get publishedMonthLong() {
      return monthsLong[this.publishedDate.getMonth()];
    }

    // 'September 8, 2016', as dates read on the rest of the site
    get publishedDateLong() {
      return `${this.publishedMonthLong} ${this.publishedDay}, ${this.publishedYear}`;
    }

    // 8,
    get publishedDay() {
      return this.publishedDate.getDate();
    }

    // '09',
    get publishedMonthPadded() {
      return zeroPad(this.publishedDate.getMonth() + 1);
    }

    // '08',
    get publishedDayPadded() {
      return zeroPad(this.publishedDate.getDate());
    }

    get publishedISODateOnly() {
      return this.publishedDate.toISOString().split('T')[0];
    }

    get volume() {
      const volume = this.publishedYear - 2015;
      if (volume < 1) {
        throw new Error('Invalid publish date detected during computing volume');
      }
      return volume;
    }

    get issue() {
      return this.publishedDate.getMonth() + 1;
    }

    // 'Olah & Carter',
    get concatenatedAuthors() {
      if (this.authors.length > 2) {
        return this.authors[0].lastName + ', et al.';
      } else if (this.authors.length === 2) {
        return this.authors[0].lastName + ' & ' + this.authors[1].lastName;
      } else if (this.authors.length === 1) {
        return this.authors[0].lastName;
      }
    }

    // 'Olah, Chris and Carter, Shan',
    get bibtexAuthors() {
      return this.authors.map(author => {
        return author.lastName + ', ' + author.firstName;
      }).join(' and ');
    }

    // 'olah2016attention'
    get slug() {
      let slug = '';
      if (this.authors.length) {
        slug += this.authors[0].lastName.toLowerCase();
        slug += this.publishedYear;
        slug += this.title.split(' ')[0].toLowerCase();
      }
      return slug || 'Untitled';
    }

    get bibliographyEntries() {
      return new Map(this.citations.map( citationKey => {
        const entry = this.bibliography.get(citationKey);
        return [citationKey, entry];
      }));
    }

    set bibliography(bibliography) {
      if (bibliography instanceof Map) {
        this._bibliography = bibliography;
      } else if (typeof bibliography === 'object') {
        this._bibliography = mapFromObject(bibliography);
      }
    }

    get bibliography() {
      return this._bibliography;
    }

    static fromObject(source) {
      const frontMatter = new FrontMatter();
      Object.assign(frontMatter, source);
      return frontMatter;
    }

    assignToObject(target) {
      Object.assign(target, this);
      target.bibliography = objectFromMap(this.bibliographyEntries);
      target.url = this.url;
      target.doi = this.doi;
      target.githubUrl = this.githubUrl;
      target.previewURL = this.previewURL;
      if (this.publishedDate) {
        target.volume = this.volume;
        target.issue = this.issue;
        target.publishedDateRFC = this.publishedDateRFC;
        target.publishedYear = this.publishedYear;
        target.publishedMonth = this.publishedMonth;
        target.publishedMonthLong = this.publishedMonthLong;
        target.publishedDateLong = this.publishedDateLong;
        target.publishedDay = this.publishedDay;
        target.publishedMonthPadded = this.publishedMonthPadded;
        target.publishedDayPadded = this.publishedDayPadded;
      }
      if (this.updatedDate) {
        target.updatedDateRFC = this.updatedDateRFC;
      }
      target.concatenatedAuthors = this.concatenatedAuthors;
      target.bibtexAuthors = this.bibtexAuthors;
      target.slug = this.slug;
    }

  }

  // Copyright 2018 The Distill Template Authors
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

  const Mutating = (superclass) => {
    return class extends superclass {

      constructor() {
        super();

        // set up mutation observer
        const options = {childList: true, characterData: true, subtree: true};
        const observer = new MutationObserver( () => {
          observer.disconnect();
          this.renderIfPossible();
          observer.observe(this, options);
        });

        // ...and listen for changes
        observer.observe(this, options);
      }

      connectedCallback() {
        super.connectedCallback();

        this.renderIfPossible();
      }

      // potential TODO: check if this is enough for all our usecases
      // maybe provide a custom function to tell if we have enough information to render
      renderIfPossible() {
        if (this.textContent && this.root) {
          this.renderContent();
        }
      }

      renderContent() {
        console.error(`Your class ${this.constructor.name} must provide a custom renderContent() method!` );
      }

    }; // end class
  }; // end mixin function

  // Copyright 2018 The Distill Template Authors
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

  /*global ShadyCSS*/

  const Template = (name, templateString, useShadow = true) => {

    return (superclass) => {

      const template = document.createElement('template');
      template.innerHTML = templateString;

      if (useShadow && 'ShadyCSS' in window) {
        ShadyCSS.prepareTemplate(template, name);
      }

      return class extends superclass {

        static get is() { return name; }

        constructor() {
          super();

          this.clone = document.importNode(template.content, true);
          if (useShadow) {
            this.attachShadow({mode: 'open'});
            this.shadowRoot.appendChild(this.clone);
          }
        }

        connectedCallback() {
          if (this.hasAttribute('distill-prerendered')) {
            return;
          }
          if (useShadow) {
            if ('ShadyCSS' in window) {
              ShadyCSS.styleElement(this);
            }
          } else {
            this.insertBefore(this.clone, this.firstChild);
          }
        }

        get root() {
          if (useShadow) {
            return this.shadowRoot;
          } else {
            return this;
          }
        }

        /* TODO: Are we using these? Should we even? */
        $(query) {
          return this.root.querySelector(query);
        }

        $$(query) {
          return this.root.querySelectorAll(query);
        }
      };
    };
  };

  var math = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: themed maths colour.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\nspan.katex-display {\n  text-align: left;\n  padding: 8px 0 8px 0;\n  margin: 0.5em 0 0.5em 1em;\n}\n\n/* An equation number that does not fit beside its equation, on a narrow\n   screen, goes on a line of its own below it, at the right, as amsmath\n   does: d-math measures, then hides KaTeX's number and shows a copy below\n   (several, from an align, in order). */\n.plx-number-below {\n  display: none;\n}\n\n.katex-html.plx-tag-below > .tag {\n  display: none;\n}\n\n.katex-html.plx-tag-below + .plx-number-below {\n  display: block;\n  margin-top: 0.15em;\n  text-align: right;\n}\n\nspan.katex {\n  -webkit-font-smoothing: antialiased;\n  color: var(--plx-ink-1);\n  font-size: 1.15em;\n  letter-spacing: 0;\n}\n";

  // Copyright 2026 Parallax

  const FONT_DIRECTORY = 'fonts/';


  // Articles use the site's system fonts, so no faces are bundled. To bundle
  // one, put its WOFF2 files and licence in src/assets/fonts/<family>/ and list
  // them here, e.g.
  //   { family: 'Inter', weight: '100 900', file: 'inter-latin-wght-normal.woff2',
  //     style: 'normal', range: LATIN, preload: true },
  const FACES = [];

  // Must run while the template script is executing: document.currentScript is
  // only set during that synchronous evaluation.
  function findTemplateBase() {
    if (typeof document === 'undefined') return null;
    let script = document.currentScript;
    if (!script || !script.src) {
      script = document.querySelector('script[src*="template.v2.js"]');
    }
    if (!script || !script.src) return null;
    try {
      return new URL('.', script.src).href;
    } catch (_) {
      return null;
    }
  }

  const TEMPLATE_BASE = findTemplateBase();

  /* The folder template.v2.js is served from, or null if unknown. */
  function templateBase() {
    return TEMPLATE_BASE;
  }

  function fontFaceCSS(base) {
    return FACES.map(({ family, weight, file, style, range }) => `@font-face {
  font-family: "${family}";
  font-style: ${style};
  font-weight: ${weight};
  font-display: swap;
  src: url("${base}${FONT_DIRECTORY}${file}") format("woff2");
  unicode-range: ${range};
}`).join('\n');
  }

  function addFonts(dom = document, base = TEMPLATE_BASE) {
    if (!FACES.length || !base || !dom.head || dom.getElementById('template-fonts')) return;
    for (const face of FACES.filter(face => face.preload)) {
      const preload = dom.createElement('link');
      preload.rel = 'preload';
      preload.as = 'font';
      preload.type = 'font/woff2';
      preload.crossOrigin = 'anonymous';
      preload.href = base + FONT_DIRECTORY + face.file;
      dom.head.appendChild(preload);
    }
    const style = dom.createElement('style');
    style.id = 'template-fonts';
    style.textContent = fontFaceCSS(base);
    dom.head.appendChild(style);
  }

  // Copyright 2018 The Distill Template Authors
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

  // This is a straight concatenation of code from KaTeX's contrib folder,
  // but we aren't using some of their helpers that don't work well outside a browser environment.

  /*global katex */

  const findEndOfMath = function(delimiter, text, startIndex) {
    // Adapted from
    // https://github.com/Khan/perseus/blob/master/src/perseus-markdown.jsx
    let index = startIndex;
    let braceLevel = 0;

    const delimLength = delimiter.length;

    while (index < text.length) {
      const character = text[index];

      if (
        braceLevel <= 0 &&
        text.slice(index, index + delimLength) === delimiter
      ) {
        return index;
      } else if (character === "\\") {
        index++;
      } else if (character === "{") {
        braceLevel++;
      } else if (character === "}") {
        braceLevel--;
      }

      index++;
    }

    return -1;
  };

  const splitAtDelimiters = function(startData, leftDelim, rightDelim, display) {
    const finalData = [];

    for (let i = 0; i < startData.length; i++) {
      if (startData[i].type === "text") {
        const text = startData[i].data;

        let lookingForLeft = true;
        let currIndex = 0;
        let nextIndex;

        nextIndex = text.indexOf(leftDelim);
        if (nextIndex !== -1) {
          currIndex = nextIndex;
          finalData.push({
            type: "text",
            data: text.slice(0, currIndex)
          });
          lookingForLeft = false;
        }

        while (true) {
          // eslint-disable-line no-constant-condition
          if (lookingForLeft) {
            nextIndex = text.indexOf(leftDelim, currIndex);
            if (nextIndex === -1) {
              break;
            }

            finalData.push({
              type: "text",
              data: text.slice(currIndex, nextIndex)
            });

            currIndex = nextIndex;
          } else {
            nextIndex = findEndOfMath(
              rightDelim,
              text,
              currIndex + leftDelim.length
            );
            if (nextIndex === -1) {
              break;
            }

            finalData.push({
              type: "math",
              data: text.slice(currIndex + leftDelim.length, nextIndex),
              rawData: text.slice(currIndex, nextIndex + rightDelim.length),
              display: display
            });

            currIndex = nextIndex + rightDelim.length;
          }

          lookingForLeft = !lookingForLeft;
        }

        finalData.push({
          type: "text",
          data: text.slice(currIndex)
        });
      } else {
        finalData.push(startData[i]);
      }
    }

    return finalData;
  };

  const splitWithDelimiters = function(text, delimiters) {
    let data = [{ type: "text", data: text }];
    for (let i = 0; i < delimiters.length; i++) {
      const delimiter = delimiters[i];
      data = splitAtDelimiters(
        data,
        delimiter.left,
        delimiter.right,
        delimiter.display || false
      );
    }
    return data;
  };

  /* Note: optionsCopy is mutated by this method. If it is ever exposed in the
   * API, we should copy it before mutating.
   */
  const renderMathInText = function(text, optionsCopy) {
    const data = splitWithDelimiters(text, optionsCopy.delimiters);
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < data.length; i++) {
      if (data[i].type === "text") {
        fragment.appendChild(document.createTextNode(data[i].data));
      } else {
        const tag = document.createElement("d-math");
        const math = data[i].data;
        // Override any display mode defined in the settings with that
        // defined by the text itself
        optionsCopy.displayMode = data[i].display;
        try {
          tag.textContent = math;
          if (optionsCopy.displayMode) {
            tag.setAttribute("block", "");
          }
        } catch (e) {
          if (!(e instanceof katex.ParseError)) {
            throw e;
          }
          optionsCopy.errorCallback(
            "KaTeX auto-render: Failed to parse `" + data[i].data + "` with ",
            e
          );
          fragment.appendChild(document.createTextNode(data[i].rawData));
          continue;
        }
        fragment.appendChild(tag);
      }
    }

    return fragment;
  };

  const renderElem = function(elem, optionsCopy) {
    for (let i = 0; i < elem.childNodes.length; i++) {
      const childNode = elem.childNodes[i];
      if (childNode.nodeType === 3) {
        // Text node
        const text = childNode.textContent;
        if (optionsCopy.mightHaveMath(text)) {
          const frag = renderMathInText(text, optionsCopy);
          i += frag.childNodes.length - 1;
          elem.replaceChild(frag, childNode);
        }
      } else if (childNode.nodeType === 1) {
        // Element node
        const shouldRender =
          optionsCopy.ignoredTags.indexOf(childNode.nodeName.toLowerCase()) ===
          -1;

        if (shouldRender) {
          renderElem(childNode, optionsCopy);
        }
      }
      // Otherwise, it's something else, and ignore it.
    }
  };

  const defaultAutoRenderOptions = {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "\\[", right: "\\]", display: true },
      { left: "\\(", right: "\\)", display: false }
      // LaTeX uses this, but it ruins the display of normal `$` in text:
      // {left: '$', right: '$', display: false},
    ],

    ignoredTags: [
      "script",
      "noscript",
      "style",
      "textarea",
      "pre",
      "code",
      "svg"
    ],

    errorCallback: function(msg, err) {
      console.error(msg, err);
    }
  };

  const renderMathInElement = function(elem, options) {
    if (!elem) {
      throw new Error("No element provided to render");
    }

    const optionsCopy = Object.assign({}, defaultAutoRenderOptions, options);
    const delimiterStrings = optionsCopy.delimiters.flatMap(d => [
      d.left,
      d.right
    ]);
    const mightHaveMath = text =>
      delimiterStrings.some(d => text.indexOf(d) !== -1);
    optionsCopy.mightHaveMath = mightHaveMath;
    renderElem(elem, optionsCopy);
  };

  // Copyright 2018 The Distill Template Authors

  // KaTeX is self-hosted next to the template, in katex/ (KaTeX 0.16, which
  // numbers equations with \tag). Without a known base, the old copy on
  // distill.pub is used.
  const KATEX_BASE = (templateBase() || 'https://distill.pub/third-party/') + 'katex/';
  const katexJSURL = KATEX_BASE + 'katex.min.js';
  const katexCSSTag = '<link rel="stylesheet" href="' + KATEX_BASE + 'katex.min.css" crossorigin="anonymous">';

  const T = Template('d-math', `
${katexCSSTag}
<style>

:host {
  display: inline-block;
  contain: style;
}

:host([block]) {
  display: block;
}

${math}
</style>
<span id='katex-container'></span>
`);

  // DMath, not Math, because that would conflict with the JS built-in
  class DMath extends Mutating(T(HTMLElement)) {

    static set katexOptions(options) {
      DMath._katexOptions = options;
      if (!DMath.katexAdded) {
        if (DMath.katexOptions.delimiters) DMath.addKatex();
      } else if (typeof katex !== 'undefined') {
        // KaTeX may have loaded before the front matter was read; render
        // again now that the article's macros are known.
        DMath.katexLoadedCallback();
      }
    }

    static get katexOptions() {
      if (!DMath._katexOptions) {
        DMath._katexOptions = {
          delimiters: [ { 'left':'$$', 'right':'$$', 'display': false } ]
        };
      }
      return DMath._katexOptions;
    }

    static katexLoadedCallback() {
      // Wait for the page, and so the front matter with the article's macros.
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => DMath.katexLoadedCallback(), { once: true });
        return;
      }
      // render all d-math tags
      const mathTags = document.querySelectorAll('d-math');
      for (const mathTag of mathTags) {
        mathTag.renderContent();
      }
      // transform inline delimited math to d-math tags
      if (DMath.katexOptions.delimiters) {
        renderMathInElement(document.body, DMath.katexOptions);
      }
    }

    static addKatex() {
      // css tag can use this convenience function
      document.head.insertAdjacentHTML('beforeend', katexCSSTag);
      // script tag has to be created to work properly
      const scriptTag = document.createElement('script');
      scriptTag.src = katexJSURL;
      scriptTag.async = true;
      scriptTag.onload = DMath.katexLoadedCallback;
      scriptTag.crossorigin = 'anonymous';
      document.head.appendChild(scriptTag);

      DMath.katexAdded = true;
    }

    get options() {
      const localOptions = { displayMode: this.hasAttribute('block') };
      return Object.assign(localOptions, DMath.katexOptions);
    }

    connectedCallback() {
      super.connectedCallback();
      if (!DMath.katexAdded) {
        DMath.addKatex();
      }
    }

    renderContent() {
      if (typeof katex !== 'undefined') {
        const container = this.root.querySelector('#katex-container');
        try {
          katex.render(this.textContent, container, this.options);
        } catch (error) {
          // Show the faulty source in red rather than leaving a gap.
          console.warn('d-math: ' + error.message);
          katex.render(this.textContent, container, Object.assign({}, this.options, { throwOnError: false }));
        }
        if (this.hasAttribute('block')) this.watchNumber();
      }
    }

    // Keeps a display's equation number beside it while there is room, and
    // moves it below otherwise, checking again when the width or fonts change.
    watchNumber() {
      if (this.numberObserver) this.numberObserver.disconnect();
      const html = this.root.querySelector('.katex-display > .katex > .katex-html');
      if (!html || !html.querySelector(':scope > .tag')) return;
      const fit = () => {
        cancelAnimationFrame(this.numberFrame);
        this.numberFrame = requestAnimationFrame(() => DMath.fitNumber(html));
      };
      if (typeof ResizeObserver !== 'undefined') {
        this.numberObserver = new ResizeObserver(fit);
        this.numberObserver.observe(html);
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
      fit();
    }

    static fitNumber(html) {
      const tag = html.querySelector(':scope > .tag');
      if (!tag) return;
      html.classList.remove('plx-tag-below');
      const box = html.getBoundingClientRect();
      if (!box.width) return;
      let right = box.left;
      for (const child of html.children) {
        if (child !== tag) right = Math.max(right, child.getBoundingClientRect().right);
      }
      const gap = 0.5 * parseFloat(getComputedStyle(html).fontSize);
      if (right - box.left + gap + tag.getBoundingClientRect().width > box.width) {
        let below = html.nextElementSibling;
        if (!below || !below.classList.contains('plx-number-below')) {
          below = document.createElement('span');
          below.className = 'plx-number-below';
          below.setAttribute('aria-hidden', 'true');
          html.after(below);
        }
        const numbers = [...tag.querySelectorAll('.mord.text')].map(n => n.textContent);
        below.textContent = (numbers.length ? numbers : [tag.textContent]).join(', ');
        html.classList.add('plx-tag-below');
      }
    }

  }

  DMath.katexAdded = false;
  DMath.inlineMathRendered = false;
  window.DMath = DMath; // TODO: check if this can be removed, or if we should expose a distill global

  // Copyright 2018 The Distill Template Authors
  // Modifications copyright 2026 Parallax: BibTeX "and others" becomes "et al.",
  // page ranges get an en dash.
  // Modifications copyright 2026 Nicholas Kern: no stray comma after a name
  // without initials (a group, such as "HERA Collaboration").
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

  function collect_citations(dom = document) {
    const citations = new Set();
    const citeTags = dom.querySelectorAll("d-cite");
    for (const tag of citeTags) {
      const keyString = tag.getAttribute("key") || tag.getAttribute("bibtex-key");
      const keys = keyString.split(",").map(k => k.trim());
      for (const key of keys) {
        citations.add(key);
      }
    }
    return [...citations];
  }

  function author_string(ent, template, sep, finalSep) {
    if (ent.author == null) {
      return "";
    }
    var names = ent.author.split(" and ");
    // BibTeX truncates long author lists with "and others".
    var etAl = false;
    if (names.length > 1 && names[names.length - 1].trim().toLowerCase() === "others") {
      names = names.slice(0, -1);
      etAl = true;
    }
    let name_strings = names.map(name => {
      name = name.trim();
      if (name.indexOf(",") != -1) {
        var last = name.split(",")[0].trim();
        var firsts = name.split(",")[1];
      } else if (name.indexOf(" ") != -1) {
        var last = name
          .split(" ")
          .slice(-1)[0]
          .trim();
        var firsts = name
          .split(" ")
          .slice(0, -1)
          .join(" ");
      } else {
        var last = name.trim();
      }
      var initials = "";
      if (firsts != undefined) {
        initials = firsts
          .trim()
          .split(" ")
          .map(s => s.trim()[0]);
        initials = initials.join(".") + ".";
      }
      return template
        .replace("${F}", firsts)
        .replace("${L}", last)
        .replace("${I}", initials)
        .trim() // in case one of first or last was empty
        .replace(/,$/, ""); // "HERA Collaboration," when there are no initials
    });
    if (etAl) {
      return name_strings.join(sep) + sep + "et al.";
    }
    if (names.length > 1) {
      var str = name_strings.slice(0, names.length - 1).join(sep);
      str += (finalSep || sep) + name_strings[names.length - 1];
      return str;
    } else {
      return name_strings[0];
    }
  }

  function venue_string(ent) {
    var cite = ent.journal || ent.booktitle || "";
    if ("volume" in ent) {
      var issue = ent.issue || ent.number;
      issue = issue != undefined ? "(" + issue + ")" : "";
      cite += ", Vol " + ent.volume + issue;
    }
    if ("pages" in ent) {
      cite += ", pp. " + ent.pages.replace(/-{2,}/g, "\u2013");
    }
    if (cite != "") cite += ". ";
    if ("publisher" in ent) {
      cite += ent.publisher;
      if (cite[cite.length - 1] != ".") cite += ".";
    }
    return cite;
  }

  function link_string(ent) {
    if ("url" in ent) {
      var url = ent.url;
      var arxiv_match = /arxiv\.org\/abs\/([0-9\.]*)/.exec(url);
      if (arxiv_match != null) {
        url = `http://arxiv.org/pdf/${arxiv_match[1]}.pdf`;
      }

      if (url.slice(-4) == ".pdf") {
        var label = "PDF";
      } else if (url.slice(-5) == ".html") {
        var label = "HTML";
      }
      return ` &ensp;<a href="${url}">[${label || "link"}]</a>`;
    } /* else if ("doi" in ent){
      return ` &ensp;<a href="https://doi.org/${ent.doi}" >[DOI]</a>`;
    }*/ else {
      return "";
    }
  }
  function doi_string(ent, new_line) {
    if ("doi" in ent) {
      return `${new_line ? "<br>" : ""} <a href="https://doi.org/${
      ent.doi
    }" style="text-decoration:inherit;">DOI: ${ent.doi}</a>`;
    } else {
      return "";
    }
  }

  function title_string(ent) {
    return '<span class="title">' + ent.title + "</span> ";
  }

  function bibliography_cite(ent, fancy) {
    if (ent) {
      var cite = title_string(ent);
      cite += link_string(ent) + "<br>";
      if (ent.author) {
        cite += author_string(ent, "${L}, ${I}", ", ", " and ");
        if (ent.year || ent.date) {
          cite += ", ";
        }
      }
      if (ent.year || ent.date) {
        cite += (ent.year || ent.date) + ". ";
      } else {
        cite += ". ";
      }
      cite += venue_string(ent);
      cite += doi_string(ent);
      return cite;
      /*var cite =  author_string(ent, "${L}, ${I}", ", ", " and ");
      if (ent.year || ent.date){
        cite += ", " + (ent.year || ent.date) + ". "
      } else {
        cite += ". "
      }
      cite += "<b>" + ent.title + "</b>. ";
      cite += venue_string(ent);
      cite += doi_string(ent);
      cite += link_string(ent);
      return cite*/
    } else {
      return "?";
    }
  }

  function hover_cite(ent) {
    if (ent) {
      var cite = "";
      cite += "<strong>" + ent.title + "</strong>";
      cite += link_string(ent);
      cite += "<br>";

      var a_str = author_string(ent, "${I} ${L}", ", ");
      if (a_str.slice(-1) !== ".") a_str += ".";
      var v_str =
        venue_string(ent).trim() + " " + ent.year + ". " + doi_string(ent, true);

      if ((a_str + v_str).length < Math.min(40, ent.title.length)) {
        cite += a_str + " " + v_str;
      } else {
        cite += a_str + "<br>" + v_str;
      }
      return cite;
    } else {
      return "?";
    }
  }

  function domContentLoaded() {
    return ['interactive', 'complete'].indexOf(document.readyState) !== -1;
  }

  // Copyright 2018 The Distill Template Authors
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

  function _moveLegacyAffiliationFormatIntoArray(frontMatter) {
    // authors used to have propoerties "affiliation" and "affiliationURL".
    // We now encourage using an array for affiliations containing objects with
    // properties "name" and "url".
    for (let author of frontMatter.authors) {
      const hasOldStyle = Boolean(author.affiliation);
      const hasNewStyle = Boolean(author.affiliations);
      if (!hasOldStyle) continue;
      if (hasNewStyle) {
        console.warn(`Author ${author.author} has both old-style ("affiliation" & "affiliationURL") and new style ("affiliations") affiliation information!`);
      } else {
        let newAffiliation = {
          "name": author.affiliation
        };
        if (author.affiliationURL) newAffiliation.url = author.affiliationURL;
        author.affiliations = [newAffiliation];
      }
    }
    return frontMatter
  }

  function parseFrontmatter(element) {
    const scriptTag = element.firstElementChild;
    if (scriptTag) {
      const type = scriptTag.getAttribute('type');
      if (type.split('/')[1] == 'json') {
        const content = scriptTag.textContent;
        const parsed = JSON.parse(content);
        return _moveLegacyAffiliationFormatIntoArray(parsed);
      } else {
        console.error('Distill only supports JSON frontmatter tags anymore; no more YAML.');
      }
    } else {
      console.error('You added a frontmatter tag but did not provide a script tag with front matter data in it. Please take a look at our templates.');
    }
    return {};
  }

  class FrontMatter$1 extends HTMLElement {

    static get is() { return 'd-front-matter'; }

    constructor() {
      super();

      const options = {childList: true, characterData: true, subtree: true};
      const observer = new MutationObserver( (entries) => {
        for (const entry of entries) {
          if (entry.target.nodeName === 'SCRIPT' || entry.type === 'characterData') {
            const data = parseFrontmatter(this);
            this.notify(data);
          }
        }
      });
      observer.observe(this, options);
    }

    notify(data) {
      const options = { detail: data, bubbles: true };
      const event = new CustomEvent('onFrontMatterChanged', options);
      document.dispatchEvent(event);
    }

  }

  // Copyright 2018 The Distill Template Authors
  // Modifications copyright 2026 Parallax: always add the citation appendix.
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

  // no appendix -> add appendix
  // title in front, no h1 -> add it
  // no title in front, h1 -> read and put into frontMatter
  // footnote -> footnote list
  // break up bib
  // if citation, no bib-list -> add citation-list

  // if authors, no byline -> add byline

  function optionalComponents(dom, data) {
    const body = dom.body;
    const article = body.querySelector('d-article');

    // If we don't have an article tag, something weird is going on—giving up.
    if (!article) {
      console.warn('No d-article tag found; skipping adding optional components!');
      return;
    }

    let byline = dom.querySelector('d-byline');
    if (!byline) {
      if (data.authors) {
        byline = dom.createElement('d-byline');
        body.insertBefore(byline, article);
      } else {
        console.warn('No authors found in front matter; please add them before submission!');
      }
    }

    let title = dom.querySelector('d-title');
    if (!title) {
      title = dom.createElement('d-title');
      body.insertBefore(title, byline);
    }

    let h1 = title.querySelector('h1');
    if (!h1) {
      h1 = dom.createElement('h1');
      h1.textContent = data.title;
      title.insertBefore(h1, title.firstChild);
    }

    const hasPassword = typeof data.password !== 'undefined';
    let interstitial = body.querySelector('d-interstitial');
    if (hasPassword && !interstitial) {
      const inBrowser = typeof window !== 'undefined';
      const onLocalhost = inBrowser && window.location.hostname.includes('localhost');
      if (!inBrowser || !onLocalhost) {
        interstitial = dom.createElement('d-interstitial');
        interstitial.password = data.password;
        body.insertBefore(interstitial, body.firstChild);
      }
    } else if (!hasPassword && interstitial) {
      interstitial.parentElement.removeChild(this);
    }

    let appendix = dom.querySelector('d-appendix');
    if (!appendix) {
      appendix = dom.createElement('d-appendix');
      dom.body.appendChild(appendix);
    }

    let footnoteList = dom.querySelector('d-footnote-list');
    if (!footnoteList) {
      footnoteList = dom.createElement('d-footnote-list');
      appendix.appendChild(footnoteList);
    }

    let citationList = dom.querySelector('d-citation-list');
    if (!citationList) {
      citationList = dom.createElement('d-citation-list');
      appendix.appendChild(citationList);
    }

    // Parallax articles end with "Reuse" (when the front matter has a
    // license) and "Citation" (once published).
    let distillAppendix = dom.querySelector('distill-appendix');
    if (!distillAppendix) {
      distillAppendix = dom.createElement('distill-appendix');
      appendix.appendChild(distillAppendix);
    }

  }

  // Copyright 2026 Parallax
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
    Section numbers, figure numbers, cross-references and section cards.

    These steps run twice: as a transform when an article is prerendered, and
    in the browser once the page has loaded. Both runs must give the same
    result, so every step can be repeated safely. The code avoids closest(),
    :scope and :has(), which the jsdom used for prerendering lacks.
  */

  const HEADING = /^H[234]$/;
  const MEDIA = /^(IMG|SVG|PICTURE|VIDEO|CANVAS)$/;

  function childWith(parent, test) {
    const children = parent.children;
    for (let i = 0; i < children.length; i++) {
      if (test(children[i])) return children[i];
    }
    return null;
  }

  function hasAncestor(element, test, stop) {
    for (let node = element.parentElement; node && node !== stop; node = node.parentElement) {
      if (test(node)) return true;
    }
    return false;
  }

  function isA(tagName, className) {
    return el => el.tagName === tagName && (!className || el.classList.contains(className));
  }

  function slugify(text) {
    const slug = String(text)
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'section';
  }

  /* A heading's own text, without the section number added below. */
  function headingTitle(heading) {
    let text = '';
    for (const node of Array.from(heading.childNodes)) {
      if (node.nodeType === 1 && node.classList.contains('secnum')) continue;
      text += node.textContent;
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  /* The appendix starts at the first h2 marked with an `appendix` attribute
     (or with the id "appendix"); from there on sections are lettered. */
  function isAppendixStart(heading) {
    return heading.tagName === 'H2' &&
      (heading.hasAttribute('appendix') || heading.id === 'appendix');
  }

  function setSectionNumber(dom, heading, number) {
    let mark = heading.firstElementChild;
    if (!(mark && mark.tagName === 'A' && mark.classList.contains('secnum'))) {
      mark = null;
    }
    if (!number) {
      if (mark) heading.removeChild(mark);
      heading.removeAttribute('data-secnum');
      return;
    }
    if (!mark) {
      mark = dom.createElement('a');
      mark.className = 'secnum';
      heading.insertBefore(mark, heading.firstChild);
    }
    mark.setAttribute('href', '#' + heading.id);
    mark.textContent = number;
    heading.setAttribute('data-secnum', number);
  }

  /*
    Numbers the h2, h3 and h4 headings of d-article: 1, 1.1, 1.1.1, and A,
    A.1, A.1.1 from the start of the appendix. Headings with a `no-toc`
    attribute stay unnumbered. Headings without an id get one from their text.
    Returns the h2 and h3 sections, for the table of contents.
  */
  function numberSections(dom) {
    const article = dom.querySelector('d-article');
    if (!article) return [];

    const usedIds = new Set();
    for (const el of Array.from(dom.querySelectorAll('[id]'))) usedIds.add(el.id);

    const sections = [];
    let inAppendix = false;
    let chapters = 0;
    let letters = 0;
    let top = null;
    let sub = null;
    let h3 = 0;
    let h4 = 0;

    for (const heading of Array.from(article.children)) {
      if (!HEADING.test(heading.tagName)) continue;

      const title = headingTitle(heading);
      if (!heading.id) {
        const base = slugify(title);
        let id = base;
        for (let n = 2; usedIds.has(id); n++) id = base + '-' + n;
        heading.id = id;
        usedIds.add(id);
      }

      const level = Number(heading.tagName.charAt(1));
      const skip = heading.hasAttribute('no-toc');
      let number = null;

      if (level === 2) {
        if (isAppendixStart(heading)) inAppendix = true;
        h3 = 0;
        sub = null;
        if (skip) {
          top = null;
        } else {
          top = inAppendix ? String.fromCharCode(65 + letters++) : String(++chapters);
          number = top;
        }
      } else if (level === 3) {
        h4 = 0;
        sub = null;
        if (top && !skip) {
          h3 += 1;
          sub = top + '.' + h3;
          number = sub;
        }
      } else if (sub && !skip) {
        h4 += 1;
        number = sub + '.' + h4;
      }

      setSectionNumber(dom, heading, number);
      if (number && level < 4) {
        sections.push({ id: heading.id, number, title, level, appendix: inAppendix });
      }
    }
    return sections;
  }

  /*
    Numbers every captioned figure in d-article (nested figures excepted) and
    starts its caption with "Figure N:". Figures with the class plx-table, as
    tables from LaTeX articles are, are numbered on their own as "Table N:",
    and those with the class plx-algorithm as "Algorithm N:".
  */
  function numberFigures(dom) {
    const article = dom.querySelector('d-article');
    if (!article) return 0;
    const counts = { Figure: 0, Table: 0, Algorithm: 0 };
    for (const figure of Array.from(article.querySelectorAll('figure'))) {
      if (hasAncestor(figure, isA('FIGURE'), article)) continue;
      const caption = childWith(figure, isA('FIGCAPTION'));
      if (!caption) {
        figure.removeAttribute('data-fignum');
        continue;
      }
      const kind = figure.classList.contains('plx-table') ? 'Table'
        : figure.classList.contains('plx-algorithm') ? 'Algorithm' : 'Figure';
      counts[kind] += 1;
      figure.setAttribute('data-fignum', String(counts[kind]));
      let label = caption.firstElementChild;
      if (!(label && label.tagName === 'SPAN' && label.classList.contains('fig-num'))) {
        label = dom.createElement('span');
        label.className = 'fig-num';
        caption.insertBefore(label, caption.firstChild);
      }
      label.textContent = kind + ' ' + counts[kind] + ': ';
    }
    return counts.Figure;
  }

  function hashTarget(link) {
    const hash = (link.getAttribute('href') || '').replace(/^#/, '');
    try {
      return decodeURIComponent(hash);
    } catch (e) {
      return hash;
    }
  }

  // Words that name what a reference points to, as written before it.
  const REF_NAME = /(^|[\s(])((?:Figures?|Figs?\.|Tables?|Sections?|Appendix|Appendices|Algorithms?|Equations?|Eqs?\.)[ \u00a0]+)$/;

  /*
    Fills in cross-references: <a class="fig-ref" href="#fig-probe"></a>
    becomes the figure's number, and a link to a section becomes "§2.1". With
    data-ref="probe", the figure #fig-probe is tried first, then the section
    #probe. With data-ref-style="plain", a section's number has no "§", for
    text such as "Section 2.1". data-ref-prefix and data-ref-suffix go around
    the number, inside the link: "Figure " and "a" give "Figure 3a". Without a
    prefix, a name written just before the link ("Figure ", "Table ",
    "Sections "...) moves into it, so the whole reference is the link.
    Unresolved references read "??".
  */
  function resolveCrossRefs(dom) {
    for (const link of Array.from(dom.querySelectorAll('a.fig-ref'))) {
      if (!link.hasAttribute('data-ref-prefix')) {
        const before = link.previousSibling;
        const match = before && before.nodeType === 3 ? REF_NAME.exec(before.nodeValue) : null;
        if (match) {
          before.nodeValue = before.nodeValue.slice(0, before.nodeValue.length - match[2].length);
          link.setAttribute('data-ref-prefix', match[2].replace(/[ \u00a0]+$/, '\u00a0'));
          if (/^(Section|Appendi)/.test(match[2])) link.setAttribute('data-ref-style', 'plain');
        }
      }
      const ref = link.getAttribute('data-ref');
      const candidates = ref ? ['fig-' + ref, ref] : [hashTarget(link)];
      let text = null;
      let id = null;
      for (const candidate of candidates) {
        const target = candidate ? dom.getElementById(candidate) : null;
        if (!target) continue;
        if (target.hasAttribute('data-fignum')) {
          text = target.getAttribute('data-fignum');
        } else if (target.hasAttribute('data-secnum')) {
          const plain = link.getAttribute('data-ref-style') === 'plain';
          text = (plain ? '' : '§') + target.getAttribute('data-secnum');
        } else {
          continue;
        }
        id = candidate;
        break;
      }
      const prefix = link.getAttribute('data-ref-prefix') || '';
      const suffix = link.getAttribute('data-ref-suffix') || '';
      if (text === null) {
        link.textContent = prefix + '??' + suffix;
        console.warn('Cross-reference to "' + (ref || hashTarget(link)) + '" did not match a numbered figure or section.');
        continue;
      }
      link.textContent = prefix + text + suffix;
      link.setAttribute('href', '#' + id);
    }
  }

  /* Balanced rows: up to `max` cards per row, rows as even as possible. */
  function columnsFor(count, max) {
    if (count <= max) return Math.max(count, 1);
    return Math.ceil(count / Math.ceil(count / max));
  }

  /*
    Section cards: a <d-section-cards> holding one link per section, each
    with an image and, optionally, a label. The cards move into d-title,
    under the standfirst; each gets the section's number, and its label
    defaults to the section's title.
  */
  function renderSectionCards(dom) {
    const cards = dom.querySelector('d-section-cards');
    if (!cards) return;

    const title = dom.querySelector('d-title');
    if (title && cards.parentElement !== title) title.appendChild(cards);

    const links = Array.from(cards.children).filter(isA('A'));
    for (const link of links) {
      let label = childWith(link, isA('SPAN', 'section-card__label'));
      if (!label) {
        const media = Array.from(link.children).filter(el => MEDIA.test(el.tagName.toUpperCase()));
        for (const el of media) link.removeChild(el);
        const text = link.textContent.replace(/\s+/g, ' ').trim();
        while (link.firstChild) link.removeChild(link.firstChild);

        const figure = dom.createElement('span');
        figure.className = 'section-card__figure';
        for (const el of media) figure.appendChild(el);
        link.appendChild(figure);

        label = dom.createElement('span');
        label.className = 'section-card__label';
        const num = dom.createElement('span');
        num.className = 'section-card__num';
        const name = dom.createElement('span');
        name.className = 'section-card__title';
        name.textContent = text;
        label.appendChild(num);
        label.appendChild(name);
        link.appendChild(label);
        link.classList.add('section-card');
      }

      const target = dom.getElementById(hashTarget(link));
      const num = childWith(label, isA('SPAN', 'section-card__num'));
      const name = childWith(label, isA('SPAN', 'section-card__title'));
      if (num) num.textContent = target && target.getAttribute('data-secnum') || '';
      if (name && !name.textContent.trim() && target) name.textContent = headingTitle(target);
    }

    cards.setAttribute('data-columns', String(columnsFor(links.length, 6)));
    cards.setAttribute('data-columns-medium', String(columnsFor(links.length, 4)));
    cards.setAttribute('data-columns-small', String(columnsFor(links.length, 3)));
  }

  /* Runs every step, in order. Returns the sections for the contents. */
  function renderStructure(dom) {
    const sections = numberSections(dom);
    numberFigures(dom);
    resolveCrossRefs(dom);
    renderSectionCards(dom);
    return sections;
  }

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

  function renderTOC(dom, element, sections) {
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
  function enhanceTOC(doc) {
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

  class TOC extends HTMLElement {
    static get is() { return 'd-toc'; }
  }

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
  function renderSidenotes(doc) {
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
  function inMargin(footnote) {
    return Boolean(footnote.plxSidenote && footnote.ownerDocument.documentElement.hasAttribute('data-plx-sidenotes'));
  }

  // Copyright 2018 The Distill Template Authors

  const frontMatter = new FrontMatter();

  const Controller = {
    frontMatter: frontMatter,
    waitingOn: {
      bibliography: [],
      citations: []
    },
    listeners: {
      onCiteKeyCreated(event) {
        const [citeTag, keys] = event.detail;

        // ensure we have citations
        if (!frontMatter.citationsCollected) {
          // console.debug('onCiteKeyCreated, but unresolved dependency ("citations"). Enqueing.');
          Controller.waitingOn.citations.push(() =>
            Controller.listeners.onCiteKeyCreated(event)
          );
          return;
        }

        // ensure we have a loaded bibliography
        if (!frontMatter.bibliographyParsed) {
          // console.debug('onCiteKeyCreated, but unresolved dependency ("bibliography"). Enqueing.');
          Controller.waitingOn.bibliography.push(() =>
            Controller.listeners.onCiteKeyCreated(event)
          );
          return;
        }

        const numbers = keys.map(key => frontMatter.citations.indexOf(key));
        citeTag.numbers = numbers;
        const entries = keys.map(key => frontMatter.bibliography.get(key));
        citeTag.entries = entries;
      },

      onCiteKeyChanged() {
        // const [citeTag, keys] = event.detail;

        // update citations
        frontMatter.citations = collect_citations();
        frontMatter.citationsCollected = true;
        for (const waitingCallback of Controller.waitingOn.citations.slice()) {
          waitingCallback();
        }

        // update bibliography
        const citationListTag = document.querySelector("d-citation-list");
        const bibliographyEntries = new Map(
          frontMatter.citations.map(citationKey => {
            return [citationKey, frontMatter.bibliography.get(citationKey)];
          })
        );
        citationListTag.citations = bibliographyEntries;

        const citeTags = document.querySelectorAll("d-cite");
        for (const citeTag of citeTags) {
          console.log(citeTag);
          const keys = citeTag.keys;
          const numbers = keys.map(key => frontMatter.citations.indexOf(key));
          citeTag.numbers = numbers;
          const entries = keys.map(key => frontMatter.bibliography.get(key));
          citeTag.entries = entries;
        }
      },

      onCiteKeyRemoved(event) {
        Controller.listeners.onCiteKeyChanged(event);
      },

      onBibliographyChanged(event) {
        const citationListTag = document.querySelector("d-citation-list");

        const bibliography = event.detail;

        frontMatter.bibliography = bibliography;
        frontMatter.bibliographyParsed = true;
        for (const waitingCallback of Controller.waitingOn.bibliography.slice()) {
          waitingCallback();
        }

        // ensure we have citations
        if (!frontMatter.citationsCollected) {
          Controller.waitingOn.citations.push(function() {
            Controller.listeners.onBibliographyChanged({
              target: event.target,
              detail: event.detail
            });
          });
          return;
        }

        if (citationListTag.hasAttribute("distill-prerendered")) {
          console.debug("Citation list was prerendered; not updating it.");
        } else {
          const entries = new Map(
            frontMatter.citations.map(citationKey => {
              return [citationKey, frontMatter.bibliography.get(citationKey)];
            })
          );
          citationListTag.citations = entries;
        }
      },

      onFootnoteChanged() {
        // const footnote = event.detail;
        //TODO: optimize to only update current footnote
        const footnotesList = document.querySelector("d-footnote-list");
        if (footnotesList) {
          const footnotes = document.querySelectorAll("d-footnote");
          footnotesList.footnotes = footnotes;
        }
        if (document.readyState !== "loading") renderSidenotes(document);
      },

      onFrontMatterChanged(event) {
        const data = event.detail;
        mergeFromYMLFrontmatter(frontMatter, data);

        const interstitial = document.querySelector("d-interstitial");
        if (interstitial) {
          if (typeof frontMatter.password !== "undefined") {
            interstitial.password = frontMatter.password;
          } else {
            interstitial.parentElement.removeChild(interstitial);
          }
        }

        const prerendered = document.body.hasAttribute("distill-prerendered");
        if (!prerendered && domContentLoaded()) {
          optionalComponents(document, frontMatter);

          const appendix = document.querySelector("distill-appendix");
          if (appendix) {
            appendix.frontMatter = frontMatter;
          }

          const byline = document.querySelector("d-byline");
          if (byline) {
            byline.frontMatter = frontMatter;
          }

          if (data.katex) {
            DMath.katexOptions = data.katex;
          }
        }
      },

      DOMContentLoaded() {
        if (Controller.loaded) {
          console.warn(
            "Controller received DOMContentLoaded but was already loaded!"
          );
          return;
        } else if (!domContentLoaded()) {
          console.warn(
            "Controller received DOMContentLoaded at document.readyState: " +
              document.readyState +
              "!"
          );
          return;
        } else {
          Controller.loaded = true;
          console.debug("Runlevel 4: Controller running DOMContentLoaded");
        }

        // A looping video at the top waits for its controls when the reader
        // asks for reduced motion (a GIF shows its still, if it has one).
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          for (const video of document.querySelectorAll(".plx-hero video")) {
            video.removeAttribute("autoplay");
            video.pause();
            video.controls = true;
          }
        }

        const frontMatterTag = document.querySelector("d-front-matter");
        if (frontMatterTag) {
          const data = parseFrontmatter(frontMatterTag);
          Controller.listeners.onFrontMatterChanged({ detail: data });
        }

        // Resolving "citations" dependency due to initial DOM load
        frontMatter.citations = collect_citations();
        frontMatter.citationsCollected = true;
        for (const waitingCallback of Controller.waitingOn.citations.slice()) {
          waitingCallback();
        }

        if (frontMatter.bibliographyParsed) {
          for (const waitingCallback of Controller.waitingOn.bibliography.slice()) {
            waitingCallback();
          }
        }

        const footnotesList = document.querySelector("d-footnote-list");
        if (footnotesList) {
          const footnotes = document.querySelectorAll("d-footnote");
          footnotesList.footnotes = footnotes;
        }

        // Section and figure numbers, cross-references, section cards and the
        // contents (already done if the page was prerendered; repeating is
        // harmless).
        const sections = renderStructure(document);
        const toc = document.querySelector("d-toc");
        if (toc) {
          renderTOC(document, toc, sections);
          enhanceTOC(document);
        }
        // Footnotes in the margin, where there is room.
        renderSidenotes(document);

        // Headings may only now have their ids: honour a #section address.
        if (window.location.hash && !window.scrollY) {
          let target = null;
          try {
            target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
          } catch (e) {
            target = null;
          }
          if (target) target.scrollIntoView();
        }
      }
    } // listeners
  }; // Controller

  var brandTokens = "/*\n * Copyright 2026 Parallax\n * Modifications copyright 2026 Nicholas Kern: the colours and fonts of\n * nkern.github.io (al-folio), light and dark, in place of Parallax's.\n * Licensed under the Apache License, Version 2.0 (see LICENSE).\n *\n * Site colours and type. The variable names (--plx-*) are the template's;\n * the values are the site's, so an article reads as part of the blog:\n * --plx-font-display for headings, --plx-font-body for interface text,\n * --plx-link-text for links, and so on.\n *\n * The dark theme is class=\"dark\" on <html>, set from the site's own theme\n * setting (src/helpers/theme.js). data-plx-theme=\"dark\" or \"light\" on a\n * section forces one theme inside it.\n *\n * The first rule also lists the theme selectors so that variables defined\n * from other variables, such as --plx-focus, are recomputed inside a themed\n * section. Without them, those aliases keep their light values in dark\n * sections.\n */\n:root,\n.dark,\n[data-plx-theme=\"light\"],\n[data-plx-theme=\"dark\"] {\n  color-scheme: light;\n\n  /* Surfaces, inks and rules: the site's light theme. */\n  --plx-cream: #ffffff;\n  --plx-paper: #f6f8fa;\n  --plx-paper-2: #eef0f3;\n  --plx-ink: #000000;\n  --plx-ink-1: #333333;\n  --plx-ink-2: #6b6b6b;\n  --plx-rule: #e6e6e6;\n  --plx-rule-soft: #f0f0f0;\n  /* The accent: the site's link colour (cornflower blue). The names say\n     \"gold\" because Parallax's accent was gold. */\n  --plx-gold: #6495ed;\n  --plx-gold-ink: #3f6fd1;\n  --plx-link-text: #6495ed;\n  --plx-focus: var(--plx-link-text);\n  --plx-gold-deep: var(--plx-gold-ink);\n  --plx-gold-soft: color-mix(in srgb, var(--plx-gold) 50%, white);\n  --plx-gold-button: var(--plx-gold-ink);\n  --plx-button-text: #ffffff;\n\n  /* The site's system font stack for everything, as on the blog. */\n  --plx-font-display: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Oxygen, Ubuntu, Cantarell, \"Open Sans\", \"Helvetica Neue\", sans-serif;\n  --plx-font-text: var(--plx-font-display);\n  --plx-font-body: var(--plx-font-display);\n  --plx-font-mono: \"SFMono-Regular\", Menlo, Monaco, Consolas, \"Liberation Mono\", \"Courier New\", monospace;\n}\n\n.dark:not([data-plx-theme=\"light\"]),\n[data-plx-theme=\"dark\"] {\n  color-scheme: dark;\n  /* The site's dark theme. */\n  --plx-cream: #1c1c1d;\n  --plx-paper: #232326;\n  --plx-paper-2: #2b2b2f;\n  --plx-ink: #e8e8e8;\n  --plx-ink-1: #cfcfcf;\n  --plx-ink-2: #9a9a9a;\n  --plx-rule: #424246;\n  --plx-rule-soft: #303033;\n  --plx-gold: #2698ba;\n  --plx-gold-ink: #4fb3d3;\n  --plx-link-text: #2698ba;\n  --plx-gold-soft: color-mix(in srgb, var(--plx-gold) 45%, #1c1c1d);\n}\n";

  var tokens = "/*\n * Copyright 2026 Parallax\n * Modifications copyright 2026 Nicholas Kern: the site's surfaces, code\n * panels and navbar height; a dark theme. Licensed under the Apache License,\n * Version 2.0 (see LICENSE).\n *\n * Article extensions to brand-tokens.css.\n */\n:root {\n  --plx-page: #ffffff;\n  --plx-white: #ffffff;\n  --plx-gold-dotted: var(--plx-gold);\n\n  /* Tables: the best result and the second best, the band of a section row\n     and the tint of the row under the pointer. */\n  --plx-best: color-mix(in srgb, var(--plx-gold-soft) 60%, var(--plx-page));\n  --plx-secondbest: color-mix(in srgb, var(--plx-gold-soft) 25%, var(--plx-page));\n  --plx-table-section: color-mix(in srgb, var(--plx-ink) 5%, var(--plx-page));\n  --plx-table-hover: color-mix(in srgb, var(--plx-ink) 3%, transparent);\n  --plx-table-hover-solid: color-mix(in srgb, var(--plx-ink) 3%, var(--plx-page));\n\n  /* Code blocks: the site's code panels. */\n  --plx-code-bg: #f6f8fa;\n  --plx-code-border: #e6e8eb;\n  --plx-code-text: #24292e;\n  --plx-code-comment: #6a737d;\n  --plx-code-keyword: #d73a49;\n  --plx-code-string: #032f62;\n  --plx-code-number: #005cc5;\n  --plx-code-function: #6f42c1;\n  --plx-code-tag: #22863a;\n  --plx-code-punctuation: #586069;\n\n  /* Quotations and callouts: a pale tint of the accent. */\n  --plx-gold-tint: color-mix(in srgb, var(--plx-gold) 8%, var(--plx-page));\n\n  /* Cards. */\n  --plx-card: var(--plx-paper);\n  --plx-card-figure: var(--plx-paper-2);\n  --plx-chip-model: color-mix(in srgb, var(--plx-gold) 14%, var(--plx-page));\n  --plx-card-border: var(--plx-rule);\n  --plx-card-border-hover: var(--plx-gold);\n\n  /* Layout: the site's navbar height. */\n  --plx-nav-height: 59px;\n  /* The text column keeps this width until the window is too narrow for it\n     and its padding; only then does it narrow (styles-layout.css). */\n  --plx-text-width: 816px; /* upstream 680px, widened 20% */\n  /* Link badges in the byline, as on the site's posts. */\n  --plx-badge-border: #d0d7de;\n  --plx-badge-bg: #f6f8fa;\n  /* Room on each side of the text for wider figures: twice this, each side,\n     for figures across the page (shrinks first when space runs short). */\n  --plx-outset: 92px;\n  /* The least space between the text and the edge of the window. */\n  --plx-pad: 16px;\n}\n\n@media (min-width: 600px) {\n  :root {\n    --plx-pad: 24px;\n  }\n}\n\n/* The dark theme. html.dark outranks the chart colours' :root rule, which\n   comes later in the styles. */\nhtml.dark {\n  --plx-badge-border: #3d3d42;\n  --plx-badge-bg: #26262a;\n  --plx-page: #1c1c1d;\n  --plx-white: #242427;\n\n  --plx-code-bg: #1c1d21;\n  --plx-code-border: rgba(255, 255, 255, 0.08);\n  --plx-code-text: #e6e6e6;\n  --plx-code-comment: #8b949e;\n  --plx-code-keyword: #ff7b72;\n  --plx-code-string: #a5d6ff;\n  --plx-code-number: #79c0ff;\n  --plx-code-function: #d2a8ff;\n  --plx-code-tag: #7ee787;\n  --plx-code-punctuation: #8b949e;\n\n  /* Chart inks (axes, labels, grid) for a dark ground. */\n  --plx-chart-background: #1c1c1d;\n  --plx-chart-ink: #e8e8e8;\n  --plx-chart-ink2: #cfcfcf;\n  --plx-chart-muted: #9a9a9a;\n  --plx-chart-faint: #8a8a8a;\n  --plx-chart-grid: #2f2f32;\n  --plx-chart-axis: #5a5a5f;\n  --plx-chart-rule: #424246;\n}\n";

  var base = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: Parallax typography and colours.\n * Modifications copyright 2026 Nicholas Kern: themed caption colour; smooth\n * scrolling to in-page links.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\nhtml {\n  font-size: 16px;\n  line-height: 1.6;\n  font-family: var(--plx-font-body);\n  font-feature-settings: \"ss01\", \"cv11\", \"kern\";\n  letter-spacing: -0.006em;\n  color: var(--plx-ink);\n  background-color: var(--plx-page);\n  text-rendering: optimizeLegibility;\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n  text-size-adjust: 100%;\n  -ms-text-size-adjust: 100%;\n  -webkit-text-size-adjust: 100%;\n  /* A little room above anchor targets (the header scrolls away). */\n  scroll-padding-top: 1.5rem;\n}\n\n/* Links within the page (contents, footnotes, citations, figures) scroll to\n   their target instead of jumping, unless the reader prefers less motion. */\n@media (prefers-reduced-motion: no-preference) {\n  html {\n    scroll-behavior: smooth;\n  }\n}\n\nbody {\n  margin: 0;\n  color: var(--plx-ink);\n  background-color: var(--plx-page);\n}\n\na {\n  color: var(--plx-gold-ink);\n}\n\na:hover {\n  color: var(--plx-gold-deep);\n}\n\n:focus-visible {\n  outline: 2px solid var(--plx-focus);\n  outline-offset: 4px;\n}\n\n::selection {\n  background-color: rgba(198, 146, 20, 0.3);\n  background-color: color-mix(in srgb, var(--plx-gold) 30%, transparent);\n}\n\nfigure {\n  margin: 0;\n}\n\ntable {\n  border-collapse: collapse;\n  border-spacing: 0;\n}\n\ntable th {\n  text-align: left;\n}\n\ntable thead {\n  border-bottom: 1px solid var(--plx-rule-soft);\n}\n\ntable thead th {\n  padding-bottom: 0.5em;\n}\n\ntable tbody :first-child td {\n  padding-top: 0.5em;\n}\n\npre {\n  overflow: auto;\n  max-width: 100%;\n}\n\np {\n  margin-top: 0;\n  margin-bottom: 1em;\n}\n\nsup, sub {\n  vertical-align: baseline;\n  position: relative;\n  top: -0.4em;\n  line-height: 1em;\n}\n\nsub {\n  top: 0.4em;\n}\n\n/* One bold weight throughout: semibold. */\nb,\nstrong {\n  font-weight: 600;\n}\n\n/* Small labels. `.eyebrow` is the gold label the website sets above article\n   titles; `.kicker` and `.marker` are the Distill equivalents. */\n\n.eyebrow,\n.kicker {\n  font-family: var(--plx-font-body);\n  font-size: 14px;\n  font-weight: 500;\n  line-height: 1.4;\n  letter-spacing: 0;\n  color: var(--plx-gold-ink);\n}\n\n.marker {\n  font-family: var(--plx-font-body);\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--plx-ink-2);\n}\n\n\n/* Headline */\n\n@media(min-width: 1024px) {\n  d-title h1 span {\n    display: block;\n  }\n}\n\n/* Figure */\n\nfigure {\n  position: relative;\n  margin-bottom: 2em;\n  margin-top: 1.5em;\n}\n\nfigure img {\n  width: 100%;\n}\n\nfigure > figcaption {\n  margin-top: 0.75rem;\n}\n\n/* Captions, subcaptions included, in the running text's face (Iowan Old\n   Style), smaller than the text. */\nfigcaption,\n.figcaption {\n  font-family: var(--plx-font-text);\n  color: var(--plx-ink-1);\n  font-size: 14.5px;\n  line-height: 1.5;\n  letter-spacing: 0;\n}\n\n@media(min-width: 600px) {\n  figcaption,\n  .figcaption {\n    font-size: 15px;\n  }\n}\n\nfigure.external img {\n  background: var(--plx-white);\n  border: 1px solid var(--plx-rule-soft);\n  box-shadow: 0 1px 8px rgba(17, 20, 17, 0.08);\n  padding: 18px;\n  box-sizing: border-box;\n}\n\nfigcaption a {\n  color: inherit;\n}\n\nfigcaption b,\nfigcaption strong {\n  font-weight: 600;\n  color: var(--plx-ink);\n}\n\n/* A caption's label (\"Figure 6:\", \"Table 2:\", \"Algorithm 1:\") in gold. */\nfigcaption .fig-num {\n  font-weight: 600;\n  color: var(--plx-gold-ink);\n}\n";

  var layout = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: one grid with a text column of\n * fixed width, and aside typography.\n * Modifications copyright 2026 Nicholas Kern: the margin (asides, footnotes, contents) from 1280px, for a wider text column.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\n@supports not (display: grid) {\n  .base-grid,\n  distill-header,\n  d-title,\n  d-abstract,\n  d-article,\n  d-appendix,\n  distill-appendix,\n  d-byline,\n  d-footnote-list,\n  d-citation-list,\n  distill-footer {\n    display: block;\n    padding: 8px;\n  }\n}\n\n.base-grid,\ndistill-header,\nd-title,\nd-abstract,\nd-article,\nd-appendix,\ndistill-appendix,\nd-byline,\nd-footnote-list,\nd-citation-list,\ndistill-footer {\n  display: grid;\n  justify-items: stretch;\n  /* One template at every width. The text column is as wide as\n     --plx-text-width allows, leaving --plx-pad on each side; whatever space\n     is left goes first to the outset columns (up to --plx-outset each), which\n     wider figures span, and then to the outer margins. So the text narrows\n     only on small screens, and the margins shrink before it does. */\n  grid-template-columns:\n    [screen-start] minmax(var(--plx-pad), 1fr)\n    [page-start kicker-start] minmax(0, var(--plx-outset))\n    [middle-start] minmax(0, var(--plx-outset))\n    [text-start kicker-end] min(var(--plx-text-width), 100% - 2 * var(--plx-pad))\n    [text-end gutter-start] minmax(0, var(--plx-outset))\n    [middle-end] minmax(0, var(--plx-outset))\n    [page-end gutter-end] minmax(var(--plx-pad), 1fr)\n    [screen-end];\n  grid-column-gap: 0;\n}\n\n.grid {\n  display: grid;\n  grid-column-gap: 16px;\n}\n\n@media(min-width: 1180px) {\n  .grid {\n    grid-column-gap: 32px;\n  }\n}\n\n.base-grid {\n  grid-column: screen;\n}\n\n/* .l-body,\nd-article > *  {\n  grid-column: text;\n}\n\n.l-page,\nd-title > *,\nd-figure {\n  grid-column: page;\n} */\n\n.l-gutter {\n  grid-column: gutter;\n}\n\n.l-text,\n.l-body {\n  grid-column: text;\n}\n\n.l-page {\n  grid-column: page;\n}\n\n.l-body-outset {\n  grid-column: middle;\n}\n\n.l-page-outset {\n  grid-column: page;\n}\n\n.l-screen {\n  grid-column: screen;\n}\n\n.l-screen-inset {\n  grid-column: screen;\n  padding-left: 16px;\n  padding-right: 16px;\n}\n\n\n/* Aside */\n\nd-article aside {\n  grid-column: gutter;\n  box-sizing: border-box;\n  padding-left: 24px;\n  font-family: var(--plx-font-body);\n  font-size: 13px;\n  line-height: 1.55;\n  letter-spacing: 0;\n  color: var(--plx-ink-2);\n}\n\n/* The gutter is wide enough for asides from 1280px (1100px upstream, with a\n   narrower text column); below that they go in the text column, kept apart\n   from the text around them. */\n@media(max-width: 1279px) {\n  d-article aside {\n    grid-column: text;\n    padding-left: 0;\n    margin-bottom: 1.15em;\n  }\n}\n\n@media(min-width: 1280px) {\n  aside {\n    grid-column: gutter;\n  }\n\n  .side {\n    grid-column: gutter;\n  }\n}\n";

  var print = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: print without site chrome.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\n@media print {\n\n  @page {\n    size: 8in 11in;\n    @bottom-right {\n      content: counter(page) \" of \" counter(pages);\n    }\n  }\n\n  /* A white page saves toner. */\n  html,\n  body {\n    background: #fff;\n  }\n\n  p, code {\n    page-break-inside: avoid;\n  }\n\n  h2, h3 {\n    page-break-after: avoid;\n  }\n\n  distill-header,\n  distill-footer,\n  d-hover-box {\n    display: none !important;\n  }\n\n}\n";

  var byline = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: authors as one block with\n * contribution marks, affiliations and date on the side; typography and\n * colours.\n * Modifications copyright 2026 Nicholas Kern: one line of authors, tags,\n * links (as badges) and date, as on the site's other posts.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\nd-byline {\n  contain: style;\n  overflow: hidden;\n  border-top: 1px solid var(--plx-rule-soft);\n  font-size: 0.875rem;\n  line-height: 1.6;\n  padding: 1.5rem 0 1.6rem;\n  min-height: 1.8em;\n  color: var(--plx-ink-1);\n}\n\n/* One line: authors, affiliations, tags, links, date and DOI, spread across\n   the text column (stacked on phones), as on the site's other posts. */\nd-byline .byline {\n  grid-column: text;\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: space-between;\n  gap: 0.85rem 2rem;\n}\n\n@media(max-width: 599px) {\n  d-byline .byline {\n    flex-direction: column;\n  }\n}\n\nd-byline h3 {\n  font-family: var(--plx-font-body);\n  font-size: 11px;\n  font-weight: 600;\n  line-height: 1.6;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n  color: var(--plx-ink-2);\n  margin: 0 0 0.3rem;\n}\n\nd-byline p {\n  margin: 0;\n}\n\nd-byline .byline-authors p {\n  font-size: 0.9375rem;\n  line-height: 1.65;\n  /* Names fill each line in turn; \"pretty\" only avoids a lone last name. */\n  text-wrap: pretty;\n}\n\n/* Groups of authors (\"newGroup\"), each on lines of its own. */\nd-byline .byline-authors p + p {\n  margin-top: 0.4rem;\n}\n\nd-byline .author {\n  white-space: nowrap;\n}\n\nd-byline .name {\n  font-weight: 600;\n  color: var(--plx-ink);\n}\n\nd-byline sup {\n  margin-left: 0.1em;\n  font-size: 0.75em;\n  font-weight: 600;\n  line-height: 0;\n  color: var(--plx-gold-ink);\n  font-variant-numeric: lining-nums;\n}\n\n/* Affiliations, tags, date and DOI are set in the text face, at the\n   captions' size; the small labels above them stay in the interface face. */\nd-byline .byline-item:not(.byline-authors) p {\n  font-family: var(--plx-font-text);\n  font-size: 15px;\n  line-height: 1.5;\n}\n\n/* Tags and link badges two to a line, then onto the next. The badges are\n   inline boxes with a line break after every second one (d-byline.js), so\n   the column is only as wide as its widest line. */\nd-byline .byline-tag-list {\n  display: grid;\n  grid-template-columns: repeat(2, max-content);\n  column-gap: 0.7em;\n}\n\nd-byline .byline-tag-list a,\nd-article d-byline .byline-tag-list a {\n  color: var(--plx-link-text);\n}\n\nd-byline .byline-item p.link-badges {\n  margin-top: 0.2rem;\n  font-size: 0;\n  line-height: 0;\n}\n\n/* A link as a badge: its icon in a shaded cell, then its name, in one\n   outlined box. */\nd-byline .link-badge {\n  display: inline-flex;\n  align-items: stretch;\n  margin: 0 6px 6px 0;\n  overflow: hidden;\n  vertical-align: top;\n  border: 1px solid var(--plx-badge-border);\n  border-radius: 5px;\n  color: var(--plx-ink-1);\n  font-family: var(--plx-font-body);\n  font-size: 12.5px;\n  line-height: 1.75;\n  white-space: nowrap;\n}\n\nd-byline .link-badge__icon {\n  display: flex;\n  align-items: center;\n  padding: 0 0.45em;\n  border-right: 1px solid var(--plx-badge-border);\n  background: var(--plx-badge-bg);\n  color: var(--plx-ink);\n  font-size: 13px;\n}\n\nd-byline .link-badge__text {\n  padding: 0 0.55em;\n}\n\nd-byline a.link-badge:hover,\nd-article d-byline a.link-badge:hover {\n  border-color: var(--plx-link-text);\n  color: var(--plx-link-text);\n  text-decoration: none;\n}\n\nd-byline a.link-badge:hover .link-badge__icon {\n  border-right-color: var(--plx-link-text);\n}\n\nd-byline .byline-affiliations sup {\n  margin: 0 0.25em 0 0;\n}\n\nd-byline .byline-notes {\n  flex-basis: 100%;\n  font-family: var(--plx-font-text);\n  font-size: 13px;\n  line-height: 1.5;\n  color: var(--plx-ink-2);\n}\n\nd-byline .byline-notes > span {\n  display: inline-block;\n  margin-right: 1.5em;\n}\n\nd-byline .byline-notes sup {\n  margin: 0 0.2em 0 0;\n}\n\nd-byline a,\nd-article d-byline a {\n  color: inherit;\n  text-decoration: none;\n  border-bottom: none;\n}\n\nd-byline a:hover,\nd-article d-byline a:hover {\n  color: var(--plx-gold-ink);\n  text-decoration: underline;\n  text-decoration-color: var(--plx-gold);\n  text-underline-offset: 3px;\n  border-bottom: none;\n}\n\nd-byline .byline-notes a {\n  color: var(--plx-gold-ink);\n}\n";

  var article = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: long-form typography adapted from\n * the prose styles of www.parallx.ai; section numbers and cross-references.\n * Modifications copyright 2026 Nicholas Kern: the margin (asides, footnotes, contents) from 1280px, for a wider text column;\n * a thin rule across the column under section headings, as on the site's posts.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\nd-article {\n  contain: layout style;\n  /* Wide figures must not scroll the page sideways. clip, unlike hidden,\n     does not make the article a scroll container, which would keep the\n     margin contents from sticking (d-toc.css). */\n  overflow-x: hidden;\n  overflow-x: clip;\n  border-top: 1px solid var(--plx-rule-soft);\n  padding-top: 2rem;\n  /* Running text in Iowan Old Style, 17.5px on 1.5 (16.5px on phones). */\n  color: var(--plx-ink);\n  font-family: var(--plx-font-text);\n  font-size: 16.5px;\n  line-height: 1.5;\n  text-rendering: optimizeLegibility;\n}\n\nd-article > * {\n  grid-column: text;\n}\n\n@media(min-width: 600px) {\n  d-article {\n    font-size: 17.5px;\n  }\n}\n\n\n/* Section markers (optional numbers in the left margin) */\n\nd-article .marker {\n  text-decoration: none;\n  border: none;\n  counter-reset: section;\n  grid-column: kicker;\n  line-height: 1.7em;\n  align-self: baseline;\n  color: var(--plx-ink-2);\n}\n\nd-article .marker:hover {\n  border: none;\n}\n\nd-article .marker span {\n  padding: 0 3px 4px;\n  border-bottom: 1px solid var(--plx-rule);\n  position: relative;\n  top: 4px;\n}\n\nd-article .marker:hover span {\n  color: var(--plx-gold-ink);\n  border-bottom: 1px solid var(--plx-gold);\n}\n\nd-article .marker + h2,\nd-article .marker + h3 {\n  align-self: baseline;\n}\n\n\n/* Headings: display serif, semibold and tightly tracked, as on the website */\n\nd-article h2,\nd-article h3 {\n  font-family: var(--plx-font-display);\n  font-weight: 600;\n  color: var(--plx-ink);\n  text-wrap: balance;\n}\n\nd-article h2 {\n  font-size: 26px;\n  line-height: 1.15;\n  letter-spacing: -0.03em;\n  margin: 1.25rem 0 0.6rem;\n}\n\n/* A thin rule across the column under each section heading, as on the\n   site's posts (their \"---\" under each \"##\"). Upstream: a short dotted rule. */\nd-article h2::after {\n  content: \"\";\n  display: block;\n  margin-top: 1.1rem;\n  border-top: 1px solid var(--plx-rule);\n}\n\n@media(min-width: 1024px) {\n  d-article h2 {\n    font-size: 32px;\n    margin-top: 1.5rem;\n  }\n}\n\n/* No extra space when the article opens with a section heading. */\nd-article > h2:first-child,\nd-article > d-toc:first-child + h2,\nd-article > .marker:first-child,\nd-article > .marker:first-child + h2 {\n  margin-top: 0.5rem;\n}\n\n/* Section numbers (1, 1.1, A.1), added by the template. Each links to its\n   own section. ink-2 rather than ink-3 keeps them above 4.5:1. */\nd-article a.secnum {\n  margin-right: 0.5em;\n  color: var(--plx-ink-2);\n  font-weight: inherit;\n  font-variant-numeric: lining-nums tabular-nums;\n  text-decoration: none;\n  border-bottom: 0;\n}\n\nd-article a.secnum:hover {\n  color: var(--plx-gold-ink);\n  border-bottom: 0;\n}\n\nd-article h4 a.secnum {\n  margin-right: 0.45em;\n}\n\n/* Cross-references to figures and sections. */\n/* Cross-references (\"Figure 2\", \"Section 3.1\", \"Equation (1)\"): the whole\n   reference is the link, in gold and not underlined. */\nd-article :is(a.fig-ref, a.eq-ref, a.thm-ref) {\n  color: var(--plx-gold-ink);\n  font-variant-numeric: lining-nums tabular-nums;\n  white-space: nowrap;\n  text-decoration: none;\n  border-bottom: 0;\n}\n\nd-article :is(a.fig-ref, a.eq-ref, a.thm-ref):hover {\n  color: var(--plx-ink);\n  border-bottom: 0;\n}\n\nd-article h3 {\n  font-size: 21px;\n  line-height: 1.3;\n  letter-spacing: -0.02em;\n  margin: 0.6em 0 0.6em;\n}\n\n@media(min-width: 1024px) {\n  d-article h3 {\n    font-size: 23px;\n  }\n}\n\nd-article h4 {\n  font-family: var(--plx-font-body);\n  font-weight: 600;\n  font-size: 17px;\n  line-height: 1.4;\n  letter-spacing: -0.01em;\n  color: var(--plx-ink-1);\n  margin: 0.8em 0 0.4em;\n}\n\n\n/* Text */\n\nd-article p,\nd-article ul,\nd-article ol,\nd-article blockquote {\n  margin-top: 0;\n  margin-bottom: 1em;\n  margin-left: 0;\n  margin-right: 0;\n}\n\nd-article p {\n  text-wrap: pretty;\n}\n\nd-article strong,\nd-article b {\n  font-weight: 600;\n  color: var(--plx-ink);\n}\n\n/* Links in gold, underlined only while pointed at. */\nd-article a {\n  color: var(--plx-gold-ink);\n  text-decoration: none;\n  border-bottom: 1px solid transparent;\n  transition: color 0.15s, border-color 0.15s;\n}\n\nd-article a:hover {\n  color: var(--plx-ink);\n  border-bottom-color: var(--plx-ink);\n}\n\n/* Image and icon links keep their own styling. */\nd-article a:has(img),\nd-article a:has(svg) {\n  border-bottom: 0;\n}\n\nd-article figcaption a {\n  color: var(--plx-gold-ink);\n}\n\nd-article figcaption a:hover {\n  color: var(--plx-gold-ink);\n  border-bottom-color: var(--plx-gold);\n}\n\nd-article .link {\n  text-decoration: underline;\n  text-decoration-color: var(--plx-gold);\n  cursor: pointer;\n}\n\nd-article ul,\nd-article ol {\n  padding-left: 1.25em;\n}\n\nd-article li {\n  margin-bottom: 0.35em;\n  margin-left: 0;\n  padding-left: 0.15em;\n}\n\nd-article li:last-child {\n  margin-bottom: 0;\n}\n\nd-article ul > li::marker {\n  color: var(--plx-gold);\n}\n\nd-article ol > li::marker {\n  color: var(--plx-ink-2);\n  font-variant-numeric: tabular-nums;\n}\n\n/* Quotes: the gold rule sits where list bullets do and the text is\n   indented like list text. */\n/* Quotations: a light gold panel with a gold bar down its side. */\nd-article blockquote {\n  padding: 0.8em 1.1em 0.8em 1.2em;\n  border-left: 3px solid var(--plx-gold);\n  border-radius: 0 6px 6px 0;\n  background: var(--plx-gold-tint);\n  color: var(--plx-ink-1);\n}\n\nd-article blockquote > :last-child {\n  margin-bottom: 0;\n}\n\nd-article hr {\n  grid-column: text;\n  width: 100%;\n  border: none;\n  border-top: 1px solid var(--plx-rule);\n  margin-top: 3em;\n  margin-bottom: 3em;\n}\n\nd-article section {\n  margin-top: 60px;\n  margin-bottom: 60px;\n}\n\nd-article span.equation-mimic {\n  font-family: var(--plx-font-display);\n  font-size: 115%;\n  font-style: italic;\n}\n\n\n/* Code outside <d-code> */\n\n/* Inline code (\\texttt) is set as a chip, on a pale gold ground, in the\n   article and in the closing sections. */\nd-article code,\nd-appendix code {\n  font-family: var(--plx-font-mono);\n  font-size: 0.8em;\n  letter-spacing: 0;\n  color: var(--plx-ink);\n  background: var(--plx-card-figure);\n  border-radius: 4px;\n  padding: 0.08em 0.4em;\n}\n\nd-article pre {\n  font-family: var(--plx-font-mono);\n  font-size: 12px;\n  line-height: 1.6;\n  letter-spacing: 0;\n  color: var(--plx-code-text);\n  background: var(--plx-code-bg);\n  border: 1px solid var(--plx-code-border);\n  border-radius: 6px;\n  padding: 1.1em 1.4em;\n  margin: 0 0 1.5em;\n}\n\nd-article pre code {\n  font-size: inherit;\n  color: inherit;\n  background: none;\n  padding: 0;\n  border-radius: 0;\n}\n\nd-article > d-code,\nd-article section > d-code  {\n  display: block;\n}\n\nd-article > d-math[block],\nd-article section > d-math[block]  {\n  display: block;\n  margin-bottom: 1.15em;\n}\n\n@media (max-width: 768px) {\n  d-article > d-code,\n  d-article section > d-code,\n  d-article > d-math[block],\n  d-article section > d-math[block] {\n      overflow-x: scroll;\n      -ms-overflow-style: none;\n      scrollbar-width: none;\n  }\n\n  d-article > d-code::-webkit-scrollbar,\n  d-article section > d-code::-webkit-scrollbar,\n  d-article > d-math[block]::-webkit-scrollbar,\n  d-article section > d-math[block]::-webkit-scrollbar {\n    display: none;\n  }\n}\n\nd-article .citation {\n  color: var(--plx-gold-ink);\n  cursor: pointer;\n}\n\nd-include {\n  width: auto;\n  display: block;\n}\n\nd-figure {\n  contain: layout style;\n}\n\n/* KaTeX */\n\n.katex, .katex-prerendered {\n  contain: style;\n  display: inline-block;\n}\n\n/* Tables, after the evaluation tables of thinkingmachines.ai: tall rows\n   with fine rules and no frame, a rule after the label column, tinted\n   section rows (\\tablesection) and gold blocks for the best results (\\best,\n   \\secondbest). */\n\nd-article table {\n  border-collapse: separate;\n  border-spacing: 0;\n  margin-bottom: 1.5rem;\n  font-family: var(--plx-font-text);\n  font-size: 15px;\n  line-height: 1.35;\n  font-variant-numeric: lining-nums tabular-nums;\n}\n\nd-article table th,\nd-article table td {\n  box-sizing: border-box;\n  height: 2.75rem;\n  padding: 0.25rem 1rem;\n  vertical-align: middle;\n  border-bottom: 1px solid var(--plx-rule-soft);\n}\n\nd-article table th {\n  font-weight: 500;\n  color: var(--plx-ink);\n}\n\n/* Column headers in bold, like the labels of section rows. */\nd-article table thead th {\n  font-weight: 600;\n}\n\nd-article table thead tr:last-child th {\n  border-bottom-color: var(--plx-rule);\n}\n\nd-article table tbody tr:last-child > * {\n  border-bottom: none;\n}\n\n/* The labels are ruled off from the results. */\nd-article table :is(th, td):first-child {\n  box-shadow: inset -1px 0 0 var(--plx-rule-soft);\n}\n\nd-article table tbody tr:hover {\n  background-color: var(--plx-table-hover);\n}\n\n/* A section row: one cell across the table, on a tinted band. */\nd-article table tr.plx-table-section > * {\n  height: 2.5rem;\n  background-color: var(--plx-table-section);\n  font-weight: 600;\n  text-align: left;\n  box-shadow: none;\n  border-bottom: none;\n}\n\n/* The best result and the second best: a gold block filling the cell,\n   or a gold mark in running text. */\nd-article mark.plx-best,\nd-article mark.plx-secondbest {\n  color: inherit;\n  background-color: var(--plx-best);\n  padding: 0 0.2em;\n  border-radius: 2px;\n}\n\nd-article mark.plx-best {\n  font-weight: 600;\n}\n\nd-article mark.plx-secondbest {\n  background-color: var(--plx-secondbest);\n}\n\nd-article table :is(td, th) > mark:is(.plx-best, .plx-secondbest):only-child {\n  display: block;\n  margin: 0 -0.5rem;\n  padding: 0.35rem 0.5rem;\n  border-radius: 0;\n}\n\n/* Tables wider than the column scroll sideways; their labels, and the\n   labels of section rows, stay put. */\nd-article figure.plx-table :is(th, td):first-child {\n  position: sticky;\n  left: 0;\n  z-index: 1;\n  white-space: nowrap;\n  background-color: var(--plx-page);\n}\n\nd-article figure.plx-table tbody tr:hover > :first-child {\n  background-color: var(--plx-table-hover-solid);\n}\n\nd-article figure.plx-table tr.plx-table-section > :first-child {\n  position: static;\n  background-color: var(--plx-table-section);\n}\n\nd-article .plx-table-section__label {\n  position: sticky;\n  left: 1rem;\n}\n\nd-article table caption {\n  caption-side: bottom;\n  margin-top: 0.75em;\n  text-align: left;\n  font-size: 13px;\n  line-height: 1.5;\n  color: var(--plx-ink-2);\n}\n\n/* From LaTeX articles (see convert/): the abstract and the links under it,\n   references to equations and theorems, numbered tables, callouts, chips,\n   subfigures, theorems and proofs, and algorithms. */\n\nd-article .eq-anchor {\n  scroll-margin-top: 1.5rem;\n}\n\nd-article figure.plx-table .plx-table-scroll {\n  overflow-x: auto;\n}\n\nd-article figure.plx-table figcaption {\n  margin: 0.75rem 0 0;\n}\n\nd-article figure.plx-table table {\n  margin-bottom: 0;\n}\n\n/* Headers of several rows: only cells spanning columns are ruled off, as\n   \\cmidrule does in the PDF. */\nd-article table thead tr:not(:last-child) th {\n  border-bottom: none;\n  padding-bottom: 0.2em;\n}\n\nd-article table thead tr:not(:last-child) th[colspan] {\n  border-bottom: 1px solid var(--plx-rule);\n}\n\n/* A table set wider than the text (table*, or \\plxlayout) fills its width. */\nd-article figure.plx-table:is(.l-body-outset, .l-page, .l-page-outset, .l-screen, .l-screen-inset) table {\n  width: 100%;\n}\n\n/* \\plxtablestyle{booktabs}: the rules of the PDF, a heavy one above and\n   below the table and a light one under the header, and none between the\n   rows or after the labels. Rows are closer, with room by the rules. */\nd-article figure.plx-table-booktabs table {\n  border-top: 1.5px solid var(--plx-ink);\n  border-bottom: 1.5px solid var(--plx-ink);\n}\n\nd-article figure.plx-table-booktabs :is(th, td) {\n  height: auto;\n  padding: 0.3rem 1rem;\n  border-bottom: none;\n  box-shadow: none;\n}\n\nd-article figure.plx-table-booktabs thead tr:first-child th {\n  padding-top: 0.6rem;\n}\n\nd-article figure.plx-table-booktabs thead tr:last-child th {\n  padding-bottom: 0.5rem;\n  border-bottom: 1px solid var(--plx-ink);\n}\n\nd-article figure.plx-table-booktabs tbody tr:first-child > * {\n  padding-top: 0.55rem;\n}\n\nd-article figure.plx-table-booktabs tbody tr:last-child > * {\n  padding-bottom: 0.55rem;\n}\n\nd-article figure.plx-table-booktabs tr.plx-table-section > * {\n  height: auto;\n  padding-top: 0.45rem;\n  padding-bottom: 0.45rem;\n}\n\n/* An image given a share of the column (width=0.5\\linewidth in LaTeX) is\n   centred in it. */\nd-article figure img[style*=\"width\"] {\n  display: block;\n  margin-left: auto;\n  margin-right: auto;\n}\n\n/* On phones a share of the column gets small: such images take at least\n   20rem (or the whole column). */\n@media (max-width: 640px) {\n  d-article figure img[style*=\"width\"] {\n    min-width: min(100%, 20rem);\n  }\n}\n\n/* A callout: the light gold panel of quotations, under a title in the\n   headings' serif. */\nd-article .plx-callout {\n  margin: 0.4em 0 1.6em;\n  padding: 1.15rem 1.3rem;\n  border-radius: 6px;\n  background: var(--plx-gold-tint);\n  color: var(--plx-ink);\n}\n\nd-article .plx-callout > p {\n  margin-bottom: 0.95em;\n}\n\nd-article .plx-callout > :last-child {\n  margin-bottom: 0;\n}\n\n/* Everything in a callout, its title included, is at the text's size. */\nd-article .plx-callout .plx-callout__title {\n  margin-bottom: 0.25rem;\n  font-size: 1em;\n  font-weight: 600;\n  color: var(--plx-ink);\n  text-wrap: balance;\n}\n\nd-article code.plx-chip,\nd-appendix code.plx-chip {\n  padding: 0.08em 0.4em;\n  border-radius: 4px;\n  color: var(--plx-ink);\n}\n\n/* Model chips in pale blue, dataset chips in grey. */\nd-article code.plx-chip--model,\nd-appendix code.plx-chip--model {\n  background: var(--plx-chip-model);\n}\n\nd-article code.plx-chip--dataset,\nd-appendix code.plx-chip--dataset {\n  background: var(--plx-paper-2);\n}\n\nd-article figure.plx-subfigures {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));\n  gap: 1rem 1.5rem;\n  counter-reset: subfigure;\n}\n\nd-article figure.plx-subfigures > figcaption {\n  grid-column: 1 / -1;\n}\n\nd-article figure.plx-subfigures > figure {\n  margin: 0;\n}\n\nd-article figure.plx-subfigures > figure > figcaption::before {\n  counter-increment: subfigure;\n  content: \"(\" counter(subfigure, lower-alpha) \") \";\n  font-weight: 600;\n  color: var(--plx-gold-ink);\n}\n\n/* Definitions, propositions and proofs, as in the PDF: a bold label, the\n   text of theorems, propositions, lemmas and corollaries in italic (Pandoc\n   sets it so), and a square closing each proof at the right. */\nd-article .plx-theorem,\nd-article .plx-proof {\n  margin: 0.4em 0 1.4em;\n}\n\n/* The article is a grid, so margins add up instead of collapsing: one after\n   another, they keep the same gap as around them. */\nd-article :is(.plx-theorem, .plx-proof) + :is(.plx-theorem, .plx-proof) {\n  margin-top: 0;\n}\n\nd-article .plx-theorem > :last-child,\nd-article .plx-proof > :last-child {\n  margin-bottom: 0;\n}\n\n/* The label (\"Definition 1\", \"Proposition 1\") in gold, like captions'. */\nd-article .plx-theorem > p:first-child > strong:first-child {\n  font-weight: 600;\n  color: var(--plx-gold-ink);\n}\n\nd-article .plx-proof .plx-qed {\n  float: right;\n  margin-left: 1em;\n  color: var(--plx-ink-2);\n}\n\n/* Algorithms, as in the PDF: the caption above, between rules, and the\n   lines numbered in a column of their own, indented as their blocks nest. */\nd-article figure.plx-algorithm {\n  margin: 1.5em 0 2em;\n  border-top: 1.5px solid var(--plx-ink);\n  border-bottom: 1px solid var(--plx-ink);\n}\n\nd-article figure.plx-algorithm > figcaption {\n  margin: 0;\n  padding: 0.5em 0;\n  border-bottom: 1px solid var(--plx-ink);\n}\n\nd-article .plx-pseudocode {\n  padding: 0.55em 0 0.65em;\n  font-size: 15px;\n  line-height: 1.6;\n}\n\nd-article .plx-pseudocode__line {\n  display: flex;\n  align-items: baseline;\n  gap: 0.9em;\n}\n\nd-article .plx-pseudocode__number {\n  flex: 0 0 1.4em;\n  text-align: right;\n  font-size: 12px;\n  font-variant-numeric: lining-nums tabular-nums;\n  color: var(--plx-ink-2);\n}\n\nd-article .plx-pseudocode__code {\n  flex: 1 1 auto;\n  min-width: 0;\n  padding-left: calc(var(--plx-indent, 0) * 1.5em);\n}\n\nd-article .plx-pseudocode__code b,\nd-article .plx-pseudocode__code strong {\n  font-weight: 600;\n  color: var(--plx-ink);\n}\n\nd-article .plx-pseudocode__name,\nd-article .plx-pseudocode .smallcaps {\n  font-variant: small-caps;\n}\n\nd-article .plx-pseudocode__comment {\n  flex: 0 1 auto;\n  text-align: right;\n  color: var(--plx-ink-2);\n}\n\nd-article .plx-pseudocode__comment::before {\n  content: \"\\25B7\\00A0\";\n}\n\n/* On a phone, a comment goes under its line, which keeps the width. */\n@media (max-width: 640px) {\n  d-article .plx-pseudocode__line {\n    flex-wrap: wrap;\n  }\n\n  d-article .plx-pseudocode__comment {\n    flex-basis: 100%;\n    text-align: left;\n    padding-left: calc(var(--plx-indent, 0) * 1.5em + 0.75em);\n  }\n\n  d-article .plx-pseudocode--numbered .plx-pseudocode__comment {\n    padding-left: calc(var(--plx-indent, 0) * 1.5em + 3.05em);\n  }\n}\n\n/* The abstract and its links, on the page itself: labelled like the\n   byline's columns, and ruled off from the article like the byline. */\nd-article .plx-abstract {\n  margin-bottom: 3.5rem;\n  padding-bottom: 2rem;\n  border-bottom: 1px solid var(--plx-rule-soft);\n  color: var(--plx-ink-1);\n}\n\nd-article .plx-abstract__label {\n  margin: 0 0 0.6rem;\n  font-family: var(--plx-font-body);\n  font-size: 11px;\n  font-weight: 600;\n  line-height: 1.6;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n  color: var(--plx-ink-2);\n}\n\nd-article .plx-abstract p {\n  margin-bottom: 0.9em;\n}\n\nd-article .plx-abstract > :last-child {\n  margin-bottom: 0;\n}\n\n/* Resource links use Inter and text gold in both editions. */\nd-article p.plx-links {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 0.35em;\n  font-family: var(--plx-font-body);\n  font-size: 13.5px;\n  line-height: 1.5;\n}\n\nd-article a.plx-link {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.55em;\n  color: var(--plx-gold-deep);\n  text-decoration: none;\n}\n\nd-article a.plx-link span {\n  border-bottom: 1px solid transparent;\n}\n\nd-article a.plx-link:hover span,\nd-article a.plx-link:focus-visible span {\n  border-bottom-color: var(--plx-gold);\n}\n\nd-article a.plx-link .plx-link__icon {\n  flex: none;\n  width: 1.15em;\n  height: 1.15em;\n}\n\n\n/* Footnotes in the margin (src/helpers/sidenotes.js): from 1280px, every\n   footnote is also set beside its mark, in the right margin. Notes longer\n   than six lines are cut short and unroll while pointed at, over whatever\n   is below them. */\n\nd-article > .plx-sidenotes {\n  display: none;\n}\n\n@media (min-width: 1280px) {\n  d-article > .plx-sidenotes {\n    display: block;\n    grid-column: text;\n    position: absolute;\n    top: 0;\n    bottom: 0;\n    width: 100%;\n    pointer-events: none;\n  }\n\n  .plx-sidenote {\n    --plx-sn-lines: 6;\n    --plx-sn-size: 13px;\n    position: absolute;\n    left: calc(100% + 2rem);\n    width: min(14.5rem, (100vw - 100%) / 2 - 3.5rem);\n    color: var(--plx-ink-1);\n    font-family: var(--plx-font-text);\n    font-size: var(--plx-sn-size);\n    line-height: 1.5;\n    text-wrap: pretty;\n    opacity: 0.72;\n    pointer-events: auto;\n    transition: opacity 200ms ease;\n  }\n\n  .plx-sidenote.is-active {\n    z-index: 3;\n    opacity: 1;\n  }\n\n  .plx-sidenote__body {\n    position: relative;\n    max-height: calc(var(--plx-sn-lines) * 1.5 * var(--plx-sn-size));\n    overflow: hidden;\n    background: var(--plx-page);\n    transition: max-height 300ms ease;\n  }\n\n  .plx-sidenote.is-active .plx-sidenote__body {\n    max-height: var(--plx-sn-full, 60em);\n  }\n\n  /* A cut-short note fades out at its last line. */\n  .plx-sidenote.is-clamped .plx-sidenote__body::after {\n    content: \"\";\n    position: absolute;\n    right: 0;\n    bottom: 0;\n    left: 0;\n    height: 2.2em;\n    background: linear-gradient(to bottom, transparent, var(--plx-page));\n    pointer-events: none;\n    transition: opacity 300ms ease;\n  }\n\n  .plx-sidenote.is-active .plx-sidenote__body::after {\n    opacity: 0;\n  }\n\n  .plx-sidenote__num {\n    margin-right: 0.4em;\n    color: var(--plx-gold-ink);\n    font-family: var(--plx-font-body);\n    font-size: 11px;\n    font-weight: 600;\n    font-variant-numeric: tabular-nums;\n  }\n\n  .plx-sidenote a {\n    color: var(--plx-gold-ink);\n    border-bottom: 0;\n  }\n\n  .plx-sidenote d-math {\n    font-size: 1em;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .plx-sidenote,\n  .plx-sidenote__body,\n  .plx-sidenote__body::after {\n    transition: none;\n  }\n}\n\n@media print {\n  d-article > .plx-sidenotes {\n    display: none !important;\n  }\n}\n";

  var title = "/*\n * Copyright 2018 The Distill Template Authors\n * Modifications copyright 2026 Parallax: article header in the style of\n * www.parallx.ai (gold eyebrow, display-serif title, muted dek).\n * Modifications copyright 2026 Nicholas Kern: a slightly smaller title.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\nd-title {\n  padding: 3rem 0 2.5rem;\n  contain: layout style;\n  overflow-x: hidden;\n}\n\n@media(min-width: 768px) {\n  d-title {\n    padding: 5rem 0 3.5rem;\n  }\n}\n\nd-title .eyebrow,\nd-title .kicker {\n  grid-column: text;\n  margin: 0 0 1.75rem;\n}\n\nd-title h1 {\n  grid-column: text;\n  margin: 0 0 1.5rem;\n  font-family: var(--plx-font-display);\n  font-size: clamp(34px, 4.8vw, 56px); /* upstream clamp(38px, 5.4vw, 64px) */\n  font-weight: 600;\n  line-height: 1.04;\n  letter-spacing: -0.045em;\n  color: var(--plx-ink);\n  text-wrap: balance;\n}\n\n/* The standfirst, in the running text's face (Iowan Old Style). */\nd-title p {\n  grid-column: text;\n  margin: 0;\n  font-family: var(--plx-font-text);\n  font-size: 1.2rem;\n  font-weight: 400;\n  line-height: 1.55;\n  color: var(--plx-ink-2);\n  text-wrap: pretty;\n}\n\nd-title p + p {\n  margin-top: 0.75em;\n}\n\n@media(min-width: 768px) {\n  d-title p {\n    font-size: 1.35rem;\n  }\n}\n\nd-title .status {\n  margin-top: 0px;\n  font-family: var(--plx-font-body);\n  font-size: 12px;\n  color: var(--plx-gold-ink);\n  grid-column: kicker;\n}\n\nd-title .status span {\n  line-height: 1;\n  display: inline-block;\n  padding: 6px 0;\n  border-bottom: 1px solid var(--plx-gold);\n  font-size: 11px;\n  font-weight: 600;\n  letter-spacing: 0.06em;\n  text-transform: uppercase;\n}\n\n/* The opening picture (article.json \"hero\", or a <figure class=\"plx-hero\">\n   in d-title): a GIF, another picture or a short looping video under the\n   standfirst, above the section cards or in their place. As wide as the\n   page, unless set to the text (plx-hero--text) or the screen\n   (plx-hero--screen). */\nd-title figure.plx-hero {\n  grid-column: page;\n  margin: 2.5rem 0 0;\n}\n\nd-title figure.plx-hero--text {\n  grid-column: text;\n}\n\nd-title figure.plx-hero--screen {\n  grid-column: screen;\n}\n\nd-title .plx-hero img,\nd-title .plx-hero video {\n  display: block;\n  width: 100%;\n  height: auto;\n  border-radius: 8px;\n}\n\nd-title .plx-hero--screen img,\nd-title .plx-hero--screen video {\n  border-radius: 0;\n}\n\nd-title .plx-hero figcaption {\n  margin-top: 0.75rem;\n}\n\nd-title .plx-hero--screen figcaption {\n  padding: 0 var(--plx-pad);\n}\n";

  var toc = "/*\n * Copyright 2026 Parallax\n * Modifications copyright 2026 Nicholas Kern: the margin (asides, footnotes, contents) from 1280px, for a wider text column.\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\n/*\n * Contents, after the reading menu of parallx.ai: a dashed gold track with\n * a node per section. Where the left margin has room (1280px and wider) it\n * sits there beside the opening of the article; once it has scrolled away\n * it folds into a card in the top left corner naming\n * the section being read. The card opens the same list as a panel below it\n * (d-toc.js sets html[data-plx-toc] to inline, collapsed or expanded).\n */\n\n:root {\n  --plx-toc-card-top: 12px;\n  --plx-toc-card-left: 16px;\n  --plx-toc-panel-width: 22rem;\n}\n\n\n/* The track */\n\n.plx-toc {\n  --toc-rule: color-mix(in srgb, var(--plx-gold-deep) 45%, var(--plx-rule));\n  --toc-track: color-mix(in srgb, var(--plx-gold-deep) 65%, var(--plx-rule));\n  --toc-indent: 0.875rem;\n  color: var(--plx-ink-2);\n  font-family: var(--plx-font-body);\n}\n\n.plx-toc ol {\n  position: relative;\n  margin: 0;\n  padding: 0.15rem 0 0.15rem var(--toc-indent);\n  border-left: 1px dashed var(--toc-track);\n  list-style: none;\n}\n\n.plx-toc > ol {\n  padding-bottom: 0;\n}\n\n.plx-toc > ol::before {\n  content: \"\";\n  position: absolute;\n  top: -0.7rem;\n  left: -1px;\n  height: 0.7rem;\n  border-left: 1px dashed var(--toc-track);\n}\n\n.plx-toc li {\n  position: relative;\n  margin: 0;\n  padding: 0;\n}\n\n/* The same spacing in the margin and in the opened panel. */\n.plx-toc li + li {\n  margin-top: 0.35rem;\n}\n\n.plx-toc li[data-depth=\"1\"] + li {\n  margin-top: 0.5rem;\n}\n\n/* The appendices and the end matter, ruled off in light gold. */\n.plx-toc li:is(.plx-toc__appendix, .plx-toc__end--first) {\n  margin-top: 0.8rem;\n  padding-top: 0.8rem;\n}\n\n.plx-toc li:is(.plx-toc__appendix, .plx-toc__end--first)::before {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  right: 0;\n  left: calc(-1 * var(--toc-indent) - 0.5rem);\n  border-top: 1px solid var(--plx-gold-soft);\n}\n\n.plx-toc li > ol {\n  --toc-connector-length: var(--toc-indent);\n  margin-top: 0.35rem;\n  padding-bottom: 0.35rem;\n}\n\n/* A branch leaves the main track... */\n.plx-toc li > ol::before {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  left: calc(-1 * var(--toc-connector-length) - 1px);\n  width: calc(var(--toc-connector-length) + 1px);\n  border-top: 1px dashed var(--toc-track);\n}\n\n/* ...and each track ends in a small gold cross, */\n.plx-toc ol::after {\n  content: \"\";\n  position: absolute;\n  bottom: 0;\n  left: -0.5px;\n  z-index: 1;\n  width: 6px;\n  height: 6px;\n  background:\n    linear-gradient(45deg, transparent 44%, var(--plx-gold-deep) 44% 56%, transparent 56%),\n    linear-gradient(-45deg, transparent 44%, var(--plx-gold-deep) 44% 56%, transparent 56%);\n  transform: translate(-50%, 50%);\n}\n\n/* ...unless the branch rejoins the main track. */\n.plx-toc ol.plx-toc__branch--merges::after {\n  left: calc(-1 * var(--toc-connector-length) - 1px);\n  width: calc(var(--toc-connector-length) + 1px);\n  height: 1px;\n  border-top: 1px dashed var(--toc-track);\n  background: none;\n  transform: none;\n}\n\n.plx-toc a {\n  position: relative;\n  display: flex;\n  align-items: baseline;\n  gap: 0.5em;\n  color: var(--plx-ink-2);\n  font: 500 0.75rem/1.35 var(--plx-font-body);\n  text-decoration: none;\n  text-wrap: pretty;\n  border-bottom: 0;\n  transition: color 140ms ease;\n}\n\n.plx-toc li[data-depth=\"1\"] > a {\n  color: var(--plx-ink);\n  font-size: 0.8125rem;\n  font-weight: 600;\n}\n\n.plx-toc li[data-depth=\"2\"] > a {\n  font-size: 0.75rem;\n  font-weight: 500;\n}\n\n.plx-toc__num {\n  flex: none;\n  color: var(--plx-ink-2);\n  font-variant-numeric: tabular-nums;\n  transition: color 140ms ease;\n}\n\n/* Section nodes: filled for sections, rings for subsections. */\n.plx-toc a::before {\n  content: \"\";\n  position: absolute;\n  top: 0.675em;\n  left: calc(-1 * var(--toc-indent) - 0.5px);\n  z-index: 1;\n  box-sizing: border-box;\n  width: 6px;\n  height: 6px;\n  border: 1px solid var(--toc-rule);\n  border-radius: 50%;\n  background: var(--plx-page);\n  transform: translate(-50%, -50%);\n  transition: border-color 140ms ease, background 140ms ease;\n}\n\n.plx-toc ol:not(.plx-toc__branch--merges) > li:last-child:not(:has(> ol)) > a::before {\n  top: auto;\n  bottom: 0.675em;\n  transform: translate(-50%, 50%);\n}\n\n.plx-toc li[data-depth=\"1\"] > a::before {\n  border-color: var(--plx-ink-2);\n  background: var(--plx-ink-2);\n}\n\n.plx-toc li > a:hover,\n.plx-toc li > a[aria-current=\"location\"] {\n  color: var(--plx-gold-ink);\n  border-bottom: 0;\n}\n\n.plx-toc li > a[aria-current=\"location\"] {\n  font-weight: 600;\n}\n\n.plx-toc li > a:hover .plx-toc__num,\n.plx-toc li > a[aria-current=\"location\"] .plx-toc__num {\n  color: inherit;\n}\n\n.plx-toc li > a:hover::before,\n.plx-toc li > a[aria-current=\"location\"]::before {\n  border-color: var(--plx-gold-deep);\n  background: var(--plx-gold-deep);\n}\n\n\n/* In the margin */\n\nd-article > d-toc {\n  display: none;\n}\n\n@media (min-width: 1280px) {\n  d-article > d-toc:not([hidden]) {\n    display: block;\n    grid-column: screen-start / text-start;\n    position: relative;\n    height: 0;\n    align-self: start;\n  }\n\n  d-toc > .plx-toc {\n    position: absolute;\n    top: 0;\n    right: 2rem;\n    box-sizing: border-box;\n    width: min(100% - 3rem, 17rem);\n    padding: 0.8rem 1.5rem 1rem 1.25rem;\n    border-right: 1px solid var(--plx-rule-soft);\n    transition: opacity 180ms ease, visibility 0s linear 0s;\n  }\n\n  /* Folded into the card, or no room beside a wide figure. The list keeps\n     its place, so the script can tell when it comes back into view. */\n  html:is([data-plx-toc=\"collapsed\"], [data-plx-toc=\"expanded\"]) d-toc > .plx-toc,\n  d-toc.is-squeezed > .plx-toc {\n    opacity: 0;\n    visibility: hidden;\n    pointer-events: none;\n    transition: opacity 180ms ease, visibility 0s linear 180ms;\n  }\n}\n\n\n/* Folded: the card in the top left corner, and its panel */\n\n.plx-toc-card {\n  position: fixed;\n  top: var(--plx-toc-card-top);\n  left: var(--plx-toc-card-left);\n  z-index: 49;\n  display: inline-flex;\n  align-items: center;\n  gap: 0.5rem;\n  box-sizing: border-box;\n  max-width: var(--plx-toc-card-max, min(var(--plx-toc-panel-width), calc(100vw - 2 * var(--plx-toc-card-left))));\n  min-height: 2.25rem;\n  padding: 0.35rem 0.6rem 0.35rem 0.5rem;\n  border: 1px solid color-mix(in srgb, var(--plx-gold-deep) 35%, var(--plx-rule));\n  border-radius: 8px;\n  color: var(--plx-ink);\n  background: color-mix(in srgb, var(--plx-page) 94%, transparent);\n  -webkit-backdrop-filter: blur(14px);\n  backdrop-filter: blur(14px);\n  box-shadow: 0 2px 10px rgb(0 0 0 / 6%);\n  font: 600 0.8125rem/1.3 var(--plx-font-body);\n  text-align: left;\n  cursor: pointer;\n  opacity: 0;\n  visibility: hidden;\n  pointer-events: none;\n  transform: translateY(-0.35rem);\n  transition:\n    border-color 160ms ease,\n    box-shadow 160ms ease,\n    opacity 200ms ease,\n    transform 200ms ease,\n    visibility 0s linear 200ms;\n}\n\nhtml:is([data-plx-toc=\"collapsed\"], [data-plx-toc=\"expanded\"]) .plx-toc-card {\n  opacity: 1;\n  visibility: visible;\n  pointer-events: auto;\n  transform: none;\n  transition:\n    border-color 160ms ease,\n    box-shadow 160ms ease,\n    opacity 200ms ease,\n    transform 200ms ease,\n    visibility 0s linear 0s;\n}\n\n/* On a phone, faded while the reader sits still (d-toc.js). */\nhtml[data-plx-toc=\"collapsed\"] .plx-toc-card.is-idle {\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity 400ms ease;\n}\n\n.plx-toc-card:hover,\nhtml[data-plx-toc=\"expanded\"] .plx-toc-card {\n  border-color: var(--plx-gold-deep);\n  box-shadow: 0 3px 12px rgb(0 0 0 / 9%);\n}\n\n.plx-toc-card__icon,\n.plx-toc-card__chevron {\n  display: inline-flex;\n  flex: none;\n  color: var(--plx-gold-deep);\n}\n\n.plx-toc-card__icon svg {\n  display: block;\n  width: 1rem;\n  height: 1rem;\n  stroke-width: 1.7;\n}\n\n.plx-toc-card__chevron {\n  color: var(--plx-ink-2);\n  transition: transform 160ms ease;\n}\n\nhtml[data-plx-toc=\"expanded\"] .plx-toc-card__chevron {\n  transform: rotate(180deg);\n}\n\n/* A long section title is cut short, so the card keeps its height. */\n.plx-toc-card__label {\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.plx-toc-card__num {\n  margin-right: 0.45em;\n  color: var(--plx-ink-2);\n  font-variant-numeric: tabular-nums;\n}\n\n.plx-toc--panel {\n  display: none;\n}\n\nhtml[data-plx-toc=\"expanded\"] .plx-toc--panel {\n  position: fixed;\n  top: calc(var(--plx-toc-card-top) + 2.25rem + 0.5rem);\n  left: var(--plx-toc-card-left);\n  z-index: 58;\n  display: block;\n  box-sizing: border-box;\n  width: min(var(--plx-toc-panel-width), calc(100vw - 2 * var(--plx-toc-card-left)));\n  max-height: calc(100vh - var(--plx-toc-card-top) - 2.75rem - 1rem);\n  max-height: calc(100dvh - var(--plx-toc-card-top) - 2.75rem - 1rem);\n  padding: 0.8rem 1rem 0.9rem 1.25rem;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  border: 1px solid var(--toc-rule);\n  border-radius: 8px;\n  background: color-mix(in srgb, var(--plx-page) 94%, transparent);\n  box-shadow: 0 0.6rem 2rem rgb(0 0 0 / 12%);\n  -webkit-backdrop-filter: blur(14px);\n  backdrop-filter: blur(14px);\n  scrollbar-width: thin;\n}\n\n/* On touch screens, a little more room between entries to tap them. */\n@media (pointer: coarse) {\n  .plx-toc li + li {\n    margin-top: 0.6rem;\n  }\n\n  .plx-toc li[data-depth=\"1\"] + li {\n    margin-top: 0.75rem;\n  }\n}\n\n.plx-toc__actions {\n  margin-top: 0.65rem;\n  padding-top: 0.6rem;\n  border-top: 1px solid var(--plx-rule-soft);\n}\n\n.plx-toc__top {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.5rem;\n  box-sizing: border-box;\n  width: 100%;\n  min-height: 2.25rem;\n  padding: 0.4rem 0.8rem;\n  border: 1px solid var(--toc-rule);\n  border-radius: 999px;\n  background: color-mix(in srgb, var(--plx-gold) 5%, var(--plx-cream));\n  color: var(--plx-gold-ink);\n  font: 600 0.8125rem/1.25 var(--plx-font-body);\n  cursor: pointer;\n}\n\n.plx-toc__top:hover {\n  border-color: var(--plx-gold-deep);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .plx-toc-card,\n  .plx-toc-card__chevron,\n  d-toc > .plx-toc {\n    transition: none;\n  }\n}\n\n@media print {\n  .plx-toc-card,\n  .plx-toc--panel {\n    display: none !important;\n  }\n\n  d-article > d-toc:not([hidden]) {\n    display: block;\n    grid-column: text;\n    height: auto;\n    margin: 0 0 2rem;\n  }\n\n  d-toc > .plx-toc {\n    position: static;\n    width: auto;\n    padding: 0.8rem 0 0 0.5rem;\n    border: 0;\n    max-height: none;\n    overflow: visible;\n    opacity: 1;\n    visibility: visible;\n  }\n}\n";

  var sectionCards = "/*\n * Copyright 2026 Parallax\n *\n * Licensed under the Apache License, Version 2.0 (the \"License\");\n * you may not use this file except in compliance with the License.\n * You may obtain a copy of the License at\n *\n *      http://www.apache.org/licenses/LICENSE-2.0\n *\n * Unless required by applicable law or agreed to in writing, software\n * distributed under the License is distributed on an \"AS IS\" BASIS,\n * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n * See the License for the specific language governing permissions and\n * limitations under the License.\n */\n\n/*\n * Section cards under the title: a picture and a numbered label per\n * section, styled like the research cards of parallx.ai. Rows are balanced\n * by data-columns, which the template sets from the number of cards.\n */\n\nd-section-cards {\n  --cards: 2;\n  grid-column: page;\n  display: grid;\n  grid-template-columns: repeat(var(--cards), minmax(0, 1fr));\n  gap: 0.625rem;\n  margin-top: 2.25rem;\n}\n\nd-section-cards[data-columns-small=\"1\"] { --cards: 1; }\nd-section-cards[data-columns-small=\"3\"] { --cards: 3; }\n\n@media (min-width: 768px) {\n  d-section-cards {\n    gap: 0.875rem;\n    margin-top: 3rem;\n  }\n\n  d-section-cards[data-columns-medium=\"1\"] { --cards: 1; }\n  d-section-cards[data-columns-medium=\"2\"] { --cards: 2; }\n  d-section-cards[data-columns-medium=\"3\"] { --cards: 3; }\n  d-section-cards[data-columns-medium=\"4\"] { --cards: 4; }\n}\n\n@media (min-width: 1000px) {\n  d-section-cards[data-columns=\"1\"] { --cards: 1; }\n  d-section-cards[data-columns=\"2\"] { --cards: 2; }\n  d-section-cards[data-columns=\"3\"] { --cards: 3; }\n  d-section-cards[data-columns=\"4\"] { --cards: 4; }\n  d-section-cards[data-columns=\"5\"] { --cards: 5; }\n  d-section-cards[data-columns=\"6\"] { --cards: 6; }\n}\n\n.section-card {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  overflow: hidden;\n  border: 1px solid var(--plx-card-border);\n  border-radius: 4px;\n  background: var(--plx-card);\n  box-shadow: 0 5px 20px rgb(48 40 24 / 2.5%);\n  color: var(--plx-ink);\n  text-decoration: none;\n  transition: border-color 250ms;\n}\n\n.section-card:hover,\n.section-card:focus-visible {\n  border-color: var(--plx-card-border-hover);\n  color: var(--plx-ink);\n}\n\n.section-card__figure {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  aspect-ratio: 3 / 2;\n  padding: 0.6rem;\n  background: var(--plx-card-figure);\n}\n\n.section-card__figure > * {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: contain;\n}\n\n.section-card__label {\n  display: flex;\n  align-items: baseline;\n  gap: 0.45em;\n  padding: 0.6rem 0.75rem 0.7rem;\n  font: 600 13px/1.35 var(--plx-font-body);\n  letter-spacing: -0.005em;\n  text-wrap: balance;\n}\n\n@media (max-width: 767px) {\n  .section-card__figure {\n    padding: 0.4rem;\n  }\n\n  .section-card__label {\n    padding: 0.5rem 0.55rem 0.55rem;\n    font-size: 12px;\n  }\n}\n\n.section-card__num {\n  flex: none;\n  color: var(--plx-gold-ink);\n  font-variant-numeric: tabular-nums;\n}\n\n.section-card__num:empty {\n  display: none;\n}\n\n.section-card:hover .section-card__title {\n  color: var(--plx-gold-ink);\n}\n\n@media print {\n  d-section-cards {\n    display: none;\n  }\n}\n";

  var palette = {
    "source": "plxviz",
    "theme": "light",
    "surfaces": {
      "background": "#FFFFFF",
      "card": "#F4F1EA",
      "card-light": "#FDFCF9",
      "episode": "#F3F5F2",
      "code": "#E9EDE8",
      "surface": "#ECE9E2"
    },
    "ink": {
      "ink": "#111411",
      "ink2": "#303631",
      "muted": "#606A63",
      "faint": "#5E6761",
      "grid": "#E1E6E1",
      "axis": "#B3BBB4",
      "rule": "#CFD6D0"
    },
    "colors": {
      "gold": "#A37F1F",
      "coral": "#B8664E",
      "blue": "#557E98",
      "sage": "#668574",
      "beige": "#EADDC2",
      "gray": "#BEC5BF",
      "dark": "#4E5650",
      "mid": "#848D86",
      "plum": "#88719A",
      "purple": "#88719A",
      "orange": "#B8664E",
      "ochre": "#A37F1F",
      "olive": "#507207",
      "gray-light": "#D6DCD6",
      "gray-dark": "#A2ABA4",
      "light-blue": "#AFC4D3",
      "deep-blue": "#41667E",
      "navy": "#2B475A",
      "light-sage": "#A8BBB1",
      "deep-sage": "#56705F",
      "light-coral": "#EDB9A4",
      "clay": "#94503A",
      "ink": "#111411",
      "ink2": "#303631",
      "muted": "#606A63"
    },
    "tints": {
      "gold": "#EDE0BD",
      "coral": "#F3D9CD",
      "beige": "#EFE8DD",
      "gray": "#E4E8E3",
      "blue": "#DDE5EE",
      "sage": "#DCE7DF",
      "surface": "#ECE9E2"
    },
    "roles": {
      "control": "gray",
      "intervention": "gold",
      "second": "blue",
      "third": "sage",
      "fourth": "plum",
      "fifth": "coral"
    },
    "aliases": {
      "baseline": "control"
    },
    "series": [
      "gold",
      "blue",
      "sage",
      "plum",
      "coral"
    ],
    "muted": [
      "gray",
      "gray-light",
      "gray-dark"
    ],
    "ordered": [
      "light-blue",
      "blue",
      "navy"
    ],
    "outcomes": {
      "bad": "coral",
      "neutral": "beige",
      "good": "blue"
    },
    "strong": {
      "blue": "deep-blue",
      "coral": "clay",
      "sage": "deep-sage"
    },
    "scale": {
      "lightness": [
        0.975,
        0.47
      ],
      "start": 0.08,
      "hues": {
        "gold": {
          "light": 95,
          "deep": 78,
          "chroma": 0.12
        },
        "coral": {
          "light": 62,
          "deep": 38,
          "chroma": 0.14
        },
        "blue": {
          "light": 228,
          "deep": 248,
          "chroma": 0.1
        },
        "sage": {
          "light": 172,
          "deep": 160,
          "chroma": 0.075
        },
        "green": {
          "light": 152,
          "deep": 146,
          "chroma": 0.12
        }
      },
      "diverging": {
        "low": "coral",
        "high": "blue"
      }
    },
    "fonts": {
      "serif": "'Iowan Old Style', 'Iowan Old Style BT', Georgia, serif",
      "sans": "Inter, 'Helvetica Neue', Arial, sans-serif",
      "mono": "'JetBrains Mono', Menlo, monospace"
    },
    "text": {
      "title": 22,
      "subtitle": 13.5,
      "legend": 13,
      "tick": 12,
      "min": 12
    },
    "reference": {
      "tone": {
        "gold": [
          [
            0.0,
            "#F7F7F7"
          ],
          [
            0.25,
            "#D8CDAF"
          ],
          [
            0.5,
            "#B9A371"
          ],
          [
            0.75,
            "#9C7934"
          ],
          [
            1.0,
            "#7F5000"
          ]
        ],
        "coral": [
          [
            0.0,
            "#F7F7F7"
          ],
          [
            0.25,
            "#E8C6AF"
          ],
          [
            0.5,
            "#D09676"
          ],
          [
            0.75,
            "#B66744"
          ],
          [
            1.0,
            "#993613"
          ]
        ],
        "blue": [
          [
            0.0,
            "#F7F7F7"
          ],
          [
            0.25,
            "#B8D2E1"
          ],
          [
            0.5,
            "#83ABC7"
          ],
          [
            0.75,
            "#5385AC"
          ],
          [
            1.0,
            "#255E90"
          ]
        ],
        "sage": [
          [
            0.0,
            "#F7F7F7"
          ],
          [
            0.25,
            "#BDD3CA"
          ],
          [
            0.5,
            "#8CAF9F"
          ],
          [
            0.75,
            "#5D8B75"
          ],
          [
            1.0,
            "#30684C"
          ]
        ],
        "green": [
          [
            0.0,
            "#F7F7F7"
          ],
          [
            0.25,
            "#BAD6BF"
          ],
          [
            0.5,
            "#86B28D"
          ],
          [
            0.75,
            "#558F5D"
          ],
          [
            1.0,
            "#226C2D"
          ]
        ],
        "plum": [
          [
            0.0,
            "#F7F7F7"
          ],
          [
            0.25,
            "#D2C9D9"
          ],
          [
            0.5,
            "#AD9FB9"
          ],
          [
            0.75,
            "#897698"
          ],
          [
            1.0,
            "#665077"
          ]
        ]
      },
      "ramp": {
        "2": [
          "#AFC4D3",
          "#2B475A"
        ],
        "3": [
          "#AFC4D3",
          "#557E98",
          "#2B475A"
        ],
        "5": [
          "#AFC4D3",
          "#82A1B6",
          "#557E98",
          "#406279",
          "#2B475A"
        ]
      },
      "text-on": {
        "gold": "#111411",
        "blue": "#000000",
        "sage": "#111411",
        "plum": "#000000",
        "coral": "#000000",
        "gray": "#111411",
        "navy": "#FFFFFF"
      }
    }
  };

  // Copyright 2026 Parallax

  const P = palette;

  /* The palette as CSS custom properties: --plx-chart-gold, --plx-chart-control, --plx-chart-grid... */
  function chartProperties() {
    const props = new Map();
    for (const name of Object.keys(P.colors)) props.set(name, P.colors[name]);
    for (const name of Object.keys(P.ink)) props.set(name, P.ink[name]);
    for (const role of Object.keys(P.roles)) props.set(role, P.colors[P.roles[role]]);
    for (const name of Object.keys(P.tints)) props.set('tint-' + name, P.tints[name]);
    const lines = [];
    props.forEach((value, name) => lines.push('  --plx-chart-' + name + ': ' + value + ';'));
    return ':root {\n' + lines.join('\n') + '\n}\n';
  }

  // Copyright 2018 The Distill Template Authors

  const styles = brandTokens + tokens + chartProperties() + base + layout + title + sectionCards + byline + article + toc + math + print;

  function makeStyleTag(dom) {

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

  // Copyright 2018 The Distill Template Authors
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

  function addPolyfill(polyfill, polyfillLoadedCallback) {
    console.debug('Runlevel 0: Polyfill required: ' + polyfill.name);
    const script = document.createElement('script');
    script.src = polyfill.url;
    script.async = false;
    if (polyfillLoadedCallback) {
      script.onload = function() { polyfillLoadedCallback(polyfill); };
    }
    script.onerror = function() {
      new Error('Runlevel 0: Polyfills failed to load script ' + polyfill.name);
    };
    document.head.appendChild(script);
  }

  const polyfills = [
    {
      name: 'WebComponents',
      support: function() {
        return 'customElements' in window &&
               'attachShadow' in Element.prototype &&
               'getRootNode' in Element.prototype &&
               'content' in document.createElement('template') &&
               'Promise' in window &&
               'from' in Array;
      },
      url: 'https://distill.pub/third-party/polyfills/webcomponents-lite.js'
    }, {
      name: 'IntersectionObserver',
      support: function() {
        return 'IntersectionObserver' in window &&
               'IntersectionObserverEntry' in window;
      },
      url: 'https://distill.pub/third-party/polyfills/intersection-observer.js'
    },
  ];

  class Polyfills {

    static browserSupportsAllFeatures() {
      return polyfills.every((poly) => poly.support());
    }

    static load(callback) {
      // Define an intermediate callback that checks if all is loaded.
      const polyfillLoaded = function(polyfill) {
        polyfill.loaded = true;
        console.debug('Runlevel 0: Polyfill has finished loading: ' + polyfill.name);
        // console.debug(window[polyfill.name]);
        if (Polyfills.neededPolyfills.every((poly) => poly.loaded)) {
          console.debug('Runlevel 0: All required polyfills have finished loading.');
          console.debug('Runlevel 0->1.');
          window.distillRunlevel = 1;
          callback();
        }
      };
      // Add polyfill script tags
      for (const polyfill of Polyfills.neededPolyfills) {
        addPolyfill(polyfill, polyfillLoaded);
      }
    }

    static get neededPolyfills() {
      if (!Polyfills._neededPolyfills) {
        Polyfills._neededPolyfills = polyfills.filter((poly) => !poly.support());
      }
      return Polyfills._neededPolyfills;
    }
  }

  // Copyright 2026 Nicholas Kern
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

  // Light and dark themes, shared with the rest of the site. The al-folio site
  // keeps the reader's choice in localStorage "theme" ("light", "dark" or
  // "system"; with none stored, the site and these pages are light), so an
  // article opens in the theme the blog was in, and a change made on an
  // article carries back to the blog. The dark theme is the "dark" class on
  // <html> (brand-tokens.css).

  const KEY = 'theme';
  const SETTINGS = ['system', 'light', 'dark'];

  function stored() {
    try {
      const value = window.localStorage.getItem(KEY);
      return SETTINGS.includes(value) ? value : 'light';
    } catch (_) {
      return 'light';
    }
  }

  const media = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

  function computedTheme(setting = stored()) {
    if (setting === 'system') return media && media.matches ? 'dark' : 'light';
    return setting;
  }

  function applyTheme(setting = stored()) {
    const root = document.documentElement;
    const theme = computedTheme(setting);
    root.classList.toggle('dark', theme === 'dark');
    root.setAttribute('data-theme-setting', setting);
    document.dispatchEvent(new CustomEvent('themechange', { detail: { setting, theme } }));
  }

  // The same order as the site's toggle: system, then light, then dark.
  function cycleTheme() {
    const next = { system: 'light', light: 'dark', dark: 'system' }[stored()];
    try {
      window.localStorage.setItem(KEY, next);
    } catch (_) {
      // Storage is blocked (private mode): the change lasts for this page only.
    }
    applyTheme(next);
    return next;
  }

  // Runs while the template script executes in <head>, so the page never
  // shows the wrong theme first.
  function initTheme() {
    if (typeof document === 'undefined') return;
    applyTheme();
    if (media) {
      const follow = () => {
        if (stored() === 'system') applyTheme('system');
      };
      if (media.addEventListener) media.addEventListener('change', follow);
      else if (media.addListener) media.addListener(follow);
    }
    // Another tab (the blog, say) changed the theme.
    window.addEventListener('storage', event => {
      if (event.key === KEY) applyTheme();
    });
  }

  // Copyright 2018 The Distill Template Authors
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

  // const marginSmall = 16;
  // const marginLarge = 3 * marginSmall;
  // const margin = marginSmall + marginLarge;
  // const gutter = marginSmall;
  // const outsetAmount = margin / 2;
  // const numCols = 4;
  // const numGutters = numCols - 1;
  // const columnWidth = (768 - 2 * marginLarge - numGutters * gutter) / numCols;
  //
  // const screenwidth = 768;
  // const pageWidth = screenwidth - 2 * marginLarge;
  // const bodyWidth = pageWidth - columnWidth - gutter;

  function body(selector) {
    return `${selector} {
      grid-column: left / text;
    }
  `;
  }

  // Copyright 2018 The Distill Template Authors

  const T$1 = Template('d-abstract', `
<style>
  :host {
    font-size: 1.2rem;
    line-height: 1.6;
    color: var(--plx-ink-1);
    -webkit-font-smoothing: antialiased;
  }

  ::slotted(p) {
    margin-top: 0;
    margin-bottom: 1em;
    grid-column: text-start / middle-end;
  }
  ${body('d-abstract')}
</style>

<slot></slot>
`);

  class Abstract extends T$1(HTMLElement) {

  }

  // Copyright 2018 The Distill Template Authors

  const T$2 = Template('d-appendix', `
<style>

d-appendix {
  contain: layout style;
  font-family: var(--plx-font-text);
  font-size: 15px;
  line-height: 1.6;
  margin-top: 64px;
  margin-bottom: 0;
  border-top: 1px solid var(--plx-rule-soft);
  color: var(--plx-ink-2);
  padding-top: 56px;
  padding-bottom: 72px;
}

d-appendix h3 {
  grid-column: text;
  font-family: var(--plx-font-display);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.015em;
  margin-top: 2rem;
  margin-bottom: 0;
  color: var(--plx-ink);
}

d-appendix h3 + * {
  margin-top: 0.6rem;
}

/* On wide screens headings sit in the left margin, level with their text. */
@media (min-width: 1000px) {
  d-appendix h3 {
    grid-column: page-start / text-start;
    margin-top: 1.75rem;
  }

  d-appendix h3 + * {
    margin-top: 1.75rem;
  }
}

/* Numbers start on the text edge, like the rest of the appendix, and the
   item text hangs at a fixed indent after them. */
d-appendix ol {
  list-style: none;
  counter-reset: plx-item;
  padding: 0;
  margin-left: 0;
}

d-appendix ol > li {
  counter-increment: plx-item;
  position: relative;
  padding-left: 2em;
}

d-appendix ol > li::before {
  content: counter(plx-item) ".";
  position: absolute;
  left: 0;
  color: var(--plx-ink-2);
  font-variant-numeric: tabular-nums;
}

d-appendix li {
  margin-bottom: 1em;
}

/* Gold links, underlined only while pointed at, as in the article. */
d-appendix a {
  color: var(--plx-gold-ink);
  text-decoration: none;
  border-bottom: 1px solid transparent;
  transition: color 0.15s, border-color 0.15s;
}

d-appendix a:hover {
  color: var(--plx-ink);
  border-bottom-color: var(--plx-ink);
}

d-appendix > * {
  grid-column: text;
}

d-appendix > d-footnote-list,
d-appendix > d-citation-list,
d-appendix > distill-appendix {
  grid-column: screen;
}

</style>

`, false);

  class Appendix extends T$2(HTMLElement) {

  }

  // Copyright 2018 The Distill Template Authors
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

  // import { Template } from '../mixins/template';
  // import { Controller } from '../controller';

  const isOnlyWhitespace = /^\s*$/;

  class Article extends HTMLElement {
    static get is() { return 'd-article'; }

    constructor() {
      super();

      new MutationObserver( (mutations) => {
        for (const mutation of mutations) {
          for (const addedNode of mutation.addedNodes) {
            switch (addedNode.nodeName) {
            case '#text': { // usually text nodes are only linebreaks.
              const text = addedNode.nodeValue;
              if (!isOnlyWhitespace.test(text)) {
                console.warn('Use of unwrapped text in distill articles is discouraged as it breaks layout! Please wrap any text in a <span> or <p> tag. We found the following text: ' + text);
                const wrapper = document.createElement('span');
                wrapper.innerHTML = addedNode.nodeValue;
                addedNode.parentNode.insertBefore(wrapper, addedNode);
                addedNode.parentNode.removeChild(addedNode);
              }
            } break;
            }
          }
        }
      }).observe(this, {childList: true});
    }

  }

  var commonjsGlobal = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : {};

  function createCommonjsModule(fn, module) {
  	return module = { exports: {} }, fn(module, module.exports), module.exports;
  }

  var bibtexParse = createCommonjsModule(function (module, exports) {
  /* start bibtexParse 0.0.22 */

  //Original work by Henrik Muehe (c) 2010
  //
  //CommonJS port by Mikola Lysenko 2013
  //
  //Port to Browser lib by ORCID / RCPETERS
  //
  //Issues:
  //no comment handling within strings
  //no string concatenation
  //no variable values yet
  //Grammar implemented here:
  //bibtex -> (string | preamble | comment | entry)*;
  //string -> '@STRING' '{' key_equals_value '}';
  //preamble -> '@PREAMBLE' '{' value '}';
  //comment -> '@COMMENT' '{' value '}';
  //entry -> '@' key '{' key ',' key_value_list '}';
  //key_value_list -> key_equals_value (',' key_equals_value)*;
  //key_equals_value -> key '=' value;
  //value -> value_quotes | value_braces | key;
  //value_quotes -> '"' .*? '"'; // not quite
  //value_braces -> '{' .*? '"'; // not quite
  (function(exports) {

      function BibtexParser() {
          
          this.months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
          this.notKey = [',','{','}',' ','='];
          this.pos = 0;
          this.input = "";
          this.entries = new Array();

          this.currentEntry = "";

          this.setInput = function(t) {
              this.input = t;
          };

          this.getEntries = function() {
              return this.entries;
          };

          this.isWhitespace = function(s) {
              return (s == ' ' || s == '\r' || s == '\t' || s == '\n');
          };

          this.match = function(s, canCommentOut) {
              if (canCommentOut == undefined || canCommentOut == null)
                  canCommentOut = true;
              this.skipWhitespace(canCommentOut);
              if (this.input.substring(this.pos, this.pos + s.length) == s) {
                  this.pos += s.length;
              } else {
                  throw "Token mismatch, expected " + s + ", found "
                          + this.input.substring(this.pos);
              }            this.skipWhitespace(canCommentOut);
          };

          this.tryMatch = function(s, canCommentOut) {
              if (canCommentOut == undefined || canCommentOut == null)
                  canCommentOut = true;
              this.skipWhitespace(canCommentOut);
              if (this.input.substring(this.pos, this.pos + s.length) == s) {
                  return true;
              } else {
                  return false;
              }        };

          /* when search for a match all text can be ignored, not just white space */
          this.matchAt = function() {
              while (this.input.length > this.pos && this.input[this.pos] != '@') {
                  this.pos++;
              }
              if (this.input[this.pos] == '@') {
                  return true;
              }            return false;
          };

          this.skipWhitespace = function(canCommentOut) {
              while (this.isWhitespace(this.input[this.pos])) {
                  this.pos++;
              }            if (this.input[this.pos] == "%" && canCommentOut == true) {
                  while (this.input[this.pos] != "\n") {
                      this.pos++;
                  }                this.skipWhitespace(canCommentOut);
              }        };

          this.value_braces = function() {
              var bracecount = 0;
              this.match("{", false);
              var start = this.pos;
              var escaped = false;
              while (true) {
                  if (!escaped) {
                      if (this.input[this.pos] == '}') {
                          if (bracecount > 0) {
                              bracecount--;
                          } else {
                              var end = this.pos;
                              this.match("}", false);
                              return this.input.substring(start, end);
                          }                    } else if (this.input[this.pos] == '{') {
                          bracecount++;
                      } else if (this.pos >= this.input.length - 1) {
                          throw "Unterminated value";
                      }                }                if (this.input[this.pos] == '\\' && escaped == false)
                      escaped = true;
                  else
                      escaped = false;
                  this.pos++;
              }        };

          this.value_comment = function() {
              var str = '';
              var brcktCnt = 0;
              while (!(this.tryMatch("}", false) && brcktCnt == 0)) {
                  str = str + this.input[this.pos];
                  if (this.input[this.pos] == '{')
                      brcktCnt++;
                  if (this.input[this.pos] == '}')
                      brcktCnt--;
                  if (this.pos >= this.input.length - 1) {
                      throw "Unterminated value:" + this.input.substring(start);
                  }                this.pos++;
              }            return str;
          };

          this.value_quotes = function() {
              this.match('"', false);
              var start = this.pos;
              var escaped = false;
              while (true) {
                  if (!escaped) {
                      if (this.input[this.pos] == '"') {
                          var end = this.pos;
                          this.match('"', false);
                          return this.input.substring(start, end);
                      } else if (this.pos >= this.input.length - 1) {
                          throw "Unterminated value:" + this.input.substring(start);
                      }                }
                  if (this.input[this.pos] == '\\' && escaped == false)
                      escaped = true;
                  else
                      escaped = false;
                  this.pos++;
              }        };

          this.single_value = function() {
              var start = this.pos;
              if (this.tryMatch("{")) {
                  return this.value_braces();
              } else if (this.tryMatch('"')) {
                  return this.value_quotes();
              } else {
                  var k = this.key();
                  if (k.match("^[0-9]+$"))
                      return k;
                  else if (this.months.indexOf(k.toLowerCase()) >= 0)
                      return k.toLowerCase();
                  else
                      throw "Value expected:" + this.input.substring(start) + ' for key: ' + k;
              
              }        };

          this.value = function() {
              var values = [];
              values.push(this.single_value());
              while (this.tryMatch("#")) {
                  this.match("#");
                  values.push(this.single_value());
              }            return values.join("");
          };

          this.key = function() {
              var start = this.pos;
              while (true) {
                  if (this.pos >= this.input.length) {
                      throw "Runaway key";
                  }                                // а-яА-Я is Cyrillic
                  //console.log(this.input[this.pos]);
                  if (this.notKey.indexOf(this.input[this.pos]) >= 0) {
                      return this.input.substring(start, this.pos);
                  } else {
                      this.pos++;
                      
                  }            }        };

          this.key_equals_value = function() {
              var key = this.key();
              if (this.tryMatch("=")) {
                  this.match("=");
                  var val = this.value();
                  return [ key, val ];
              } else {
                  throw "... = value expected, equals sign missing:"
                          + this.input.substring(this.pos);
              }        };

          this.key_value_list = function() {
              var kv = this.key_equals_value();
              this.currentEntry['entryTags'] = {};
              this.currentEntry['entryTags'][kv[0]] = kv[1];
              while (this.tryMatch(",")) {
                  this.match(",");
                  // fixes problems with commas at the end of a list
                  if (this.tryMatch("}")) {
                      break;
                  }
                  kv = this.key_equals_value();
                  this.currentEntry['entryTags'][kv[0]] = kv[1];
              }        };

          this.entry_body = function(d) {
              this.currentEntry = {};
              this.currentEntry['citationKey'] = this.key();
              this.currentEntry['entryType'] = d.substring(1);
              this.match(",");
              this.key_value_list();
              this.entries.push(this.currentEntry);
          };

          this.directive = function() {
              this.match("@");
              return "@" + this.key();
          };

          this.preamble = function() {
              this.currentEntry = {};
              this.currentEntry['entryType'] = 'PREAMBLE';
              this.currentEntry['entry'] = this.value_comment();
              this.entries.push(this.currentEntry);
          };

          this.comment = function() {
              this.currentEntry = {};
              this.currentEntry['entryType'] = 'COMMENT';
              this.currentEntry['entry'] = this.value_comment();
              this.entries.push(this.currentEntry);
          };

          this.entry = function(d) {
              this.entry_body(d);
          };

          this.bibtex = function() {
              while (this.matchAt()) {
                  var d = this.directive();
                  this.match("{");
                  if (d == "@STRING") {
                      this.string();
                  } else if (d == "@PREAMBLE") {
                      this.preamble();
                  } else if (d == "@COMMENT") {
                      this.comment();
                  } else {
                      this.entry(d);
                  }
                  this.match("}");
              }        };
      }    
      exports.toJSON = function(bibtex) {
          var b = new BibtexParser();
          b.setInput(bibtex);
          b.bibtex();
          return b.entries;
      };

      /* added during hackathon don't hate on me */
      exports.toBibtex = function(json) {
          var out = '';
          for ( var i in json) {
              out += "@" + json[i].entryType;
              out += '{';
              if (json[i].citationKey)
                  out += json[i].citationKey + ', ';
              if (json[i].entry)
                  out += json[i].entry ;
              if (json[i].entryTags) {
                  var tags = '';
                  for (var jdx in json[i].entryTags) {
                      if (tags.length != 0)
                          tags += ', ';
                      tags += jdx + '= {' + json[i].entryTags[jdx] + '}';
                  }
                  out += tags;
              }
              out += '}\n\n';
          }
          return out;
          
      };

  })( exports);

  /* end bibtexParse */
  });

  // Copyright 2018 The Distill Template Authors

  function normalizeTag(string) {
    return string
      .replace(/[\t\n ]+/g, ' ')
      .replace(/{\\["^`.'acu~Hvs]( )?([a-zA-Z])}/g, (full, x, char) => char)
      .replace(/{\\([a-zA-Z])}/g, (full, char) => char)
      .replace(/[{}]/gi,'');  // Replace curly braces forcing plaintext in latex.
  }

  function parseBibtex(bibtex) {
    const bibliography = new Map();
    const parsedEntries = bibtexParse.toJSON(bibtex);
    for (const entry of parsedEntries) {
      // normalize tags; note entryTags is an object, not Map
      for (const [key, value] of Object.entries(entry.entryTags)) {
        entry.entryTags[key.toLowerCase()] = normalizeTag(value);
      }
      entry.entryTags.type = entry.entryType;
      // add to bibliography
      bibliography.set(entry.citationKey, entry.entryTags);
    }
    return bibliography;
  }

  function serializeFrontmatterToBibtex(frontMatter) {
    const journal = frontMatter.journal && frontMatter.journal.title;
    const fields = [
      ['author', frontMatter.bibtexAuthors],
      ['title', frontMatter.title],
      ['journal', journal || JOURNAL],
      ['year', frontMatter.publishedYear],
      ['note', frontMatter.url],
      ['doi', frontMatter.doi],
    ].filter(([, value]) => value !== undefined && value !== null && value !== '');
    return `@article{${frontMatter.slug},
${fields.map(([key, value]) => `  ${key} = {${value}}`).join(',\n')}
}`;
  }

  // Copyright 2018 The Distill Template Authors

  class Bibliography extends HTMLElement {

    static get is() { return 'd-bibliography'; }

    constructor() {
      super();

      // set up mutation observer
      const options = {childList: true, characterData: true, subtree: true};
      const observer = new MutationObserver( (entries) => {
        for (const entry of entries) {
          if (entry.target.nodeName === 'SCRIPT' || entry.type === 'characterData') {
            this.parseIfPossible();
          }
        }
      });
      observer.observe(this, options);
    }

    connectedCallback() {
      requestAnimationFrame(() => {
        this.parseIfPossible();
      });
    }

    parseIfPossible() {
      const scriptTag = this.querySelector('script');
      if (!scriptTag) return;
      if (scriptTag.type == 'text/bibtex') {
        const newBibtex = scriptTag.textContent;
        if (this.bibtex !== newBibtex) {
          this.bibtex = newBibtex;
          const bibliography = parseBibtex(this.bibtex);
          this.notify(bibliography);
        }
      } else if (scriptTag.type == 'text/json') {
        const bibliography = new Map(JSON.parse(scriptTag.textContent));
        this.notify(bibliography);
      } else {
        console.warn('Unsupported bibliography script tag type: ' + scriptTag.type);
      }
    }

    notify(bibliography) {
      const options = { detail: bibliography, bubbles: true };
      const event = new CustomEvent('onBibliographyChanged', options);
      this.dispatchEvent(event);
    }

    /* observe 'src' attribute */

    static get observedAttributes() {
      return ['src'];
    }

    receivedBibtex(event) {
      const bibliography = parseBibtex(event.target.response);
      this.notify(bibliography);
    }

    attributeChangedCallback(name, oldValue, newValue) {
      var oReq = new XMLHttpRequest();
      oReq.onload = (e) => this.receivedBibtex(e);
      oReq.onerror = () => console.warn(`Could not load Bibtex! (tried ${newValue})`);
      oReq.responseType = 'text';
      oReq.open('GET', newValue, true);
      oReq.send();
    }


  }

  // Copyright 2018 The Distill Template Authors
  // Modifications copyright 2026 Parallax: authors as one block with
  // contribution marks, affiliations and date on the side; British dates; DOI
  // shown only when the article has one.
  // Modifications copyright 2026 Nicholas Kern: one line of author, tags, links
  // (as badges) and date, as on the site's other posts.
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

  const affiliationKey = affiliation => (affiliation.name || '') + '\n' + (affiliation.url || '');

  function listOf(items) {
    if (items.length < 2) return items.join('');
    return items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1];
  }

  function link(text, url) {
    return url ? `<a href="${url}">${text}</a>` : text;
  }

  /*
    Authors run together as one block, each followed by its marks: * for a
    core contributor ("core": true), † for a corresponding author
    ("corresponding": true, with an optional "email"). Affiliations and the
    date sit beside them. When authors have different affiliations, these are
    numbered and each author carries the numbers of their own. An author marked
    "newGroup": true starts a new group, on a line of its own after a small
    space, to set apart core contributors or a last author.
  */
  function bylineTemplate(frontMatter) {
    const authors = frontMatter.authors || [];

    const affiliations = [];
    const numbers = new Map();
    for (const author of authors) {
      for (const affiliation of author.affiliations || []) {
        const key = affiliationKey(affiliation);
        if (!numbers.has(key)) {
          numbers.set(key, affiliations.length + 1);
          affiliations.push(affiliation);
        }
      }
    }
    const signature = author => (author.affiliations || []).map(affiliationKey).join('\n\n');
    const shared = authors.every(author => signature(author) === signature(authors[0]));
    const numbered = affiliations.length > 1 && !shared;

    const marks = author => {
      let text = numbered
        ? (author.affiliations || []).map(affiliation => numbers.get(affiliationKey(affiliation))).join(',')
        : '';
      if (author.core) text += '*';
      if (author.corresponding) text += '†';
      return text ? `<sup>${text}</sup>` : '';
    };

    const groups = [];
    for (const author of authors) {
      if (!groups.length || (author.newGroup && groups[groups.length - 1].length)) groups.push([]);
      groups[groups.length - 1].push(author);
    }
    const names = group => group.map((author, i) => `<span class="author">${
    author.personalURL
      ? `<a class="name" href="${author.personalURL}">${author.name}</a>`
      : `<span class="name">${author.name}</span>`
  }${marks(author)}${i < group.length - 1 ? ',' : ''}</span>`).join(' ');

    const notes = [];
    if (authors.some(author => author.core)) {
      notes.push('<span><sup>*</sup>Core contributor</span>');
    }
    const corresponding = authors.filter(author => author.corresponding);
    if (corresponding.length) {
      const emails = corresponding.filter(author => author.email)
        .map(author => `<a href="mailto:${author.email}">${author.email}</a>`);
      notes.push(`<span><sup>†</sup>${emails.length
      ? 'Correspondence to ' + listOf(emails)
      : (corresponding.length > 1 ? 'Corresponding authors' : 'Corresponding author')}</span>`);
    }

    const tags = frontMatter.tags || [];
    const links = frontMatter.links || [];
    const plural = (n, one, many) => n === 1 ? one : many;

    // One line, as on the site's other posts (_layouts/post.liquid): authors,
    // affiliations, tags, links, date and DOI, spread across the text column.
    return `
  <div class="byline">
    <div class="byline-item byline-authors">
      <h3>${plural(authors.length, 'Author', 'Authors')}</h3>
      ${groups.map(group => `<p>${names(group)}</p>`).join('')}
    </div>
    ${affiliations.length ? `
    <div class="byline-item byline-affiliations">
      <h3>${plural(affiliations.length, 'Affiliation', 'Affiliations')}</h3>
      ${affiliations.map((affiliation, i) => `
      <p>${numbered ? `<sup>${i + 1}</sup>` : ''}${link(affiliation.name, affiliation.url)}</p>`).join('')}
    </div>` : ''}
    ${tags.length ? `
    <div class="byline-item byline-tags">
      <h3>Tags</h3>
      <p class="byline-tag-list">${tags.map(tag => link('#' + tag.name, tag.url)).join('')}</p>
    </div>` : ''}
    ${links.length ? `
    <div class="byline-item byline-links">
      <h3>Links</h3>
      <p class="link-badges">${links.map((item, i) => `<a class="link-badge" href="${item.url}"><span class="link-badge__icon"><i class="${item.icon || 'fa-solid fa-link'}" aria-hidden="true"></i></span><span class="link-badge__text">${item.name || item.url}</span></a>${i % 2 === 1 && i < links.length - 1 ? '<br>' : ''}`).join('')}</p>
    </div>` : ''}
    <div class="byline-item byline-published">
      <h3>Published</h3>
      ${frontMatter.publishedDate ? `
      <p>${frontMatter.publishedDateLong}</p>` : `
      <p><em>Not published yet.</em></p>`}
    </div>
    ${frontMatter.doi ? `
    <div class="byline-item byline-doi">
      <h3>DOI</h3>
      <p><a href="https://doi.org/${frontMatter.doi}">${frontMatter.doi}</a></p>
    </div>` : ''}
    ${notes.length ? `
    <p class="byline-notes">${notes.join(' ')}</p>` : ''}
  </div>
`;
  }

  class Byline extends HTMLElement {

    static get is() { return 'd-byline'; }

    set frontMatter(frontMatter) {
      this.innerHTML = bylineTemplate(frontMatter);
    }

  }

  // Copyright 2018 The Distill Template Authors

  const T$3 = Template(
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

  class Cite extends T$3(HTMLElement) {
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

  // Copyright 2018 The Distill Template Authors

  const styles$1 = `
d-citation-list {
  contain: style;
}

d-citation-list .references {
  grid-column: text;
  font-size: 12.5px;
  line-height: 1.45;
}

d-citation-list .references > li {
  margin-bottom: 0.6em;
}

d-citation-list .references .title {
  font-weight: 600;
  color: var(--plx-ink-1);
}
`;

  function renderCitationList(element, entries, dom=document) {
    if (entries.size > 0) {
      element.style.display = '';
      let list = element.querySelector('.references');
      if (list) {
        list.innerHTML = '';
      } else {
        const stylesTag = dom.createElement('style');
        stylesTag.innerHTML = styles$1;
        element.appendChild(stylesTag);

        const heading = dom.createElement('h3');
        heading.id = 'references';
        heading.textContent = 'References';
        element.appendChild(heading);

        list = dom.createElement('ol');
        list.id = 'references-list';
        list.className = 'references';
        element.appendChild(list);
      }

      for (const [key, entry] of entries) {
        const listItem = dom.createElement('li');
        listItem.id = key;
        listItem.innerHTML = bibliography_cite(entry);
        list.appendChild(listItem);
      }
    } else {
      element.style.display = 'none';
    }
  }

  class CitationList extends HTMLElement {

    static get is() { return 'd-citation-list'; }

    connectedCallback() {
      if (!this.hasAttribute('distill-prerendered')) {
        this.style.display = 'none';
      }
    }

    set citations(citations) {
      renderCitationList(this, citations);
    }

  }

  var prism = createCommonjsModule(function (module) {
  /* **********************************************
       Begin prism-core.js
  ********************************************** */

  var _self = (typeof window !== 'undefined')
  	? window   // if in browser
  	: (
  		(typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope)
  		? self // if in worker
  		: {}   // if in node js
  	);

  /**
   * Prism: Lightweight, robust, elegant syntax highlighting
   * MIT license http://www.opensource.org/licenses/mit-license.php/
   * @author Lea Verou http://lea.verou.me
   */

  var Prism = (function (_self){

  // Private helper vars
  var lang = /\blang(?:uage)?-([\w-]+)\b/i;
  var uniqueId = 0;


  var _ = {
  	manual: _self.Prism && _self.Prism.manual,
  	disableWorkerMessageHandler: _self.Prism && _self.Prism.disableWorkerMessageHandler,
  	util: {
  		encode: function encode(tokens) {
  			if (tokens instanceof Token) {
  				return new Token(tokens.type, encode(tokens.content), tokens.alias);
  			} else if (Array.isArray(tokens)) {
  				return tokens.map(encode);
  			} else {
  				return tokens.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\u00a0/g, ' ');
  			}
  		},

  		type: function (o) {
  			return Object.prototype.toString.call(o).slice(8, -1);
  		},

  		objId: function (obj) {
  			if (!obj['__id']) {
  				Object.defineProperty(obj, '__id', { value: ++uniqueId });
  			}
  			return obj['__id'];
  		},

  		// Deep clone a language definition (e.g. to extend it)
  		clone: function deepClone(o, visited) {
  			var clone, id, type = _.util.type(o);
  			visited = visited || {};

  			switch (type) {
  				case 'Object':
  					id = _.util.objId(o);
  					if (visited[id]) {
  						return visited[id];
  					}
  					clone = {};
  					visited[id] = clone;

  					for (var key in o) {
  						if (o.hasOwnProperty(key)) {
  							clone[key] = deepClone(o[key], visited);
  						}
  					}

  					return clone;

  				case 'Array':
  					id = _.util.objId(o);
  					if (visited[id]) {
  						return visited[id];
  					}
  					clone = [];
  					visited[id] = clone;

  					o.forEach(function (v, i) {
  						clone[i] = deepClone(v, visited);
  					});

  					return clone;

  				default:
  					return o;
  			}
  		},

  		/**
  		 * Returns the Prism language of the given element set by a `language-xxxx` or `lang-xxxx` class.
  		 *
  		 * If no language is set for the element or the element is `null` or `undefined`, `none` will be returned.
  		 *
  		 * @param {Element} element
  		 * @returns {string}
  		 */
  		getLanguage: function (element) {
  			while (element && !lang.test(element.className)) {
  				element = element.parentElement;
  			}
  			if (element) {
  				return (element.className.match(lang) || [, 'none'])[1].toLowerCase();
  			}
  			return 'none';
  		},

  		/**
  		 * Returns the script element that is currently executing.
  		 *
  		 * This does __not__ work for line script element.
  		 *
  		 * @returns {HTMLScriptElement | null}
  		 */
  		currentScript: function () {
  			if (typeof document === 'undefined') {
  				return null;
  			}
  			if ('currentScript' in document) {
  				return document.currentScript;
  			}

  			// IE11 workaround
  			// we'll get the src of the current script by parsing IE11's error stack trace
  			// this will not work for inline scripts

  			try {
  				throw new Error();
  			} catch (err) {
  				// Get file src url from stack. Specifically works with the format of stack traces in IE.
  				// A stack will look like this:
  				//
  				// Error
  				//    at _.util.currentScript (http://localhost/components/prism-core.js:119:5)
  				//    at Global code (http://localhost/components/prism-core.js:606:1)

  				var src = (/at [^(\r\n]*\((.*):.+:.+\)$/i.exec(err.stack) || [])[1];
  				if (src) {
  					var scripts = document.getElementsByTagName('script');
  					for (var i in scripts) {
  						if (scripts[i].src == src) {
  							return scripts[i];
  						}
  					}
  				}
  				return null;
  			}
  		}
  	},

  	languages: {
  		extend: function (id, redef) {
  			var lang = _.util.clone(_.languages[id]);

  			for (var key in redef) {
  				lang[key] = redef[key];
  			}

  			return lang;
  		},

  		/**
  		 * Insert a token before another token in a language literal
  		 * As this needs to recreate the object (we cannot actually insert before keys in object literals),
  		 * we cannot just provide an object, we need an object and a key.
  		 * @param inside The key (or language id) of the parent
  		 * @param before The key to insert before.
  		 * @param insert Object with the key/value pairs to insert
  		 * @param root The object that contains `inside`. If equal to Prism.languages, it can be omitted.
  		 */
  		insertBefore: function (inside, before, insert, root) {
  			root = root || _.languages;
  			var grammar = root[inside];
  			var ret = {};

  			for (var token in grammar) {
  				if (grammar.hasOwnProperty(token)) {

  					if (token == before) {
  						for (var newToken in insert) {
  							if (insert.hasOwnProperty(newToken)) {
  								ret[newToken] = insert[newToken];
  							}
  						}
  					}

  					// Do not insert token which also occur in insert. See #1525
  					if (!insert.hasOwnProperty(token)) {
  						ret[token] = grammar[token];
  					}
  				}
  			}

  			var old = root[inside];
  			root[inside] = ret;

  			// Update references in other language definitions
  			_.languages.DFS(_.languages, function(key, value) {
  				if (value === old && key != inside) {
  					this[key] = ret;
  				}
  			});

  			return ret;
  		},

  		// Traverse a language definition with Depth First Search
  		DFS: function DFS(o, callback, type, visited) {
  			visited = visited || {};

  			var objId = _.util.objId;

  			for (var i in o) {
  				if (o.hasOwnProperty(i)) {
  					callback.call(o, i, o[i], type || i);

  					var property = o[i],
  					    propertyType = _.util.type(property);

  					if (propertyType === 'Object' && !visited[objId(property)]) {
  						visited[objId(property)] = true;
  						DFS(property, callback, null, visited);
  					}
  					else if (propertyType === 'Array' && !visited[objId(property)]) {
  						visited[objId(property)] = true;
  						DFS(property, callback, i, visited);
  					}
  				}
  			}
  		}
  	},
  	plugins: {},

  	highlightAll: function(async, callback) {
  		_.highlightAllUnder(document, async, callback);
  	},

  	highlightAllUnder: function(container, async, callback) {
  		var env = {
  			callback: callback,
  			container: container,
  			selector: 'code[class*="language-"], [class*="language-"] code, code[class*="lang-"], [class*="lang-"] code'
  		};

  		_.hooks.run('before-highlightall', env);

  		env.elements = Array.prototype.slice.apply(env.container.querySelectorAll(env.selector));

  		_.hooks.run('before-all-elements-highlight', env);

  		for (var i = 0, element; element = env.elements[i++];) {
  			_.highlightElement(element, async === true, env.callback);
  		}
  	},

  	highlightElement: function(element, async, callback) {
  		// Find language
  		var language = _.util.getLanguage(element);
  		var grammar = _.languages[language];

  		// Set language on the element, if not present
  		element.className = element.className.replace(lang, '').replace(/\s+/g, ' ') + ' language-' + language;

  		// Set language on the parent, for styling
  		var parent = element.parentNode;
  		if (parent && parent.nodeName.toLowerCase() === 'pre') {
  			parent.className = parent.className.replace(lang, '').replace(/\s+/g, ' ') + ' language-' + language;
  		}

  		var code = element.textContent;

  		var env = {
  			element: element,
  			language: language,
  			grammar: grammar,
  			code: code
  		};

  		function insertHighlightedCode(highlightedCode) {
  			env.highlightedCode = highlightedCode;

  			_.hooks.run('before-insert', env);

  			env.element.innerHTML = env.highlightedCode;

  			_.hooks.run('after-highlight', env);
  			_.hooks.run('complete', env);
  			callback && callback.call(env.element);
  		}

  		_.hooks.run('before-sanity-check', env);

  		if (!env.code) {
  			_.hooks.run('complete', env);
  			callback && callback.call(env.element);
  			return;
  		}

  		_.hooks.run('before-highlight', env);

  		if (!env.grammar) {
  			insertHighlightedCode(_.util.encode(env.code));
  			return;
  		}

  		if (async && _self.Worker) {
  			var worker = new Worker(_.filename);

  			worker.onmessage = function(evt) {
  				insertHighlightedCode(evt.data);
  			};

  			worker.postMessage(JSON.stringify({
  				language: env.language,
  				code: env.code,
  				immediateClose: true
  			}));
  		}
  		else {
  			insertHighlightedCode(_.highlight(env.code, env.grammar, env.language));
  		}
  	},

  	highlight: function (text, grammar, language) {
  		var env = {
  			code: text,
  			grammar: grammar,
  			language: language
  		};
  		_.hooks.run('before-tokenize', env);
  		env.tokens = _.tokenize(env.code, env.grammar);
  		_.hooks.run('after-tokenize', env);
  		return Token.stringify(_.util.encode(env.tokens), env.language);
  	},

  	tokenize: function(text, grammar) {
  		var rest = grammar.rest;
  		if (rest) {
  			for (var token in rest) {
  				grammar[token] = rest[token];
  			}

  			delete grammar.rest;
  		}

  		var tokenList = new LinkedList();
  		addAfter(tokenList, tokenList.head, text);

  		matchGrammar(text, tokenList, grammar, tokenList.head, 0);

  		return toArray(tokenList);
  	},

  	hooks: {
  		all: {},

  		add: function (name, callback) {
  			var hooks = _.hooks.all;

  			hooks[name] = hooks[name] || [];

  			hooks[name].push(callback);
  		},

  		run: function (name, env) {
  			var callbacks = _.hooks.all[name];

  			if (!callbacks || !callbacks.length) {
  				return;
  			}

  			for (var i=0, callback; callback = callbacks[i++];) {
  				callback(env);
  			}
  		}
  	},

  	Token: Token
  };

  _self.Prism = _;

  function Token(type, content, alias, matchedStr, greedy) {
  	this.type = type;
  	this.content = content;
  	this.alias = alias;
  	// Copy of the full string this token was created from
  	this.length = (matchedStr || '').length|0;
  	this.greedy = !!greedy;
  }

  Token.stringify = function stringify(o, language) {
  	if (typeof o == 'string') {
  		return o;
  	}
  	if (Array.isArray(o)) {
  		var s = '';
  		o.forEach(function (e) {
  			s += stringify(e, language);
  		});
  		return s;
  	}

  	var env = {
  		type: o.type,
  		content: stringify(o.content, language),
  		tag: 'span',
  		classes: ['token', o.type],
  		attributes: {},
  		language: language
  	};

  	var aliases = o.alias;
  	if (aliases) {
  		if (Array.isArray(aliases)) {
  			Array.prototype.push.apply(env.classes, aliases);
  		} else {
  			env.classes.push(aliases);
  		}
  	}

  	_.hooks.run('wrap', env);

  	var attributes = '';
  	for (var name in env.attributes) {
  		attributes += ' ' + name + '="' + (env.attributes[name] || '').replace(/"/g, '&quot;') + '"';
  	}

  	return '<' + env.tag + ' class="' + env.classes.join(' ') + '"' + attributes + '>' + env.content + '</' + env.tag + '>';
  };

  /**
   * @param {string} text
   * @param {LinkedList<string | Token>} tokenList
   * @param {any} grammar
   * @param {LinkedListNode<string | Token>} startNode
   * @param {number} startPos
   * @param {boolean} [oneshot=false]
   * @param {string} [target]
   */
  function matchGrammar(text, tokenList, grammar, startNode, startPos, oneshot, target) {
  	for (var token in grammar) {
  		if (!grammar.hasOwnProperty(token) || !grammar[token]) {
  			continue;
  		}

  		var patterns = grammar[token];
  		patterns = Array.isArray(patterns) ? patterns : [patterns];

  		for (var j = 0; j < patterns.length; ++j) {
  			if (target && target == token + ',' + j) {
  				return;
  			}

  			var pattern = patterns[j],
  				inside = pattern.inside,
  				lookbehind = !!pattern.lookbehind,
  				greedy = !!pattern.greedy,
  				lookbehindLength = 0,
  				alias = pattern.alias;

  			if (greedy && !pattern.pattern.global) {
  				// Without the global flag, lastIndex won't work
  				var flags = pattern.pattern.toString().match(/[imsuy]*$/)[0];
  				pattern.pattern = RegExp(pattern.pattern.source, flags + 'g');
  			}

  			pattern = pattern.pattern || pattern;

  			for ( // iterate the token list and keep track of the current token/string position
  				var currentNode = startNode.next, pos = startPos;
  				currentNode !== tokenList.tail;
  				pos += currentNode.value.length, currentNode = currentNode.next
  			) {

  				var str = currentNode.value;

  				if (tokenList.length > text.length) {
  					// Something went terribly wrong, ABORT, ABORT!
  					return;
  				}

  				if (str instanceof Token) {
  					continue;
  				}

  				var removeCount = 1; // this is the to parameter of removeBetween

  				if (greedy && currentNode != tokenList.tail.prev) {
  					pattern.lastIndex = pos;
  					var match = pattern.exec(text);
  					if (!match) {
  						break;
  					}

  					var from = match.index + (lookbehind && match[1] ? match[1].length : 0);
  					var to = match.index + match[0].length;
  					var p = pos;

  					// find the node that contains the match
  					p += currentNode.value.length;
  					while (from >= p) {
  						currentNode = currentNode.next;
  						p += currentNode.value.length;
  					}
  					// adjust pos (and p)
  					p -= currentNode.value.length;
  					pos = p;

  					// the current node is a Token, then the match starts inside another Token, which is invalid
  					if (currentNode.value instanceof Token) {
  						continue;
  					}

  					// find the last node which is affected by this match
  					for (
  						var k = currentNode;
  						k !== tokenList.tail && (p < to || (typeof k.value === 'string' && !k.prev.value.greedy));
  						k = k.next
  					) {
  						removeCount++;
  						p += k.value.length;
  					}
  					removeCount--;

  					// replace with the new match
  					str = text.slice(pos, p);
  					match.index -= pos;
  				} else {
  					pattern.lastIndex = 0;

  					var match = pattern.exec(str);
  				}

  				if (!match) {
  					if (oneshot) {
  						break;
  					}

  					continue;
  				}

  				if (lookbehind) {
  					lookbehindLength = match[1] ? match[1].length : 0;
  				}

  				var from = match.index + lookbehindLength,
  					match = match[0].slice(lookbehindLength),
  					to = from + match.length,
  					before = str.slice(0, from),
  					after = str.slice(to);

  				var removeFrom = currentNode.prev;

  				if (before) {
  					removeFrom = addAfter(tokenList, removeFrom, before);
  					pos += before.length;
  				}

  				removeRange(tokenList, removeFrom, removeCount);

  				var wrapped = new Token(token, inside ? _.tokenize(match, inside) : match, alias, match, greedy);
  				currentNode = addAfter(tokenList, removeFrom, wrapped);

  				if (after) {
  					addAfter(tokenList, currentNode, after);
  				}


  				if (removeCount > 1)
  					matchGrammar(text, tokenList, grammar, currentNode.prev, pos, true, token + ',' + j);

  				if (oneshot)
  					break;
  			}
  		}
  	}
  }

  /**
   * @typedef LinkedListNode
   * @property {T} value
   * @property {LinkedListNode<T> | null} prev The previous node.
   * @property {LinkedListNode<T> | null} next The next node.
   * @template T
   */

  /**
   * @template T
   */
  function LinkedList() {
  	/** @type {LinkedListNode<T>} */
  	var head = { value: null, prev: null, next: null };
  	/** @type {LinkedListNode<T>} */
  	var tail = { value: null, prev: head, next: null };
  	head.next = tail;

  	/** @type {LinkedListNode<T>} */
  	this.head = head;
  	/** @type {LinkedListNode<T>} */
  	this.tail = tail;
  	this.length = 0;
  }

  /**
   * Adds a new node with the given value to the list.
   * @param {LinkedList<T>} list
   * @param {LinkedListNode<T>} node
   * @param {T} value
   * @returns {LinkedListNode<T>} The added node.
   * @template T
   */
  function addAfter(list, node, value) {
  	// assumes that node != list.tail && values.length >= 0
  	var next = node.next;

  	var newNode = { value: value, prev: node, next: next };
  	node.next = newNode;
  	next.prev = newNode;
  	list.length++;

  	return newNode;
  }
  /**
   * Removes `count` nodes after the given node. The given node will not be removed.
   * @param {LinkedList<T>} list
   * @param {LinkedListNode<T>} node
   * @param {number} count
   * @template T
   */
  function removeRange(list, node, count) {
  	var next = node.next;
  	for (var i = 0; i < count && next !== list.tail; i++) {
  		next = next.next;
  	}
  	node.next = next;
  	next.prev = node;
  	list.length -= i;
  }
  /**
   * @param {LinkedList<T>} list
   * @returns {T[]}
   * @template T
   */
  function toArray(list) {
  	var array = [];
  	var node = list.head.next;
  	while (node !== list.tail) {
  		array.push(node.value);
  		node = node.next;
  	}
  	return array;
  }


  if (!_self.document) {
  	if (!_self.addEventListener) {
  		// in Node.js
  		return _;
  	}

  	if (!_.disableWorkerMessageHandler) {
  		// In worker
  		_self.addEventListener('message', function (evt) {
  			var message = JSON.parse(evt.data),
  				lang = message.language,
  				code = message.code,
  				immediateClose = message.immediateClose;

  			_self.postMessage(_.highlight(code, _.languages[lang], lang));
  			if (immediateClose) {
  				_self.close();
  			}
  		}, false);
  	}

  	return _;
  }

  //Get current script and highlight
  var script = _.util.currentScript();

  if (script) {
  	_.filename = script.src;

  	if (script.hasAttribute('data-manual')) {
  		_.manual = true;
  	}
  }

  function highlightAutomaticallyCallback() {
  	if (!_.manual) {
  		_.highlightAll();
  	}
  }

  if (!_.manual) {
  	// If the document state is "loading", then we'll use DOMContentLoaded.
  	// If the document state is "interactive" and the prism.js script is deferred, then we'll also use the
  	// DOMContentLoaded event because there might be some plugins or languages which have also been deferred and they
  	// might take longer one animation frame to execute which can create a race condition where only some plugins have
  	// been loaded when Prism.highlightAll() is executed, depending on how fast resources are loaded.
  	// See https://github.com/PrismJS/prism/issues/2102
  	var readyState = document.readyState;
  	if (readyState === 'loading' || readyState === 'interactive' && script && script.defer) {
  		document.addEventListener('DOMContentLoaded', highlightAutomaticallyCallback);
  	} else {
  		if (window.requestAnimationFrame) {
  			window.requestAnimationFrame(highlightAutomaticallyCallback);
  		} else {
  			window.setTimeout(highlightAutomaticallyCallback, 16);
  		}
  	}
  }

  return _;

  })(_self);

  if ( module.exports) {
  	module.exports = Prism;
  }

  // hack for components to work correctly in node.js
  if (typeof commonjsGlobal !== 'undefined') {
  	commonjsGlobal.Prism = Prism;
  }


  /* **********************************************
       Begin prism-markup.js
  ********************************************** */

  Prism.languages.markup = {
  	'comment': /<!--[\s\S]*?-->/,
  	'prolog': /<\?[\s\S]+?\?>/,
  	'doctype': {
  		pattern: /<!DOCTYPE(?:[^>"'[\]]|"[^"]*"|'[^']*')+(?:\[(?:(?!<!--)[^"'\]]|"[^"]*"|'[^']*'|<!--[\s\S]*?-->)*\]\s*)?>/i,
  		greedy: true
  	},
  	'cdata': /<!\[CDATA\[[\s\S]*?]]>/i,
  	'tag': {
  		pattern: /<\/?(?!\d)[^\s>\/=$<%]+(?:\s(?:\s*[^\s>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+(?=[\s>]))|(?=[\s/>])))+)?\s*\/?>/i,
  		greedy: true,
  		inside: {
  			'tag': {
  				pattern: /^<\/?[^\s>\/]+/i,
  				inside: {
  					'punctuation': /^<\/?/,
  					'namespace': /^[^\s>\/:]+:/
  				}
  			},
  			'attr-value': {
  				pattern: /=\s*(?:"[^"]*"|'[^']*'|[^\s'">=]+)/i,
  				inside: {
  					'punctuation': [
  						/^=/,
  						{
  							pattern: /^(\s*)["']|["']$/,
  							lookbehind: true
  						}
  					]
  				}
  			},
  			'punctuation': /\/?>/,
  			'attr-name': {
  				pattern: /[^\s>\/]+/,
  				inside: {
  					'namespace': /^[^\s>\/:]+:/
  				}
  			}

  		}
  	},
  	'entity': /&#?[\da-z]{1,8};/i
  };

  Prism.languages.markup['tag'].inside['attr-value'].inside['entity'] =
  	Prism.languages.markup['entity'];

  // Plugin to make entity title show the real entity, idea by Roman Komarov
  Prism.hooks.add('wrap', function(env) {

  	if (env.type === 'entity') {
  		env.attributes['title'] = env.content.replace(/&amp;/, '&');
  	}
  });

  Object.defineProperty(Prism.languages.markup.tag, 'addInlined', {
  	/**
  	 * Adds an inlined language to markup.
  	 *
  	 * An example of an inlined language is CSS with `<style>` tags.
  	 *
  	 * @param {string} tagName The name of the tag that contains the inlined language. This name will be treated as
  	 * case insensitive.
  	 * @param {string} lang The language key.
  	 * @example
  	 * addInlined('style', 'css');
  	 */
  	value: function addInlined(tagName, lang) {
  		var includedCdataInside = {};
  		includedCdataInside['language-' + lang] = {
  			pattern: /(^<!\[CDATA\[)[\s\S]+?(?=\]\]>$)/i,
  			lookbehind: true,
  			inside: Prism.languages[lang]
  		};
  		includedCdataInside['cdata'] = /^<!\[CDATA\[|\]\]>$/i;

  		var inside = {
  			'included-cdata': {
  				pattern: /<!\[CDATA\[[\s\S]*?\]\]>/i,
  				inside: includedCdataInside
  			}
  		};
  		inside['language-' + lang] = {
  			pattern: /[\s\S]+/,
  			inside: Prism.languages[lang]
  		};

  		var def = {};
  		def[tagName] = {
  			pattern: RegExp(/(<__[\s\S]*?>)(?:<!\[CDATA\[[\s\S]*?\]\]>\s*|[\s\S])*?(?=<\/__>)/.source.replace(/__/g, function () { return tagName; }), 'i'),
  			lookbehind: true,
  			greedy: true,
  			inside: inside
  		};

  		Prism.languages.insertBefore('markup', 'cdata', def);
  	}
  });

  Prism.languages.xml = Prism.languages.extend('markup', {});
  Prism.languages.html = Prism.languages.markup;
  Prism.languages.mathml = Prism.languages.markup;
  Prism.languages.svg = Prism.languages.markup;


  /* **********************************************
       Begin prism-css.js
  ********************************************** */

  (function (Prism) {

  	var string = /("|')(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/;

  	Prism.languages.css = {
  		'comment': /\/\*[\s\S]*?\*\//,
  		'atrule': {
  			pattern: /@[\w-]+[\s\S]*?(?:;|(?=\s*\{))/,
  			inside: {
  				'rule': /^@[\w-]+/,
  				'selector-function-argument': {
  					pattern: /(\bselector\s*\((?!\s*\))\s*)(?:[^()]|\((?:[^()]|\([^()]*\))*\))+?(?=\s*\))/,
  					lookbehind: true,
  					alias: 'selector'
  				}
  				// See rest below
  			}
  		},
  		'url': {
  			pattern: RegExp('url\\((?:' + string.source + '|[^\n\r()]*)\\)', 'i'),
  			greedy: true,
  			inside: {
  				'function': /^url/i,
  				'punctuation': /^\(|\)$/
  			}
  		},
  		'selector': RegExp('[^{}\\s](?:[^{};"\']|' + string.source + ')*?(?=\\s*\\{)'),
  		'string': {
  			pattern: string,
  			greedy: true
  		},
  		'property': /[-_a-z\xA0-\uFFFF][-\w\xA0-\uFFFF]*(?=\s*:)/i,
  		'important': /!important\b/i,
  		'function': /[-a-z0-9]+(?=\()/i,
  		'punctuation': /[(){};:,]/
  	};

  	Prism.languages.css['atrule'].inside.rest = Prism.languages.css;

  	var markup = Prism.languages.markup;
  	if (markup) {
  		markup.tag.addInlined('style', 'css');

  		Prism.languages.insertBefore('inside', 'attr-value', {
  			'style-attr': {
  				pattern: /\s*style=("|')(?:\\[\s\S]|(?!\1)[^\\])*\1/i,
  				inside: {
  					'attr-name': {
  						pattern: /^\s*style/i,
  						inside: markup.tag.inside
  					},
  					'punctuation': /^\s*=\s*['"]|['"]\s*$/,
  					'attr-value': {
  						pattern: /.+/i,
  						inside: Prism.languages.css
  					}
  				},
  				alias: 'language-css'
  			}
  		}, markup.tag);
  	}

  }(Prism));


  /* **********************************************
       Begin prism-clike.js
  ********************************************** */

  Prism.languages.clike = {
  	'comment': [
  		{
  			pattern: /(^|[^\\])\/\*[\s\S]*?(?:\*\/|$)/,
  			lookbehind: true
  		},
  		{
  			pattern: /(^|[^\\:])\/\/.*/,
  			lookbehind: true,
  			greedy: true
  		}
  	],
  	'string': {
  		pattern: /(["'])(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/,
  		greedy: true
  	},
  	'class-name': {
  		pattern: /(\b(?:class|interface|extends|implements|trait|instanceof|new)\s+|\bcatch\s+\()[\w.\\]+/i,
  		lookbehind: true,
  		inside: {
  			'punctuation': /[.\\]/
  		}
  	},
  	'keyword': /\b(?:if|else|while|do|for|return|in|instanceof|function|new|try|throw|catch|finally|null|break|continue)\b/,
  	'boolean': /\b(?:true|false)\b/,
  	'function': /\w+(?=\()/,
  	'number': /\b0x[\da-f]+\b|(?:\b\d+\.?\d*|\B\.\d+)(?:e[+-]?\d+)?/i,
  	'operator': /[<>]=?|[!=]=?=?|--?|\+\+?|&&?|\|\|?|[?*/~^%]/,
  	'punctuation': /[{}[\];(),.:]/
  };


  /* **********************************************
       Begin prism-javascript.js
  ********************************************** */

  Prism.languages.javascript = Prism.languages.extend('clike', {
  	'class-name': [
  		Prism.languages.clike['class-name'],
  		{
  			pattern: /(^|[^$\w\xA0-\uFFFF])[_$A-Z\xA0-\uFFFF][$\w\xA0-\uFFFF]*(?=\.(?:prototype|constructor))/,
  			lookbehind: true
  		}
  	],
  	'keyword': [
  		{
  			pattern: /((?:^|})\s*)(?:catch|finally)\b/,
  			lookbehind: true
  		},
  		{
  			pattern: /(^|[^.]|\.\.\.\s*)\b(?:as|async(?=\s*(?:function\b|\(|[$\w\xA0-\uFFFF]|$))|await|break|case|class|const|continue|debugger|default|delete|do|else|enum|export|extends|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)\b/,
  			lookbehind: true
  		},
  	],
  	'number': /\b(?:(?:0[xX](?:[\dA-Fa-f](?:_[\dA-Fa-f])?)+|0[bB](?:[01](?:_[01])?)+|0[oO](?:[0-7](?:_[0-7])?)+)n?|(?:\d(?:_\d)?)+n|NaN|Infinity)\b|(?:\b(?:\d(?:_\d)?)+\.?(?:\d(?:_\d)?)*|\B\.(?:\d(?:_\d)?)+)(?:[Ee][+-]?(?:\d(?:_\d)?)+)?/,
  	// Allow for all non-ASCII characters (See http://stackoverflow.com/a/2008444)
  	'function': /#?[_$a-zA-Z\xA0-\uFFFF][$\w\xA0-\uFFFF]*(?=\s*(?:\.\s*(?:apply|bind|call)\s*)?\()/,
  	'operator': /--|\+\+|\*\*=?|=>|&&|\|\||[!=]==|<<=?|>>>?=?|[-+*/%&|^!=<>]=?|\.{3}|\?[.?]?|[~:]/
  });

  Prism.languages.javascript['class-name'][0].pattern = /(\b(?:class|interface|extends|implements|instanceof|new)\s+)[\w.\\]+/;

  Prism.languages.insertBefore('javascript', 'keyword', {
  	'regex': {
  		pattern: /((?:^|[^$\w\xA0-\uFFFF."'\])\s])\s*)\/(?:\[(?:[^\]\\\r\n]|\\.)*]|\\.|[^/\\\[\r\n])+\/[gimyus]{0,6}(?=(?:\s|\/\*[\s\S]*?\*\/)*(?:$|[\r\n,.;:})\]]|\/\/))/,
  		lookbehind: true,
  		greedy: true
  	},
  	// This must be declared before keyword because we use "function" inside the look-forward
  	'function-variable': {
  		pattern: /#?[_$a-zA-Z\xA0-\uFFFF][$\w\xA0-\uFFFF]*(?=\s*[=:]\s*(?:async\s*)?(?:\bfunction\b|(?:\((?:[^()]|\([^()]*\))*\)|[_$a-zA-Z\xA0-\uFFFF][$\w\xA0-\uFFFF]*)\s*=>))/,
  		alias: 'function'
  	},
  	'parameter': [
  		{
  			pattern: /(function(?:\s+[_$A-Za-z\xA0-\uFFFF][$\w\xA0-\uFFFF]*)?\s*\(\s*)(?!\s)(?:[^()]|\([^()]*\))+?(?=\s*\))/,
  			lookbehind: true,
  			inside: Prism.languages.javascript
  		},
  		{
  			pattern: /[_$a-z\xA0-\uFFFF][$\w\xA0-\uFFFF]*(?=\s*=>)/i,
  			inside: Prism.languages.javascript
  		},
  		{
  			pattern: /(\(\s*)(?!\s)(?:[^()]|\([^()]*\))+?(?=\s*\)\s*=>)/,
  			lookbehind: true,
  			inside: Prism.languages.javascript
  		},
  		{
  			pattern: /((?:\b|\s|^)(?!(?:as|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|null|of|package|private|protected|public|return|set|static|super|switch|this|throw|try|typeof|undefined|var|void|while|with|yield)(?![$\w\xA0-\uFFFF]))(?:[_$A-Za-z\xA0-\uFFFF][$\w\xA0-\uFFFF]*\s*)\(\s*)(?!\s)(?:[^()]|\([^()]*\))+?(?=\s*\)\s*\{)/,
  			lookbehind: true,
  			inside: Prism.languages.javascript
  		}
  	],
  	'constant': /\b[A-Z](?:[A-Z_]|\dx?)*\b/
  });

  Prism.languages.insertBefore('javascript', 'string', {
  	'template-string': {
  		pattern: /`(?:\\[\s\S]|\${(?:[^{}]|{(?:[^{}]|{[^}]*})*})+}|(?!\${)[^\\`])*`/,
  		greedy: true,
  		inside: {
  			'template-punctuation': {
  				pattern: /^`|`$/,
  				alias: 'string'
  			},
  			'interpolation': {
  				pattern: /((?:^|[^\\])(?:\\{2})*)\${(?:[^{}]|{(?:[^{}]|{[^}]*})*})+}/,
  				lookbehind: true,
  				inside: {
  					'interpolation-punctuation': {
  						pattern: /^\${|}$/,
  						alias: 'punctuation'
  					},
  					rest: Prism.languages.javascript
  				}
  			},
  			'string': /[\s\S]+/
  		}
  	}
  });

  if (Prism.languages.markup) {
  	Prism.languages.markup.tag.addInlined('script', 'javascript');
  }

  Prism.languages.js = Prism.languages.javascript;


  /* **********************************************
       Begin prism-file-highlight.js
  ********************************************** */

  (function () {
  	if (typeof self === 'undefined' || !self.Prism || !self.document || !document.querySelector) {
  		return;
  	}

  	/**
  	 * @param {Element} [container=document]
  	 */
  	self.Prism.fileHighlight = function(container) {
  		container = container || document;

  		var Extensions = {
  			'js': 'javascript',
  			'py': 'python',
  			'rb': 'ruby',
  			'ps1': 'powershell',
  			'psm1': 'powershell',
  			'sh': 'bash',
  			'bat': 'batch',
  			'h': 'c',
  			'tex': 'latex'
  		};

  		Array.prototype.slice.call(container.querySelectorAll('pre[data-src]')).forEach(function (pre) {
  			// ignore if already loaded
  			if (pre.hasAttribute('data-src-loaded')) {
  				return;
  			}

  			// load current
  			var src = pre.getAttribute('data-src');

  			var language, parent = pre;
  			var lang = /\blang(?:uage)?-([\w-]+)\b/i;
  			while (parent && !lang.test(parent.className)) {
  				parent = parent.parentNode;
  			}

  			if (parent) {
  				language = (pre.className.match(lang) || [, ''])[1];
  			}

  			if (!language) {
  				var extension = (src.match(/\.(\w+)$/) || [, ''])[1];
  				language = Extensions[extension] || extension;
  			}

  			var code = document.createElement('code');
  			code.className = 'language-' + language;

  			pre.textContent = '';

  			code.textContent = 'Loading…';

  			pre.appendChild(code);

  			var xhr = new XMLHttpRequest();

  			xhr.open('GET', src, true);

  			xhr.onreadystatechange = function () {
  				if (xhr.readyState == 4) {

  					if (xhr.status < 400 && xhr.responseText) {
  						code.textContent = xhr.responseText;

  						Prism.highlightElement(code);
  						// mark as loaded
  						pre.setAttribute('data-src-loaded', '');
  					}
  					else if (xhr.status >= 400) {
  						code.textContent = '✖ Error ' + xhr.status + ' while fetching file: ' + xhr.statusText;
  					}
  					else {
  						code.textContent = '✖ Error: File does not exist or is empty';
  					}
  				}
  			};

  			xhr.send(null);
  		});
  	};

  	document.addEventListener('DOMContentLoaded', function () {
  		// execute inside handler, for dropping Event as argument
  		self.Prism.fileHighlight();
  	});

  })();
  });

  Prism.languages.python = {
  	'comment': {
  		pattern: /(^|[^\\])#.*/,
  		lookbehind: true
  	},
  	'string-interpolation': {
  		pattern: /(?:f|rf|fr)(?:("""|''')[\s\S]+?\1|("|')(?:\\.|(?!\2)[^\\\r\n])*\2)/i,
  		greedy: true,
  		inside: {
  			'interpolation': {
  				// "{" <expression> <optional "!s", "!r", or "!a"> <optional ":" format specifier> "}"
  				pattern: /((?:^|[^{])(?:{{)*){(?!{)(?:[^{}]|{(?!{)(?:[^{}]|{(?!{)(?:[^{}])+})+})+}/,
  				lookbehind: true,
  				inside: {
  					'format-spec': {
  						pattern: /(:)[^:(){}]+(?=}$)/,
  						lookbehind: true
  					},
  					'conversion-option': {
  						pattern: /![sra](?=[:}]$)/,
  						alias: 'punctuation'
  					},
  					rest: null
  				}
  			},
  			'string': /[\s\S]+/
  		}
  	},
  	'triple-quoted-string': {
  		pattern: /(?:[rub]|rb|br)?("""|''')[\s\S]+?\1/i,
  		greedy: true,
  		alias: 'string'
  	},
  	'string': {
  		pattern: /(?:[rub]|rb|br)?("|')(?:\\.|(?!\1)[^\\\r\n])*\1/i,
  		greedy: true
  	},
  	'function': {
  		pattern: /((?:^|\s)def[ \t]+)[a-zA-Z_]\w*(?=\s*\()/g,
  		lookbehind: true
  	},
  	'class-name': {
  		pattern: /(\bclass\s+)\w+/i,
  		lookbehind: true
  	},
  	'decorator': {
  		pattern: /(^\s*)@\w+(?:\.\w+)*/im,
  		lookbehind: true,
  		alias: ['annotation', 'punctuation'],
  		inside: {
  			'punctuation': /\./
  		}
  	},
  	'keyword': /\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|exec|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|print|raise|return|try|while|with|yield)\b/,
  	'builtin': /\b(?:__import__|abs|all|any|apply|ascii|basestring|bin|bool|buffer|bytearray|bytes|callable|chr|classmethod|cmp|coerce|compile|complex|delattr|dict|dir|divmod|enumerate|eval|execfile|file|filter|float|format|frozenset|getattr|globals|hasattr|hash|help|hex|id|input|int|intern|isinstance|issubclass|iter|len|list|locals|long|map|max|memoryview|min|next|object|oct|open|ord|pow|property|range|raw_input|reduce|reload|repr|reversed|round|set|setattr|slice|sorted|staticmethod|str|sum|super|tuple|type|unichr|unicode|vars|xrange|zip)\b/,
  	'boolean': /\b(?:True|False|None)\b/,
  	'number': /(?:\b(?=\d)|\B(?=\.))(?:0[bo])?(?:(?:\d|0x[\da-f])[\da-f]*\.?\d*|\.\d+)(?:e[+-]?\d+)?j?\b/i,
  	'operator': /[-+%=]=?|!=|\*\*?=?|\/\/?=?|<[<=>]?|>[=>]?|[&|^~]/,
  	'punctuation': /[{}[\];(),.:]/
  };

  Prism.languages.python['string-interpolation'].inside['interpolation'].inside.rest = Prism.languages.python;

  Prism.languages.py = Prism.languages.python;

  Prism.languages.clike = {
  	'comment': [
  		{
  			pattern: /(^|[^\\])\/\*[\s\S]*?(?:\*\/|$)/,
  			lookbehind: true
  		},
  		{
  			pattern: /(^|[^\\:])\/\/.*/,
  			lookbehind: true,
  			greedy: true
  		}
  	],
  	'string': {
  		pattern: /(["'])(?:\\(?:\r\n|[\s\S])|(?!\1)[^\\\r\n])*\1/,
  		greedy: true
  	},
  	'class-name': {
  		pattern: /(\b(?:class|interface|extends|implements|trait|instanceof|new)\s+|\bcatch\s+\()[\w.\\]+/i,
  		lookbehind: true,
  		inside: {
  			'punctuation': /[.\\]/
  		}
  	},
  	'keyword': /\b(?:if|else|while|do|for|return|in|instanceof|function|new|try|throw|catch|finally|null|break|continue)\b/,
  	'boolean': /\b(?:true|false)\b/,
  	'function': /\w+(?=\()/,
  	'number': /\b0x[\da-f]+\b|(?:\b\d+\.?\d*|\B\.\d+)(?:e[+-]?\d+)?/i,
  	'operator': /[<>]=?|[!=]=?=?|--?|\+\+?|&&?|\|\|?|[?*/~^%]/,
  	'punctuation': /[{}[\];(),.:]/
  };

  Prism.languages.lua = {
  	'comment': /^#!.+|--(?:\[(=*)\[[\s\S]*?\]\1\]|.*)/m,
  	// \z may be used to skip the following space
  	'string': {
  		pattern: /(["'])(?:(?!\1)[^\\\r\n]|\\z(?:\r\n|\s)|\\(?:\r\n|[\s\S]))*\1|\[(=*)\[[\s\S]*?\]\2\]/,
  		greedy: true
  	},
  	'number': /\b0x[a-f\d]+\.?[a-f\d]*(?:p[+-]?\d+)?\b|\b\d+(?:\.\B|\.?\d*(?:e[+-]?\d+)?\b)|\B\.\d+(?:e[+-]?\d+)?\b/i,
  	'keyword': /\b(?:and|break|do|else|elseif|end|false|for|function|goto|if|in|local|nil|not|or|repeat|return|then|true|until|while)\b/,
  	'function': /(?!\d)\w+(?=\s*(?:[({]))/,
  	'operator': [
  		/[-+*%^&|#]|\/\/?|<[<=]?|>[>=]?|[=~]=?/,
  		{
  			// Match ".." but don't break "..."
  			pattern: /(^|[^.])\.\.(?!\.)/,
  			lookbehind: true
  		}
  	],
  	'punctuation': /[\[\](){},;]|\.+|:+/
  };

  (function(Prism) {
  	// $ set | grep '^[A-Z][^[:space:]]*=' | cut -d= -f1 | tr '\n' '|'
  	// + LC_ALL, RANDOM, REPLY, SECONDS.
  	// + make sure PS1..4 are here as they are not always set,
  	// - some useless things.
  	var envVars = '\\b(?:BASH|BASHOPTS|BASH_ALIASES|BASH_ARGC|BASH_ARGV|BASH_CMDS|BASH_COMPLETION_COMPAT_DIR|BASH_LINENO|BASH_REMATCH|BASH_SOURCE|BASH_VERSINFO|BASH_VERSION|COLORTERM|COLUMNS|COMP_WORDBREAKS|DBUS_SESSION_BUS_ADDRESS|DEFAULTS_PATH|DESKTOP_SESSION|DIRSTACK|DISPLAY|EUID|GDMSESSION|GDM_LANG|GNOME_KEYRING_CONTROL|GNOME_KEYRING_PID|GPG_AGENT_INFO|GROUPS|HISTCONTROL|HISTFILE|HISTFILESIZE|HISTSIZE|HOME|HOSTNAME|HOSTTYPE|IFS|INSTANCE|JOB|LANG|LANGUAGE|LC_ADDRESS|LC_ALL|LC_IDENTIFICATION|LC_MEASUREMENT|LC_MONETARY|LC_NAME|LC_NUMERIC|LC_PAPER|LC_TELEPHONE|LC_TIME|LESSCLOSE|LESSOPEN|LINES|LOGNAME|LS_COLORS|MACHTYPE|MAILCHECK|MANDATORY_PATH|NO_AT_BRIDGE|OLDPWD|OPTERR|OPTIND|ORBIT_SOCKETDIR|OSTYPE|PAPERSIZE|PATH|PIPESTATUS|PPID|PS1|PS2|PS3|PS4|PWD|RANDOM|REPLY|SECONDS|SELINUX_INIT|SESSION|SESSIONTYPE|SESSION_MANAGER|SHELL|SHELLOPTS|SHLVL|SSH_AUTH_SOCK|TERM|UID|UPSTART_EVENTS|UPSTART_INSTANCE|UPSTART_JOB|UPSTART_SESSION|USER|WINDOWID|XAUTHORITY|XDG_CONFIG_DIRS|XDG_CURRENT_DESKTOP|XDG_DATA_DIRS|XDG_GREETER_DATA_DIR|XDG_MENU_PREFIX|XDG_RUNTIME_DIR|XDG_SEAT|XDG_SEAT_PATH|XDG_SESSION_DESKTOP|XDG_SESSION_ID|XDG_SESSION_PATH|XDG_SESSION_TYPE|XDG_VTNR|XMODIFIERS)\\b';
  	var insideString = {
  		'environment': {
  			pattern: RegExp("\\$" + envVars),
  			alias: 'constant'
  		},
  		'variable': [
  			// [0]: Arithmetic Environment
  			{
  				pattern: /\$?\(\([\s\S]+?\)\)/,
  				greedy: true,
  				inside: {
  					// If there is a $ sign at the beginning highlight $(( and )) as variable
  					'variable': [
  						{
  							pattern: /(^\$\(\([\s\S]+)\)\)/,
  							lookbehind: true
  						},
  						/^\$\(\(/
  					],
  					'number': /\b0x[\dA-Fa-f]+\b|(?:\b\d+\.?\d*|\B\.\d+)(?:[Ee]-?\d+)?/,
  					// Operators according to https://www.gnu.org/software/bash/manual/bashref.html#Shell-Arithmetic
  					'operator': /--?|-=|\+\+?|\+=|!=?|~|\*\*?|\*=|\/=?|%=?|<<=?|>>=?|<=?|>=?|==?|&&?|&=|\^=?|\|\|?|\|=|\?|:/,
  					// If there is no $ sign at the beginning highlight (( and )) as punctuation
  					'punctuation': /\(\(?|\)\)?|,|;/
  				}
  			},
  			// [1]: Command Substitution
  			{
  				pattern: /\$\((?:\([^)]+\)|[^()])+\)|`[^`]+`/,
  				greedy: true,
  				inside: {
  					'variable': /^\$\(|^`|\)$|`$/
  				}
  			},
  			// [2]: Brace expansion
  			{
  				pattern: /\$\{[^}]+\}/,
  				greedy: true,
  				inside: {
  					'operator': /:[-=?+]?|[!\/]|##?|%%?|\^\^?|,,?/,
  					'punctuation': /[\[\]]/,
  					'environment': {
  						pattern: RegExp("(\\{)" + envVars),
  						lookbehind: true,
  						alias: 'constant'
  					}
  				}
  			},
  			/\$(?:\w+|[#?*!@$])/
  		],
  		// Escape sequences from echo and printf's manuals, and escaped quotes.
  		'entity': /\\(?:[abceEfnrtv\\"]|O?[0-7]{1,3}|x[0-9a-fA-F]{1,2}|u[0-9a-fA-F]{4}|U[0-9a-fA-F]{8})/
  	};

  	Prism.languages.bash = {
  		'shebang': {
  			pattern: /^#!\s*\/.*/,
  			alias: 'important'
  		},
  		'comment': {
  			pattern: /(^|[^"{\\$])#.*/,
  			lookbehind: true
  		},
  		'function-name': [
  			// a) function foo {
  			// b) foo() {
  			// c) function foo() {
  			// but not “foo {”
  			{
  				// a) and c)
  				pattern: /(\bfunction\s+)\w+(?=(?:\s*\(?:\s*\))?\s*\{)/,
  				lookbehind: true,
  				alias: 'function'
  			},
  			{
  				// b)
  				pattern: /\b\w+(?=\s*\(\s*\)\s*\{)/,
  				alias: 'function'
  			}
  		],
  		// Highlight variable names as variables in for and select beginnings.
  		'for-or-select': {
  			pattern: /(\b(?:for|select)\s+)\w+(?=\s+in\s)/,
  			alias: 'variable',
  			lookbehind: true
  		},
  		// Highlight variable names as variables in the left-hand part
  		// of assignments (“=” and “+=”).
  		'assign-left': {
  			pattern: /(^|[\s;|&]|[<>]\()\w+(?=\+?=)/,
  			inside: {
  				'environment': {
  					pattern: RegExp("(^|[\\s;|&]|[<>]\\()" + envVars),
  					lookbehind: true,
  					alias: 'constant'
  				}
  			},
  			alias: 'variable',
  			lookbehind: true
  		},
  		'string': [
  			// Support for Here-documents https://en.wikipedia.org/wiki/Here_document
  			{
  				pattern: /((?:^|[^<])<<-?\s*)(\w+?)\s*(?:\r?\n|\r)[\s\S]*?(?:\r?\n|\r)\2/,
  				lookbehind: true,
  				greedy: true,
  				inside: insideString
  			},
  			// Here-document with quotes around the tag
  			// → No expansion (so no “inside”).
  			{
  				pattern: /((?:^|[^<])<<-?\s*)(["'])(\w+)\2\s*(?:\r?\n|\r)[\s\S]*?(?:\r?\n|\r)\3/,
  				lookbehind: true,
  				greedy: true
  			},
  			// “Normal” string
  			{
  				pattern: /(^|[^\\](?:\\\\)*)(["'])(?:\\[\s\S]|\$\([^)]+\)|`[^`]+`|(?!\2)[^\\])*\2/,
  				lookbehind: true,
  				greedy: true,
  				inside: insideString
  			}
  		],
  		'environment': {
  			pattern: RegExp("\\$?" + envVars),
  			alias: 'constant'
  		},
  		'variable': insideString.variable,
  		'function': {
  			pattern: /(^|[\s;|&]|[<>]\()(?:add|apropos|apt|aptitude|apt-cache|apt-get|aspell|automysqlbackup|awk|basename|bash|bc|bconsole|bg|bzip2|cal|cat|cfdisk|chgrp|chkconfig|chmod|chown|chroot|cksum|clear|cmp|column|comm|cp|cron|crontab|csplit|curl|cut|date|dc|dd|ddrescue|debootstrap|df|diff|diff3|dig|dir|dircolors|dirname|dirs|dmesg|du|egrep|eject|env|ethtool|expand|expect|expr|fdformat|fdisk|fg|fgrep|file|find|fmt|fold|format|free|fsck|ftp|fuser|gawk|git|gparted|grep|groupadd|groupdel|groupmod|groups|grub-mkconfig|gzip|halt|head|hg|history|host|hostname|htop|iconv|id|ifconfig|ifdown|ifup|import|install|ip|jobs|join|kill|killall|less|link|ln|locate|logname|logrotate|look|lpc|lpr|lprint|lprintd|lprintq|lprm|ls|lsof|lynx|make|man|mc|mdadm|mkconfig|mkdir|mke2fs|mkfifo|mkfs|mkisofs|mknod|mkswap|mmv|more|most|mount|mtools|mtr|mutt|mv|nano|nc|netstat|nice|nl|nohup|notify-send|npm|nslookup|op|open|parted|passwd|paste|pathchk|ping|pkill|pnpm|popd|pr|printcap|printenv|ps|pushd|pv|quota|quotacheck|quotactl|ram|rar|rcp|reboot|remsync|rename|renice|rev|rm|rmdir|rpm|rsync|scp|screen|sdiff|sed|sendmail|seq|service|sftp|sh|shellcheck|shuf|shutdown|sleep|slocate|sort|split|ssh|stat|strace|su|sudo|sum|suspend|swapon|sync|tac|tail|tar|tee|time|timeout|top|touch|tr|traceroute|tsort|tty|umount|uname|unexpand|uniq|units|unrar|unshar|unzip|update-grub|uptime|useradd|userdel|usermod|users|uudecode|uuencode|v|vdir|vi|vim|virsh|vmstat|wait|watch|wc|wget|whereis|which|who|whoami|write|xargs|xdg-open|yarn|yes|zenity|zip|zsh|zypper)(?=$|[)\s;|&])/,
  			lookbehind: true
  		},
  		'keyword': {
  			pattern: /(^|[\s;|&]|[<>]\()(?:if|then|else|elif|fi|for|while|in|case|esac|function|select|do|done|until)(?=$|[)\s;|&])/,
  			lookbehind: true
  		},
  		// https://www.gnu.org/software/bash/manual/html_node/Shell-Builtin-Commands.html
  		'builtin': {
  			pattern: /(^|[\s;|&]|[<>]\()(?:\.|:|break|cd|continue|eval|exec|exit|export|getopts|hash|pwd|readonly|return|shift|test|times|trap|umask|unset|alias|bind|builtin|caller|command|declare|echo|enable|help|let|local|logout|mapfile|printf|read|readarray|source|type|typeset|ulimit|unalias|set|shopt)(?=$|[)\s;|&])/,
  			lookbehind: true,
  			// Alias added to make those easier to distinguish from strings.
  			alias: 'class-name'
  		},
  		'boolean': {
  			pattern: /(^|[\s;|&]|[<>]\()(?:true|false)(?=$|[)\s;|&])/,
  			lookbehind: true
  		},
  		'file-descriptor': {
  			pattern: /\B&\d\b/,
  			alias: 'important'
  		},
  		'operator': {
  			// Lots of redirections here, but not just that.
  			pattern: /\d?<>|>\||\+=|==?|!=?|=~|<<[<-]?|[&\d]?>>|\d?[<>]&?|&[>&]?|\|[&|]?|<=?|>=?/,
  			inside: {
  				'file-descriptor': {
  					pattern: /^\d/,
  					alias: 'important'
  				}
  			}
  		},
  		'punctuation': /\$?\(\(?|\)\)?|\.\.|[{}[\];\\]/,
  		'number': {
  			pattern: /(^|\s)(?:[1-9]\d*|0)(?:[.,]\d+)?\b/,
  			lookbehind: true
  		}
  	};

  	/* Patterns in command substitution. */
  	var toBeCopied = [
  		'comment',
  		'function-name',
  		'for-or-select',
  		'assign-left',
  		'string',
  		'environment',
  		'function',
  		'keyword',
  		'builtin',
  		'boolean',
  		'file-descriptor',
  		'operator',
  		'punctuation',
  		'number'
  	];
  	var inside = insideString.variable[1].inside;
  	for(var i = 0; i < toBeCopied.length; i++) {
  		inside[toBeCopied[i]] = Prism.languages.bash[toBeCopied[i]];
  	}

  	Prism.languages.shell = Prism.languages.bash;
  })(Prism);

  Prism.languages.go = Prism.languages.extend('clike', {
  	'keyword': /\b(?:break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go(?:to)?|if|import|interface|map|package|range|return|select|struct|switch|type|var)\b/,
  	'builtin': /\b(?:bool|byte|complex(?:64|128)|error|float(?:32|64)|rune|string|u?int(?:8|16|32|64)?|uintptr|append|cap|close|complex|copy|delete|imag|len|make|new|panic|print(?:ln)?|real|recover)\b/,
  	'boolean': /\b(?:_|iota|nil|true|false)\b/,
  	'operator': /[*\/%^!=]=?|\+[=+]?|-[=-]?|\|[=|]?|&(?:=|&|\^=?)?|>(?:>=?|=)?|<(?:<=?|=|-)?|:=|\.\.\./,
  	'number': /(?:\b0x[a-f\d]+|(?:\b\d+\.?\d*|\B\.\d+)(?:e[-+]?\d+)?)i?/i,
  	'string': {
  		pattern: /(["'`])(?:\\[\s\S]|(?!\1)[^\\])*\1/,
  		greedy: true
  	}
  });
  delete Prism.languages.go['class-name'];

  (function (Prism) {

  	// Allow only one line break
  	var inner = /(?:\\.|[^\\\n\r]|(?:\n|\r\n?)(?!\n|\r\n?))/.source;

  	/**
  	 * This function is intended for the creation of the bold or italic pattern.
  	 *
  	 * This also adds a lookbehind group to the given pattern to ensure that the pattern is not backslash-escaped.
  	 *
  	 * _Note:_ Keep in mind that this adds a capturing group.
  	 *
  	 * @param {string} pattern
  	 * @param {boolean} starAlternative Whether to also add an alternative where all `_`s are replaced with `*`s.
  	 * @returns {RegExp}
  	 */
  	function createInline(pattern, starAlternative) {
  		pattern = pattern.replace(/<inner>/g, function () { return inner; });
  		if (starAlternative) {
  			pattern = pattern + '|' + pattern.replace(/_/g, '\\*');
  		}
  		return RegExp(/((?:^|[^\\])(?:\\{2})*)/.source + '(?:' + pattern + ')');
  	}


  	var tableCell = /(?:\\.|``.+?``|`[^`\r\n]+`|[^\\|\r\n`])+/.source;
  	var tableRow = /\|?__(?:\|__)+\|?(?:(?:\n|\r\n?)|$)/.source.replace(/__/g, function () { return tableCell; });
  	var tableLine = /\|?[ \t]*:?-{3,}:?[ \t]*(?:\|[ \t]*:?-{3,}:?[ \t]*)+\|?(?:\n|\r\n?)/.source;


  	Prism.languages.markdown = Prism.languages.extend('markup', {});
  	Prism.languages.insertBefore('markdown', 'prolog', {
  		'blockquote': {
  			// > ...
  			pattern: /^>(?:[\t ]*>)*/m,
  			alias: 'punctuation'
  		},
  		'table': {
  			pattern: RegExp('^' + tableRow + tableLine + '(?:' + tableRow + ')*', 'm'),
  			inside: {
  				'table-data-rows': {
  					pattern: RegExp('^(' + tableRow + tableLine + ')(?:' + tableRow + ')*$'),
  					lookbehind: true,
  					inside: {
  						'table-data': {
  							pattern: RegExp(tableCell),
  							inside: Prism.languages.markdown
  						},
  						'punctuation': /\|/
  					}
  				},
  				'table-line': {
  					pattern: RegExp('^(' + tableRow + ')' + tableLine + '$'),
  					lookbehind: true,
  					inside: {
  						'punctuation': /\||:?-{3,}:?/
  					}
  				},
  				'table-header-row': {
  					pattern: RegExp('^' + tableRow + '$'),
  					inside: {
  						'table-header': {
  							pattern: RegExp(tableCell),
  							alias: 'important',
  							inside: Prism.languages.markdown
  						},
  						'punctuation': /\|/
  					}
  				}
  			}
  		},
  		'code': [
  			{
  				// Prefixed by 4 spaces or 1 tab and preceded by an empty line
  				pattern: /((?:^|\n)[ \t]*\n|(?:^|\r\n?)[ \t]*\r\n?)(?: {4}|\t).+(?:(?:\n|\r\n?)(?: {4}|\t).+)*/,
  				lookbehind: true,
  				alias: 'keyword'
  			},
  			{
  				// `code`
  				// ``code``
  				pattern: /``.+?``|`[^`\r\n]+`/,
  				alias: 'keyword'
  			},
  			{
  				// ```optional language
  				// code block
  				// ```
  				pattern: /^```[\s\S]*?^```$/m,
  				greedy: true,
  				inside: {
  					'code-block': {
  						pattern: /^(```.*(?:\n|\r\n?))[\s\S]+?(?=(?:\n|\r\n?)^```$)/m,
  						lookbehind: true
  					},
  					'code-language': {
  						pattern: /^(```).+/,
  						lookbehind: true
  					},
  					'punctuation': /```/
  				}
  			}
  		],
  		'title': [
  			{
  				// title 1
  				// =======

  				// title 2
  				// -------
  				pattern: /\S.*(?:\n|\r\n?)(?:==+|--+)(?=[ \t]*$)/m,
  				alias: 'important',
  				inside: {
  					punctuation: /==+$|--+$/
  				}
  			},
  			{
  				// # title 1
  				// ###### title 6
  				pattern: /(^\s*)#+.+/m,
  				lookbehind: true,
  				alias: 'important',
  				inside: {
  					punctuation: /^#+|#+$/
  				}
  			}
  		],
  		'hr': {
  			// ***
  			// ---
  			// * * *
  			// -----------
  			pattern: /(^\s*)([*-])(?:[\t ]*\2){2,}(?=\s*$)/m,
  			lookbehind: true,
  			alias: 'punctuation'
  		},
  		'list': {
  			// * item
  			// + item
  			// - item
  			// 1. item
  			pattern: /(^\s*)(?:[*+-]|\d+\.)(?=[\t ].)/m,
  			lookbehind: true,
  			alias: 'punctuation'
  		},
  		'url-reference': {
  			// [id]: http://example.com "Optional title"
  			// [id]: http://example.com 'Optional title'
  			// [id]: http://example.com (Optional title)
  			// [id]: <http://example.com> "Optional title"
  			pattern: /!?\[[^\]]+\]:[\t ]+(?:\S+|<(?:\\.|[^>\\])+>)(?:[\t ]+(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\((?:\\.|[^)\\])*\)))?/,
  			inside: {
  				'variable': {
  					pattern: /^(!?\[)[^\]]+/,
  					lookbehind: true
  				},
  				'string': /(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\((?:\\.|[^)\\])*\))$/,
  				'punctuation': /^[\[\]!:]|[<>]/
  			},
  			alias: 'url'
  		},
  		'bold': {
  			// **strong**
  			// __strong__

  			// allow one nested instance of italic text using the same delimiter
  			pattern: createInline(/__(?:(?!_)<inner>|_(?:(?!_)<inner>)+_)+__/.source, true),
  			lookbehind: true,
  			greedy: true,
  			inside: {
  				'content': {
  					pattern: /(^..)[\s\S]+(?=..$)/,
  					lookbehind: true,
  					inside: {} // see below
  				},
  				'punctuation': /\*\*|__/
  			}
  		},
  		'italic': {
  			// *em*
  			// _em_

  			// allow one nested instance of bold text using the same delimiter
  			pattern: createInline(/_(?:(?!_)<inner>|__(?:(?!_)<inner>)+__)+_/.source, true),
  			lookbehind: true,
  			greedy: true,
  			inside: {
  				'content': {
  					pattern: /(^.)[\s\S]+(?=.$)/,
  					lookbehind: true,
  					inside: {} // see below
  				},
  				'punctuation': /[*_]/
  			}
  		},
  		'strike': {
  			// ~~strike through~~
  			// ~strike~
  			pattern: createInline(/(~~?)(?:(?!~)<inner>)+?\2/.source, false),
  			lookbehind: true,
  			greedy: true,
  			inside: {
  				'content': {
  					pattern: /(^~~?)[\s\S]+(?=\1$)/,
  					lookbehind: true,
  					inside: {} // see below
  				},
  				'punctuation': /~~?/
  			}
  		},
  		'url': {
  			// [example](http://example.com "Optional title")
  			// [example][id]
  			// [example] [id]
  			pattern: createInline(/!?\[(?:(?!\])<inner>)+\](?:\([^\s)]+(?:[\t ]+"(?:\\.|[^"\\])*")?\)| ?\[(?:(?!\])<inner>)+\])/.source, false),
  			lookbehind: true,
  			greedy: true,
  			inside: {
  				'variable': {
  					pattern: /(\[)[^\]]+(?=\]$)/,
  					lookbehind: true
  				},
  				'content': {
  					pattern: /(^!?\[)[^\]]+(?=\])/,
  					lookbehind: true,
  					inside: {} // see below
  				},
  				'string': {
  					pattern: /"(?:\\.|[^"\\])*"(?=\)$)/
  				}
  			}
  		}
  	});

  	['url', 'bold', 'italic', 'strike'].forEach(function (token) {
  		['url', 'bold', 'italic', 'strike'].forEach(function (inside) {
  			if (token !== inside) {
  				Prism.languages.markdown[token].inside.content.inside[inside] = Prism.languages.markdown[inside];
  			}
  		});
  	});

  	Prism.hooks.add('after-tokenize', function (env) {
  		if (env.language !== 'markdown' && env.language !== 'md') {
  			return;
  		}

  		function walkTokens(tokens) {
  			if (!tokens || typeof tokens === 'string') {
  				return;
  			}

  			for (var i = 0, l = tokens.length; i < l; i++) {
  				var token = tokens[i];

  				if (token.type !== 'code') {
  					walkTokens(token.content);
  					continue;
  				}

  				/*
  				 * Add the correct `language-xxxx` class to this code block. Keep in mind that the `code-language` token
  				 * is optional. But the grammar is defined so that there is only one case we have to handle:
  				 *
  				 * token.content = [
  				 *     <span class="punctuation">```</span>,
  				 *     <span class="code-language">xxxx</span>,
  				 *     '\n', // exactly one new lines (\r or \n or \r\n)
  				 *     <span class="code-block">...</span>,
  				 *     '\n', // exactly one new lines again
  				 *     <span class="punctuation">```</span>
  				 * ];
  				 */

  				var codeLang = token.content[1];
  				var codeBlock = token.content[3];

  				if (codeLang && codeBlock &&
  					codeLang.type === 'code-language' && codeBlock.type === 'code-block' &&
  					typeof codeLang.content === 'string') {

  					// this might be a language that Prism does not support

  					// do some replacements to support C++, C#, and F#
  					var lang = codeLang.content.replace(/\b#/g, 'sharp').replace(/\b\+\+/g, 'pp');
  					// only use the first word
  					lang = (/[a-z][\w-]*/i.exec(lang) || [''])[0].toLowerCase();
  					var alias = 'language-' + lang;

  					// add alias
  					if (!codeBlock.alias) {
  						codeBlock.alias = [alias];
  					} else if (typeof codeBlock.alias === 'string') {
  						codeBlock.alias = [codeBlock.alias, alias];
  					} else {
  						codeBlock.alias.push(alias);
  					}
  				}
  			}
  		}

  		walkTokens(env.tokens);
  	});

  	Prism.hooks.add('wrap', function (env) {
  		if (env.type !== 'code-block') {
  			return;
  		}

  		var codeLang = '';
  		for (var i = 0, l = env.classes.length; i < l; i++) {
  			var cls = env.classes[i];
  			var match = /language-(.+)/.exec(cls);
  			if (match) {
  				codeLang = match[1];
  				break;
  			}
  		}

  		var grammar = Prism.languages[codeLang];

  		if (!grammar) {
  			if (codeLang && codeLang !== 'none' && Prism.plugins.autoloader) {
  				var id = 'md-' + new Date().valueOf() + '-' + Math.floor(Math.random() * 1e16);
  				env.attributes['id'] = id;

  				Prism.plugins.autoloader.loadLanguages(codeLang, function () {
  					var ele = document.getElementById(id);
  					if (ele) {
  						ele.innerHTML = Prism.highlight(ele.textContent, Prism.languages[codeLang], codeLang);
  					}
  				});
  			}
  		} else {
  			// reverse Prism.util.encode
  			var code = env.content.replace(/&lt;/g, '<').replace(/&amp;/g, '&');

  			env.content = Prism.highlight(code, grammar, codeLang);
  		}
  	});

  	Prism.languages.md = Prism.languages.markdown;

  }(Prism));

  Prism.languages.julia= {
  	'comment': {
  		pattern: /(^|[^\\])#.*/,
  		lookbehind: true
  	},
  	'string': /("""|''')[\s\S]+?\1|("|')(?:\\.|(?!\2)[^\\\r\n])*\2/,
  	'keyword' : /\b(?:abstract|baremodule|begin|bitstype|break|catch|ccall|const|continue|do|else|elseif|end|export|finally|for|function|global|if|immutable|import|importall|in|let|local|macro|module|print|println|quote|return|struct|try|type|typealias|using|while)\b/,
  	'boolean' : /\b(?:true|false)\b/,
  	'number' : /(?:\b(?=\d)|\B(?=\.))(?:0[box])?(?:[\da-f]+\.?\d*|\.\d+)(?:[efp][+-]?\d+)?j?/i,
  	'operator': /[-+*^%÷&$\\]=?|\/[\/=]?|!=?=?|\|[=>]?|<(?:<=?|[=:])?|>(?:=|>>?=?)?|==?=?|[~≠≤≥]/,
  	'punctuation' : /[{}[\];(),.:]/,
  	'constant': /\b(?:(?:NaN|Inf)(?:16|32|64)?)\b/
  };

  // Copyright 2018 The Distill Template Authors

  // BibTeX, as in the citation at the end of an article: the entry type, its
  // key and the field names stand out, braces and commas step back.
  prism.languages.bibtex = {
    comment: /%.*/,
    key: { pattern: /(@\w+\s*\{\s*)[^\s,{}]+/, lookbehind: true, alias: 'tag' },
    entry: { pattern: /@\w+/, alias: 'keyword' },
    field: { pattern: /(^[ \t]*)[A-Za-z][\w-]*(?=\s*=)/m, lookbehind: true, alias: 'atrule' },
    punctuation: [/=(?=\s*[{"\d])/, /,(?=[ \t]*$)/m, /[{}]/],
  };
  // Plain text: the panel and the copy button, nothing highlighted.
  prism.languages.plain = prism.languages.plain || {};

  const T$4 = Template('d-code', `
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

  class Code extends Mutating(T$4(HTMLElement)) {

    renderContent() {

      // check if language can be highlighted
      this.languageName = this.getAttribute('language');
      if (!this.languageName) {
        console.warn('You need to provide a language attribute to your <d-code> block to let us know how to highlight your code; e.g.:\n <d-code language="python">zeros = np.zeros(shape)</d-code>.');
        return;
      }
      const language = prism.languages[this.languageName];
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
      const highlighted = prism.highlight(content, language);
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

  // Copyright 2018 The Distill Template Authors

  // No space between the parts: the mark must sit right against its word.
  const T$5 = Template('d-footnote', `<style>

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

  class Footnote extends T$5(HTMLElement) {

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
      this.hoverBox.id = id;

      // set up visible footnote marker
      const span = this.root.querySelector('#fn-');
      span.setAttribute('id', 'fn-' + IdString);
      span.setAttribute('data-hover-ref', id);
      span.textContent = IdString;
    }

  }

  Footnote.currentFootnoteId = 0;

  // Copyright 2018 The Distill Template Authors

  const T$6 = Template('d-footnote-list', `
<style>

d-footnote-list {
  contain: layout style;
}

d-footnote-list > * {
  grid-column: text;
}

d-footnote-list a.footnote-backlink {
  color: var(--plx-ink-2);
  border-bottom: none;
  padding-left: 0.5em;
}

d-footnote-list a.footnote-backlink:hover {
  color: var(--plx-gold-ink);
}

</style>

<h3 id="footnotes">Footnotes</h3>
<ol></ol>
`, false);

  class FootnoteList extends T$6(HTMLElement) {

    connectedCallback() {
      super.connectedCallback();

      this.list = this.root.querySelector('ol');
      // footnotes list is initially hidden
      this.root.style.display = 'none';
      // look through document and register existing footnotes
      // Store.subscribeTo('footnotes', (footnote) => {
      //   this.renderFootnote(footnote);
      // });
    }

    // TODO: could optimize this to accept individual footnotes?
    set footnotes(footnotes) {
      this.list.innerHTML = '';
      if (footnotes.length) {
        // ensure footnote list is visible
        this.root.style.display = '';

        for (const footnote of footnotes) {
          // construct and append list item to show footnote
          const listItem = document.createElement('li');
          listItem.id = footnote.id + '-listing';
          listItem.innerHTML = footnote.innerHTML;

          const backlink = document.createElement('a');
          backlink.setAttribute('class', 'footnote-backlink');
          backlink.textContent = '[↩]';
          backlink.href = '#' + footnote.id;

          listItem.appendChild(backlink);
          this.list.appendChild(listItem);
        }
      } else {
        // ensure footnote list is invisible
        this.root.style.display = 'none';
      }
    }

  }

  // Copyright 2018 The Distill Template Authors

  // Pop-ups for footnotes and citations, after simplex.pub: a small white card
  // in the text face, above its mark (below when there is no room), with a
  // notch pointing at the mark. Where the browser has the Popover API, the card
  // is drawn in the top layer, so that no ancestor clips it: a cut-short margin
  // note, a table that scrolls sideways.
  const T$7 = Template('d-hover-box', `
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

  class HoverBox extends T$7(HTMLElement) {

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

  // Copyright 2018 The Distill Template Authors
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

  class Title extends HTMLElement {
    static get is() { return 'd-title'; }
  }

  // Copyright 2018 The Distill Template Authors

  const T$8 = Template('d-references', `
<style>
d-references {
  display: block;
}
</style>
`, false);

  class References extends T$8(HTMLElement) {

  }

  // Copyright 2018 The Distill Template Authors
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

  // Figure
  //
  // d-figure provides a state-machine of visibility events:
  //
  //                         scroll out of view
  //                         +----------------+
  //   *do work here*        |                |
  // +----------------+    +-+---------+    +-v---------+
  // | ready          +----> onscreen  |    | offscreen |
  // +----------------+    +---------^-+    +---------+-+
  //                                 |                |
  //                                 +----------------+
  //                                  scroll into view
  //

  class Figure extends HTMLElement {

    static get is() { return 'd-figure'; }

    static get readyQueue() {
      if (!Figure._readyQueue) {
        Figure._readyQueue = [];
      }
      return Figure._readyQueue;
    }

    static addToReadyQueue(figure) {
      if (Figure.readyQueue.indexOf(figure) === -1) {
        Figure.readyQueue.push(figure);
        Figure.runReadyQueue();
      }
    }

    static runReadyQueue() {
      // console.log("Checking to run readyQueue, length: " + Figure.readyQueue.length + ", scrolling: " + Figure.isScrolling);
      // if (Figure.isScrolling) return;
      // console.log("Running ready Queue");
      const figure = Figure.readyQueue
        .sort((a,b) => a._seenOnScreen - b._seenOnScreen )
        .filter((figure) => !figure._ready)
        .pop();
      if (figure) {
        figure.ready();
        requestAnimationFrame(Figure.runReadyQueue);
      }

    }

    constructor() {
      super();
      // debugger
      this._ready = false;
      this._onscreen = false;
      this._offscreen = true;
    }

    connectedCallback() {
      this.loadsWhileScrolling = this.hasAttribute('loadsWhileScrolling');
      Figure.marginObserver.observe(this);
      Figure.directObserver.observe(this);
    }

    disconnectedCallback() {
      Figure.marginObserver.unobserve(this);
      Figure.directObserver.unobserve(this);
    }

    // We use two separate observers:
    // One with an extra 1000px margin to warn if the viewpoint gets close,
    // And one for the actual on/off screen events

    static get marginObserver() {
      if (!Figure._marginObserver) {
        // if (!('IntersectionObserver' in window)) {
        //   throw new Error('no interscetionobbserver!');
        // }
        const viewportHeight = window.innerHeight;
        const margin = Math.floor(2 * viewportHeight);
        const options = {rootMargin: margin + 'px 0px ' + margin + 'px 0px', threshold: 0.01};
        const callback = Figure.didObserveMarginIntersection;
        const observer = new IntersectionObserver(callback, options);
        Figure._marginObserver = observer;
      }
      return Figure._marginObserver;
    }

    static didObserveMarginIntersection(entries) {
      for (const entry of entries) {
        const figure = entry.target;
        if (entry.isIntersecting && !figure._ready) {
          Figure.addToReadyQueue(figure);
        }
      }
    }

    static get directObserver() {
      if (!Figure._directObserver) {
        Figure._directObserver = new IntersectionObserver(
          Figure.didObserveDirectIntersection, {
            rootMargin: '0px', threshold: [0, 1.0],
          }
        );
      }
      return Figure._directObserver;
    }

    static didObserveDirectIntersection(entries) {
      for (const entry of entries) {
        const figure = entry.target;
        if (entry.isIntersecting) {
          figure._seenOnScreen = new Date();
          // if (!figure._ready) { figure.ready(); }
          if (figure._offscreen) { figure.onscreen(); }
        } else {
          if (figure._onscreen) { figure.offscreen(); }
        }
      }
    }

    // Notify listeners that registered late, too:

    addEventListener(eventName, callback) {
      super.addEventListener(eventName, callback);
      // if we had already dispatched something while presumingly no one was listening, we do so again
      // debugger
      if (eventName === 'ready') {
        if (Figure.readyQueue.indexOf(this) !== -1) {
          this._ready = false;
          Figure.runReadyQueue();
        }
      }
      if (eventName === 'onscreen') {
        this.onscreen();
      }
    }

    // Custom Events

    ready() {
      // debugger
      this._ready = true;
      Figure.marginObserver.unobserve(this);
      const event = new CustomEvent('ready');
      this.dispatchEvent(event);
    }

    onscreen() {
      this._onscreen = true;
      this._offscreen = false;
      const event = new CustomEvent('onscreen');
      this.dispatchEvent(event);
    }

    offscreen() {
      this._onscreen = false;
      this._offscreen = true;
      const event = new CustomEvent('offscreen');
      this.dispatchEvent(event);
    }

  }

  if (typeof window !== 'undefined') {

    Figure.isScrolling = false;
    let timeout;
    const resetTimer = () => {
      Figure.isScrolling = true;
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        Figure.isScrolling = false;
        Figure.runReadyQueue();
      }, 500);
    };
    window.addEventListener('scroll', resetTimer, true);

  }

  // Copyright 2018 The Distill Template Authors

  // This overlay is not secure.
  // It is only meant as a social deterrent.

  const T$9 = Template('d-interstitial', `
<style>

.overlay {
  position: fixed;
  width: 100%;
  height: 100%;
  top: 0;
  left: 0;
  background: var(--plx-page);
  color: var(--plx-ink-1);
  font-family: var(--plx-font-body);

  opacity: 1;
  visibility: visible;

  display: flex;
  flex-flow: column;
  justify-content: center;
  z-index: 2147483647 /* MaxInt32 */

}

.container {
  position: relative;
  margin-left: auto;
  margin-right: auto;
  max-width: 420px;
  padding: 2em;
}

.logo {
  display: block;
  width: 120px;
  height: auto;
  margin-bottom: 3em;
}

h1 {
  font-family: var(--plx-font-display);
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--plx-ink);
  text-decoration: underline;
  text-decoration-color: var(--plx-gold);
  -webkit-text-decoration-color: var(--plx-gold);
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
  margin-bottom: 1em;
}

input[type="password"] {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  box-shadow: none;
  border-radius: 0;
  outline: none;

  font-family: inherit;
  font-size: 18px;
  color: var(--plx-ink);
  background: none;
  width: 50%;
  padding: 10px 0;
  border: none;
  border-bottom: solid 2px var(--plx-rule);
  transition: border .3s;
}

input[type="password"]:focus {
  border-bottom: solid 2px var(--plx-gold);
}

input[type="password"].wrong {
  border-bottom: solid 2px #a6553e;
}

p small {
  color: var(--plx-ink-2);
}

</style>

<div class="overlay">
  <div class="container">
    <p class="logo">${SITE_NAME}</p>
    <h1>This article is in review.</h1>
    <p>Do not share this URL or the contents of this article. Thank you!</p>
    <input id="interstitial-password-input" type="password" name="password" aria-label="Review password" autofocus/>
    <p><small>Enter the password we shared with you as part of the review process to view the article.</small></p>
  </div>
</div>
`);

  class Interstitial extends T$9(HTMLElement) {

    connectedCallback() {
      if (this.shouldRemoveSelf()) {
        this.parentElement.removeChild(this);
      } else {
        const passwordInput = this.root.querySelector('#interstitial-password-input');
        passwordInput.oninput = (event) => this.passwordChanged(event);
      }
    }

    passwordChanged(event) {
      const entered = event.target.value;
      if (entered === this.password) {
        console.log('Correct password entered.');
        this.parentElement.removeChild(this);
        if (typeof(Storage) !== 'undefined') {
          console.log('Saved that correct password was entered.');
          localStorage.setItem(this.localStorageIdentifier(), 'true');
        }
      }
    }

    shouldRemoveSelf() {
      // should never be visible in production
      if (window && PRODUCTION_HOSTNAMES.includes(window.location.hostname)) {
        console.warn('Interstitial found on production, hiding it.');
        return true
      }
      // should only have to enter password once
      if (typeof(Storage) !== 'undefined') {
        if (localStorage.getItem(this.localStorageIdentifier()) === 'true') {
          console.log('Loaded that correct password was entered before; skipping interstitial.');
          return true;
        }
      }
      // otherwise, leave visible
      return false;
    }

    localStorageIdentifier() {
      const prefix = 'explainer-drafts';
      const suffix = 'interstitial-password-correct';
      return prefix + (window ? window.location.pathname : '-') + suffix
    }

  }

  function ascending(a, b) {
    return a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
  }

  function bisector(compare) {
    if (compare.length === 1) compare = ascendingComparator(compare);
    return {
      left: function(a, x, lo, hi) {
        if (lo == null) lo = 0;
        if (hi == null) hi = a.length;
        while (lo < hi) {
          var mid = lo + hi >>> 1;
          if (compare(a[mid], x) < 0) lo = mid + 1;
          else hi = mid;
        }
        return lo;
      },
      right: function(a, x, lo, hi) {
        if (lo == null) lo = 0;
        if (hi == null) hi = a.length;
        while (lo < hi) {
          var mid = lo + hi >>> 1;
          if (compare(a[mid], x) > 0) hi = mid;
          else lo = mid + 1;
        }
        return lo;
      }
    };
  }

  function ascendingComparator(f) {
    return function(d, x) {
      return ascending(f(d), x);
    };
  }

  var ascendingBisect = bisector(ascending);
  var bisectRight = ascendingBisect.right;

  function range(start, stop, step) {
    start = +start, stop = +stop, step = (n = arguments.length) < 2 ? (stop = start, start = 0, 1) : n < 3 ? 1 : +step;

    var i = -1,
        n = Math.max(0, Math.ceil((stop - start) / step)) | 0,
        range = new Array(n);

    while (++i < n) {
      range[i] = start + i * step;
    }

    return range;
  }

  var e10 = Math.sqrt(50),
      e5 = Math.sqrt(10),
      e2 = Math.sqrt(2);

  function ticks(start, stop, count) {
    var reverse,
        i = -1,
        n,
        ticks,
        step;

    stop = +stop, start = +start, count = +count;
    if (start === stop && count > 0) return [start];
    if (reverse = stop < start) n = start, start = stop, stop = n;
    if ((step = tickIncrement(start, stop, count)) === 0 || !isFinite(step)) return [];

    if (step > 0) {
      start = Math.ceil(start / step);
      stop = Math.floor(stop / step);
      ticks = new Array(n = Math.ceil(stop - start + 1));
      while (++i < n) ticks[i] = (start + i) * step;
    } else {
      start = Math.floor(start * step);
      stop = Math.ceil(stop * step);
      ticks = new Array(n = Math.ceil(start - stop + 1));
      while (++i < n) ticks[i] = (start - i) / step;
    }

    if (reverse) ticks.reverse();

    return ticks;
  }

  function tickIncrement(start, stop, count) {
    var step = (stop - start) / Math.max(0, count),
        power = Math.floor(Math.log(step) / Math.LN10),
        error = step / Math.pow(10, power);
    return power >= 0
        ? (error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1) * Math.pow(10, power)
        : -Math.pow(10, -power) / (error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1);
  }

  function tickStep(start, stop, count) {
    var step0 = Math.abs(stop - start) / Math.max(0, count),
        step1 = Math.pow(10, Math.floor(Math.log(step0) / Math.LN10)),
        error = step0 / step1;
    if (error >= e10) step1 *= 10;
    else if (error >= e5) step1 *= 5;
    else if (error >= e2) step1 *= 2;
    return stop < start ? -step1 : step1;
  }

  function initRange(domain, range) {
    switch (arguments.length) {
      case 0: break;
      case 1: this.range(domain); break;
      default: this.range(range).domain(domain); break;
    }
    return this;
  }

  function define(constructor, factory, prototype) {
    constructor.prototype = factory.prototype = prototype;
    prototype.constructor = constructor;
  }

  function extend(parent, definition) {
    var prototype = Object.create(parent.prototype);
    for (var key in definition) prototype[key] = definition[key];
    return prototype;
  }

  function Color() {}

  var darker = 0.7;
  var brighter = 1 / darker;

  var reI = "\\s*([+-]?\\d+)\\s*",
      reN = "\\s*([+-]?\\d*\\.?\\d+(?:[eE][+-]?\\d+)?)\\s*",
      reP = "\\s*([+-]?\\d*\\.?\\d+(?:[eE][+-]?\\d+)?)%\\s*",
      reHex = /^#([0-9a-f]{3,8})$/,
      reRgbInteger = new RegExp("^rgb\\(" + [reI, reI, reI] + "\\)$"),
      reRgbPercent = new RegExp("^rgb\\(" + [reP, reP, reP] + "\\)$"),
      reRgbaInteger = new RegExp("^rgba\\(" + [reI, reI, reI, reN] + "\\)$"),
      reRgbaPercent = new RegExp("^rgba\\(" + [reP, reP, reP, reN] + "\\)$"),
      reHslPercent = new RegExp("^hsl\\(" + [reN, reP, reP] + "\\)$"),
      reHslaPercent = new RegExp("^hsla\\(" + [reN, reP, reP, reN] + "\\)$");

  var named = {
    aliceblue: 0xf0f8ff,
    antiquewhite: 0xfaebd7,
    aqua: 0x00ffff,
    aquamarine: 0x7fffd4,
    azure: 0xf0ffff,
    beige: 0xf5f5dc,
    bisque: 0xffe4c4,
    black: 0x000000,
    blanchedalmond: 0xffebcd,
    blue: 0x0000ff,
    blueviolet: 0x8a2be2,
    brown: 0xa52a2a,
    burlywood: 0xdeb887,
    cadetblue: 0x5f9ea0,
    chartreuse: 0x7fff00,
    chocolate: 0xd2691e,
    coral: 0xff7f50,
    cornflowerblue: 0x6495ed,
    cornsilk: 0xfff8dc,
    crimson: 0xdc143c,
    cyan: 0x00ffff,
    darkblue: 0x00008b,
    darkcyan: 0x008b8b,
    darkgoldenrod: 0xb8860b,
    darkgray: 0xa9a9a9,
    darkgreen: 0x006400,
    darkgrey: 0xa9a9a9,
    darkkhaki: 0xbdb76b,
    darkmagenta: 0x8b008b,
    darkolivegreen: 0x556b2f,
    darkorange: 0xff8c00,
    darkorchid: 0x9932cc,
    darkred: 0x8b0000,
    darksalmon: 0xe9967a,
    darkseagreen: 0x8fbc8f,
    darkslateblue: 0x483d8b,
    darkslategray: 0x2f4f4f,
    darkslategrey: 0x2f4f4f,
    darkturquoise: 0x00ced1,
    darkviolet: 0x9400d3,
    deeppink: 0xff1493,
    deepskyblue: 0x00bfff,
    dimgray: 0x696969,
    dimgrey: 0x696969,
    dodgerblue: 0x1e90ff,
    firebrick: 0xb22222,
    floralwhite: 0xfffaf0,
    forestgreen: 0x228b22,
    fuchsia: 0xff00ff,
    gainsboro: 0xdcdcdc,
    ghostwhite: 0xf8f8ff,
    gold: 0xffd700,
    goldenrod: 0xdaa520,
    gray: 0x808080,
    green: 0x008000,
    greenyellow: 0xadff2f,
    grey: 0x808080,
    honeydew: 0xf0fff0,
    hotpink: 0xff69b4,
    indianred: 0xcd5c5c,
    indigo: 0x4b0082,
    ivory: 0xfffff0,
    khaki: 0xf0e68c,
    lavender: 0xe6e6fa,
    lavenderblush: 0xfff0f5,
    lawngreen: 0x7cfc00,
    lemonchiffon: 0xfffacd,
    lightblue: 0xadd8e6,
    lightcoral: 0xf08080,
    lightcyan: 0xe0ffff,
    lightgoldenrodyellow: 0xfafad2,
    lightgray: 0xd3d3d3,
    lightgreen: 0x90ee90,
    lightgrey: 0xd3d3d3,
    lightpink: 0xffb6c1,
    lightsalmon: 0xffa07a,
    lightseagreen: 0x20b2aa,
    lightskyblue: 0x87cefa,
    lightslategray: 0x778899,
    lightslategrey: 0x778899,
    lightsteelblue: 0xb0c4de,
    lightyellow: 0xffffe0,
    lime: 0x00ff00,
    limegreen: 0x32cd32,
    linen: 0xfaf0e6,
    magenta: 0xff00ff,
    maroon: 0x800000,
    mediumaquamarine: 0x66cdaa,
    mediumblue: 0x0000cd,
    mediumorchid: 0xba55d3,
    mediumpurple: 0x9370db,
    mediumseagreen: 0x3cb371,
    mediumslateblue: 0x7b68ee,
    mediumspringgreen: 0x00fa9a,
    mediumturquoise: 0x48d1cc,
    mediumvioletred: 0xc71585,
    midnightblue: 0x191970,
    mintcream: 0xf5fffa,
    mistyrose: 0xffe4e1,
    moccasin: 0xffe4b5,
    navajowhite: 0xffdead,
    navy: 0x000080,
    oldlace: 0xfdf5e6,
    olive: 0x808000,
    olivedrab: 0x6b8e23,
    orange: 0xffa500,
    orangered: 0xff4500,
    orchid: 0xda70d6,
    palegoldenrod: 0xeee8aa,
    palegreen: 0x98fb98,
    paleturquoise: 0xafeeee,
    palevioletred: 0xdb7093,
    papayawhip: 0xffefd5,
    peachpuff: 0xffdab9,
    peru: 0xcd853f,
    pink: 0xffc0cb,
    plum: 0xdda0dd,
    powderblue: 0xb0e0e6,
    purple: 0x800080,
    rebeccapurple: 0x663399,
    red: 0xff0000,
    rosybrown: 0xbc8f8f,
    royalblue: 0x4169e1,
    saddlebrown: 0x8b4513,
    salmon: 0xfa8072,
    sandybrown: 0xf4a460,
    seagreen: 0x2e8b57,
    seashell: 0xfff5ee,
    sienna: 0xa0522d,
    silver: 0xc0c0c0,
    skyblue: 0x87ceeb,
    slateblue: 0x6a5acd,
    slategray: 0x708090,
    slategrey: 0x708090,
    snow: 0xfffafa,
    springgreen: 0x00ff7f,
    steelblue: 0x4682b4,
    tan: 0xd2b48c,
    teal: 0x008080,
    thistle: 0xd8bfd8,
    tomato: 0xff6347,
    turquoise: 0x40e0d0,
    violet: 0xee82ee,
    wheat: 0xf5deb3,
    white: 0xffffff,
    whitesmoke: 0xf5f5f5,
    yellow: 0xffff00,
    yellowgreen: 0x9acd32
  };

  define(Color, color, {
    copy: function(channels) {
      return Object.assign(new this.constructor, this, channels);
    },
    displayable: function() {
      return this.rgb().displayable();
    },
    hex: color_formatHex, // Deprecated! Use color.formatHex.
    formatHex: color_formatHex,
    formatHsl: color_formatHsl,
    formatRgb: color_formatRgb,
    toString: color_formatRgb
  });

  function color_formatHex() {
    return this.rgb().formatHex();
  }

  function color_formatHsl() {
    return hslConvert(this).formatHsl();
  }

  function color_formatRgb() {
    return this.rgb().formatRgb();
  }

  function color(format) {
    var m, l;
    format = (format + "").trim().toLowerCase();
    return (m = reHex.exec(format)) ? (l = m[1].length, m = parseInt(m[1], 16), l === 6 ? rgbn(m) // #ff0000
        : l === 3 ? new Rgb((m >> 8 & 0xf) | (m >> 4 & 0xf0), (m >> 4 & 0xf) | (m & 0xf0), ((m & 0xf) << 4) | (m & 0xf), 1) // #f00
        : l === 8 ? rgba(m >> 24 & 0xff, m >> 16 & 0xff, m >> 8 & 0xff, (m & 0xff) / 0xff) // #ff000000
        : l === 4 ? rgba((m >> 12 & 0xf) | (m >> 8 & 0xf0), (m >> 8 & 0xf) | (m >> 4 & 0xf0), (m >> 4 & 0xf) | (m & 0xf0), (((m & 0xf) << 4) | (m & 0xf)) / 0xff) // #f000
        : null) // invalid hex
        : (m = reRgbInteger.exec(format)) ? new Rgb(m[1], m[2], m[3], 1) // rgb(255, 0, 0)
        : (m = reRgbPercent.exec(format)) ? new Rgb(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, 1) // rgb(100%, 0%, 0%)
        : (m = reRgbaInteger.exec(format)) ? rgba(m[1], m[2], m[3], m[4]) // rgba(255, 0, 0, 1)
        : (m = reRgbaPercent.exec(format)) ? rgba(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, m[4]) // rgb(100%, 0%, 0%, 1)
        : (m = reHslPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, 1) // hsl(120, 50%, 50%)
        : (m = reHslaPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, m[4]) // hsla(120, 50%, 50%, 1)
        : named.hasOwnProperty(format) ? rgbn(named[format]) // eslint-disable-line no-prototype-builtins
        : format === "transparent" ? new Rgb(NaN, NaN, NaN, 0)
        : null;
  }

  function rgbn(n) {
    return new Rgb(n >> 16 & 0xff, n >> 8 & 0xff, n & 0xff, 1);
  }

  function rgba(r, g, b, a) {
    if (a <= 0) r = g = b = NaN;
    return new Rgb(r, g, b, a);
  }

  function rgbConvert(o) {
    if (!(o instanceof Color)) o = color(o);
    if (!o) return new Rgb;
    o = o.rgb();
    return new Rgb(o.r, o.g, o.b, o.opacity);
  }

  function rgb(r, g, b, opacity) {
    return arguments.length === 1 ? rgbConvert(r) : new Rgb(r, g, b, opacity == null ? 1 : opacity);
  }

  function Rgb(r, g, b, opacity) {
    this.r = +r;
    this.g = +g;
    this.b = +b;
    this.opacity = +opacity;
  }

  define(Rgb, rgb, extend(Color, {
    brighter: function(k) {
      k = k == null ? brighter : Math.pow(brighter, k);
      return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
    },
    darker: function(k) {
      k = k == null ? darker : Math.pow(darker, k);
      return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
    },
    rgb: function() {
      return this;
    },
    displayable: function() {
      return (-0.5 <= this.r && this.r < 255.5)
          && (-0.5 <= this.g && this.g < 255.5)
          && (-0.5 <= this.b && this.b < 255.5)
          && (0 <= this.opacity && this.opacity <= 1);
    },
    hex: rgb_formatHex, // Deprecated! Use color.formatHex.
    formatHex: rgb_formatHex,
    formatRgb: rgb_formatRgb,
    toString: rgb_formatRgb
  }));

  function rgb_formatHex() {
    return "#" + hex(this.r) + hex(this.g) + hex(this.b);
  }

  function rgb_formatRgb() {
    var a = this.opacity; a = isNaN(a) ? 1 : Math.max(0, Math.min(1, a));
    return (a === 1 ? "rgb(" : "rgba(")
        + Math.max(0, Math.min(255, Math.round(this.r) || 0)) + ", "
        + Math.max(0, Math.min(255, Math.round(this.g) || 0)) + ", "
        + Math.max(0, Math.min(255, Math.round(this.b) || 0))
        + (a === 1 ? ")" : ", " + a + ")");
  }

  function hex(value) {
    value = Math.max(0, Math.min(255, Math.round(value) || 0));
    return (value < 16 ? "0" : "") + value.toString(16);
  }

  function hsla(h, s, l, a) {
    if (a <= 0) h = s = l = NaN;
    else if (l <= 0 || l >= 1) h = s = NaN;
    else if (s <= 0) h = NaN;
    return new Hsl(h, s, l, a);
  }

  function hslConvert(o) {
    if (o instanceof Hsl) return new Hsl(o.h, o.s, o.l, o.opacity);
    if (!(o instanceof Color)) o = color(o);
    if (!o) return new Hsl;
    if (o instanceof Hsl) return o;
    o = o.rgb();
    var r = o.r / 255,
        g = o.g / 255,
        b = o.b / 255,
        min = Math.min(r, g, b),
        max = Math.max(r, g, b),
        h = NaN,
        s = max - min,
        l = (max + min) / 2;
    if (s) {
      if (r === max) h = (g - b) / s + (g < b) * 6;
      else if (g === max) h = (b - r) / s + 2;
      else h = (r - g) / s + 4;
      s /= l < 0.5 ? max + min : 2 - max - min;
      h *= 60;
    } else {
      s = l > 0 && l < 1 ? 0 : h;
    }
    return new Hsl(h, s, l, o.opacity);
  }

  function hsl(h, s, l, opacity) {
    return arguments.length === 1 ? hslConvert(h) : new Hsl(h, s, l, opacity == null ? 1 : opacity);
  }

  function Hsl(h, s, l, opacity) {
    this.h = +h;
    this.s = +s;
    this.l = +l;
    this.opacity = +opacity;
  }

  define(Hsl, hsl, extend(Color, {
    brighter: function(k) {
      k = k == null ? brighter : Math.pow(brighter, k);
      return new Hsl(this.h, this.s, this.l * k, this.opacity);
    },
    darker: function(k) {
      k = k == null ? darker : Math.pow(darker, k);
      return new Hsl(this.h, this.s, this.l * k, this.opacity);
    },
    rgb: function() {
      var h = this.h % 360 + (this.h < 0) * 360,
          s = isNaN(h) || isNaN(this.s) ? 0 : this.s,
          l = this.l,
          m2 = l + (l < 0.5 ? l : 1 - l) * s,
          m1 = 2 * l - m2;
      return new Rgb(
        hsl2rgb(h >= 240 ? h - 240 : h + 120, m1, m2),
        hsl2rgb(h, m1, m2),
        hsl2rgb(h < 120 ? h + 240 : h - 120, m1, m2),
        this.opacity
      );
    },
    displayable: function() {
      return (0 <= this.s && this.s <= 1 || isNaN(this.s))
          && (0 <= this.l && this.l <= 1)
          && (0 <= this.opacity && this.opacity <= 1);
    },
    formatHsl: function() {
      var a = this.opacity; a = isNaN(a) ? 1 : Math.max(0, Math.min(1, a));
      return (a === 1 ? "hsl(" : "hsla(")
          + (this.h || 0) + ", "
          + (this.s || 0) * 100 + "%, "
          + (this.l || 0) * 100 + "%"
          + (a === 1 ? ")" : ", " + a + ")");
    }
  }));

  /* From FvD 13.37, CSS Color Module Level 3 */
  function hsl2rgb(h, m1, m2) {
    return (h < 60 ? m1 + (m2 - m1) * h / 60
        : h < 180 ? m2
        : h < 240 ? m1 + (m2 - m1) * (240 - h) / 60
        : m1) * 255;
  }

  var deg2rad = Math.PI / 180;
  var rad2deg = 180 / Math.PI;

  // https://observablehq.com/@mbostock/lab-and-rgb
  var K = 18,
      Xn = 0.96422,
      Yn = 1,
      Zn = 0.82521,
      t0 = 4 / 29,
      t1 = 6 / 29,
      t2 = 3 * t1 * t1,
      t3 = t1 * t1 * t1;

  function labConvert(o) {
    if (o instanceof Lab) return new Lab(o.l, o.a, o.b, o.opacity);
    if (o instanceof Hcl) return hcl2lab(o);
    if (!(o instanceof Rgb)) o = rgbConvert(o);
    var r = rgb2lrgb(o.r),
        g = rgb2lrgb(o.g),
        b = rgb2lrgb(o.b),
        y = xyz2lab((0.2225045 * r + 0.7168786 * g + 0.0606169 * b) / Yn), x, z;
    if (r === g && g === b) x = z = y; else {
      x = xyz2lab((0.4360747 * r + 0.3850649 * g + 0.1430804 * b) / Xn);
      z = xyz2lab((0.0139322 * r + 0.0971045 * g + 0.7141733 * b) / Zn);
    }
    return new Lab(116 * y - 16, 500 * (x - y), 200 * (y - z), o.opacity);
  }

  function lab(l, a, b, opacity) {
    return arguments.length === 1 ? labConvert(l) : new Lab(l, a, b, opacity == null ? 1 : opacity);
  }

  function Lab(l, a, b, opacity) {
    this.l = +l;
    this.a = +a;
    this.b = +b;
    this.opacity = +opacity;
  }

  define(Lab, lab, extend(Color, {
    brighter: function(k) {
      return new Lab(this.l + K * (k == null ? 1 : k), this.a, this.b, this.opacity);
    },
    darker: function(k) {
      return new Lab(this.l - K * (k == null ? 1 : k), this.a, this.b, this.opacity);
    },
    rgb: function() {
      var y = (this.l + 16) / 116,
          x = isNaN(this.a) ? y : y + this.a / 500,
          z = isNaN(this.b) ? y : y - this.b / 200;
      x = Xn * lab2xyz(x);
      y = Yn * lab2xyz(y);
      z = Zn * lab2xyz(z);
      return new Rgb(
        lrgb2rgb( 3.1338561 * x - 1.6168667 * y - 0.4906146 * z),
        lrgb2rgb(-0.9787684 * x + 1.9161415 * y + 0.0334540 * z),
        lrgb2rgb( 0.0719453 * x - 0.2289914 * y + 1.4052427 * z),
        this.opacity
      );
    }
  }));

  function xyz2lab(t) {
    return t > t3 ? Math.pow(t, 1 / 3) : t / t2 + t0;
  }

  function lab2xyz(t) {
    return t > t1 ? t * t * t : t2 * (t - t0);
  }

  function lrgb2rgb(x) {
    return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  }

  function rgb2lrgb(x) {
    return (x /= 255) <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }

  function hclConvert(o) {
    if (o instanceof Hcl) return new Hcl(o.h, o.c, o.l, o.opacity);
    if (!(o instanceof Lab)) o = labConvert(o);
    if (o.a === 0 && o.b === 0) return new Hcl(NaN, 0 < o.l && o.l < 100 ? 0 : NaN, o.l, o.opacity);
    var h = Math.atan2(o.b, o.a) * rad2deg;
    return new Hcl(h < 0 ? h + 360 : h, Math.sqrt(o.a * o.a + o.b * o.b), o.l, o.opacity);
  }

  function hcl(h, c, l, opacity) {
    return arguments.length === 1 ? hclConvert(h) : new Hcl(h, c, l, opacity == null ? 1 : opacity);
  }

  function Hcl(h, c, l, opacity) {
    this.h = +h;
    this.c = +c;
    this.l = +l;
    this.opacity = +opacity;
  }

  function hcl2lab(o) {
    if (isNaN(o.h)) return new Lab(o.l, 0, 0, o.opacity);
    var h = o.h * deg2rad;
    return new Lab(o.l, Math.cos(h) * o.c, Math.sin(h) * o.c, o.opacity);
  }

  define(Hcl, hcl, extend(Color, {
    brighter: function(k) {
      return new Hcl(this.h, this.c, this.l + K * (k == null ? 1 : k), this.opacity);
    },
    darker: function(k) {
      return new Hcl(this.h, this.c, this.l - K * (k == null ? 1 : k), this.opacity);
    },
    rgb: function() {
      return hcl2lab(this).rgb();
    }
  }));

  var A = -0.14861,
      B = +1.78277,
      C = -0.29227,
      D = -0.90649,
      E = +1.97294,
      ED = E * D,
      EB = E * B,
      BC_DA = B * C - D * A;

  function cubehelixConvert(o) {
    if (o instanceof Cubehelix) return new Cubehelix(o.h, o.s, o.l, o.opacity);
    if (!(o instanceof Rgb)) o = rgbConvert(o);
    var r = o.r / 255,
        g = o.g / 255,
        b = o.b / 255,
        l = (BC_DA * b + ED * r - EB * g) / (BC_DA + ED - EB),
        bl = b - l,
        k = (E * (g - l) - C * bl) / D,
        s = Math.sqrt(k * k + bl * bl) / (E * l * (1 - l)), // NaN if l=0 or l=1
        h = s ? Math.atan2(k, bl) * rad2deg - 120 : NaN;
    return new Cubehelix(h < 0 ? h + 360 : h, s, l, o.opacity);
  }

  function cubehelix(h, s, l, opacity) {
    return arguments.length === 1 ? cubehelixConvert(h) : new Cubehelix(h, s, l, opacity == null ? 1 : opacity);
  }

  function Cubehelix(h, s, l, opacity) {
    this.h = +h;
    this.s = +s;
    this.l = +l;
    this.opacity = +opacity;
  }

  define(Cubehelix, cubehelix, extend(Color, {
    brighter: function(k) {
      k = k == null ? brighter : Math.pow(brighter, k);
      return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
    },
    darker: function(k) {
      k = k == null ? darker : Math.pow(darker, k);
      return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
    },
    rgb: function() {
      var h = isNaN(this.h) ? 0 : (this.h + 120) * deg2rad,
          l = +this.l,
          a = isNaN(this.s) ? 0 : this.s * l * (1 - l),
          cosh = Math.cos(h),
          sinh = Math.sin(h);
      return new Rgb(
        255 * (l + a * (A * cosh + B * sinh)),
        255 * (l + a * (C * cosh + D * sinh)),
        255 * (l + a * (E * cosh)),
        this.opacity
      );
    }
  }));

  function constant(x) {
    return function() {
      return x;
    };
  }

  function linear(a, d) {
    return function(t) {
      return a + t * d;
    };
  }

  function exponential(a, b, y) {
    return a = Math.pow(a, y), b = Math.pow(b, y) - a, y = 1 / y, function(t) {
      return Math.pow(a + t * b, y);
    };
  }

  function gamma(y) {
    return (y = +y) === 1 ? nogamma : function(a, b) {
      return b - a ? exponential(a, b, y) : constant(isNaN(a) ? b : a);
    };
  }

  function nogamma(a, b) {
    var d = b - a;
    return d ? linear(a, d) : constant(isNaN(a) ? b : a);
  }

  var rgb$1 = (function rgbGamma(y) {
    var color = gamma(y);

    function rgb$1(start, end) {
      var r = color((start = rgb(start)).r, (end = rgb(end)).r),
          g = color(start.g, end.g),
          b = color(start.b, end.b),
          opacity = nogamma(start.opacity, end.opacity);
      return function(t) {
        start.r = r(t);
        start.g = g(t);
        start.b = b(t);
        start.opacity = opacity(t);
        return start + "";
      };
    }

    rgb$1.gamma = rgbGamma;

    return rgb$1;
  })(1);

  function numberArray(a, b) {
    if (!b) b = [];
    var n = a ? Math.min(b.length, a.length) : 0,
        c = b.slice(),
        i;
    return function(t) {
      for (i = 0; i < n; ++i) c[i] = a[i] * (1 - t) + b[i] * t;
      return c;
    };
  }

  function isNumberArray(x) {
    return ArrayBuffer.isView(x) && !(x instanceof DataView);
  }

  function genericArray(a, b) {
    var nb = b ? b.length : 0,
        na = a ? Math.min(nb, a.length) : 0,
        x = new Array(na),
        c = new Array(nb),
        i;

    for (i = 0; i < na; ++i) x[i] = interpolate(a[i], b[i]);
    for (; i < nb; ++i) c[i] = b[i];

    return function(t) {
      for (i = 0; i < na; ++i) c[i] = x[i](t);
      return c;
    };
  }

  function date(a, b) {
    var d = new Date;
    return a = +a, b = +b, function(t) {
      return d.setTime(a * (1 - t) + b * t), d;
    };
  }

  function interpolateNumber(a, b) {
    return a = +a, b = +b, function(t) {
      return a * (1 - t) + b * t;
    };
  }

  function object(a, b) {
    var i = {},
        c = {},
        k;

    if (a === null || typeof a !== "object") a = {};
    if (b === null || typeof b !== "object") b = {};

    for (k in b) {
      if (k in a) {
        i[k] = interpolate(a[k], b[k]);
      } else {
        c[k] = b[k];
      }
    }

    return function(t) {
      for (k in i) c[k] = i[k](t);
      return c;
    };
  }

  var reA = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,
      reB = new RegExp(reA.source, "g");

  function zero(b) {
    return function() {
      return b;
    };
  }

  function one(b) {
    return function(t) {
      return b(t) + "";
    };
  }

  function string(a, b) {
    var bi = reA.lastIndex = reB.lastIndex = 0, // scan index for next number in b
        am, // current match in a
        bm, // current match in b
        bs, // string preceding current number in b, if any
        i = -1, // index in s
        s = [], // string constants and placeholders
        q = []; // number interpolators

    // Coerce inputs to strings.
    a = a + "", b = b + "";

    // Interpolate pairs of numbers in a & b.
    while ((am = reA.exec(a))
        && (bm = reB.exec(b))) {
      if ((bs = bm.index) > bi) { // a string precedes the next number in b
        bs = b.slice(bi, bs);
        if (s[i]) s[i] += bs; // coalesce with previous string
        else s[++i] = bs;
      }
      if ((am = am[0]) === (bm = bm[0])) { // numbers in a & b match
        if (s[i]) s[i] += bm; // coalesce with previous string
        else s[++i] = bm;
      } else { // interpolate non-matching numbers
        s[++i] = null;
        q.push({i: i, x: interpolateNumber(am, bm)});
      }
      bi = reB.lastIndex;
    }

    // Add remains of b.
    if (bi < b.length) {
      bs = b.slice(bi);
      if (s[i]) s[i] += bs; // coalesce with previous string
      else s[++i] = bs;
    }

    // Special optimization for only a single match.
    // Otherwise, interpolate each of the numbers and rejoin the string.
    return s.length < 2 ? (q[0]
        ? one(q[0].x)
        : zero(b))
        : (b = q.length, function(t) {
            for (var i = 0, o; i < b; ++i) s[(o = q[i]).i] = o.x(t);
            return s.join("");
          });
  }

  function interpolate(a, b) {
    var t = typeof b, c;
    return b == null || t === "boolean" ? constant(b)
        : (t === "number" ? interpolateNumber
        : t === "string" ? ((c = color(b)) ? (b = c, rgb$1) : string)
        : b instanceof color ? rgb$1
        : b instanceof Date ? date
        : isNumberArray(b) ? numberArray
        : Array.isArray(b) ? genericArray
        : typeof b.valueOf !== "function" && typeof b.toString !== "function" || isNaN(b) ? object
        : interpolateNumber)(a, b);
  }

  function interpolateRound(a, b) {
    return a = +a, b = +b, function(t) {
      return Math.round(a * (1 - t) + b * t);
    };
  }

  function constant$1(x) {
    return function() {
      return x;
    };
  }

  function number(x) {
    return +x;
  }

  var unit = [0, 1];

  function identity(x) {
    return x;
  }

  function normalize(a, b) {
    return (b -= (a = +a))
        ? function(x) { return (x - a) / b; }
        : constant$1(isNaN(b) ? NaN : 0.5);
  }

  function clamper(a, b) {
    var t;
    if (a > b) t = a, a = b, b = t;
    return function(x) { return Math.max(a, Math.min(b, x)); };
  }

  // normalize(a, b)(x) takes a domain value x in [a,b] and returns the corresponding parameter t in [0,1].
  // interpolate(a, b)(t) takes a parameter t in [0,1] and returns the corresponding range value x in [a,b].
  function bimap(domain, range, interpolate) {
    var d0 = domain[0], d1 = domain[1], r0 = range[0], r1 = range[1];
    if (d1 < d0) d0 = normalize(d1, d0), r0 = interpolate(r1, r0);
    else d0 = normalize(d0, d1), r0 = interpolate(r0, r1);
    return function(x) { return r0(d0(x)); };
  }

  function polymap(domain, range, interpolate) {
    var j = Math.min(domain.length, range.length) - 1,
        d = new Array(j),
        r = new Array(j),
        i = -1;

    // Reverse descending domains.
    if (domain[j] < domain[0]) {
      domain = domain.slice().reverse();
      range = range.slice().reverse();
    }

    while (++i < j) {
      d[i] = normalize(domain[i], domain[i + 1]);
      r[i] = interpolate(range[i], range[i + 1]);
    }

    return function(x) {
      var i = bisectRight(domain, x, 1, j) - 1;
      return r[i](d[i](x));
    };
  }

  function copy(source, target) {
    return target
        .domain(source.domain())
        .range(source.range())
        .interpolate(source.interpolate())
        .clamp(source.clamp())
        .unknown(source.unknown());
  }

  function transformer() {
    var domain = unit,
        range = unit,
        interpolate$1 = interpolate,
        transform,
        untransform,
        unknown,
        clamp = identity,
        piecewise,
        output,
        input;

    function rescale() {
      var n = Math.min(domain.length, range.length);
      if (clamp !== identity) clamp = clamper(domain[0], domain[n - 1]);
      piecewise = n > 2 ? polymap : bimap;
      output = input = null;
      return scale;
    }

    function scale(x) {
      return isNaN(x = +x) ? unknown : (output || (output = piecewise(domain.map(transform), range, interpolate$1)))(transform(clamp(x)));
    }

    scale.invert = function(y) {
      return clamp(untransform((input || (input = piecewise(range, domain.map(transform), interpolateNumber)))(y)));
    };

    scale.domain = function(_) {
      return arguments.length ? (domain = Array.from(_, number), rescale()) : domain.slice();
    };

    scale.range = function(_) {
      return arguments.length ? (range = Array.from(_), rescale()) : range.slice();
    };

    scale.rangeRound = function(_) {
      return range = Array.from(_), interpolate$1 = interpolateRound, rescale();
    };

    scale.clamp = function(_) {
      return arguments.length ? (clamp = _ ? true : identity, rescale()) : clamp !== identity;
    };

    scale.interpolate = function(_) {
      return arguments.length ? (interpolate$1 = _, rescale()) : interpolate$1;
    };

    scale.unknown = function(_) {
      return arguments.length ? (unknown = _, scale) : unknown;
    };

    return function(t, u) {
      transform = t, untransform = u;
      return rescale();
    };
  }

  function continuous() {
    return transformer()(identity, identity);
  }

  // Computes the decimal coefficient and exponent of the specified number x with
  // significant digits p, where x is positive and p is in [1, 21] or undefined.
  // For example, formatDecimal(1.23) returns ["123", 0].
  function formatDecimal(x, p) {
    if ((i = (x = p ? x.toExponential(p - 1) : x.toExponential()).indexOf("e")) < 0) return null; // NaN, ±Infinity
    var i, coefficient = x.slice(0, i);

    // The string returned by toExponential either has the form \d\.\d+e[-+]\d+
    // (e.g., 1.2e+3) or the form \de[-+]\d+ (e.g., 1e+3).
    return [
      coefficient.length > 1 ? coefficient[0] + coefficient.slice(2) : coefficient,
      +x.slice(i + 1)
    ];
  }

  function exponent(x) {
    return x = formatDecimal(Math.abs(x)), x ? x[1] : NaN;
  }

  function formatGroup(grouping, thousands) {
    return function(value, width) {
      var i = value.length,
          t = [],
          j = 0,
          g = grouping[0],
          length = 0;

      while (i > 0 && g > 0) {
        if (length + g + 1 > width) g = Math.max(1, width - length);
        t.push(value.substring(i -= g, i + g));
        if ((length += g + 1) > width) break;
        g = grouping[j = (j + 1) % grouping.length];
      }

      return t.reverse().join(thousands);
    };
  }

  function formatNumerals(numerals) {
    return function(value) {
      return value.replace(/[0-9]/g, function(i) {
        return numerals[+i];
      });
    };
  }

  // [[fill]align][sign][symbol][0][width][,][.precision][~][type]
  var re = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;

  function formatSpecifier(specifier) {
    if (!(match = re.exec(specifier))) throw new Error("invalid format: " + specifier);
    var match;
    return new FormatSpecifier({
      fill: match[1],
      align: match[2],
      sign: match[3],
      symbol: match[4],
      zero: match[5],
      width: match[6],
      comma: match[7],
      precision: match[8] && match[8].slice(1),
      trim: match[9],
      type: match[10]
    });
  }

  formatSpecifier.prototype = FormatSpecifier.prototype; // instanceof

  function FormatSpecifier(specifier) {
    this.fill = specifier.fill === undefined ? " " : specifier.fill + "";
    this.align = specifier.align === undefined ? ">" : specifier.align + "";
    this.sign = specifier.sign === undefined ? "-" : specifier.sign + "";
    this.symbol = specifier.symbol === undefined ? "" : specifier.symbol + "";
    this.zero = !!specifier.zero;
    this.width = specifier.width === undefined ? undefined : +specifier.width;
    this.comma = !!specifier.comma;
    this.precision = specifier.precision === undefined ? undefined : +specifier.precision;
    this.trim = !!specifier.trim;
    this.type = specifier.type === undefined ? "" : specifier.type + "";
  }

  FormatSpecifier.prototype.toString = function() {
    return this.fill
        + this.align
        + this.sign
        + this.symbol
        + (this.zero ? "0" : "")
        + (this.width === undefined ? "" : Math.max(1, this.width | 0))
        + (this.comma ? "," : "")
        + (this.precision === undefined ? "" : "." + Math.max(0, this.precision | 0))
        + (this.trim ? "~" : "")
        + this.type;
  };

  // Trims insignificant zeros, e.g., replaces 1.2000k with 1.2k.
  function formatTrim(s) {
    out: for (var n = s.length, i = 1, i0 = -1, i1; i < n; ++i) {
      switch (s[i]) {
        case ".": i0 = i1 = i; break;
        case "0": if (i0 === 0) i0 = i; i1 = i; break;
        default: if (!+s[i]) break out; if (i0 > 0) i0 = 0; break;
      }
    }
    return i0 > 0 ? s.slice(0, i0) + s.slice(i1 + 1) : s;
  }

  var prefixExponent;

  function formatPrefixAuto(x, p) {
    var d = formatDecimal(x, p);
    if (!d) return x + "";
    var coefficient = d[0],
        exponent = d[1],
        i = exponent - (prefixExponent = Math.max(-8, Math.min(8, Math.floor(exponent / 3))) * 3) + 1,
        n = coefficient.length;
    return i === n ? coefficient
        : i > n ? coefficient + new Array(i - n + 1).join("0")
        : i > 0 ? coefficient.slice(0, i) + "." + coefficient.slice(i)
        : "0." + new Array(1 - i).join("0") + formatDecimal(x, Math.max(0, p + i - 1))[0]; // less than 1y!
  }

  function formatRounded(x, p) {
    var d = formatDecimal(x, p);
    if (!d) return x + "";
    var coefficient = d[0],
        exponent = d[1];
    return exponent < 0 ? "0." + new Array(-exponent).join("0") + coefficient
        : coefficient.length > exponent + 1 ? coefficient.slice(0, exponent + 1) + "." + coefficient.slice(exponent + 1)
        : coefficient + new Array(exponent - coefficient.length + 2).join("0");
  }

  var formatTypes = {
    "%": function(x, p) { return (x * 100).toFixed(p); },
    "b": function(x) { return Math.round(x).toString(2); },
    "c": function(x) { return x + ""; },
    "d": function(x) { return Math.round(x).toString(10); },
    "e": function(x, p) { return x.toExponential(p); },
    "f": function(x, p) { return x.toFixed(p); },
    "g": function(x, p) { return x.toPrecision(p); },
    "o": function(x) { return Math.round(x).toString(8); },
    "p": function(x, p) { return formatRounded(x * 100, p); },
    "r": formatRounded,
    "s": formatPrefixAuto,
    "X": function(x) { return Math.round(x).toString(16).toUpperCase(); },
    "x": function(x) { return Math.round(x).toString(16); }
  };

  function identity$1(x) {
    return x;
  }

  var map = Array.prototype.map,
      prefixes = ["y","z","a","f","p","n","µ","m","","k","M","G","T","P","E","Z","Y"];

  function formatLocale(locale) {
    var group = locale.grouping === undefined || locale.thousands === undefined ? identity$1 : formatGroup(map.call(locale.grouping, Number), locale.thousands + ""),
        currencyPrefix = locale.currency === undefined ? "" : locale.currency[0] + "",
        currencySuffix = locale.currency === undefined ? "" : locale.currency[1] + "",
        decimal = locale.decimal === undefined ? "." : locale.decimal + "",
        numerals = locale.numerals === undefined ? identity$1 : formatNumerals(map.call(locale.numerals, String)),
        percent = locale.percent === undefined ? "%" : locale.percent + "",
        minus = locale.minus === undefined ? "-" : locale.minus + "",
        nan = locale.nan === undefined ? "NaN" : locale.nan + "";

    function newFormat(specifier) {
      specifier = formatSpecifier(specifier);

      var fill = specifier.fill,
          align = specifier.align,
          sign = specifier.sign,
          symbol = specifier.symbol,
          zero = specifier.zero,
          width = specifier.width,
          comma = specifier.comma,
          precision = specifier.precision,
          trim = specifier.trim,
          type = specifier.type;

      // The "n" type is an alias for ",g".
      if (type === "n") comma = true, type = "g";

      // The "" type, and any invalid type, is an alias for ".12~g".
      else if (!formatTypes[type]) precision === undefined && (precision = 12), trim = true, type = "g";

      // If zero fill is specified, padding goes after sign and before digits.
      if (zero || (fill === "0" && align === "=")) zero = true, fill = "0", align = "=";

      // Compute the prefix and suffix.
      // For SI-prefix, the suffix is lazily computed.
      var prefix = symbol === "$" ? currencyPrefix : symbol === "#" && /[boxX]/.test(type) ? "0" + type.toLowerCase() : "",
          suffix = symbol === "$" ? currencySuffix : /[%p]/.test(type) ? percent : "";

      // What format function should we use?
      // Is this an integer type?
      // Can this type generate exponential notation?
      var formatType = formatTypes[type],
          maybeSuffix = /[defgprs%]/.test(type);

      // Set the default precision if not specified,
      // or clamp the specified precision to the supported range.
      // For significant precision, it must be in [1, 21].
      // For fixed precision, it must be in [0, 20].
      precision = precision === undefined ? 6
          : /[gprs]/.test(type) ? Math.max(1, Math.min(21, precision))
          : Math.max(0, Math.min(20, precision));

      function format(value) {
        var valuePrefix = prefix,
            valueSuffix = suffix,
            i, n, c;

        if (type === "c") {
          valueSuffix = formatType(value) + valueSuffix;
          value = "";
        } else {
          value = +value;

          // Determine the sign. -0 is not less than 0, but 1 / -0 is!
          var valueNegative = value < 0 || 1 / value < 0;

          // Perform the initial formatting.
          value = isNaN(value) ? nan : formatType(Math.abs(value), precision);

          // Trim insignificant zeros.
          if (trim) value = formatTrim(value);

          // If a negative value rounds to zero after formatting, and no explicit positive sign is requested, hide the sign.
          if (valueNegative && +value === 0 && sign !== "+") valueNegative = false;

          // Compute the prefix and suffix.
          valuePrefix = (valueNegative ? (sign === "(" ? sign : minus) : sign === "-" || sign === "(" ? "" : sign) + valuePrefix;
          valueSuffix = (type === "s" ? prefixes[8 + prefixExponent / 3] : "") + valueSuffix + (valueNegative && sign === "(" ? ")" : "");

          // Break the formatted value into the integer “value” part that can be
          // grouped, and fractional or exponential “suffix” part that is not.
          if (maybeSuffix) {
            i = -1, n = value.length;
            while (++i < n) {
              if (c = value.charCodeAt(i), 48 > c || c > 57) {
                valueSuffix = (c === 46 ? decimal + value.slice(i + 1) : value.slice(i)) + valueSuffix;
                value = value.slice(0, i);
                break;
              }
            }
          }
        }

        // If the fill character is not "0", grouping is applied before padding.
        if (comma && !zero) value = group(value, Infinity);

        // Compute the padding.
        var length = valuePrefix.length + value.length + valueSuffix.length,
            padding = length < width ? new Array(width - length + 1).join(fill) : "";

        // If the fill character is "0", grouping is applied after padding.
        if (comma && zero) value = group(padding + value, padding.length ? width - valueSuffix.length : Infinity), padding = "";

        // Reconstruct the final output based on the desired alignment.
        switch (align) {
          case "<": value = valuePrefix + value + valueSuffix + padding; break;
          case "=": value = valuePrefix + padding + value + valueSuffix; break;
          case "^": value = padding.slice(0, length = padding.length >> 1) + valuePrefix + value + valueSuffix + padding.slice(length); break;
          default: value = padding + valuePrefix + value + valueSuffix; break;
        }

        return numerals(value);
      }

      format.toString = function() {
        return specifier + "";
      };

      return format;
    }

    function formatPrefix(specifier, value) {
      var f = newFormat((specifier = formatSpecifier(specifier), specifier.type = "f", specifier)),
          e = Math.max(-8, Math.min(8, Math.floor(exponent(value) / 3))) * 3,
          k = Math.pow(10, -e),
          prefix = prefixes[8 + e / 3];
      return function(value) {
        return f(k * value) + prefix;
      };
    }

    return {
      format: newFormat,
      formatPrefix: formatPrefix
    };
  }

  var locale;
  var format;
  var formatPrefix;

  defaultLocale({
    decimal: ".",
    thousands: ",",
    grouping: [3],
    currency: ["$", ""],
    minus: "-"
  });

  function defaultLocale(definition) {
    locale = formatLocale(definition);
    format = locale.format;
    formatPrefix = locale.formatPrefix;
    return locale;
  }

  function precisionFixed(step) {
    return Math.max(0, -exponent(Math.abs(step)));
  }

  function precisionPrefix(step, value) {
    return Math.max(0, Math.max(-8, Math.min(8, Math.floor(exponent(value) / 3))) * 3 - exponent(Math.abs(step)));
  }

  function precisionRound(step, max) {
    step = Math.abs(step), max = Math.abs(max) - step;
    return Math.max(0, exponent(max) - exponent(step)) + 1;
  }

  function tickFormat(start, stop, count, specifier) {
    var step = tickStep(start, stop, count),
        precision;
    specifier = formatSpecifier(specifier == null ? ",f" : specifier);
    switch (specifier.type) {
      case "s": {
        var value = Math.max(Math.abs(start), Math.abs(stop));
        if (specifier.precision == null && !isNaN(precision = precisionPrefix(step, value))) specifier.precision = precision;
        return formatPrefix(specifier, value);
      }
      case "":
      case "e":
      case "g":
      case "p":
      case "r": {
        if (specifier.precision == null && !isNaN(precision = precisionRound(step, Math.max(Math.abs(start), Math.abs(stop))))) specifier.precision = precision - (specifier.type === "e");
        break;
      }
      case "f":
      case "%": {
        if (specifier.precision == null && !isNaN(precision = precisionFixed(step))) specifier.precision = precision - (specifier.type === "%") * 2;
        break;
      }
    }
    return format(specifier);
  }

  function linearish(scale) {
    var domain = scale.domain;

    scale.ticks = function(count) {
      var d = domain();
      return ticks(d[0], d[d.length - 1], count == null ? 10 : count);
    };

    scale.tickFormat = function(count, specifier) {
      var d = domain();
      return tickFormat(d[0], d[d.length - 1], count == null ? 10 : count, specifier);
    };

    scale.nice = function(count) {
      if (count == null) count = 10;

      var d = domain(),
          i0 = 0,
          i1 = d.length - 1,
          start = d[i0],
          stop = d[i1],
          step;

      if (stop < start) {
        step = start, start = stop, stop = step;
        step = i0, i0 = i1, i1 = step;
      }

      step = tickIncrement(start, stop, count);

      if (step > 0) {
        start = Math.floor(start / step) * step;
        stop = Math.ceil(stop / step) * step;
        step = tickIncrement(start, stop, count);
      } else if (step < 0) {
        start = Math.ceil(start * step) / step;
        stop = Math.floor(stop * step) / step;
        step = tickIncrement(start, stop, count);
      }

      if (step > 0) {
        d[i0] = Math.floor(start / step) * step;
        d[i1] = Math.ceil(stop / step) * step;
        domain(d);
      } else if (step < 0) {
        d[i0] = Math.ceil(start * step) / step;
        d[i1] = Math.floor(stop * step) / step;
        domain(d);
      }

      return scale;
    };

    return scale;
  }

  function linear$1() {
    var scale = continuous();

    scale.copy = function() {
      return copy(scale, linear$1());
    };

    initRange.apply(scale, arguments);

    return linearish(scale);
  }

  var t0$1 = new Date,
      t1$1 = new Date;

  function newInterval(floori, offseti, count, field) {

    function interval(date) {
      return floori(date = arguments.length === 0 ? new Date : new Date(+date)), date;
    }

    interval.floor = function(date) {
      return floori(date = new Date(+date)), date;
    };

    interval.ceil = function(date) {
      return floori(date = new Date(date - 1)), offseti(date, 1), floori(date), date;
    };

    interval.round = function(date) {
      var d0 = interval(date),
          d1 = interval.ceil(date);
      return date - d0 < d1 - date ? d0 : d1;
    };

    interval.offset = function(date, step) {
      return offseti(date = new Date(+date), step == null ? 1 : Math.floor(step)), date;
    };

    interval.range = function(start, stop, step) {
      var range = [], previous;
      start = interval.ceil(start);
      step = step == null ? 1 : Math.floor(step);
      if (!(start < stop) || !(step > 0)) return range; // also handles Invalid Date
      do range.push(previous = new Date(+start)), offseti(start, step), floori(start);
      while (previous < start && start < stop);
      return range;
    };

    interval.filter = function(test) {
      return newInterval(function(date) {
        if (date >= date) while (floori(date), !test(date)) date.setTime(date - 1);
      }, function(date, step) {
        if (date >= date) {
          if (step < 0) while (++step <= 0) {
            while (offseti(date, -1), !test(date)) {} // eslint-disable-line no-empty
          } else while (--step >= 0) {
            while (offseti(date, +1), !test(date)) {} // eslint-disable-line no-empty
          }
        }
      });
    };

    if (count) {
      interval.count = function(start, end) {
        t0$1.setTime(+start), t1$1.setTime(+end);
        floori(t0$1), floori(t1$1);
        return Math.floor(count(t0$1, t1$1));
      };

      interval.every = function(step) {
        step = Math.floor(step);
        return !isFinite(step) || !(step > 0) ? null
            : !(step > 1) ? interval
            : interval.filter(field
                ? function(d) { return field(d) % step === 0; }
                : function(d) { return interval.count(0, d) % step === 0; });
      };
    }

    return interval;
  }

  var millisecond = newInterval(function() {
    // noop
  }, function(date, step) {
    date.setTime(+date + step);
  }, function(start, end) {
    return end - start;
  });

  // An optimized implementation for this simple case.
  millisecond.every = function(k) {
    k = Math.floor(k);
    if (!isFinite(k) || !(k > 0)) return null;
    if (!(k > 1)) return millisecond;
    return newInterval(function(date) {
      date.setTime(Math.floor(date / k) * k);
    }, function(date, step) {
      date.setTime(+date + step * k);
    }, function(start, end) {
      return (end - start) / k;
    });
  };

  var durationSecond = 1e3;
  var durationMinute = 6e4;
  var durationHour = 36e5;
  var durationDay = 864e5;
  var durationWeek = 6048e5;

  var second = newInterval(function(date) {
    date.setTime(date - date.getMilliseconds());
  }, function(date, step) {
    date.setTime(+date + step * durationSecond);
  }, function(start, end) {
    return (end - start) / durationSecond;
  }, function(date) {
    return date.getUTCSeconds();
  });

  var minute = newInterval(function(date) {
    date.setTime(date - date.getMilliseconds() - date.getSeconds() * durationSecond);
  }, function(date, step) {
    date.setTime(+date + step * durationMinute);
  }, function(start, end) {
    return (end - start) / durationMinute;
  }, function(date) {
    return date.getMinutes();
  });

  var hour = newInterval(function(date) {
    date.setTime(date - date.getMilliseconds() - date.getSeconds() * durationSecond - date.getMinutes() * durationMinute);
  }, function(date, step) {
    date.setTime(+date + step * durationHour);
  }, function(start, end) {
    return (end - start) / durationHour;
  }, function(date) {
    return date.getHours();
  });

  var day = newInterval(function(date) {
    date.setHours(0, 0, 0, 0);
  }, function(date, step) {
    date.setDate(date.getDate() + step);
  }, function(start, end) {
    return (end - start - (end.getTimezoneOffset() - start.getTimezoneOffset()) * durationMinute) / durationDay;
  }, function(date) {
    return date.getDate() - 1;
  });

  function weekday(i) {
    return newInterval(function(date) {
      date.setDate(date.getDate() - (date.getDay() + 7 - i) % 7);
      date.setHours(0, 0, 0, 0);
    }, function(date, step) {
      date.setDate(date.getDate() + step * 7);
    }, function(start, end) {
      return (end - start - (end.getTimezoneOffset() - start.getTimezoneOffset()) * durationMinute) / durationWeek;
    });
  }

  var sunday = weekday(0);
  var monday = weekday(1);
  var tuesday = weekday(2);
  var wednesday = weekday(3);
  var thursday = weekday(4);
  var friday = weekday(5);
  var saturday = weekday(6);

  var month = newInterval(function(date) {
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
  }, function(date, step) {
    date.setMonth(date.getMonth() + step);
  }, function(start, end) {
    return end.getMonth() - start.getMonth() + (end.getFullYear() - start.getFullYear()) * 12;
  }, function(date) {
    return date.getMonth();
  });

  var year = newInterval(function(date) {
    date.setMonth(0, 1);
    date.setHours(0, 0, 0, 0);
  }, function(date, step) {
    date.setFullYear(date.getFullYear() + step);
  }, function(start, end) {
    return end.getFullYear() - start.getFullYear();
  }, function(date) {
    return date.getFullYear();
  });

  // An optimized implementation for this simple case.
  year.every = function(k) {
    return !isFinite(k = Math.floor(k)) || !(k > 0) ? null : newInterval(function(date) {
      date.setFullYear(Math.floor(date.getFullYear() / k) * k);
      date.setMonth(0, 1);
      date.setHours(0, 0, 0, 0);
    }, function(date, step) {
      date.setFullYear(date.getFullYear() + step * k);
    });
  };

  var utcMinute = newInterval(function(date) {
    date.setUTCSeconds(0, 0);
  }, function(date, step) {
    date.setTime(+date + step * durationMinute);
  }, function(start, end) {
    return (end - start) / durationMinute;
  }, function(date) {
    return date.getUTCMinutes();
  });

  var utcHour = newInterval(function(date) {
    date.setUTCMinutes(0, 0, 0);
  }, function(date, step) {
    date.setTime(+date + step * durationHour);
  }, function(start, end) {
    return (end - start) / durationHour;
  }, function(date) {
    return date.getUTCHours();
  });

  var utcDay = newInterval(function(date) {
    date.setUTCHours(0, 0, 0, 0);
  }, function(date, step) {
    date.setUTCDate(date.getUTCDate() + step);
  }, function(start, end) {
    return (end - start) / durationDay;
  }, function(date) {
    return date.getUTCDate() - 1;
  });

  function utcWeekday(i) {
    return newInterval(function(date) {
      date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 7 - i) % 7);
      date.setUTCHours(0, 0, 0, 0);
    }, function(date, step) {
      date.setUTCDate(date.getUTCDate() + step * 7);
    }, function(start, end) {
      return (end - start) / durationWeek;
    });
  }

  var utcSunday = utcWeekday(0);
  var utcMonday = utcWeekday(1);
  var utcTuesday = utcWeekday(2);
  var utcWednesday = utcWeekday(3);
  var utcThursday = utcWeekday(4);
  var utcFriday = utcWeekday(5);
  var utcSaturday = utcWeekday(6);

  var utcMonth = newInterval(function(date) {
    date.setUTCDate(1);
    date.setUTCHours(0, 0, 0, 0);
  }, function(date, step) {
    date.setUTCMonth(date.getUTCMonth() + step);
  }, function(start, end) {
    return end.getUTCMonth() - start.getUTCMonth() + (end.getUTCFullYear() - start.getUTCFullYear()) * 12;
  }, function(date) {
    return date.getUTCMonth();
  });

  var utcYear = newInterval(function(date) {
    date.setUTCMonth(0, 1);
    date.setUTCHours(0, 0, 0, 0);
  }, function(date, step) {
    date.setUTCFullYear(date.getUTCFullYear() + step);
  }, function(start, end) {
    return end.getUTCFullYear() - start.getUTCFullYear();
  }, function(date) {
    return date.getUTCFullYear();
  });

  // An optimized implementation for this simple case.
  utcYear.every = function(k) {
    return !isFinite(k = Math.floor(k)) || !(k > 0) ? null : newInterval(function(date) {
      date.setUTCFullYear(Math.floor(date.getUTCFullYear() / k) * k);
      date.setUTCMonth(0, 1);
      date.setUTCHours(0, 0, 0, 0);
    }, function(date, step) {
      date.setUTCFullYear(date.getUTCFullYear() + step * k);
    });
  };

  function localDate(d) {
    if (0 <= d.y && d.y < 100) {
      var date = new Date(-1, d.m, d.d, d.H, d.M, d.S, d.L);
      date.setFullYear(d.y);
      return date;
    }
    return new Date(d.y, d.m, d.d, d.H, d.M, d.S, d.L);
  }

  function utcDate(d) {
    if (0 <= d.y && d.y < 100) {
      var date = new Date(Date.UTC(-1, d.m, d.d, d.H, d.M, d.S, d.L));
      date.setUTCFullYear(d.y);
      return date;
    }
    return new Date(Date.UTC(d.y, d.m, d.d, d.H, d.M, d.S, d.L));
  }

  function newDate(y, m, d) {
    return {y: y, m: m, d: d, H: 0, M: 0, S: 0, L: 0};
  }

  function formatLocale$1(locale) {
    var locale_dateTime = locale.dateTime,
        locale_date = locale.date,
        locale_time = locale.time,
        locale_periods = locale.periods,
        locale_weekdays = locale.days,
        locale_shortWeekdays = locale.shortDays,
        locale_months = locale.months,
        locale_shortMonths = locale.shortMonths;

    var periodRe = formatRe(locale_periods),
        periodLookup = formatLookup(locale_periods),
        weekdayRe = formatRe(locale_weekdays),
        weekdayLookup = formatLookup(locale_weekdays),
        shortWeekdayRe = formatRe(locale_shortWeekdays),
        shortWeekdayLookup = formatLookup(locale_shortWeekdays),
        monthRe = formatRe(locale_months),
        monthLookup = formatLookup(locale_months),
        shortMonthRe = formatRe(locale_shortMonths),
        shortMonthLookup = formatLookup(locale_shortMonths);

    var formats = {
      "a": formatShortWeekday,
      "A": formatWeekday,
      "b": formatShortMonth,
      "B": formatMonth,
      "c": null,
      "d": formatDayOfMonth,
      "e": formatDayOfMonth,
      "f": formatMicroseconds,
      "H": formatHour24,
      "I": formatHour12,
      "j": formatDayOfYear,
      "L": formatMilliseconds,
      "m": formatMonthNumber,
      "M": formatMinutes,
      "p": formatPeriod,
      "q": formatQuarter,
      "Q": formatUnixTimestamp,
      "s": formatUnixTimestampSeconds,
      "S": formatSeconds,
      "u": formatWeekdayNumberMonday,
      "U": formatWeekNumberSunday,
      "V": formatWeekNumberISO,
      "w": formatWeekdayNumberSunday,
      "W": formatWeekNumberMonday,
      "x": null,
      "X": null,
      "y": formatYear,
      "Y": formatFullYear,
      "Z": formatZone,
      "%": formatLiteralPercent
    };

    var utcFormats = {
      "a": formatUTCShortWeekday,
      "A": formatUTCWeekday,
      "b": formatUTCShortMonth,
      "B": formatUTCMonth,
      "c": null,
      "d": formatUTCDayOfMonth,
      "e": formatUTCDayOfMonth,
      "f": formatUTCMicroseconds,
      "H": formatUTCHour24,
      "I": formatUTCHour12,
      "j": formatUTCDayOfYear,
      "L": formatUTCMilliseconds,
      "m": formatUTCMonthNumber,
      "M": formatUTCMinutes,
      "p": formatUTCPeriod,
      "q": formatUTCQuarter,
      "Q": formatUnixTimestamp,
      "s": formatUnixTimestampSeconds,
      "S": formatUTCSeconds,
      "u": formatUTCWeekdayNumberMonday,
      "U": formatUTCWeekNumberSunday,
      "V": formatUTCWeekNumberISO,
      "w": formatUTCWeekdayNumberSunday,
      "W": formatUTCWeekNumberMonday,
      "x": null,
      "X": null,
      "y": formatUTCYear,
      "Y": formatUTCFullYear,
      "Z": formatUTCZone,
      "%": formatLiteralPercent
    };

    var parses = {
      "a": parseShortWeekday,
      "A": parseWeekday,
      "b": parseShortMonth,
      "B": parseMonth,
      "c": parseLocaleDateTime,
      "d": parseDayOfMonth,
      "e": parseDayOfMonth,
      "f": parseMicroseconds,
      "H": parseHour24,
      "I": parseHour24,
      "j": parseDayOfYear,
      "L": parseMilliseconds,
      "m": parseMonthNumber,
      "M": parseMinutes,
      "p": parsePeriod,
      "q": parseQuarter,
      "Q": parseUnixTimestamp,
      "s": parseUnixTimestampSeconds,
      "S": parseSeconds,
      "u": parseWeekdayNumberMonday,
      "U": parseWeekNumberSunday,
      "V": parseWeekNumberISO,
      "w": parseWeekdayNumberSunday,
      "W": parseWeekNumberMonday,
      "x": parseLocaleDate,
      "X": parseLocaleTime,
      "y": parseYear,
      "Y": parseFullYear,
      "Z": parseZone,
      "%": parseLiteralPercent
    };

    // These recursive directive definitions must be deferred.
    formats.x = newFormat(locale_date, formats);
    formats.X = newFormat(locale_time, formats);
    formats.c = newFormat(locale_dateTime, formats);
    utcFormats.x = newFormat(locale_date, utcFormats);
    utcFormats.X = newFormat(locale_time, utcFormats);
    utcFormats.c = newFormat(locale_dateTime, utcFormats);

    function newFormat(specifier, formats) {
      return function(date) {
        var string = [],
            i = -1,
            j = 0,
            n = specifier.length,
            c,
            pad,
            format;

        if (!(date instanceof Date)) date = new Date(+date);

        while (++i < n) {
          if (specifier.charCodeAt(i) === 37) {
            string.push(specifier.slice(j, i));
            if ((pad = pads[c = specifier.charAt(++i)]) != null) c = specifier.charAt(++i);
            else pad = c === "e" ? " " : "0";
            if (format = formats[c]) c = format(date, pad);
            string.push(c);
            j = i + 1;
          }
        }

        string.push(specifier.slice(j, i));
        return string.join("");
      };
    }

    function newParse(specifier, Z) {
      return function(string) {
        var d = newDate(1900, undefined, 1),
            i = parseSpecifier(d, specifier, string += "", 0),
            week, day$1;
        if (i != string.length) return null;

        // If a UNIX timestamp is specified, return it.
        if ("Q" in d) return new Date(d.Q);
        if ("s" in d) return new Date(d.s * 1000 + ("L" in d ? d.L : 0));

        // If this is utcParse, never use the local timezone.
        if (Z && !("Z" in d)) d.Z = 0;

        // The am-pm flag is 0 for AM, and 1 for PM.
        if ("p" in d) d.H = d.H % 12 + d.p * 12;

        // If the month was not specified, inherit from the quarter.
        if (d.m === undefined) d.m = "q" in d ? d.q : 0;

        // Convert day-of-week and week-of-year to day-of-year.
        if ("V" in d) {
          if (d.V < 1 || d.V > 53) return null;
          if (!("w" in d)) d.w = 1;
          if ("Z" in d) {
            week = utcDate(newDate(d.y, 0, 1)), day$1 = week.getUTCDay();
            week = day$1 > 4 || day$1 === 0 ? utcMonday.ceil(week) : utcMonday(week);
            week = utcDay.offset(week, (d.V - 1) * 7);
            d.y = week.getUTCFullYear();
            d.m = week.getUTCMonth();
            d.d = week.getUTCDate() + (d.w + 6) % 7;
          } else {
            week = localDate(newDate(d.y, 0, 1)), day$1 = week.getDay();
            week = day$1 > 4 || day$1 === 0 ? monday.ceil(week) : monday(week);
            week = day.offset(week, (d.V - 1) * 7);
            d.y = week.getFullYear();
            d.m = week.getMonth();
            d.d = week.getDate() + (d.w + 6) % 7;
          }
        } else if ("W" in d || "U" in d) {
          if (!("w" in d)) d.w = "u" in d ? d.u % 7 : "W" in d ? 1 : 0;
          day$1 = "Z" in d ? utcDate(newDate(d.y, 0, 1)).getUTCDay() : localDate(newDate(d.y, 0, 1)).getDay();
          d.m = 0;
          d.d = "W" in d ? (d.w + 6) % 7 + d.W * 7 - (day$1 + 5) % 7 : d.w + d.U * 7 - (day$1 + 6) % 7;
        }

        // If a time zone is specified, all fields are interpreted as UTC and then
        // offset according to the specified time zone.
        if ("Z" in d) {
          d.H += d.Z / 100 | 0;
          d.M += d.Z % 100;
          return utcDate(d);
        }

        // Otherwise, all fields are in local time.
        return localDate(d);
      };
    }

    function parseSpecifier(d, specifier, string, j) {
      var i = 0,
          n = specifier.length,
          m = string.length,
          c,
          parse;

      while (i < n) {
        if (j >= m) return -1;
        c = specifier.charCodeAt(i++);
        if (c === 37) {
          c = specifier.charAt(i++);
          parse = parses[c in pads ? specifier.charAt(i++) : c];
          if (!parse || ((j = parse(d, string, j)) < 0)) return -1;
        } else if (c != string.charCodeAt(j++)) {
          return -1;
        }
      }

      return j;
    }

    function parsePeriod(d, string, i) {
      var n = periodRe.exec(string.slice(i));
      return n ? (d.p = periodLookup[n[0].toLowerCase()], i + n[0].length) : -1;
    }

    function parseShortWeekday(d, string, i) {
      var n = shortWeekdayRe.exec(string.slice(i));
      return n ? (d.w = shortWeekdayLookup[n[0].toLowerCase()], i + n[0].length) : -1;
    }

    function parseWeekday(d, string, i) {
      var n = weekdayRe.exec(string.slice(i));
      return n ? (d.w = weekdayLookup[n[0].toLowerCase()], i + n[0].length) : -1;
    }

    function parseShortMonth(d, string, i) {
      var n = shortMonthRe.exec(string.slice(i));
      return n ? (d.m = shortMonthLookup[n[0].toLowerCase()], i + n[0].length) : -1;
    }

    function parseMonth(d, string, i) {
      var n = monthRe.exec(string.slice(i));
      return n ? (d.m = monthLookup[n[0].toLowerCase()], i + n[0].length) : -1;
    }

    function parseLocaleDateTime(d, string, i) {
      return parseSpecifier(d, locale_dateTime, string, i);
    }

    function parseLocaleDate(d, string, i) {
      return parseSpecifier(d, locale_date, string, i);
    }

    function parseLocaleTime(d, string, i) {
      return parseSpecifier(d, locale_time, string, i);
    }

    function formatShortWeekday(d) {
      return locale_shortWeekdays[d.getDay()];
    }

    function formatWeekday(d) {
      return locale_weekdays[d.getDay()];
    }

    function formatShortMonth(d) {
      return locale_shortMonths[d.getMonth()];
    }

    function formatMonth(d) {
      return locale_months[d.getMonth()];
    }

    function formatPeriod(d) {
      return locale_periods[+(d.getHours() >= 12)];
    }

    function formatQuarter(d) {
      return 1 + ~~(d.getMonth() / 3);
    }

    function formatUTCShortWeekday(d) {
      return locale_shortWeekdays[d.getUTCDay()];
    }

    function formatUTCWeekday(d) {
      return locale_weekdays[d.getUTCDay()];
    }

    function formatUTCShortMonth(d) {
      return locale_shortMonths[d.getUTCMonth()];
    }

    function formatUTCMonth(d) {
      return locale_months[d.getUTCMonth()];
    }

    function formatUTCPeriod(d) {
      return locale_periods[+(d.getUTCHours() >= 12)];
    }

    function formatUTCQuarter(d) {
      return 1 + ~~(d.getUTCMonth() / 3);
    }

    return {
      format: function(specifier) {
        var f = newFormat(specifier += "", formats);
        f.toString = function() { return specifier; };
        return f;
      },
      parse: function(specifier) {
        var p = newParse(specifier += "", false);
        p.toString = function() { return specifier; };
        return p;
      },
      utcFormat: function(specifier) {
        var f = newFormat(specifier += "", utcFormats);
        f.toString = function() { return specifier; };
        return f;
      },
      utcParse: function(specifier) {
        var p = newParse(specifier += "", true);
        p.toString = function() { return specifier; };
        return p;
      }
    };
  }

  var pads = {"-": "", "_": " ", "0": "0"},
      numberRe = /^\s*\d+/, // note: ignores next directive
      percentRe = /^%/,
      requoteRe = /[\\^$*+?|[\]().{}]/g;

  function pad(value, fill, width) {
    var sign = value < 0 ? "-" : "",
        string = (sign ? -value : value) + "",
        length = string.length;
    return sign + (length < width ? new Array(width - length + 1).join(fill) + string : string);
  }

  function requote(s) {
    return s.replace(requoteRe, "\\$&");
  }

  function formatRe(names) {
    return new RegExp("^(?:" + names.map(requote).join("|") + ")", "i");
  }

  function formatLookup(names) {
    var map = {}, i = -1, n = names.length;
    while (++i < n) map[names[i].toLowerCase()] = i;
    return map;
  }

  function parseWeekdayNumberSunday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 1));
    return n ? (d.w = +n[0], i + n[0].length) : -1;
  }

  function parseWeekdayNumberMonday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 1));
    return n ? (d.u = +n[0], i + n[0].length) : -1;
  }

  function parseWeekNumberSunday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.U = +n[0], i + n[0].length) : -1;
  }

  function parseWeekNumberISO(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.V = +n[0], i + n[0].length) : -1;
  }

  function parseWeekNumberMonday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.W = +n[0], i + n[0].length) : -1;
  }

  function parseFullYear(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 4));
    return n ? (d.y = +n[0], i + n[0].length) : -1;
  }

  function parseYear(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.y = +n[0] + (+n[0] > 68 ? 1900 : 2000), i + n[0].length) : -1;
  }

  function parseZone(d, string, i) {
    var n = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(string.slice(i, i + 6));
    return n ? (d.Z = n[1] ? 0 : -(n[2] + (n[3] || "00")), i + n[0].length) : -1;
  }

  function parseQuarter(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 1));
    return n ? (d.q = n[0] * 3 - 3, i + n[0].length) : -1;
  }

  function parseMonthNumber(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.m = n[0] - 1, i + n[0].length) : -1;
  }

  function parseDayOfMonth(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.d = +n[0], i + n[0].length) : -1;
  }

  function parseDayOfYear(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 3));
    return n ? (d.m = 0, d.d = +n[0], i + n[0].length) : -1;
  }

  function parseHour24(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.H = +n[0], i + n[0].length) : -1;
  }

  function parseMinutes(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.M = +n[0], i + n[0].length) : -1;
  }

  function parseSeconds(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.S = +n[0], i + n[0].length) : -1;
  }

  function parseMilliseconds(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 3));
    return n ? (d.L = +n[0], i + n[0].length) : -1;
  }

  function parseMicroseconds(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 6));
    return n ? (d.L = Math.floor(n[0] / 1000), i + n[0].length) : -1;
  }

  function parseLiteralPercent(d, string, i) {
    var n = percentRe.exec(string.slice(i, i + 1));
    return n ? i + n[0].length : -1;
  }

  function parseUnixTimestamp(d, string, i) {
    var n = numberRe.exec(string.slice(i));
    return n ? (d.Q = +n[0], i + n[0].length) : -1;
  }

  function parseUnixTimestampSeconds(d, string, i) {
    var n = numberRe.exec(string.slice(i));
    return n ? (d.s = +n[0], i + n[0].length) : -1;
  }

  function formatDayOfMonth(d, p) {
    return pad(d.getDate(), p, 2);
  }

  function formatHour24(d, p) {
    return pad(d.getHours(), p, 2);
  }

  function formatHour12(d, p) {
    return pad(d.getHours() % 12 || 12, p, 2);
  }

  function formatDayOfYear(d, p) {
    return pad(1 + day.count(year(d), d), p, 3);
  }

  function formatMilliseconds(d, p) {
    return pad(d.getMilliseconds(), p, 3);
  }

  function formatMicroseconds(d, p) {
    return formatMilliseconds(d, p) + "000";
  }

  function formatMonthNumber(d, p) {
    return pad(d.getMonth() + 1, p, 2);
  }

  function formatMinutes(d, p) {
    return pad(d.getMinutes(), p, 2);
  }

  function formatSeconds(d, p) {
    return pad(d.getSeconds(), p, 2);
  }

  function formatWeekdayNumberMonday(d) {
    var day = d.getDay();
    return day === 0 ? 7 : day;
  }

  function formatWeekNumberSunday(d, p) {
    return pad(sunday.count(year(d) - 1, d), p, 2);
  }

  function formatWeekNumberISO(d, p) {
    var day = d.getDay();
    d = (day >= 4 || day === 0) ? thursday(d) : thursday.ceil(d);
    return pad(thursday.count(year(d), d) + (year(d).getDay() === 4), p, 2);
  }

  function formatWeekdayNumberSunday(d) {
    return d.getDay();
  }

  function formatWeekNumberMonday(d, p) {
    return pad(monday.count(year(d) - 1, d), p, 2);
  }

  function formatYear(d, p) {
    return pad(d.getFullYear() % 100, p, 2);
  }

  function formatFullYear(d, p) {
    return pad(d.getFullYear() % 10000, p, 4);
  }

  function formatZone(d) {
    var z = d.getTimezoneOffset();
    return (z > 0 ? "-" : (z *= -1, "+"))
        + pad(z / 60 | 0, "0", 2)
        + pad(z % 60, "0", 2);
  }

  function formatUTCDayOfMonth(d, p) {
    return pad(d.getUTCDate(), p, 2);
  }

  function formatUTCHour24(d, p) {
    return pad(d.getUTCHours(), p, 2);
  }

  function formatUTCHour12(d, p) {
    return pad(d.getUTCHours() % 12 || 12, p, 2);
  }

  function formatUTCDayOfYear(d, p) {
    return pad(1 + utcDay.count(utcYear(d), d), p, 3);
  }

  function formatUTCMilliseconds(d, p) {
    return pad(d.getUTCMilliseconds(), p, 3);
  }

  function formatUTCMicroseconds(d, p) {
    return formatUTCMilliseconds(d, p) + "000";
  }

  function formatUTCMonthNumber(d, p) {
    return pad(d.getUTCMonth() + 1, p, 2);
  }

  function formatUTCMinutes(d, p) {
    return pad(d.getUTCMinutes(), p, 2);
  }

  function formatUTCSeconds(d, p) {
    return pad(d.getUTCSeconds(), p, 2);
  }

  function formatUTCWeekdayNumberMonday(d) {
    var dow = d.getUTCDay();
    return dow === 0 ? 7 : dow;
  }

  function formatUTCWeekNumberSunday(d, p) {
    return pad(utcSunday.count(utcYear(d) - 1, d), p, 2);
  }

  function formatUTCWeekNumberISO(d, p) {
    var day = d.getUTCDay();
    d = (day >= 4 || day === 0) ? utcThursday(d) : utcThursday.ceil(d);
    return pad(utcThursday.count(utcYear(d), d) + (utcYear(d).getUTCDay() === 4), p, 2);
  }

  function formatUTCWeekdayNumberSunday(d) {
    return d.getUTCDay();
  }

  function formatUTCWeekNumberMonday(d, p) {
    return pad(utcMonday.count(utcYear(d) - 1, d), p, 2);
  }

  function formatUTCYear(d, p) {
    return pad(d.getUTCFullYear() % 100, p, 2);
  }

  function formatUTCFullYear(d, p) {
    return pad(d.getUTCFullYear() % 10000, p, 4);
  }

  function formatUTCZone() {
    return "+0000";
  }

  function formatLiteralPercent() {
    return "%";
  }

  function formatUnixTimestamp(d) {
    return +d;
  }

  function formatUnixTimestampSeconds(d) {
    return Math.floor(+d / 1000);
  }

  var locale$1;
  var timeFormat;
  var timeParse;
  var utcFormat;
  var utcParse;

  defaultLocale$1({
    dateTime: "%x, %X",
    date: "%-m/%-d/%Y",
    time: "%-I:%M:%S %p",
    periods: ["AM", "PM"],
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    shortDays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    shortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  });

  function defaultLocale$1(definition) {
    locale$1 = formatLocale$1(definition);
    timeFormat = locale$1.format;
    timeParse = locale$1.parse;
    utcFormat = locale$1.utcFormat;
    utcParse = locale$1.utcParse;
    return locale$1;
  }

  var isoSpecifier = "%Y-%m-%dT%H:%M:%S.%LZ";

  function formatIsoNative(date) {
    return date.toISOString();
  }

  var formatIso = Date.prototype.toISOString
      ? formatIsoNative
      : utcFormat(isoSpecifier);

  function parseIsoNative(string) {
    var date = new Date(string);
    return isNaN(date) ? null : date;
  }

  var parseIso = +new Date("2000-01-01T00:00:00.000Z")
      ? parseIsoNative
      : utcParse(isoSpecifier);

  var noop = {value: function() {}};

  function dispatch() {
    for (var i = 0, n = arguments.length, _ = {}, t; i < n; ++i) {
      if (!(t = arguments[i] + "") || (t in _) || /[\s.]/.test(t)) throw new Error("illegal type: " + t);
      _[t] = [];
    }
    return new Dispatch(_);
  }

  function Dispatch(_) {
    this._ = _;
  }

  function parseTypenames(typenames, types) {
    return typenames.trim().split(/^|\s+/).map(function(t) {
      var name = "", i = t.indexOf(".");
      if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
      if (t && !types.hasOwnProperty(t)) throw new Error("unknown type: " + t);
      return {type: t, name: name};
    });
  }

  Dispatch.prototype = dispatch.prototype = {
    constructor: Dispatch,
    on: function(typename, callback) {
      var _ = this._,
          T = parseTypenames(typename + "", _),
          t,
          i = -1,
          n = T.length;

      // If no callback was specified, return the callback of the given type and name.
      if (arguments.length < 2) {
        while (++i < n) if ((t = (typename = T[i]).type) && (t = get(_[t], typename.name))) return t;
        return;
      }

      // If a type was specified, set the callback for the given type and name.
      // Otherwise, if a null callback was specified, remove callbacks of the given name.
      if (callback != null && typeof callback !== "function") throw new Error("invalid callback: " + callback);
      while (++i < n) {
        if (t = (typename = T[i]).type) _[t] = set(_[t], typename.name, callback);
        else if (callback == null) for (t in _) _[t] = set(_[t], typename.name, null);
      }

      return this;
    },
    copy: function() {
      var copy = {}, _ = this._;
      for (var t in _) copy[t] = _[t].slice();
      return new Dispatch(copy);
    },
    call: function(type, that) {
      if ((n = arguments.length - 2) > 0) for (var args = new Array(n), i = 0, n, t; i < n; ++i) args[i] = arguments[i + 2];
      if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
      for (t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
    },
    apply: function(type, that, args) {
      if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
      for (var t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
    }
  };

  function get(type, name) {
    for (var i = 0, n = type.length, c; i < n; ++i) {
      if ((c = type[i]).name === name) {
        return c.value;
      }
    }
  }

  function set(type, name, callback) {
    for (var i = 0, n = type.length; i < n; ++i) {
      if (type[i].name === name) {
        type[i] = noop, type = type.slice(0, i).concat(type.slice(i + 1));
        break;
      }
    }
    if (callback != null) type.push({name: name, value: callback});
    return type;
  }

  var xhtml = "http://www.w3.org/1999/xhtml";

  var namespaces = {
    svg: "http://www.w3.org/2000/svg",
    xhtml: xhtml,
    xlink: "http://www.w3.org/1999/xlink",
    xml: "http://www.w3.org/XML/1998/namespace",
    xmlns: "http://www.w3.org/2000/xmlns/"
  };

  function namespace(name) {
    var prefix = name += "", i = prefix.indexOf(":");
    if (i >= 0 && (prefix = name.slice(0, i)) !== "xmlns") name = name.slice(i + 1);
    return namespaces.hasOwnProperty(prefix) ? {space: namespaces[prefix], local: name} : name;
  }

  function creatorInherit(name) {
    return function() {
      var document = this.ownerDocument,
          uri = this.namespaceURI;
      return uri === xhtml && document.documentElement.namespaceURI === xhtml
          ? document.createElement(name)
          : document.createElementNS(uri, name);
    };
  }

  function creatorFixed(fullname) {
    return function() {
      return this.ownerDocument.createElementNS(fullname.space, fullname.local);
    };
  }

  function creator(name) {
    var fullname = namespace(name);
    return (fullname.local
        ? creatorFixed
        : creatorInherit)(fullname);
  }

  function none() {}

  function selector(selector) {
    return selector == null ? none : function() {
      return this.querySelector(selector);
    };
  }

  function selection_select(select) {
    if (typeof select !== "function") select = selector(select);

    for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) {
        if ((node = group[i]) && (subnode = select.call(node, node.__data__, i, group))) {
          if ("__data__" in node) subnode.__data__ = node.__data__;
          subgroup[i] = subnode;
        }
      }
    }

    return new Selection(subgroups, this._parents);
  }

  function empty() {
    return [];
  }

  function selectorAll(selector) {
    return selector == null ? empty : function() {
      return this.querySelectorAll(selector);
    };
  }

  function selection_selectAll(select) {
    if (typeof select !== "function") select = selectorAll(select);

    for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          subgroups.push(select.call(node, node.__data__, i, group));
          parents.push(node);
        }
      }
    }

    return new Selection(subgroups, parents);
  }

  function matcher(selector) {
    return function() {
      return this.matches(selector);
    };
  }

  function selection_filter(match) {
    if (typeof match !== "function") match = matcher(match);

    for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) {
        if ((node = group[i]) && match.call(node, node.__data__, i, group)) {
          subgroup.push(node);
        }
      }
    }

    return new Selection(subgroups, this._parents);
  }

  function sparse(update) {
    return new Array(update.length);
  }

  function selection_enter() {
    return new Selection(this._enter || this._groups.map(sparse), this._parents);
  }

  function EnterNode(parent, datum) {
    this.ownerDocument = parent.ownerDocument;
    this.namespaceURI = parent.namespaceURI;
    this._next = null;
    this._parent = parent;
    this.__data__ = datum;
  }

  EnterNode.prototype = {
    constructor: EnterNode,
    appendChild: function(child) { return this._parent.insertBefore(child, this._next); },
    insertBefore: function(child, next) { return this._parent.insertBefore(child, next); },
    querySelector: function(selector) { return this._parent.querySelector(selector); },
    querySelectorAll: function(selector) { return this._parent.querySelectorAll(selector); }
  };

  function constant$2(x) {
    return function() {
      return x;
    };
  }

  var keyPrefix = "$"; // Protect against keys like “__proto__”.

  function bindIndex(parent, group, enter, update, exit, data) {
    var i = 0,
        node,
        groupLength = group.length,
        dataLength = data.length;

    // Put any non-null nodes that fit into update.
    // Put any null nodes into enter.
    // Put any remaining data into enter.
    for (; i < dataLength; ++i) {
      if (node = group[i]) {
        node.__data__ = data[i];
        update[i] = node;
      } else {
        enter[i] = new EnterNode(parent, data[i]);
      }
    }

    // Put any non-null nodes that don’t fit into exit.
    for (; i < groupLength; ++i) {
      if (node = group[i]) {
        exit[i] = node;
      }
    }
  }

  function bindKey(parent, group, enter, update, exit, data, key) {
    var i,
        node,
        nodeByKeyValue = {},
        groupLength = group.length,
        dataLength = data.length,
        keyValues = new Array(groupLength),
        keyValue;

    // Compute the key for each node.
    // If multiple nodes have the same key, the duplicates are added to exit.
    for (i = 0; i < groupLength; ++i) {
      if (node = group[i]) {
        keyValues[i] = keyValue = keyPrefix + key.call(node, node.__data__, i, group);
        if (keyValue in nodeByKeyValue) {
          exit[i] = node;
        } else {
          nodeByKeyValue[keyValue] = node;
        }
      }
    }

    // Compute the key for each datum.
    // If there a node associated with this key, join and add it to update.
    // If there is not (or the key is a duplicate), add it to enter.
    for (i = 0; i < dataLength; ++i) {
      keyValue = keyPrefix + key.call(parent, data[i], i, data);
      if (node = nodeByKeyValue[keyValue]) {
        update[i] = node;
        node.__data__ = data[i];
        nodeByKeyValue[keyValue] = null;
      } else {
        enter[i] = new EnterNode(parent, data[i]);
      }
    }

    // Add any remaining nodes that were not bound to data to exit.
    for (i = 0; i < groupLength; ++i) {
      if ((node = group[i]) && (nodeByKeyValue[keyValues[i]] === node)) {
        exit[i] = node;
      }
    }
  }

  function selection_data(value, key) {
    if (!value) {
      data = new Array(this.size()), j = -1;
      this.each(function(d) { data[++j] = d; });
      return data;
    }

    var bind = key ? bindKey : bindIndex,
        parents = this._parents,
        groups = this._groups;

    if (typeof value !== "function") value = constant$2(value);

    for (var m = groups.length, update = new Array(m), enter = new Array(m), exit = new Array(m), j = 0; j < m; ++j) {
      var parent = parents[j],
          group = groups[j],
          groupLength = group.length,
          data = value.call(parent, parent && parent.__data__, j, parents),
          dataLength = data.length,
          enterGroup = enter[j] = new Array(dataLength),
          updateGroup = update[j] = new Array(dataLength),
          exitGroup = exit[j] = new Array(groupLength);

      bind(parent, group, enterGroup, updateGroup, exitGroup, data, key);

      // Now connect the enter nodes to their following update node, such that
      // appendChild can insert the materialized enter node before this node,
      // rather than at the end of the parent node.
      for (var i0 = 0, i1 = 0, previous, next; i0 < dataLength; ++i0) {
        if (previous = enterGroup[i0]) {
          if (i0 >= i1) i1 = i0 + 1;
          while (!(next = updateGroup[i1]) && ++i1 < dataLength);
          previous._next = next || null;
        }
      }
    }

    update = new Selection(update, parents);
    update._enter = enter;
    update._exit = exit;
    return update;
  }

  function selection_exit() {
    return new Selection(this._exit || this._groups.map(sparse), this._parents);
  }

  function selection_join(onenter, onupdate, onexit) {
    var enter = this.enter(), update = this, exit = this.exit();
    enter = typeof onenter === "function" ? onenter(enter) : enter.append(onenter + "");
    if (onupdate != null) update = onupdate(update);
    if (onexit == null) exit.remove(); else onexit(exit);
    return enter && update ? enter.merge(update).order() : update;
  }

  function selection_merge(selection) {

    for (var groups0 = this._groups, groups1 = selection._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) {
      for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) {
        if (node = group0[i] || group1[i]) {
          merge[i] = node;
        }
      }
    }

    for (; j < m0; ++j) {
      merges[j] = groups0[j];
    }

    return new Selection(merges, this._parents);
  }

  function selection_order() {

    for (var groups = this._groups, j = -1, m = groups.length; ++j < m;) {
      for (var group = groups[j], i = group.length - 1, next = group[i], node; --i >= 0;) {
        if (node = group[i]) {
          if (next && node.compareDocumentPosition(next) ^ 4) next.parentNode.insertBefore(node, next);
          next = node;
        }
      }
    }

    return this;
  }

  function selection_sort(compare) {
    if (!compare) compare = ascending$1;

    function compareNode(a, b) {
      return a && b ? compare(a.__data__, b.__data__) : !a - !b;
    }

    for (var groups = this._groups, m = groups.length, sortgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, sortgroup = sortgroups[j] = new Array(n), node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          sortgroup[i] = node;
        }
      }
      sortgroup.sort(compareNode);
    }

    return new Selection(sortgroups, this._parents).order();
  }

  function ascending$1(a, b) {
    return a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
  }

  function selection_call() {
    var callback = arguments[0];
    arguments[0] = this;
    callback.apply(null, arguments);
    return this;
  }

  function selection_nodes() {
    var nodes = new Array(this.size()), i = -1;
    this.each(function() { nodes[++i] = this; });
    return nodes;
  }

  function selection_node() {

    for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
      for (var group = groups[j], i = 0, n = group.length; i < n; ++i) {
        var node = group[i];
        if (node) return node;
      }
    }

    return null;
  }

  function selection_size() {
    var size = 0;
    this.each(function() { ++size; });
    return size;
  }

  function selection_empty() {
    return !this.node();
  }

  function selection_each(callback) {

    for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
      for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) {
        if (node = group[i]) callback.call(node, node.__data__, i, group);
      }
    }

    return this;
  }

  function attrRemove(name) {
    return function() {
      this.removeAttribute(name);
    };
  }

  function attrRemoveNS(fullname) {
    return function() {
      this.removeAttributeNS(fullname.space, fullname.local);
    };
  }

  function attrConstant(name, value) {
    return function() {
      this.setAttribute(name, value);
    };
  }

  function attrConstantNS(fullname, value) {
    return function() {
      this.setAttributeNS(fullname.space, fullname.local, value);
    };
  }

  function attrFunction(name, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) this.removeAttribute(name);
      else this.setAttribute(name, v);
    };
  }

  function attrFunctionNS(fullname, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) this.removeAttributeNS(fullname.space, fullname.local);
      else this.setAttributeNS(fullname.space, fullname.local, v);
    };
  }

  function selection_attr(name, value) {
    var fullname = namespace(name);

    if (arguments.length < 2) {
      var node = this.node();
      return fullname.local
          ? node.getAttributeNS(fullname.space, fullname.local)
          : node.getAttribute(fullname);
    }

    return this.each((value == null
        ? (fullname.local ? attrRemoveNS : attrRemove) : (typeof value === "function"
        ? (fullname.local ? attrFunctionNS : attrFunction)
        : (fullname.local ? attrConstantNS : attrConstant)))(fullname, value));
  }

  function defaultView(node) {
    return (node.ownerDocument && node.ownerDocument.defaultView) // node is a Node
        || (node.document && node) // node is a Window
        || node.defaultView; // node is a Document
  }

  function styleRemove(name) {
    return function() {
      this.style.removeProperty(name);
    };
  }

  function styleConstant(name, value, priority) {
    return function() {
      this.style.setProperty(name, value, priority);
    };
  }

  function styleFunction(name, value, priority) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) this.style.removeProperty(name);
      else this.style.setProperty(name, v, priority);
    };
  }

  function selection_style(name, value, priority) {
    return arguments.length > 1
        ? this.each((value == null
              ? styleRemove : typeof value === "function"
              ? styleFunction
              : styleConstant)(name, value, priority == null ? "" : priority))
        : styleValue(this.node(), name);
  }

  function styleValue(node, name) {
    return node.style.getPropertyValue(name)
        || defaultView(node).getComputedStyle(node, null).getPropertyValue(name);
  }

  function propertyRemove(name) {
    return function() {
      delete this[name];
    };
  }

  function propertyConstant(name, value) {
    return function() {
      this[name] = value;
    };
  }

  function propertyFunction(name, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) delete this[name];
      else this[name] = v;
    };
  }

  function selection_property(name, value) {
    return arguments.length > 1
        ? this.each((value == null
            ? propertyRemove : typeof value === "function"
            ? propertyFunction
            : propertyConstant)(name, value))
        : this.node()[name];
  }

  function classArray(string) {
    return string.trim().split(/^|\s+/);
  }

  function classList(node) {
    return node.classList || new ClassList(node);
  }

  function ClassList(node) {
    this._node = node;
    this._names = classArray(node.getAttribute("class") || "");
  }

  ClassList.prototype = {
    add: function(name) {
      var i = this._names.indexOf(name);
      if (i < 0) {
        this._names.push(name);
        this._node.setAttribute("class", this._names.join(" "));
      }
    },
    remove: function(name) {
      var i = this._names.indexOf(name);
      if (i >= 0) {
        this._names.splice(i, 1);
        this._node.setAttribute("class", this._names.join(" "));
      }
    },
    contains: function(name) {
      return this._names.indexOf(name) >= 0;
    }
  };

  function classedAdd(node, names) {
    var list = classList(node), i = -1, n = names.length;
    while (++i < n) list.add(names[i]);
  }

  function classedRemove(node, names) {
    var list = classList(node), i = -1, n = names.length;
    while (++i < n) list.remove(names[i]);
  }

  function classedTrue(names) {
    return function() {
      classedAdd(this, names);
    };
  }

  function classedFalse(names) {
    return function() {
      classedRemove(this, names);
    };
  }

  function classedFunction(names, value) {
    return function() {
      (value.apply(this, arguments) ? classedAdd : classedRemove)(this, names);
    };
  }

  function selection_classed(name, value) {
    var names = classArray(name + "");

    if (arguments.length < 2) {
      var list = classList(this.node()), i = -1, n = names.length;
      while (++i < n) if (!list.contains(names[i])) return false;
      return true;
    }

    return this.each((typeof value === "function"
        ? classedFunction : value
        ? classedTrue
        : classedFalse)(names, value));
  }

  function textRemove() {
    this.textContent = "";
  }

  function textConstant(value) {
    return function() {
      this.textContent = value;
    };
  }

  function textFunction(value) {
    return function() {
      var v = value.apply(this, arguments);
      this.textContent = v == null ? "" : v;
    };
  }

  function selection_text(value) {
    return arguments.length
        ? this.each(value == null
            ? textRemove : (typeof value === "function"
            ? textFunction
            : textConstant)(value))
        : this.node().textContent;
  }

  function htmlRemove() {
    this.innerHTML = "";
  }

  function htmlConstant(value) {
    return function() {
      this.innerHTML = value;
    };
  }

  function htmlFunction(value) {
    return function() {
      var v = value.apply(this, arguments);
      this.innerHTML = v == null ? "" : v;
    };
  }

  function selection_html(value) {
    return arguments.length
        ? this.each(value == null
            ? htmlRemove : (typeof value === "function"
            ? htmlFunction
            : htmlConstant)(value))
        : this.node().innerHTML;
  }

  function raise() {
    if (this.nextSibling) this.parentNode.appendChild(this);
  }

  function selection_raise() {
    return this.each(raise);
  }

  function lower() {
    if (this.previousSibling) this.parentNode.insertBefore(this, this.parentNode.firstChild);
  }

  function selection_lower() {
    return this.each(lower);
  }

  function selection_append(name) {
    var create = typeof name === "function" ? name : creator(name);
    return this.select(function() {
      return this.appendChild(create.apply(this, arguments));
    });
  }

  function constantNull() {
    return null;
  }

  function selection_insert(name, before) {
    var create = typeof name === "function" ? name : creator(name),
        select = before == null ? constantNull : typeof before === "function" ? before : selector(before);
    return this.select(function() {
      return this.insertBefore(create.apply(this, arguments), select.apply(this, arguments) || null);
    });
  }

  function remove() {
    var parent = this.parentNode;
    if (parent) parent.removeChild(this);
  }

  function selection_remove() {
    return this.each(remove);
  }

  function selection_cloneShallow() {
    var clone = this.cloneNode(false), parent = this.parentNode;
    return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
  }

  function selection_cloneDeep() {
    var clone = this.cloneNode(true), parent = this.parentNode;
    return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
  }

  function selection_clone(deep) {
    return this.select(deep ? selection_cloneDeep : selection_cloneShallow);
  }

  function selection_datum(value) {
    return arguments.length
        ? this.property("__data__", value)
        : this.node().__data__;
  }

  var filterEvents = {};

  var event = null;

  if (typeof document !== "undefined") {
    var element = document.documentElement;
    if (!("onmouseenter" in element)) {
      filterEvents = {mouseenter: "mouseover", mouseleave: "mouseout"};
    }
  }

  function filterContextListener(listener, index, group) {
    listener = contextListener(listener, index, group);
    return function(event) {
      var related = event.relatedTarget;
      if (!related || (related !== this && !(related.compareDocumentPosition(this) & 8))) {
        listener.call(this, event);
      }
    };
  }

  function contextListener(listener, index, group) {
    return function(event1) {
      var event0 = event; // Events can be reentrant (e.g., focus).
      event = event1;
      try {
        listener.call(this, this.__data__, index, group);
      } finally {
        event = event0;
      }
    };
  }

  function parseTypenames$1(typenames) {
    return typenames.trim().split(/^|\s+/).map(function(t) {
      var name = "", i = t.indexOf(".");
      if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
      return {type: t, name: name};
    });
  }

  function onRemove(typename) {
    return function() {
      var on = this.__on;
      if (!on) return;
      for (var j = 0, i = -1, m = on.length, o; j < m; ++j) {
        if (o = on[j], (!typename.type || o.type === typename.type) && o.name === typename.name) {
          this.removeEventListener(o.type, o.listener, o.capture);
        } else {
          on[++i] = o;
        }
      }
      if (++i) on.length = i;
      else delete this.__on;
    };
  }

  function onAdd(typename, value, capture) {
    var wrap = filterEvents.hasOwnProperty(typename.type) ? filterContextListener : contextListener;
    return function(d, i, group) {
      var on = this.__on, o, listener = wrap(value, i, group);
      if (on) for (var j = 0, m = on.length; j < m; ++j) {
        if ((o = on[j]).type === typename.type && o.name === typename.name) {
          this.removeEventListener(o.type, o.listener, o.capture);
          this.addEventListener(o.type, o.listener = listener, o.capture = capture);
          o.value = value;
          return;
        }
      }
      this.addEventListener(typename.type, listener, capture);
      o = {type: typename.type, name: typename.name, value: value, listener: listener, capture: capture};
      if (!on) this.__on = [o];
      else on.push(o);
    };
  }

  function selection_on(typename, value, capture) {
    var typenames = parseTypenames$1(typename + ""), i, n = typenames.length, t;

    if (arguments.length < 2) {
      var on = this.node().__on;
      if (on) for (var j = 0, m = on.length, o; j < m; ++j) {
        for (i = 0, o = on[j]; i < n; ++i) {
          if ((t = typenames[i]).type === o.type && t.name === o.name) {
            return o.value;
          }
        }
      }
      return;
    }

    on = value ? onAdd : onRemove;
    if (capture == null) capture = false;
    for (i = 0; i < n; ++i) this.each(on(typenames[i], value, capture));
    return this;
  }

  function customEvent(event1, listener, that, args) {
    var event0 = event;
    event1.sourceEvent = event;
    event = event1;
    try {
      return listener.apply(that, args);
    } finally {
      event = event0;
    }
  }

  function dispatchEvent(node, type, params) {
    var window = defaultView(node),
        event = window.CustomEvent;

    if (typeof event === "function") {
      event = new event(type, params);
    } else {
      event = window.document.createEvent("Event");
      if (params) event.initEvent(type, params.bubbles, params.cancelable), event.detail = params.detail;
      else event.initEvent(type, false, false);
    }

    node.dispatchEvent(event);
  }

  function dispatchConstant(type, params) {
    return function() {
      return dispatchEvent(this, type, params);
    };
  }

  function dispatchFunction(type, params) {
    return function() {
      return dispatchEvent(this, type, params.apply(this, arguments));
    };
  }

  function selection_dispatch(type, params) {
    return this.each((typeof params === "function"
        ? dispatchFunction
        : dispatchConstant)(type, params));
  }

  var root = [null];

  function Selection(groups, parents) {
    this._groups = groups;
    this._parents = parents;
  }

  function selection() {
    return new Selection([[document.documentElement]], root);
  }

  Selection.prototype = selection.prototype = {
    constructor: Selection,
    select: selection_select,
    selectAll: selection_selectAll,
    filter: selection_filter,
    data: selection_data,
    enter: selection_enter,
    exit: selection_exit,
    join: selection_join,
    merge: selection_merge,
    order: selection_order,
    sort: selection_sort,
    call: selection_call,
    nodes: selection_nodes,
    node: selection_node,
    size: selection_size,
    empty: selection_empty,
    each: selection_each,
    attr: selection_attr,
    style: selection_style,
    property: selection_property,
    classed: selection_classed,
    text: selection_text,
    html: selection_html,
    raise: selection_raise,
    lower: selection_lower,
    append: selection_append,
    insert: selection_insert,
    remove: selection_remove,
    clone: selection_clone,
    datum: selection_datum,
    on: selection_on,
    dispatch: selection_dispatch
  };

  function select(selector) {
    return typeof selector === "string"
        ? new Selection([[document.querySelector(selector)]], [document.documentElement])
        : new Selection([[selector]], root);
  }

  function sourceEvent() {
    var current = event, source;
    while (source = current.sourceEvent) current = source;
    return current;
  }

  function point(node, event) {
    var svg = node.ownerSVGElement || node;

    if (svg.createSVGPoint) {
      var point = svg.createSVGPoint();
      point.x = event.clientX, point.y = event.clientY;
      point = point.matrixTransform(node.getScreenCTM().inverse());
      return [point.x, point.y];
    }

    var rect = node.getBoundingClientRect();
    return [event.clientX - rect.left - node.clientLeft, event.clientY - rect.top - node.clientTop];
  }

  function mouse(node) {
    var event = sourceEvent();
    if (event.changedTouches) event = event.changedTouches[0];
    return point(node, event);
  }

  function touch(node, touches, identifier) {
    if (arguments.length < 3) identifier = touches, touches = sourceEvent().changedTouches;

    for (var i = 0, n = touches ? touches.length : 0, touch; i < n; ++i) {
      if ((touch = touches[i]).identifier === identifier) {
        return point(node, touch);
      }
    }

    return null;
  }

  function nopropagation() {
    event.stopImmediatePropagation();
  }

  function noevent() {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function nodrag(view) {
    var root = view.document.documentElement,
        selection = select(view).on("dragstart.drag", noevent, true);
    if ("onselectstart" in root) {
      selection.on("selectstart.drag", noevent, true);
    } else {
      root.__noselect = root.style.MozUserSelect;
      root.style.MozUserSelect = "none";
    }
  }

  function yesdrag(view, noclick) {
    var root = view.document.documentElement,
        selection = select(view).on("dragstart.drag", null);
    if (noclick) {
      selection.on("click.drag", noevent, true);
      setTimeout(function() { selection.on("click.drag", null); }, 0);
    }
    if ("onselectstart" in root) {
      selection.on("selectstart.drag", null);
    } else {
      root.style.MozUserSelect = root.__noselect;
      delete root.__noselect;
    }
  }

  function constant$3(x) {
    return function() {
      return x;
    };
  }

  function DragEvent(target, type, subject, id, active, x, y, dx, dy, dispatch) {
    this.target = target;
    this.type = type;
    this.subject = subject;
    this.identifier = id;
    this.active = active;
    this.x = x;
    this.y = y;
    this.dx = dx;
    this.dy = dy;
    this._ = dispatch;
  }

  DragEvent.prototype.on = function() {
    var value = this._.on.apply(this._, arguments);
    return value === this._ ? this : value;
  };

  // Ignore right-click, since that should open the context menu.
  function defaultFilter() {
    return !event.ctrlKey && !event.button;
  }

  function defaultContainer() {
    return this.parentNode;
  }

  function defaultSubject(d) {
    return d == null ? {x: event.x, y: event.y} : d;
  }

  function defaultTouchable() {
    return navigator.maxTouchPoints || ("ontouchstart" in this);
  }

  function drag() {
    var filter = defaultFilter,
        container = defaultContainer,
        subject = defaultSubject,
        touchable = defaultTouchable,
        gestures = {},
        listeners = dispatch("start", "drag", "end"),
        active = 0,
        mousedownx,
        mousedowny,
        mousemoving,
        touchending,
        clickDistance2 = 0;

    function drag(selection) {
      selection
          .on("mousedown.drag", mousedowned)
        .filter(touchable)
          .on("touchstart.drag", touchstarted)
          .on("touchmove.drag", touchmoved)
          .on("touchend.drag touchcancel.drag", touchended)
          .style("touch-action", "none")
          .style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
    }

    function mousedowned() {
      if (touchending || !filter.apply(this, arguments)) return;
      var gesture = beforestart("mouse", container.apply(this, arguments), mouse, this, arguments);
      if (!gesture) return;
      select(event.view).on("mousemove.drag", mousemoved, true).on("mouseup.drag", mouseupped, true);
      nodrag(event.view);
      nopropagation();
      mousemoving = false;
      mousedownx = event.clientX;
      mousedowny = event.clientY;
      gesture("start");
    }

    function mousemoved() {
      noevent();
      if (!mousemoving) {
        var dx = event.clientX - mousedownx, dy = event.clientY - mousedowny;
        mousemoving = dx * dx + dy * dy > clickDistance2;
      }
      gestures.mouse("drag");
    }

    function mouseupped() {
      select(event.view).on("mousemove.drag mouseup.drag", null);
      yesdrag(event.view, mousemoving);
      noevent();
      gestures.mouse("end");
    }

    function touchstarted() {
      if (!filter.apply(this, arguments)) return;
      var touches = event.changedTouches,
          c = container.apply(this, arguments),
          n = touches.length, i, gesture;

      for (i = 0; i < n; ++i) {
        if (gesture = beforestart(touches[i].identifier, c, touch, this, arguments)) {
          nopropagation();
          gesture("start");
        }
      }
    }

    function touchmoved() {
      var touches = event.changedTouches,
          n = touches.length, i, gesture;

      for (i = 0; i < n; ++i) {
        if (gesture = gestures[touches[i].identifier]) {
          noevent();
          gesture("drag");
        }
      }
    }

    function touchended() {
      var touches = event.changedTouches,
          n = touches.length, i, gesture;

      if (touchending) clearTimeout(touchending);
      touchending = setTimeout(function() { touchending = null; }, 500); // Ghost clicks are delayed!
      for (i = 0; i < n; ++i) {
        if (gesture = gestures[touches[i].identifier]) {
          nopropagation();
          gesture("end");
        }
      }
    }

    function beforestart(id, container, point, that, args) {
      var p = point(container, id), s, dx, dy,
          sublisteners = listeners.copy();

      if (!customEvent(new DragEvent(drag, "beforestart", s, id, active, p[0], p[1], 0, 0, sublisteners), function() {
        if ((event.subject = s = subject.apply(that, args)) == null) return false;
        dx = s.x - p[0] || 0;
        dy = s.y - p[1] || 0;
        return true;
      })) return;

      return function gesture(type) {
        var p0 = p, n;
        switch (type) {
          case "start": gestures[id] = gesture, n = active++; break;
          case "end": delete gestures[id], --active; // nobreak
          case "drag": p = point(container, id), n = active; break;
        }
        customEvent(new DragEvent(drag, type, s, id, n, p[0] + dx, p[1] + dy, p[0] - p0[0], p[1] - p0[1], sublisteners), sublisteners.apply, sublisteners, [type, that, args]);
      };
    }

    drag.filter = function(_) {
      return arguments.length ? (filter = typeof _ === "function" ? _ : constant$3(!!_), drag) : filter;
    };

    drag.container = function(_) {
      return arguments.length ? (container = typeof _ === "function" ? _ : constant$3(_), drag) : container;
    };

    drag.subject = function(_) {
      return arguments.length ? (subject = typeof _ === "function" ? _ : constant$3(_), drag) : subject;
    };

    drag.touchable = function(_) {
      return arguments.length ? (touchable = typeof _ === "function" ? _ : constant$3(!!_), drag) : touchable;
    };

    drag.on = function() {
      var value = listeners.on.apply(listeners, arguments);
      return value === listeners ? drag : value;
    };

    drag.clickDistance = function(_) {
      return arguments.length ? (clickDistance2 = (_ = +_) * _, drag) : Math.sqrt(clickDistance2);
    };

    return drag;
  }

  // Copyright 2018 The Distill Template Authors

  const T$a = Template('d-slider', `
<style>
  :host {
    position: relative;
    display: inline-block;
  }

  :host(:focus) {
    outline: none;
  }

  .background {
    padding: 9px 0;
    color: white;
    position: relative;
  }

  .track {
    height: 3px;
    width: 100%;
    border-radius: 2px;
    background-color: var(--plx-rule);
  }

  .track-fill {
    position: absolute;
    top: 9px;
    height: 3px;
    border-radius: 4px;
    background-color: var(--plx-gold);
  }

  .knob-container {
    position: absolute;
    top: 10px;
  }

  .knob {
    position: absolute;
    top: -6px;
    left: -6px;
    width: 13px;
    height: 13px;
    background-color: var(--plx-gold);
    border-radius: 50%;
    transition-property: transform;
    transition-duration: 0.18s;
    transition-timing-function: ease;
  }
  .mousedown .knob {
    transform: scale(1.5);
  }

  .knob-highlight {
    position: absolute;
    top: -6px;
    left: -6px;
    width: 13px;
    height: 13px;
    background-color: color-mix(in srgb, var(--plx-gold) 18%, transparent);
    border-radius: 50%;
    transition-property: transform;
    transition-duration: 0.18s;
    transition-timing-function: ease;
  }

  .focus .knob-highlight {
    transform: scale(2);
  }

  .ticks {
    position: absolute;
    top: 16px;
    height: 4px;
    width: 100%;
    z-index: -1;
  }

  .ticks .tick {
    position: absolute;
    height: 100%;
    border-left: 1px solid var(--plx-rule);
  }

</style>

  <div class='background'>
    <div class='track'></div>
    <div class='track-fill'></div>
    <div class='knob-container'>
      <div class='knob-highlight'></div>
      <div class='knob'></div>
    </div>
    <div class='ticks'></div>
  </div>
`);

  // ARIA
  // If the slider has a visible label, it is referenced by aria-labelledby on the slider element. Otherwise, the slider element has a label provided by aria-label.
  // If the slider is vertically oriented, it has aria-orientation set to vertical. The default value of aria-orientation for a slider is horizontal.

  const keyCodes = {
    left: 37,
    up: 38,
    right: 39,
    down: 40,
    pageUp: 33,
    pageDown: 34,
    end: 35,
    home: 36
  };

  class Slider extends T$a(HTMLElement) {


    connectedCallback() {
      this.connected = true;
      this.setAttribute('role', 'slider');
      // Makes the element tab-able.
      if (!this.hasAttribute('tabindex')) { this.setAttribute('tabindex', 0); }

      // Keeps track of keyboard vs. mouse interactions for focus rings
      this.mouseEvent = false;

      // Handles to shadow DOM elements
      this.knob = this.root.querySelector('.knob-container');
      this.background = this.root.querySelector('.background');
      this.trackFill = this.root.querySelector('.track-fill');
      this.track = this.root.querySelector('.track');

      // Default values for attributes
      this.min = this.min ? this.min : 0;
      this.max = this.max ? this.max : 100;
      this.scale = linear$1().domain([this.min, this.max]).range([0, 1]).clamp(true);

      this.origin = this.origin !== undefined ? this.origin : this.min;
      this.step = this.step ? this.step : 1;
      this.update(this.value ? this.value : 0);

      this.ticks = this.ticks ? this.ticks : false;
      this.renderTicks();

      this.drag = drag()
        .container(this.background)
        .on('start', () => {
          this.mouseEvent = true;
          this.background.classList.add('mousedown');
          this.changeValue = this.value;
          this.dragUpdate();
        })
        .on('drag', () => {
          this.dragUpdate();
        })
        .on('end', () => {
          this.mouseEvent = false;
          this.background.classList.remove('mousedown');
          this.dragUpdate();
          if (this.changeValue !== this.value) this.dispatchChange();
          this.changeValue = this.value;
        });
      this.drag(select(this.background));

      this.addEventListener('focusin', () => {
        if(!this.mouseEvent) {
          this.background.classList.add('focus');
        }
      });
      this.addEventListener('focusout', () => {
        this.background.classList.remove('focus');
      });
      this.addEventListener('keydown', this.onKeyDown);

    }

    static get observedAttributes() {return ['min', 'max', 'value', 'step', 'ticks', 'origin', 'tickValues', 'tickLabels']; }

    attributeChangedCallback(attr, oldValue, newValue) {
      if (isNaN(newValue) || newValue === undefined || newValue === null) return;
      if (attr == 'min') {
        this.min = +newValue;
        this.setAttribute('aria-valuemin', this.min);
      }
      if (attr == 'max') {
        this.max = +newValue;
        this.setAttribute('aria-valuemax', this.max);
      }
      if (attr == 'value') {
        this.update(+newValue);
      }
      if (attr == 'origin') {
        this.origin = +newValue;
        // this.update(this.value);
      }
      if (attr == 'step') {
        if (newValue > 0) {
          this.step = +newValue;
        }
      }
      if (attr == 'ticks') {
        this.ticks = (newValue === '' ? true : newValue);
      }
    }

    onKeyDown(event) {
      this.changeValue = this.value;
      let stopPropagation = false;
      switch (event.keyCode) {
      case keyCodes.left:
      case keyCodes.down:
        this.update(this.value - this.step);
        stopPropagation = true;
        break;
      case keyCodes.right:
      case keyCodes.up:
        this.update(this.value + this.step);
        stopPropagation = true;
        break;
      case keyCodes.pageUp:
        this.update(this.value + this.step * 10);
        stopPropagation = true;
        break;

      case keyCodes.pageDown:
        this.update(this.value + this.step * 10);
        stopPropagation = true;
        break;
      case keyCodes.home:
        this.update(this.min);
        stopPropagation = true;
        break;
      case keyCodes.end:
        this.update(this.max);
        stopPropagation = true;
        break;
      }
      if (stopPropagation) {
        this.background.classList.add('focus');
        event.preventDefault();
        event.stopPropagation();
        if (this.changeValue !== this.value) this.dispatchChange();
      }
    }

    validateValueRange(min, max, value) {
      return Math.max(Math.min(max, value), min);
    }

    quantizeValue(value, step) {
      return Math.round(value / step) * step;
    }

    dragUpdate() {
      const bbox = this.background.getBoundingClientRect();
      const x = event.x;
      const width = bbox.width;
      this.update(this.scale.invert(x / width));
    }

    update(value) {
      let v = value;
      if (this.step !== 'any') {
        v = this.quantizeValue(value, this.step);
      }
      v = this.validateValueRange(this.min, this.max, v);
      if (this.connected) {
        this.knob.style.left = this.scale(v) * 100 + '%';
        this.trackFill.style.width = this.scale(this.min + Math.abs(v - this.origin)) * 100 + '%';
        this.trackFill.style.left = this.scale(Math.min(v, this.origin)) * 100 + '%';
      }
      if (this.value !== v) {
        this.value = v;
        this.setAttribute('aria-valuenow', this.value);
        this.dispatchInput();
      }
    }

    // Dispatches only on a committed change (basically only on mouseup).
    dispatchChange() {
      const e = new Event('change');
      this.dispatchEvent(e, {});
    }

    // Dispatches on each value change.
    dispatchInput() {
      const e = new Event('input');
      this.dispatchEvent(e, {});
    }

    renderTicks() {
      const ticksContainer = this.root.querySelector('.ticks');
      if (this.ticks !== false) {
        let tickData = [];
        if (this.ticks > 0) {
          tickData = this.scale.ticks(this.ticks);
        } else if (this.step === 'any') {
          tickData = this.scale.ticks();
        } else {
          tickData = range(this.min, this.max + 1e-6, this.step);
        }
        tickData.forEach(d => {
          const tick = document.createElement('div');
          tick.classList.add('tick');
          tick.style.left = this.scale(d) * 100 + '%';
          ticksContainer.appendChild(tick);
        });
      } else {
        ticksContainer.style.display = 'none';
      }
    }
  }

  // Copyright 2018 The Distill Template Authors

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
  const headerTemplate = `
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

  // Copyright 2018 The Distill Template Authors

  const T$b = Template('distill-header', headerTemplate, false);

  class DistillHeader extends T$b(HTMLElement) {

    connectedCallback() {
      super.connectedCallback();
      const toggle = this.querySelector('.theme-toggle');
      if (toggle && !toggle.hasAttribute('data-bound')) {
        toggle.setAttribute('data-bound', '');
        toggle.addEventListener('click', () => cycleTheme());
      }
    }

  }

  // Copyright 2018 The Distill Template Authors

  const styles$2 = `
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

  function appendixTemplate(frontMatter) {
    let html = styles$2;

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

  class DistillAppendix extends HTMLElement {

    static get is() { return 'distill-appendix'; }

    set frontMatter(frontMatter) {
      this.innerHTML = appendixTemplate(frontMatter);
    }

  }

  // Copyright 2018 The Distill Template Authors

  const year$1 = new Date().getFullYear();
  const links = nav.map(({ label, href }) => `<a href="${href}">${label}</a>`).join('<span aria-hidden="true">·</span>');

  const footerTemplate = `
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
  <span>${footerText(year$1)}</span>
  <nav class="links" aria-label="Footer">${links}</nav>
</div>
`;

  // Copyright 2018 The Distill Template Authors

  const T$c = Template('distill-footer', footerTemplate);

  class DistillFooter extends T$c(HTMLElement) {

  }

  // Copyright 2018 The Distill Template Authors

  /* While the template script runs in <head>: the site's light or dark theme,
     before anything is drawn, and any bundled fonts. The page sets its own
     favicon. */
  initTheme();
  addFonts(document);

  let templateIsLoading = false;
  let runlevel = 0;
  const initialize = function() {
    if (window.distill.runlevel < 1) {
      throw new Error("Insufficient Runlevel for Distill Template!");
    }

    /* 1. Flag that we're being loaded */
    if ("distill" in window && window.distill.templateIsLoading) {
      throw new Error(
        "Runlevel 1: Distill Template is getting loaded more than once, aborting!"
      );
    } else {
      window.distill.templateIsLoading = true;
      console.debug("Runlevel 1: Distill Template has started loading.");
    }

    /* 2. Add styles if they weren't added during prerendering */
    makeStyleTag(document);
    console.debug("Runlevel 1: Static Distill styles have been added.");
    console.debug("Runlevel 1->2.");
    window.distill.runlevel += 1;

    /* 3. Register Controller listener functions */
    /* Needs to happen before components to their connected callbacks have a controller to talk to. */
    for (const [functionName, callback] of Object.entries(Controller.listeners)) {
      if (typeof callback === "function") {
        document.addEventListener(functionName, callback);
      } else {
        console.error("Runlevel 2: Controller listeners need to be functions!");
      }
    }
    console.debug("Runlevel 2: We can now listen to controller events.");
    console.debug("Runlevel 2->3.");
    window.distill.runlevel += 1;

    /* 4. Register components */
    const components = [
      Abstract, Appendix, Article, Bibliography, Byline, Cite, CitationList, Code,
      Footnote, FootnoteList, FrontMatter$1, HoverBox, Title, DMath, References, TOC, Figure,
      Slider, Interstitial
    ];

    const distillComponents = [DistillHeader, DistillAppendix, DistillFooter];

    if (window.distill.runlevel < 2) {
      throw new Error("Insufficient Runlevel for adding custom elements!");
    }
    const allComponents = components.concat(distillComponents);
    for (const component of allComponents) {
      console.debug("Runlevel 2: Registering custom element: " + component.is);
      customElements.define(component.is, component);
    }

    console.debug(
      "Runlevel 3: Distill Template finished registering custom elements."
    );
    console.debug("Runlevel 3->4.");
    window.distill.runlevel += 1;

    // If template was added after DOMContentLoaded we may have missed that event.
    // Controller will check for that case, so trigger the event explicitly:
    if (domContentLoaded()) {
      Controller.listeners.DOMContentLoaded();
    }

    console.debug("Runlevel 4: Distill Template initialisation complete.");
    window.distill.templateIsLoading = false;
    window.distill.templateHasLoaded = true;
  };

  window.distill = { runlevel, initialize, templateIsLoading };

  /* 0. Check browser feature support; synchronously polyfill if needed */
  if (Polyfills.browserSupportsAllFeatures()) {
    console.debug("Runlevel 0: No need for polyfills.");
    console.debug("Runlevel 0->1.");
    window.distill.runlevel += 1;
    window.distill.initialize();
  } else {
    console.debug("Runlevel 0: Distill Template is loading polyfills.");
    Polyfills.load(window.distill.initialize);
  }

})));
//# sourceMappingURL=template.v2.js.map
