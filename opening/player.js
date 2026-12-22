/* Shared clock for the two short, skippable openings. No network assets. */
function playOpening(makeScene, duration, fade) {
  const root = document.getElementById('opening');
  if (!root) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || location.hash) { root.remove(); return; }

  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const listeners = new AbortController();
  const options = {signal: listeners.signal};
  let frame, timeout, draw, start, stopped = false, dirty = true;
  const clamp = t => Math.max(0, Math.min(1, t));
  const smooth = (a, b, t) => {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    return c;
  }
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function finish(immediate = false) {
    if (stopped) return;
    stopped = true;
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    listeners.abort();
    document.body.classList.remove('opening-active');
    if (immediate) {
      root.remove();
    } else {
      root.style.pointerEvents = 'none';
      root.style.transition = 'opacity 170ms ease-out';
      root.style.opacity = 0;
      setTimeout(() => root.remove(), 200);
    }
  }
  function tick(now) {
    if (stopped) return;
    try {
      if (dirty) {
        const w = root.clientWidth, h = root.clientHeight;
        if (!w || !h) return finish(true);
        // Bound fill rate on high-DPI phones and on 4K screens.
        const dpr = Math.min(devicePixelRatio || 1, 1.6, Math.sqrt(2450000 / (w*h)));
        canvas.width = Math.round(w*dpr);
        canvas.height = Math.round(h*dpr);
        ctx.setTransform(canvas.width/w, 0, 0, canvas.height/h, 0, 0);
        draw = makeScene({root, ctx, w, h, dpr, surface, random, clamp, smooth});
        dirty = false;
      }
      if (start === undefined) start = now;
      const t = (now-start)/1000;
      if (t >= duration) return finish(true);
      draw(t);
      if (fade && t > duration-fade) root.style.opacity = 1 - smooth(duration-fade, duration, t);
      frame = requestAnimationFrame(tick);
    } catch (err) {
      finish(true);
      console.error('Opening scene:', err);
    }
  }
  document.body.classList.add('opening-active');
  root.addEventListener('click', () => finish(), options);
  addEventListener('keydown', e => {
    if (e.key === 'Tab') return finish(true);
    if (['Escape', 'Enter', ' '].includes(e.key)) {
      e.preventDefault();
      finish();
    }
  }, options);
  addEventListener('resize', () => { dirty = true; }, options);
  addEventListener('pagehide', () => finish(true), options);
  reduced.addEventListener('change', () => finish(true), options);
  timeout = setTimeout(() => finish(true), (duration + 1.5)*1000);
  frame = requestAnimationFrame(tick);
}
