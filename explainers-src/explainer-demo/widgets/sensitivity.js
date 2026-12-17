/*
  Sample widget: a toy 21 cm signal against a toy sensitivity curve.

  Widgets are plain scripts. The page loads each one right after its figure,
  with data-mount naming the element to draw in, and the figures toolkit
  (plx, d3) is already loaded. The same model, at the starting slider values,
  makes the fallback image figures/sensitivity.png (see _make_figures.py).
*/
(() => {
  const mount = document.currentScript.dataset.mount;

  // The toy model (keep in step with _make_figures.py).
  const K0 = 0.2; // h/Mpc
  const signal = (k, amplitude, slope) => amplitude * Math.pow(k / K0, slope);
  const noise = k => 5 * Math.pow(k / K0, 3) + 1e3 * Math.pow(0.05 / k, 6);
  const ks = d3.range(200).map(i => 0.03 * Math.pow(1.5 / 0.03, i / 199));

  // Colours from the page, so they follow its light or dark theme: the site's
  // accent (blue; teal in dark mode) and the charts' muted grey.
  const token = (name, fallback) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

  // Starting values: 10^1.3 = 20 mK^2 at k0, slope 0.5.
  const state = plx.state({ logA: 1.3, slope: 0.5 });

  const fig = plx.figure(mount, (el, context) => {
    const controls = d3.select(el).append('div').attr('class', 'widget-controls');
    plx.slider(controls.node(), {
      state, key: 'logA', min: 0, max: 3, step: 0.05,
      label: 'Amplitude at k₀',
      format: v => d3.format(v < 1 ? '.1f' : '.0f')(Math.pow(10, v)) + ' mK²',
    });
    plx.slider(controls.node(), {
      state, key: 'slope', min: -1, max: 2, step: 0.05,
      label: 'Slope', format: '.2f',
    });
    const readout = d3.select(el).append('p').attr('class', 'widget-readout');

    const narrow = context.width < 520;
    const c = plx.chart(el, {
      height: narrow ? 280 : 340,
      margin: { right: 58, left: 52 },
      x: d3.scaleLog().domain([0.03, 1.5]),
      y: d3.scaleLog().domain([0.1, 1e5]),
      label: 'A toy 21 cm power spectrum against a toy sensitivity curve.',
    });
    plx.axes(c, {
      xLabel: 'k [h Mpc⁻¹]',
      yLabel: 'Δ²(k) [mK²]',
      xTickValues: narrow ? [0.05, 0.2, 1] : [0.05, 0.1, 0.2, 0.5, 1],
      yTickValues: [0.1, 1, 10, 100, 1e3, 1e4, 1e5],
      xFormat: d => String(d),
      yFormat: d => (d < 1 ? String(d) : d3.format(',')(d)),
    });

    const line = d3.line().x(d => c.x(d[0])).y(d => c.y(d[1]));
    const blue = token('--plx-gold', '#6495ed');
    const grey = token('--plx-chart-muted', '#6b6b6b');
    const fill = c.g.append('path').attr('fill', blue).attr('fill-opacity', 0.15);
    const noiseCurve = ks.map(k => [k, noise(k)]);
    // Clip to the plot so the curves stop at its edges.
    const clipId = el.id + '-clip';
    c.svg.append('clipPath').attr('id', clipId).append('rect').attr('width', c.width).attr('height', c.height);
    c.g.append('path').attr('clip-path', `url(#${clipId})`)
      .attr('d', line(noiseCurve)).attr('fill', 'none').attr('stroke', grey)
      .attr('stroke-width', 1.6).attr('stroke-dasharray', '5 4');
    const signalPath = c.g.append('path').attr('clip-path', `url(#${clipId})`)
      .attr('fill', 'none').attr('stroke', blue).attr('stroke-width', 2.4);
    const labels = c.g.append('g');

    context.watch(state, ({ logA, slope }) => {
      const amplitude = Math.pow(10, logA);
      const curve = ks.map(k => [k, signal(k, amplitude, slope)]);
      signalPath.attr('d', line(curve));

      // Shade where the signal is above the noise.
      const area = d3.area()
        .defined(d => d[1] > noise(d[0]))
        .x(d => c.x(d[0])).y0(d => c.y(noise(d[0]))).y1(d => c.y(Math.min(d[1], 1e5)));
      fill.attr('d', area(curve));

      const above = curve.filter(d => d[1] > noise(d[0]));
      if (!above.length) {
        readout.html('Below the noise at every k: <b>no detection</b>');
      } else {
        const lo = above[0][0];
        const hi = above[above.length - 1][0];
        const atLo = lo === ks[0];
        const atHi = hi === ks[ks.length - 1];
        const range = atLo && atHi ? 'at every k shown'
          : atHi ? `for <b>k &gt; ${lo.toFixed(2)}</b> h Mpc⁻¹`
          : atLo ? `for <b>k &lt; ${hi.toFixed(2)}</b> h Mpc⁻¹`
          : `for <b>${lo.toFixed(2)} &lt; k &lt; ${hi.toFixed(2)}</b> h Mpc⁻¹`;
        readout.html('Detectable ' + range);
      }

      labels.selectAll('*').remove();
      plx.labelEnds({ g: labels, height: c.height }, [
        { name: 'signal', color: blue, values: [curve[curve.length - 1]] },
        { name: 'noise', color: grey, values: [[1.5, Math.min(noise(1.5), 1e5)]] },
      ], { x: d => c.x(d[0]), y: d => c.y(Math.max(Math.min(d[1], 1e5), 0.1)) });
    });
  });

  // The page's light/dark toggle: draw again in the new colours.
  document.addEventListener('themechange', () => fig.redraw());
})();
