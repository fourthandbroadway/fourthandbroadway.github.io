// portfolio: the project carousel and the pop-up galleries
(() => {
  const page = document.getElementById('page');
  const track = document.getElementById('projects');
  const projects = [...track.children];
  const count = document.querySelector('[data-do=next]').previousElementSibling;
  const galleries = projects.map((_, k) => page.querySelector(`[data-if=open${k}]`));
  let at = 0, open = -1, image = 0, opener = null;

  const wrap = (n, total) => (n + total) % total;
  function showProject(n) {
    at = wrap(n, projects.length);
    track.style.transform = `translateX(${-100 * at}%)`;
    projects.forEach((p, k) => { p.style.visibility = k === at ? 'visible' : 'hidden'; });
    count.textContent = `${at + 1} / ${projects.length}`;
  }
  function showImage(n) {
    const g = galleries[open], strip = g.querySelector('.track'), total = strip.children.length;
    image = wrap(n, total);
    strip.style.transform = `translateX(${-100 * image}%)`;
    g.querySelector('[aria-live]').textContent = `${image + 1} / ${total}`;
  }
  function openGallery(k, button) {
    open = k; opener = button;
    galleries[k].hidden = false;
    document.documentElement.style.overflow = 'hidden';
    showImage(0);
    galleries[k].querySelector('[data-do=close]').focus({ preventScroll: true });
    window.fbMotion.dialog(galleries[k]);
  }
  function closeGallery() {
    if (open < 0) return;
    galleries[open].hidden = true; open = -1;
    document.documentElement.style.overflow = '';
    opener.focus({ preventScroll: true });
  }
  page.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const what = b.dataset.do;
    if (what === 'prev') showProject(at - 1);
    else if (what === 'next') showProject(at + 1);
    else if (what === 'gprev') showImage(image - 1);
    else if (what === 'gnext') showImage(image + 1);
    else if (what === 'close') closeGallery();
    else openGallery(Number(what.slice(-1)), b);
  });
  addEventListener('keydown', (e) => {
    if (open < 0) return;
    if (e.key === 'Escape') closeGallery();
    else if (e.key === 'ArrowLeft') showImage(image - 1);
    else if (e.key === 'ArrowRight') showImage(image + 1);
    else if (e.key === 'Tab') { // keep focus inside the gallery
      const b = [...galleries[open].querySelectorAll('button')], first = b[0], last = b[b.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
