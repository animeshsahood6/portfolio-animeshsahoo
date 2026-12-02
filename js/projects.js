/* ============================================================
   PROJECTS — work-card cover art.
   Case studies live on their own pages; cards link to them.
   ============================================================ */

/* Cover art: real image if present in assets/covers, else a
   handcrafted gradient composition in the portfolio palette. */
const FALLBACK_ART = {
  'website-design': 'radial-gradient(120% 90% at 18% 12%, rgba(255,77,28,0.18), transparent 55%), radial-gradient(90% 70% at 85% 90%, rgba(20,19,16,0.08), transparent 60%), #ECE5D9',
  'scalable-ads':   'radial-gradient(110% 80% at 80% 15%, rgba(255,77,28,0.20), transparent 55%), radial-gradient(80% 70% at 15% 85%, rgba(20,19,16,0.08), transparent 60%), #ECE5D9',
  'pitch-works':    'radial-gradient(120% 90% at 50% 100%, rgba(217,56,13,0.16), transparent 55%), radial-gradient(70% 60% at 85% 10%, rgba(20,19,16,0.06), transparent 60%), #ECE5D9',
  'social-media':   'radial-gradient(110% 80% at 20% 85%, rgba(255,140,60,0.16), transparent 55%), radial-gradient(80% 70% at 80% 15%, rgba(255,77,28,0.14), transparent 60%), #ECE5D9',
  'meta-ads':       'radial-gradient(120% 90% at 82% 80%, rgba(255,77,28,0.15), transparent 55%), radial-gradient(80% 70% at 12% 12%, rgba(20,19,16,0.08), transparent 60%), #ECE5D9',
  'creative-lab':   'radial-gradient(120% 100% at 50% 115%, rgba(255,77,28,0.22), transparent 60%), radial-gradient(60% 50% at 82% 8%, rgba(20,19,16,0.08), transparent 60%), #ECE5D9',
};

export function initCovers() {
  document.querySelectorAll('[data-cover]').forEach((fig) => {
    const slug = fig.dataset.cover;
    const div = document.createElement('div');
    div.className = 'cover';
    const img = new Image();
    // decode() before showing: the fade-in starts on a fully
    // rasterised image, never a half-decoded pop
    img.onload = () => {
      const show = () => {
        div.style.backgroundImage = `url("${img.src}")`;
        div.classList.add('is-ready');
      };
      img.decode ? img.decode().then(show, show) : show();
    };
    img.onerror = () => {
      div.style.background = FALLBACK_ART[slug] || FALLBACK_ART['creative-lab'];
      div.classList.add('cover--fallback', 'is-ready');
    };
    img.src = `assets/covers/${slug}.jpg`;
    fig.appendChild(div);
  });
}
