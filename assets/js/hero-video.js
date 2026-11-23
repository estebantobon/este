/* Generated-video hero layer (progressive enhancement).
   Off until the <video class="hero-video"> carries a data-src.
   data-mode="scrub": the video's time follows scroll progress through the hero.
   data-mode="loop":  the video autoplays and loops behind the copy.
   Phones get data-src-mobile (looping) or just the poster frame.
   Reduce motion shows the poster only. Particles stay as the fallback. */
(() => {
  const section = document.querySelector('.hero');
  const video = section && section.querySelector('.hero-video');
  if (!video || !video.dataset.src) return;

  const reduced = document.documentElement.classList.contains('reduce-motion');
  const small = matchMedia('(max-width: 699px)').matches;
  const mode = small ? 'loop' : (video.dataset.mode || 'loop');
  const src = small ? video.dataset.srcMobile : video.dataset.src;

  section.classList.add('has-video');
  if (reduced || !src) return; // poster only

  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = src;

  const ready = () => section.classList.add('video-ready');

  if (mode === 'loop') {
    video.loop = true;
    video.addEventListener('playing', ready, { once: true });
    video.play().catch(() => {}); // autoplay blocked: poster stays
    return;
  }

  // Scrub: ease the playhead toward the scroll target every frame
  const progress = () => {
    const r = section.getBoundingClientRect();
    const span = section.offsetHeight - innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  };
  let t = 0, running = false;
  const tick = () => {
    if (!running) return;
    const d = video.duration || 0;
    if (d) {
      const target = progress() * (d - 0.05);
      t += (target - t) * 0.14;
      if (Math.abs(video.currentTime - t) > 0.016) video.currentTime = t;
    }
    requestAnimationFrame(tick);
  };
  video.addEventListener('loadeddata', () => {
    ready();
    new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running) requestAnimationFrame(tick);
    }).observe(section);
  }, { once: true });
  video.load();
})();
