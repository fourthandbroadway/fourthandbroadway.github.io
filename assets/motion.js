/* fourth and broadway: shared motion, using the browser's own Web Animations. No library.
   Nothing is hidden in the markup and no styles are left behind: every animation ends on
   the element's own look, so the page reads normally if this file does not run. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EXPO = 'cubic-bezier(.16,1,.3,1)', SOFT = 'cubic-bezier(.22,.8,.3,1)', SEW = 'cubic-bezier(.65,0,.25,1)';
  const RISE = [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }];
  const STITCH = [{ clipPath: 'inset(-6px 100% -6px 0)' }, { clipPath: 'inset(-6px 0% -6px 0)' }];
  const play = (el, frames, duration, delay = 0, easing = SOFT) => el.animate(frames, { duration, delay, easing, fill: 'backwards' });

  // the headline: each word rises out of its own mask, then the plain text is put back
  function words(h1, delay) {
    const original = [...h1.childNodes], text = h1.textContent;
    const parts = text.split(/(\s+)/).map((w) => {
      if (!w.trim()) return document.createTextNode(w);
      const mask = document.createElement('span'), word = document.createElement('span');
      mask.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding:.08em .06em .24em;margin:-.08em -.06em -.24em';
      word.style.cssText = 'display:inline-block';
      word.textContent = w; mask.append(word); return mask;
    });
    h1.setAttribute('aria-label', text);
    h1.replaceChildren(...parts);
    const restore = () => { h1.replaceChildren(...original); h1.removeAttribute('aria-label'); };
    const anims = parts.filter((p) => p.firstElementChild).map((p, i) => play(p.firstElementChild,
      [{ transform: 'translateY(125%) rotate(4deg)', transformOrigin: '0 100%' }, { transform: 'none', transformOrigin: '0 100%' }], 1150, delay + i * 90, EXPO));
    Promise.all(anims.map((a) => a.finished)).then(restore, restore);
    return anims;
  }

  function page(root) {
    if (!root) return () => {};
    let anims = [], waiting = null, dead = false, frame = 0;
    const photo = root.querySelector('[data-photo]');

    const intro = () => {
      if (dead || calm.matches) return;
      if (photo) anims.push(play(photo, [{ scale: 1.09 }, { scale: 1 }], 2600, 0, SOFT));
      const h1 = root.querySelector('h1');
      if (h1) anims.push(...words(h1, 80));
      root.querySelectorAll('[data-intro]').forEach((el, i) => anims.push(play(el, RISE, 900, 480 + i * 100)));
      root.querySelectorAll('[data-intro-sew]').forEach((el, i) => anims.push(play(el, STITCH, 800, 560 + i * 150, SEW)));
    };

    // below the fold: set back only once the visitor starts to scroll
    const arm = () => {
      waiting = new Map();
      if (calm.matches) return;
      root.querySelectorAll('[data-rise],[data-sew]').forEach((el) => {
        if (el.getBoundingClientRect().top <= innerHeight) return;
        const sew = el.hasAttribute('data-sew');
        const a = el.animate(sew ? STITCH : RISE, { duration: sew ? 1100 : 900, easing: sew ? SEW : SOFT, fill: 'both' });
        a.pause(); waiting.set(el, a); anims.push(a);
      });
    };
    const update = () => {
      frame = 0;
      if (dead) return;
      if (!waiting) arm();
      let n = 0;
      waiting.forEach((a, el) => {
        if (el.getBoundingClientRect().top > innerHeight * 0.93) return;
        waiting.delete(el);
        a.effect.updateTiming({ delay: n++ * 90 });
        a.onfinish = () => a.cancel();
        a.play();
      });
      if (photo) {
        const r = photo.parentElement.getBoundingClientRect();
        photo.style.translate = calm.matches || r.top >= 0 || r.bottom < 0 ? '' : `0 ${(-r.top * 0.18).toFixed(1)}px`;
      }
    };
    const onScroll = (e) => {
      if (e.target !== document && !(e.target.contains && e.target.contains(root))) return;
      if (!frame) frame = requestAnimationFrame(update);
    };
    const stop = () => { anims.forEach((a) => a.cancel()); anims = []; if (waiting) waiting.clear(); if (photo) photo.style.translate = ''; };
    const onCalm = () => calm.matches && stop();
    // start on a drawn frame
    requestAnimationFrame(intro);
    addEventListener('scroll', onScroll, { capture: true, passive: true });
    calm.addEventListener('change', onCalm);
    return () => { dead = true; stop(); removeEventListener('scroll', onScroll, true); calm.removeEventListener('change', onCalm); };
  }

  // a new stage of the get started form, or its finished screen
  function stage(panel) {
    if (!panel || calm.matches) return;
    const els = panel.querySelectorAll('h2, h2 + p, fieldset, label[for], input:not([type=radio]), dl > *, [data-step]');
    els.forEach((el, i) => play(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 600, Math.min(i * 45, 320)));
  }
  function dialog(root) {
    const d = root && root.querySelector('[role=dialog]');
    if (!d || calm.matches) return;
    play(d, [{ opacity: 0 }, { opacity: 1 }], 300);
    play(d.firstElementChild, [{ transform: 'translateY(28px) scale(.97)' }, { transform: 'none' }], 700, 0, EXPO);
  }
  window.fbMotion = { page, stage, dialog };
  page(document.getElementById('page'));
})();
