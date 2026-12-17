// Research map on the research page: topics drawn as stars, grouped into four constellations (research areas).
// Papers and their topics live in _data/research_map.yml; the page inlines them as JSON in #rmap-data.
// Hovering a star or constellation name previews it on the map; a click keeps it highlighted and lists its papers.
(() => {
  const data = document.getElementById("rmap-data");
  const svg = document.getElementById("rmap-sky");
  if (!data || !svg) return;
  const PAPERS = JSON.parse(data.textContent).map((p) => ({
    y: p.year,
    t: p.title,
    a: p.authors,
    v: p.venue,
    ax: p.arxiv || "",
    led: p.led ? 1 : 0,
    c: p.topics,
  }));

  const AREAS = {
    radio: "Radio interferometry",
    cosmo: "Cosmology",
    infer: "Statistical inference",
    ai: "AI for science",
  };
  // id, label, area, x, y on a 1000 x 600 sky: one constellation per quadrant, in the order of AREAS.
  const TOPICS = [
    ["calib", "interferometric calibration", "radio", 90, 95],
    ["coupling", "instrument coupling", "radio", 255, 70],
    ["pipelines", "open-source software", "radio", 440, 150],
    ["dataq", "data quality", "radio", 345, 240],
    ["hera", "telescope commissioning", "radio", 210, 190],
    ["imaging", "interferometric imaging", "radio", 95, 270],

    ["transient", "transient reionization", "cosmo", 620, 85],
    ["igm", "IGM heating", "cosmo", 760, 60],
    ["cosmoparams", "cosmological parameters", "cosmo", 905, 95],
    ["cosmicdawn", "Cosmic Dawn astrophysics", "cosmo", 690, 170],
    ["eorlimits", "EoR upper limits", "cosmo", 880, 200],
    ["lim", "line intensity mapping", "cosmo", 760, 270],
    ["psest", "power spectrum estimation", "cosmo", 600, 235],

    ["gp", "Gaussian processes", "infer", 110, 395],
    ["foregrounds", "foreground modeling", "infer", 230, 480],
    ["bayessys", "Bayesian systematics models", "infer", 380, 545],
    ["fwdmodels", "differentiable forward models", "infer", 420, 410],

    ["deeplearning", "deep learning", "ai", 615, 395],
    ["emulators", "emulators & surrogates", "ai", 730, 482],
    ["diffusion", "diffusion models", "ai", 800, 370],
    ["generalization", "generalization", "ai", 905, 445],
    ["density", "density calibration", "ai", 845, 545],
  ].map(([id, label, area, x, y]) => ({ id, label, area, x, y }));

  // Phones: the same four constellations stacked top to bottom.
  const PORTRAIT = {
    calib: [50, 95],
    coupling: [210, 75],
    pipelines: [390, 140],
    dataq: [300, 215],
    hera: [165, 175],
    imaging: [60, 255],
    transient: [40, 375],
    igm: [200, 345],
    cosmoparams: [385, 370],
    cosmicdawn: [130, 445],
    eorlimits: [330, 445],
    lim: [300, 525],
    psest: [60, 520],
    gp: [60, 600],
    foregrounds: [190, 670],
    bayessys: [320, 715],
    fwdmodels: [385, 615],
    deeplearning: [40, 815],
    emulators: [140, 870],
    diffusion: [240, 790],
    generalization: [380, 840],
    density: [300, 920],
  };
  const byId = Object.fromEntries(TOPICS.map((t) => [t.id, t]));
  TOPICS.forEach((t) => (t.papers = PAPERS.filter((p) => p.c.includes(t.id))));
  const SHOW = 3; // papers listed under the map before "See more"

  // ---- links: every pair of topics that share a paper
  const pairs = new Map();
  PAPERS.forEach((p) => {
    for (let i = 0; i < p.c.length; i++)
      for (let j = i + 1; j < p.c.length; j++) {
        const [a, b] = [p.c[i], p.c[j]].sort();
        const k = a + "|" + b;
        if (!pairs.has(k)) pairs.set(k, { a, b, papers: [] });
        pairs.get(k).papers.push(p);
      }
  });
  // Links that are not constellation lines are drawn faintly; a hovered or selected star lights its own
  // (including any to other constellations).
  const EDGES = [...pairs.values()].filter((e) => byId[e.a] && byId[e.b]).map((e) => ({ ...e, kind: "extra" }));
  // Constellation lines: a maximum spanning tree inside each area (most shared papers first, then shortest).
  Object.keys(AREAS).forEach((area) => {
    const ids = TOPICS.filter((t) => t.area === area).map((t) => t.id);
    const parent = Object.fromEntries(ids.map((i) => [i, i]));
    const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    const dist = (e) => Math.hypot(byId[e.a].x - byId[e.b].x, byId[e.a].y - byId[e.b].y);
    EDGES.filter((e) => byId[e.a].area === area && byId[e.b].area === area)
      .sort((p, q) => q.papers.length - p.papers.length || dist(p) - dist(q))
      .forEach((e) => {
        const ra = find(e.a),
          rb = find(e.b);
        if (ra !== rb) {
          parent[ra] = rb;
          e.kind = "tree";
        }
      });
  });

  // ---- state
  let sel = null; // null = nothing selected; {type: "area", id} = one constellation; {type: "topic", id} = one star
  let hover = null; // the same shape, for whatever the pointer is on: the map previews it, the papers panel ignores it
  let orient = null,
    G = null;

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  const gGrat = el("g", { class: "grat", "aria-hidden": "true" }, svg);
  const gScale = el("g", { class: "scale", "aria-hidden": "true" }, svg);
  const gEdges = el("g", { "aria-hidden": "true" }, svg);
  const gNames = el("g", {}, svg);
  const gStars = el("g", {}, svg);

  EDGES.forEach((e) => (e.node = el("line", { class: "edge " + e.kind }, gEdges)));

  const names = Object.keys(AREAS).map((area) => {
    const n = el("text", { class: "cname", tabindex: "0", role: "button", "aria-label": AREAS[area] + " (research area)" }, gNames);
    n.textContent = AREAS[area].toUpperCase();
    n.area = area;
    return n;
  });

  TOPICS.forEach((t) => {
    const g = el("g", { class: "star", tabindex: "0", role: "button" }, gStars);
    t.g = g;
    el("circle", { class: "hit", r: 15 }, g);
    t.halo = el("circle", { class: "halo" }, g);
    t.dot = el("circle", { class: "dot" }, g);
    t.text = el("text", {}, g);
    t.text.textContent = t.label;
    g.dataset.id = t.id;
    const n = t.papers.length;
    g.setAttribute("aria-label", `${t.label}: ${n} paper${n === 1 ? "" : "s"}`);
  });

  // ---- geometry for the two orientations (wide: a 2 x 2 grid of constellations; narrow: stacked)
  const GEO = {
    land: { W: 920, H: 600, fs: 13.5, ns: 17.25, ss: 11, map: (t) => [32 + (t.x / 1000) * 856, 34 + (t.y / 600) * 532] },
    port: { W: 440, H: 960, fs: 14.5, ns: 18, ss: 11.5, map: (t) => PORTRAIT[t.id] },
  };
  const radius = (n) => 2.4 + 2.1 * Math.sqrt(n);
  const INSET = 4; // the inner line of the double frame
  const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  const areaOf = (s) => (!s ? null : s.type === "area" ? s.id : byId[s.id].area);

  function layout(next) {
    orient = next;
    G = GEO[orient];
    svg.setAttribute("viewBox", `0 0 ${G.W} ${G.H}`);
    TOPICS.forEach((t) => {
      [t.bx, t.by] = G.map(t);
      t.r = radius(t.papers.length);
      t.g.setAttribute("transform", `translate(${t.bx} ${t.by})`);
      t.text.setAttribute("font-size", G.fs);
      t.dot.setAttribute("r", t.r);
      t.halo.setAttribute("r", t.r + 8);
    });
    EDGES.forEach((e) => {
      const a = byId[e.a],
        b = byId[e.b];
      e.node.setAttribute("x1", a.bx);
      e.node.setAttribute("y1", a.by);
      e.node.setAttribute("x2", b.bx);
      e.node.setAttribute("y2", b.by);
    });
    names.forEach((n) => n.setAttribute("font-size", G.ns));

    // graticule: converging meridians and gently bowed parallels, like an atlas plate, stopping at the inner frame
    gGrat.replaceChildren();
    const { W, H } = G;
    const I = INSET;
    const line = (d) => el("path", { d }, gGrat);
    for (let k = 1; k < 6; k++) {
      const y = (H * k) / 6;
      line(`M${I} ${y} Q ${W / 2} ${y + H * 0.035} ${W - I} ${y}`);
    }
    const nm = orient === "land" ? 8 : 4;
    for (let k = 1; k < nm; k++) {
      const xb = (W * k) / nm,
        xt = W / 2 + (xb - W / 2) * 0.84,
        at = (y) => xt + ((xb - xt) * y) / H;
      line(`M${at(I)} ${I} L${at(H - I)} ${H - I}`);
    }

    drawScale(nm);
    placeOverview();
  }

  // ---- atlas border: a double frame with a graduated scale, like an old star chart. Declination runs from 0° at
  // the bottom edge to 60° at the top (a parallel every 10°, a tick every degree) and is labelled down the left side;
  // right ascension is labelled along the top in hours, in Roman numerals, increasing to the left (east), with a
  // tick every 10 minutes. Decoration only: the stars are not at real coordinates.
  function drawScale(nm) {
    gScale.replaceChildren();
    const { W, H } = G;
    const I = INSET;
    G.reserved = []; // label boxes that star and constellation labels keep clear of
    el("rect", { class: "neat", x: 0.5, y: 0.5, width: W - 1, height: H - 1 }, gScale);
    el("rect", { class: "neat", x: I + 0.5, y: I + 0.5, width: W - 2 * I - 1, height: H - 2 * I - 1 }, gScale);
    const tick = (x1, y1, x2, y2) => el("line", { class: "tick", x1, y1, x2, y2 }, gScale);
    const label = (cls, text, x, y, anchor) => {
      const n = el("text", { class: cls, x, y, "text-anchor": anchor, "font-size": G.ss }, gScale);
      n.textContent = text;
      return n;
    };

    // declination: a tick every degree on both sides, longer every 5°; the parallels themselves mark every 10°
    for (let d = 1; d < 60; d++) {
      if (d % 10 === 0) continue;
      const y = H - (d * H) / 60,
        len = d % 5 === 0 ? 6 : 3;
      tick(I, y, I + len, y);
      tick(W - I, y, W - I - len, y);
    }
    for (let k = 1; k < 6; k++) {
      const y = (H * k) / 6;
      const n = label("dec", `${60 - 10 * k}°`, I + 7, y + G.ss * 0.34, "start");
      G.reserved.push([I + 3, y - G.ss, I + 11 + n.getComputedTextLength(), y + G.ss]);
    }

    // right ascension: a tick every 10 minutes along the top and bottom, longer every 30; each meridian is an hour
    const top = (f) => W / 2 + ((W * f) / nm - W / 2) * 0.84;
    for (let j = -12; j <= 6 * nm + 12; j++) {
      if (j % 6 === 0 && j > 0 && j < 6 * nm) continue; // drawn meridians reach the frame themselves
      const f = j / 6,
        len = j % 6 === 0 ? 8 : j % 3 === 0 ? 6 : 3;
      const xt = top(f),
        xb = (W * f) / nm;
      if (xt > I + 1 && xt < W - I - 1) tick(xt, I, xt, I + len);
      if (xb > I + 1 && xb < W - I - 1) tick(xb, H - I, xb, H - I - len);
    }
    for (let k = 1; k < nm; k++) {
      const x = top(k),
        y = I + 7 + G.ss * 0.8;
      const n = label("ra", ROMAN[6 + nm / 2 - k], x, y, "middle");
      const w = n.getComputedTextLength();
      G.reserved.push([x - w / 2 - 3, y - G.ss, x + w / 2 + 3, y + 4]);
    }
  }

  // ---- label placement: greedy, biggest stars first, avoiding stars, names, other labels and the plate edge
  const at = (t) => [t.bx, t.by];
  function scorer(boxes) {
    const stars = TOPICS.map((t) => {
      const r = t.r + 3;
      return [t.bx - r, t.by - r, t.bx + r, t.by + r, t.id];
    });
    return (b, skip) => {
      let s = 0;
      const hit = (o) => {
        const w = Math.min(b[2], o[2]) - Math.max(b[0], o[0]);
        const h = Math.min(b[3], o[3]) - Math.max(b[1], o[1]);
        if (w > 0 && h > 0) s += w * h;
      };
      stars.forEach((o) => o[4] !== skip && hit(o));
      boxes.forEach(hit);
      G.reserved.forEach(hit);
      const m = INSET + 2; // keep clear of the frame
      const out = Math.max(0, m - b[0]) + Math.max(0, b[2] - (G.W - m)) + Math.max(0, m - b[1]) + Math.max(0, b[3] - (G.H - m));
      return s + out * 400;
    };
  }

  function placeStars(ids, boxes) {
    const overlap = scorer(boxes);
    const specs = {};
    ids.forEach((id) => {
      const t = byId[id];
      const [vx, vy] = at(t);
      const w = t.text.getComputedTextLength(),
        h = G.fs,
        r = t.r;
      const c = [
        ["start", r + 6, h * 0.34],
        ["end", -(r + 6), h * 0.34],
        ["middle", 0, r + h + 2],
        ["middle", 0, -(r + 6)],
        ["start", r + 3, r + h * 0.9],
        ["start", r + 3, -(r + 2)],
        ["end", -(r + 3), r + h * 0.9],
        ["end", -(r + 3), -(r + 2)],
      ];
      let best = null;
      c.forEach(([anchor, dx, dy], i) => {
        const x = vx + dx,
          y = vy + dy;
        const left = anchor === "start" ? x : anchor === "end" ? x - w : x - w / 2;
        const b = [left - 1, y - h * 0.82, left + w + 1, y + h * 0.26];
        const s = overlap(b, id) + i * 0.01;
        if (!best || s < best.s) best = { s, anchor, dx, dy, b };
      });
      specs[id] = best;
      boxes.push(best.b);
    });
    return specs;
  }

  // constellation names sit just above or below their stars; then every star gets a spot for its label
  function placeOverview() {
    const boxes = [];
    const overlap = scorer(boxes);
    names.forEach((n) => {
      n.setAttribute("x", 0);
      n.setAttribute("y", 0);
      const w = n.getComputedTextLength(),
        h = G.ns;
      const ts = TOPICS.filter((t) => t.area === n.area);
      const x0 = Math.min(...ts.map((t) => t.bx)),
        x1 = Math.max(...ts.map((t) => t.bx));
      const y0 = Math.min(...ts.map((t) => t.by)),
        y1 = Math.max(...ts.map((t) => t.by));
      let best;
      [
        [x0 - 6, y0 - 24],
        [x0 - 6, y1 + 34],
        [x1 - w + 6, y0 - 24],
        [x1 - w + 6, y1 + 34],
      ].forEach(([x, y]) => {
        x = Math.max(4, Math.min(G.W - w - 4, x));
        y = Math.max(h + 4, Math.min(G.H - 6, y));
        const s = overlap([x, y - h, x + w, y + 3], null);
        if (!best || s < best.s) best = { s, x, y };
      });
      n.setAttribute("x", best.x);
      n.setAttribute("y", best.y);
      n.box = [best.x, best.y - h, best.x + w, best.y + 3];
      boxes.push(n.box);
    });
    const specs = placeStars(
      [...TOPICS].sort((a, b) => b.r - a.r).map((t) => t.id),
      boxes
    );
    TOPICS.forEach((t) => {
      const s = specs[t.id];
      t.text.setAttribute("text-anchor", s.anchor);
      t.text.setAttribute("x", s.dx);
      t.text.setAttribute("y", s.dy);
    });
  }

  // ---- apply the selection
  function neighbours(id) {
    const s = new Set([id]);
    EDGES.forEach((e) => {
      if (e.a === id) s.add(e.b);
      if (e.b === id) s.add(e.a);
    });
    return s;
  }

  function render() {
    renderMap(view());
    renderDetail();
  }

  // the map highlights the star or constellation under the pointer; when the pointer leaves it shows
  // the clicked selection again, or the plain view if nothing is selected
  const view = () => hover || sel;
  function renderMap(view) {
    const area = areaOf(view);
    const topic = view && view.type === "topic" ? view.id : null;
    const on = topic ? neighbours(topic) : new Set(TOPICS.filter((t) => t.area === area).map((t) => t.id));
    svg.classList.toggle("dim", !!view);

    // every label is always shown, faint, in the spot placeOverview() found; highlighted stars' labels turn solid
    TOPICS.forEach((t) => {
      t.g.classList.toggle("on", on.has(t.id));
      t.g.classList.toggle("sel", t.id === topic);
      t.g.setAttribute("aria-pressed", String(!!sel && sel.type === "topic" && sel.id === t.id));
    });

    EDGES.forEach((e) => {
      const lit = !!topic && (e.a === topic || e.b === topic);
      e.node.classList.toggle("lit", lit);
      e.node.classList.toggle("inarea", !topic && !!area && byId[e.a].area === area && byId[e.b].area === area);
      e.node.style.strokeWidth = lit ? 0.8 + 0.6 * e.papers.length : "";
    });

    names.forEach((n) => {
      n.classList.toggle("sel", n.area === area);
      n.setAttribute("aria-pressed", String(areaOf(sel) === n.area));
    });
  }

  // ---- the papers panel: one line naming the selection, three papers, and "See more" for the rest
  const detail = document.getElementById("rmap-detail");
  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function renderDetail() {
    detail.replaceChildren();
    if (!sel) return;

    let label, list;
    if (sel.type === "topic") {
      label = byId[sel.id].label;
      list = byId[sel.id].papers;
    } else {
      label = AREAS[sel.id];
      const ids = new Set(TOPICS.filter((t) => t.area === sel.id).map((t) => t.id));
      list = PAPERS.filter((p) => p.c.some((c) => ids.has(c)));
    }
    const n = list.length;
    const head = h("p", "rmap-head");
    head.appendChild(h("span", "rmap-name", label));
    head.appendChild(h("span", "rmap-count", `${n} paper${n === 1 ? "" : "s"}`));
    detail.appendChild(head);

    // first the three to show: papers I led first, then the most recent (newest first among them);
    // "See more" adds the rest, newest first
    const newest = (a, b) => b.y - a.y || a.a.localeCompare(b.a);
    const top = [...list]
      .sort((a, b) => b.led - a.led || b.y - a.y)
      .slice(0, SHOW)
      .sort(newest);
    const rest = list.filter((p) => !top.includes(p)).sort(newest);

    const ol = h("ol", "rmap-papers");
    [...top, ...rest].forEach((p, i) => {
      const li = h("li");
      li.hidden = i >= SHOW;
      li.appendChild(h("span", "rmap-yr", String(p.y)));
      const t = p.ax ? h("a", "rmap-ttl", p.t) : h("span", "rmap-ttl", p.t);
      if (p.ax) {
        t.href = "https://arxiv.org/abs/" + p.ax;
        t.target = "_blank";
        t.rel = "noopener";
      }
      const wrap = h("div");
      wrap.style.minWidth = "0";
      wrap.appendChild(t);
      li.appendChild(wrap);
      li.appendChild(h("span", "rmap-by", `${p.a} · ${p.v}`));
      ol.appendChild(li);
    });
    detail.appendChild(ol);

    if (n > SHOW) {
      const more = h("button", "rmap-more", "See more");
      more.type = "button";
      more.setAttribute("aria-expanded", "false");
      more.addEventListener("click", () => {
        const open = more.getAttribute("aria-expanded") !== "true";
        more.setAttribute("aria-expanded", String(open));
        more.textContent = open ? "See less" : "See more";
        [...ol.children].forEach((li, i) => (li.hidden = !open && i >= SHOW));
      });
      detail.appendChild(more);
    }
  }

  // a click lists a star's or constellation's papers; clicking it again, empty sky, or Esc clears the list
  function select(next) {
    sel = next && sel && next.type === sel.type && next.id === sel.id ? null : next;
    render();
  }

  // ---- events
  const same = (a, b) => (!a && !b) || (!!a && !!b && a.type === b.type && a.id === b.id);
  const pointed = (ev) => {
    const g = ev.target.closest(".star, .cname");
    return !g ? null : g.classList.contains("star") ? { type: "topic", id: g.dataset.id } : { type: "area", id: g.area };
  };
  const preview = (next) => {
    if (same(next, hover)) return;
    hover = next;
    renderMap(view());
  };
  svg.addEventListener("pointerover", (ev) => ev.pointerType !== "touch" && preview(pointed(ev)));
  svg.addEventListener("pointerleave", () => preview(null));
  // keyboard focus previews the same way the pointer does
  svg.addEventListener("focusin", (ev) => ev.target.matches(":focus-visible") && preview(pointed(ev)));
  svg.addEventListener("focusout", () => preview(null));
  svg.addEventListener("click", (ev) => select(pointed(ev)));
  svg.addEventListener("keydown", (ev) => {
    const next = pointed(ev);
    if (next && (ev.key === "Enter" || ev.key === " ")) {
      ev.preventDefault();
      select(next);
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && sel) select(null);
  });

  const plate = svg.parentElement;
  const pick = () => (plate.clientWidth < 560 ? "port" : "land");
  new ResizeObserver(() => {
    const o = pick();
    if (o !== orient) {
      layout(o);
      render();
    }
  }).observe(plate);
  layout(pick());
  render();
  requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add("ready")));
})();
