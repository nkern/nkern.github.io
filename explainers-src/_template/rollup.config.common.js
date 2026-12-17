// Copyright 2018 The Distill Template Authors
// Modifications copyright 2026 Parallax: inline brand images, ship fonts,
// load plxviz's palette.
// Modifications copyright 2026 Nicholas Kern: no brand images; fonts only if
// any are added; the browser bundle only (no transforms.v2.js).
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

import fs from "fs";
import path from "path";
import resolve from "rollup-plugin-node-resolve";
import string from "rollup-plugin-string";
import commonjs from "rollup-plugin-commonjs";
import babel from '@rollup/plugin-babel';

// The fonts are self-hosted: copy each family's files next to the bundle
// (dist/fonts/), where src/helpers/fonts.js expects them. Each family's
// licence is kept as <family>-OFL.txt.
function copyFonts({ from = "src/assets/fonts", to = "dist/fonts" } = {}) {
  return {
    name: "parallax-copy-fonts",
    writeBundle() {
      // Each build ships exactly the active families and their licence notices.
      fs.rmSync(to, { recursive: true, force: true });
      if (!fs.existsSync(from)) return; // no bundled fonts
      fs.mkdirSync(to, { recursive: true });
      for (const family of fs.readdirSync(from)) {
        for (const file of fs.readdirSync(path.join(from, family))) {
          const name = file === "OFL.txt" ? family + "-OFL.txt" : file;
          fs.copyFileSync(path.join(from, family, file), path.join(to, name));
        }
      }
    }
  };
}

// KaTeX is self-hosted too, in dist/katex/: the script, its styles and the
// WOFF2 fonts (every browser the template supports reads WOFF2).
function copyKatex({ from = "node_modules/katex/dist", to = "dist/katex" } = {}) {
  return {
    name: "parallax-copy-katex",
    writeBundle() {
      fs.mkdirSync(path.join(to, "fonts"), { recursive: true });
      for (const file of ["katex.min.js", "katex.min.css"]) {
        fs.copyFileSync(path.join(from, file), path.join(to, file));
      }
      for (const file of fs.readdirSync(path.join(from, "fonts"))) {
        if (file.endsWith(".woff2")) {
          fs.copyFileSync(path.join(from, "fonts", file), path.join(to, "fonts", file));
        }
      }
      fs.copyFileSync("node_modules/katex/LICENSE", path.join(to, "LICENSE"));
    }
  };
}

// plxviz's palette (src/figures/palette.json) gives the --plx-chart-* properties.
function json() {
  return {
    name: "parallax-json",
    transform(code, id) {
      if (path.extname(id) !== ".json") return null;
      return { code: "export default " + code.trim() + ";", map: { mappings: "" } };
    }
  };
}

const defaultConfig = {
  plugins: [
    json(),
    copyFonts(),
    copyKatex(),
    resolve({
      jsnext: true,
      browser: true
    }),
    commonjs(),
    string({
      include: ["**/*.txt", "**/*.svg", "**/*.html", "**/*.css", "**/*.base64"]
    })
  ]
};

const componentsConfig = {
  input: "src/components.js",
  output: [{ format: "umd", name: "dl", file: "dist/template.v2.js", sourcemap: true }],
  plugins: [
    babel({
      "babelHelpers": "bundled",
      "targets": "defaults"
    })
  ]
};

Object.assign(componentsConfig, defaultConfig);

export default [componentsConfig];
