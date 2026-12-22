// get started: four stages, then a summary that opens the visitor's email app
(() => {
  const TO = 'hello@fourthandbroadway.com';
  const page = document.getElementById('page'), panel = document.getElementById('panel'), top = document.getElementById('stages');
  const part = (name) => page.querySelector(`[data-if=${name}]`);
  const steps = [0, 1, 2, 3];
  let step = 0, seen = 0, sent = false;

  function draw() {
    part('asking').hidden = sent;
    part('sent').hidden = !sent;
    steps.forEach((i) => {
      part('at' + i).hidden = sent || i !== step;
      part('done' + i).hidden = !(i < seen && i !== step);
      const b = page.querySelector(`[data-do=go${i}]`);
      b.style.color = i === step ? '#f0e8b8' : '#c9b58f';
      b.style.borderTopColor = i <= seen ? '#f0e8b8' : '#7d5a55';
      if (i === step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }
  function show() {
    draw();
    window.fbMotion.stage(panel);
    panel.focus({ preventScroll: true });
    if (top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' });
  }
  function go(n) { step = n; seen = Math.max(seen, n); sent = false; part('needEmail').hidden = true; show(); }

  const text = (id) => document.getElementById(id).value.trim();
  const choice = (name) => { const r = page.querySelector(`input[name=${name}]:checked`); return r ? r.parentElement.textContent.trim() : ''; };
  const answers = () => [
    ['you need', choice('need')], ['business', text('biz')], ['website', text('site')], ['instagram', text('ig')],
    ['team', choice('size')], ['looked after by', choice('who')], ['working together', choice('hands')],
    ['name', text('who_name')], ['email', text('mail')],
  ].filter((a) => a[1]);

  function send() {
    if (!/.+@.+/.test(text('mail'))) { part('needEmail').hidden = false; document.getElementById('mail').focus(); return; }
    const list = document.getElementById('summary');
    list.replaceChildren(...answers().map(([k, v]) => {
      const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      row.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 24px;padding:12px 0;border-top:1px dashed #f0e8b8';
      dt.style.cssText = 'flex:0 0 150px;color:#c9b58f';
      dd.style.cssText = 'margin:0;flex:1 1 220px;min-width:0;overflow-wrap:anywhere';
      dt.textContent = k; dd.textContent = v; row.append(dt, dd); return row;
    }));
    const body = answers().map(([k, v]) => `${k}: ${v}`).join('\r\n');
    location.href = `mailto:${TO}?subject=${encodeURIComponent('get started: ' + (text('biz') || text('who_name') || 'new enquiry'))}&body=${encodeURIComponent(body)}`;
    sent = true; show();
  }
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const what = b.dataset.do;
    if (what === 'next') go(step + 1);
    else if (what === 'back') go(step - 1);
    else if (what === 'change') go(0);
    else if (what === 'send') send();
    else go(Number(what.slice(-1)));
  });
  // Enter moves on, as in an ordinary form
  panel.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); if (step === 3) send(); else go(step + 1); } });
  document.getElementById('mail').addEventListener('input', () => { part('needEmail').hidden = true; });
  draw();
})();
