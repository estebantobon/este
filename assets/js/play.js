/* Play page: lazy preview loops, the Drive-fed image lab, and one viewer for pictures and films. */
(() => {
  const reduced = document.documentElement.classList.contains('reduce-motion');

  /* ---- Preview loops: fetched only when close, played only while visible ---- */
  const loops = [...document.querySelectorAll('video[data-src]')];
  if (!reduced && 'IntersectionObserver' in window) {
    const near = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.src = e.target.dataset.src; near.unobserve(e.target); }
    }), { rootMargin: '300px' });
    const seen = new IntersectionObserver(es => es.forEach(e => {
      e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
    }), { threshold: 0.25 });
    loops.forEach(v => { near.observe(v); seen.observe(v); });
  }

  /* ---- Viewer ---- */
  const dlg = document.querySelector('.lightbox');
  const art = dlg.querySelector('.lb-art'), title = dlg.querySelector('#lb-title'), desc = dlg.querySelector('#lb-desc');
  const steppers = dlg.querySelectorAll('[data-lb="prev"], [data-lb="next"]');
  let set = [], at = 0, opener = null;

  const show = i => {
    at = (i + set.length) % set.length;
    const d = set[at].dataset;
    let media;
    if (d.video) {
      media = Object.assign(document.createElement('video'), { src: d.video, controls: true, autoplay: true, playsInline: true });
      if (d.poster) media.poster = d.poster;
    } else {
      media = Object.assign(document.createElement('img'), { src: d.full, alt: set[at].querySelector('img')?.alt ?? '' });
    }
    media.setAttribute('aria-label', d.title || 'Image');
    art.replaceChildren(media);
    title.textContent = d.title || 'From the image lab';
    desc.textContent = d.desc || '';
    steppers.forEach(b => (b.hidden = set.length < 2));
  };
  const open = el => {
    opener = el;
    set = el.dataset.set ? [...document.querySelectorAll(`[data-set="${el.dataset.set}"]`)] : [el];
    show(set.indexOf(el));
    dlg.showModal();
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-full], [data-video]');
    if (el && !dlg.contains(el)) open(el);
  });
  dlg.addEventListener('click', e => {
    const b = e.target.closest('[data-lb]');
    if (b) b.dataset.lb === 'close' ? dlg.close() : show(at + (b.dataset.lb === 'next' ? 1 : -1));
    else if (e.target === dlg) dlg.close(); // backdrop click
  });
  dlg.addEventListener('keydown', e => {
    if (set.length < 2 || e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });
  dlg.addEventListener('close', () => { art.replaceChildren(); opener?.focus(); });

  /* ---- Image lab: appears by itself once the folder has pictures in it ---- */
  const lab = document.getElementById('lab'), wall = lab?.querySelector('.lab-wall');
  const load = async () => {
    const { images } = await (await fetch('/api/lab')).json();
    if (!images?.length) return;
    wall.replaceChildren(...images.map(p => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'lab-tile'; b.dataset.full = p.full; b.dataset.set = 'lab'; b.dataset.title = p.title;
      const img = Object.assign(document.createElement('img'), { src: p.src, alt: p.title || 'Generated image', loading: 'lazy', decoding: 'async' });
      img.addEventListener('error', () => b.remove());
      b.append(img);
      return b;
    }));
    lab.hidden = false;
  };
  if (lab) (window.requestIdleCallback ?? setTimeout)(() => load().catch(() => {}));
})();
