/* Halfway — gallery, filters and lightbox. No dependencies. */
(() => {
  'use strict';

  const PHOTOS = window.PHOTOS || [];
  if (!PHOTOS.length) return;

  const CATS = {
    night: 'Night',
    vista: 'Vista',
    detail: 'Detail'
  };
  const ALL = PHOTOS.map((_, i) => i);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = n => String(n).padStart(2, '0');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);

  /* ---------- Header ---------- */
  const header = $('#siteHeader');
  let headerTick = false;
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 14);
  window.addEventListener('scroll', () => {
    if (headerTick) return;
    headerTick = true;
    requestAnimationFrame(() => { updateHeader(); headerTick = false; });
  }, { passive: true });
  updateHeader();

  /* ---------- Render gallery ---------- */
  const gallery = $('#gallery');
  const filterButtons = [...document.querySelectorAll('.filter')];
  const filterCount = $('#filterCount');
  let activeFilter = 'all';

  gallery.innerHTML = PHOTOS.map((p, i) => {
    const base = 'assets/photos/';
    const srcset = [
      `${base}sm/${p.no}.webp ${p.sizes.sm.w}w`,
      `${base}md/${p.no}.webp ${p.sizes.md.w}w`,
      `${base}full/${p.no}.webp ${p.sizes.full.w}w`
    ].join(', ');
    return `
      <article class="photo-card reveal" data-cat="${p.cat}" data-index="${i}" style="--d:${(i % 3) * 65}ms">
        <figure>
          <button class="photo-card__open" type="button" aria-label="Open ${esc(p.title)}">
            <div class="photo-card__frame">
              <img src="${base}md/${p.no}.webp" srcset="${srcset}"
                   sizes="(max-width: 600px) 92vw, (max-width: 1100px) 46vw, 30vw"
                   width="${p.w}" height="${p.h}" loading="lazy" decoding="async"
                   alt="${esc(p.title)}: ${esc(p.desc)}">
            </div>
          </button>
          <figcaption>
            <div class="photo-card__meta"><span class="photo-card__no">${p.no}</span><span>${CATS[p.cat]}</span></div>
            <h3 class="photo-card__title">${esc(p.title)}</h3>
          </figcaption>
        </figure>
      </article>`;
  }).join('');

  /* ---------- Scroll reveal ---------- */
  let revealObserver = null;
  const revealEls = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: .06, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Filters ---------- */
  const visibleIndices = () => ALL.filter(i => activeFilter === 'all' || PHOTOS[i].cat === activeFilter);

  function applyFilter(category, animate = true) {
    if (category !== 'all' && !CATS[category]) return;
    activeFilter = category;
    filterButtons.forEach(btn => {
      const on = btn.dataset.filter === category;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    let shown = 0;
    gallery.querySelectorAll('.photo-card').forEach(card => {
      const index = Number(card.dataset.index);
      const show = category === 'all' || PHOTOS[index].cat === category;
      card.hidden = !show;
      if (!show) return;
      card.style.setProperty('--d', '0ms');
      card.classList.add('is-visible');
      if (revealObserver) revealObserver.unobserve(card);
      if (animate && !reduceMotion && typeof card.animate === 'function') {
        card.animate(
          [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 500, delay: Math.min(shown, 8) * 35, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
        );
      }
      shown++;
    });

    filterCount.textContent = `${shown} ${shown === 1 ? 'photograph' : 'photographs'}`;
  }

  filterButtons.forEach(btn => btn.addEventListener('click', () => {
    const next = btn.dataset.filter;
    if (next !== activeFilter) applyFilter(next);
  }));

  /* ---------- Lightbox ---------- */
  const lb = $('#lightbox');
  const lbFigure = $('#lbFigure');
  const lbCanvas = $('#lbCanvas');
  const lbImage = $('#lbImage');
  const lbClose = $('#lbClose');
  const lbPrev = $('#lbPrev');
  const lbNext = $('#lbNext');
  const lbPosEl = $('#lbPos');
  const lbTotalEl = $('#lbTotal');
  const lbCatEl = $('#lbCat');
  const lbTitleEl = $('#lbTitle');
  const lbDescEl = $('#lbDesc');
  const lbProgress = $('#lbProgress');

  let lbList = ALL.slice();
  let lbPos = 0;
  let imgToken = 0;
  let lastFocus = null;

  function updateLightbox() {
    const p = PHOTOS[lbList[lbPos]];
    if (!p) return;

    lbPosEl.textContent = pad2(lbPos + 1);
    lbTotalEl.textContent = pad2(lbList.length);
    lbCatEl.textContent = CATS[p.cat];
    lbTitleEl.textContent = p.title;
    lbDescEl.textContent = p.desc;
    lbImage.alt = `${p.title}: ${p.desc}`;
    lbProgress.style.width = `${((lbPos + 1) / lbList.length) * 100}%`;

    const token = ++imgToken;
    lbImage.classList.remove('is-ready');

    const preview = new Image();
    preview.decoding = 'async';
    preview.onload = () => {
      if (token !== imgToken) return;
      lbImage.width = p.w;
      lbImage.height = p.h;
      lbImage.src = preview.src;
      requestAnimationFrame(() => {
        if (token === imgToken) lbImage.classList.add('is-ready');
      });
      const full = new Image();
      full.onload = () => { if (token === imgToken) lbImage.src = full.src; };
      full.src = `assets/photos/full/${p.no}.webp`;
    };
    preview.onerror = () => {
      if (token === imgToken) lbImage.classList.add('is-ready');
    };
    preview.src = `assets/photos/md/${p.no}.webp`;

    if (lbList.length > 1) {
      [1, -1].forEach(offset => {
        const next = PHOTOS[lbList[(lbPos + offset + lbList.length) % lbList.length]];
        const pre = new Image();
        pre.src = `assets/photos/full/${next.no}.webp`;
      });
    }
  }

  function openLightbox(index, list) {
    let nextList = Array.isArray(list) && list.length ? list.slice() : ALL.slice();
    let pos = nextList.indexOf(index);
    if (pos === -1) { nextList = ALL.slice(); pos = index; }
    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lbList = nextList;
    lbPos = pos;
    updateLightbox();
    if (!lb.open) {
      lb.showModal();
      document.documentElement.classList.add('lb-open');
    }
    lbClose.focus({ preventScroll: true });
  }

  function stepLightbox(dir) {
    if (lbList.length < 2) return;
    lbPos = (lbPos + dir + lbList.length) % lbList.length;
    updateLightbox();
  }

  function closeLightbox() {
    if (lb.open) lb.close();
  }

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => stepLightbox(-1));
  lbNext.addEventListener('click', () => stepLightbox(1));

  lb.addEventListener('cancel', event => {
    event.preventDefault();
    closeLightbox();
  });

  lb.addEventListener('close', () => {
    document.documentElement.classList.remove('lb-open');
    imgToken++;
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  });

  lb.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); }
    else if (event.key === 'Home') { event.preventDefault(); lbPos = 0; updateLightbox(); }
    else if (event.key === 'End') { event.preventDefault(); lbPos = lbList.length - 1; updateLightbox(); }
  });

  // Click empty space around the photo to close.
  lbFigure.addEventListener('click', event => {
    if (event.target === lbFigure || event.target === lbCanvas) closeLightbox();
  });

  // Swipe through photos on touch screens.
  let touchX = null, touchY = null;
  lbCanvas.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return;
    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;
  }, { passive: true });
  lbCanvas.addEventListener('touchend', event => {
    if (touchX === null) return;
    const dx = event.changedTouches[0].clientX - touchX;
    const dy = event.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) stepLightbox(dx < 0 ? 1 : -1);
    touchX = touchY = null;
  }, { passive: true });

  gallery.addEventListener('click', event => {
    const openBtn = event.target.closest('.photo-card__open');
    if (!openBtn) return;
    const card = openBtn.closest('.photo-card');
    if (!card) return;
    openLightbox(Number(card.dataset.index), visibleIndices());
  });

  /* ---------- Random & back to top ---------- */
  let lastRandom = -1;
  function openRandom() {
    if (PHOTOS.length === 1) { openLightbox(0, ALL); return; }
    let index;
    do { index = Math.floor(Math.random() * PHOTOS.length); } while (index === lastRandom);
    lastRandom = index;
    openLightbox(index, ALL);
  }
  ['randomTop', 'randomHero', 'randomNote'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', openRandom);
  });

  const backTop = $('#backTop');
  if (backTop) backTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
})();
