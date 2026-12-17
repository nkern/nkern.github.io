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

export function themeSetting() {
  return stored();
}

export function computedTheme(setting = stored()) {
  if (setting === 'system') return media && media.matches ? 'dark' : 'light';
  return setting;
}

export function applyTheme(setting = stored()) {
  const root = document.documentElement;
  const theme = computedTheme(setting);
  root.classList.toggle('dark', theme === 'dark');
  root.setAttribute('data-theme-setting', setting);
  document.dispatchEvent(new CustomEvent('themechange', { detail: { setting, theme } }));
}

// The same order as the site's toggle: system, then light, then dark.
export function cycleTheme() {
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
export function initTheme() {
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
