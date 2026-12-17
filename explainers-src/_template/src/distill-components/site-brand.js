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
export const SITE_NAME = 'Nicholas Kern';
export const SITE_NAME_BOLD = 'Nicholas';
export const SITE_URL = '/';

// Tabs on the right of the header, in order.
export const nav = [
  { label: 'blog', href: '/posts/' },
  { label: 'home', href: '/' },
];

// How articles are cited ("…", <journal>, <year>) unless the front matter
// names a journal.
export const JOURNAL = 'nkern.github.io';

// The footer line, as on the rest of the site.
export const footerText = year => `© Copyright ${year} ${SITE_NAME}.`;

// Hostnames where draft password screens (<d-interstitial>) are never shown.
export const PRODUCTION_HOSTNAMES = ['nkern.github.io'];
