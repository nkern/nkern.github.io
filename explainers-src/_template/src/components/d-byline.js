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
export function bylineTemplate(frontMatter) {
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

export class Byline extends HTMLElement {

  static get is() { return 'd-byline'; }

  set frontMatter(frontMatter) {
    this.innerHTML = bylineTemplate(frontMatter);
  }

}
