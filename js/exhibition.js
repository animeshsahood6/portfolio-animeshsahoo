/* ============================================================
   EXHIBITION — sticky split-stage crossfade + floating archive preview.
   Driven by scroll rhythm, hover/focus intent, and fine-pointer lerp.
   ============================================================ */
import { finePointer, reducedMotion } from './motion.js';

export function initExhibition() {
  const root = document.querySelector('[data-exhibition]');
  if (!root) return;

  const list = root.querySelector('.exhibition__list');
  const items = [...root.querySelectorAll('.exhibition__item')];
  const slides = [...root.querySelectorAll('.exhibition__slide')];
  const frameLink = root.querySelector('[data-stage-link]');
  const captionLabel = root.querySelector('[data-stage-caption]');
  const captionLink = root.querySelector('[data-stage-cta]');
  if (!items.length || !slides.length) return;

  // Eagerly decode all stage images so hover swaps are instantaneous
  slides.forEach((sl) => {
    const img = sl.querySelector('img');
    if (!img) return;
    img.loading = 'eager';
    img.decode?.().catch(() => {});
  });

  let activeIndex = 0;
  let pointerHovering = false;

  const activate = (index) => {
    if (index < 0 || index >= items.length) return;
    if (index === activeIndex && items[index]?.classList.contains('is-active') && slides[index]?.classList.contains('is-active')) return;
    activeIndex = index;
    const item = items[index];
    const href = item.getAttribute('href') || '#';
    const meta = item.dataset.stageMeta || '';

    items.forEach((el, i) => el.classList.toggle('is-active', i === index));
    slides.forEach((sl, i) => sl.classList.toggle('is-active', i === index));
    if (frameLink) frameLink.setAttribute('href', href);
    if (captionLink) captionLink.setAttribute('href', href);
    if (captionLabel) captionLabel.textContent = meta;
  };

  activate(0);

  if (list) {
    list.addEventListener('pointerenter', () => { pointerHovering = true; });
    list.addEventListener('pointerleave', () => { pointerHovering = false; });
    list.addEventListener('mouseover', (e) => {
      const item = e.target.closest('.exhibition__item');
      const idx = item ? items.indexOf(item) : -1;
      if (idx !== -1) activate(idx);
    });
  }

  items.forEach((item, index) => {
    item.addEventListener('mouseenter', () => { pointerHovering = true; activate(index); });
    item.addEventListener('pointerenter', () => { pointerHovering = true; activate(index); });
    item.addEventListener('focus', () => activate(index));
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (pointerHovering) return;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = items.indexOf(entry.target);
          if (idx !== -1) activate(idx);
        });
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.01 }
    );
    items.forEach((item) => io.observe(item));
  }
}

export function initArchivePreview() {
  const list = document.querySelector('[data-archive]');
  if (!list || !finePointer || reducedMotion) return;

  const rows = [...list.querySelectorAll('.archive__row[data-preview]')];
  if (!rows.length) return;

  const preview = document.createElement('div');
  preview.className = 'archive-preview';
  preview.setAttribute('aria-hidden', 'true');

  const layers = new Map();
  rows.forEach((row) => {
    const src = row.dataset.preview;
    if (!src || layers.has(src)) return;
    const imgLayer = document.createElement('div');
    imgLayer.className = 'archive-preview__img';
    imgLayer.style.backgroundImage = `url("${src}")`;
    preview.appendChild(imgLayer);
    layers.set(src, imgLayer);
  });
  document.body.appendChild(preview);

  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let active = false;
  let rafId = null;

  const tick = () => {
    const dx = tx - cx;
    cx += dx * 0.16;
    cy += (ty - cy) * 0.16;
    const tilt = Math.max(-3.5, Math.min(3.5, dx * 0.12));
    preview.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    if (active || Math.abs(tx - cx) > 0.25 || Math.abs(ty - cy) > 0.25) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  const setTarget = (e) => {
    const maxX = window.innerWidth - 364;
    const maxY = window.innerHeight - 230;
    tx = Math.max(24, Math.min(maxX, e.clientX + 28));
    ty = Math.max(24, Math.min(maxY, e.clientY - 105));
    if (!active) {
      cx = tx;
      cy = ty;
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  };

  rows.forEach((row) => {
    const src = row.dataset.preview;
    row.addEventListener('mouseenter', (e) => {
      active = true;
      setTarget(e);
      layers.forEach((el, key) => el.classList.toggle('is-active', key === src));
      preview.classList.add('is-visible');
    });
    row.addEventListener('mousemove', setTarget, { passive: true });
  });

  list.addEventListener('mouseleave', () => {
    active = false;
    preview.classList.remove('is-visible');
  });
}
