/* ============================================
   ACHADINHOS DIVINO — Main JavaScript
   ============================================ */

'use strict';

/* ============================================
   UTILITIES
   ============================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getSavings(original, current) {
  return formatCurrency(original - current);
}

function showToast(msg, duration = 3000) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

function renderStars(rating) {
  let stars = '';
  for (let i = 1; i <= 5; i++) {
    if (rating >= i) stars += '<i class="fas fa-star"></i>';
    else if (rating >= i - 0.5) stars += '<i class="fas fa-star-half-alt"></i>';
    else stars += '<i class="far fa-star"></i>';
  }
  return stars;
}

/* ============================================
   HEADER — Scroll Effect & Active Nav
   ============================================ */
(function initHeader() {
  const header = $('#site-header');
  const navLinks = $$('.nav-link');
  const sections = $$('main section[id]');

  // Sticky scroll shadow
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);

    // Active nav on scroll
    let currentId = '';
    sections.forEach(sec => {
      if (window.scrollY + 90 >= sec.offsetTop) currentId = sec.id;
    });
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href && href.replace('#','') === currentId);
    });
  }, { passive: true });
})();

/* ============================================
   MOBILE MENU
   ============================================ */
(function initMobileMenu() {
  const btn  = $('#hamburger-btn');
  const nav  = $('#mobile-nav');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const isOpen = btn.classList.toggle('open');
    nav.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on link click
  $$('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
})();

/* ============================================
   BACK TO TOP
   ============================================ */
(function initBackToTop() {
  const btn = $('#back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ============================================
   INTERSECTION OBSERVER — Fade In
   ============================================ */
(function initFadeIn() {
  const observer = new IntersectionObserver(
    (entries) => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
    }),
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.category-card, .product-card, .about-feature-card, .trust-item').forEach((el, i) => {
    el.classList.add('fade-in');
    el.style.transitionDelay = `${(i % 6) * 60}ms`;
    observer.observe(el);
  });
})();

/* ============================================
   PRODUCT CARD BUILDER
   ============================================ */
function buildProductCard(product, context = 'normal') {
  const isFlash = context === 'flash';
  const hasBadge = product.badge && product.badge.trim() !== '';

  const badgeHtml = (() => {
    const parts = [];
    parts.push(`<span class="product-badge badge-discount">-${product.discount}%</span>`);
    if (product.freeShipping) parts.push('<span class="product-badge badge-frete"><i class="fas fa-truck"></i> Frete Grátis</span>');
    if (product.prime) parts.push('<span class="product-badge badge-prime">prime</span>');
    if (hasBadge && product.badgeType === 'top') parts.push(`<span class="product-badge badge-top">⭐ ${product.badge}</span>`);
    return parts.join('');
  })();

  const ratingHtml = `
    <div class="product-rating" aria-label="Avaliação ${product.rating} de 5">
      ${renderStars(product.rating)}
      <span>${product.rating} (${product.reviews.toLocaleString('pt-BR')})</span>
    </div>`;

  return `
    <article class="product-card fade-in" data-id="${product.id}" data-category="${product.category}">
      <div class="product-img-wrapper">
        <img
          src="${product.image}"
          alt="${product.title}"
          class="product-img"
          loading="lazy"
          onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80'"
        />
        <div class="product-badges" aria-label="Badges do produto">
          ${badgeHtml}
        </div>
        <button
          class="product-wishlist"
          aria-label="Salvar nos favoritos"
          data-id="${product.id}"
          title="Salvar nos favoritos"
        ><i class="far fa-heart"></i></button>
      </div>

      <div class="product-info">
        <span class="product-category">${product.categoryLabel}</span>
        <h3 class="product-title" title="${product.title}">${product.title}</h3>
        ${ratingHtml}
        <div class="product-pricing">
          <span class="product-price-original">${formatCurrency(product.priceOriginal)}</span>
          <span class="product-price-current">${formatCurrency(product.priceCurrent)}</span>
          <span class="product-savings">Economia: ${getSavings(product.priceOriginal, product.priceCurrent)}</span>
        </div>
        <span class="product-updated"><i class="fas fa-clock"></i> ${product.updatedAt}</span>
      </div>

      <div class="product-actions">
        <a
          href="${product.amazonUrl}"
          target="_blank"
          rel="nofollow noopener noreferrer sponsored"
          class="btn btn-amazon"
          aria-label="Ver ${product.title} na Amazon"
        >
          <i class="fab fa-amazon"></i> Ver na Amazon
        </a>
      </div>
    </article>`;
}

/* ============================================
   COUNTDOWN TIMER
   ============================================ */
(function initCountdown() {
  const hoursEl   = $('#cd-hours');
  const minutesEl = $('#cd-minutes');
  const secondsEl = $('#cd-seconds');
  if (!hoursEl) return;

  // Set target = midnight today
  const now = new Date();
  const target = new Date(now);
  target.setHours(23, 59, 59, 0);
  let diff = target - now;

  function tick() {
    if (diff <= 0) { diff = 24 * 60 * 60 * 1000; }
    const h = Math.floor(diff / 3_600_000);
    const m = Math.floor((diff % 3_600_000) / 60_000);
    const s = Math.floor((diff % 60_000) / 1_000);
    hoursEl.textContent   = String(h).padStart(2, '0');
    minutesEl.textContent = String(m).padStart(2, '0');
    secondsEl.textContent = String(s).padStart(2, '0');

    // Animate on change
    [hoursEl, minutesEl, secondsEl].forEach(el => {
      el.classList.remove('cd-tick');
      void el.offsetWidth;
      el.classList.add('cd-tick');
    });

    diff -= 1000;
  }

  tick();
  setInterval(tick, 1000);
})();

/* ============================================
   FLASH DEALS
   ============================================ */
(function initFlashDeals() {
  const grid = $('#flash-deals-grid');
  if (!grid) return;

  const flashProducts = PRODUCTS_DATA.filter(p => FLASH_DEALS_IDS.includes(p.id));
  grid.innerHTML = flashProducts.map(p => buildProductCard(p, 'flash')).join('');
  attachWishlistEvents(grid);
  reObserveFadeIn(grid);
})();

/* ============================================
   OFFERS — With Filter
   ============================================ */
let currentFilter = 'all';
let visibleCount  = 8;

function renderProducts(filter = 'all', count = 8) {
  const grid = $('#products-grid');
  if (!grid) return;

  const filtered = filter === 'all'
    ? PRODUCTS_DATA
    : PRODUCTS_DATA.filter(p => p.category === filter);

  const slice = filtered.slice(0, count);

  if (slice.length === 0) {
    grid.innerHTML = `<div class="no-results">
      <i class="fas fa-search" style="font-size:2rem;color:var(--color-text-muted);"></i>
      <p style="color:var(--color-text-muted);margin-top:1rem;">Nenhuma oferta encontrada para esta categoria.</p>
    </div>`;
    return;
  }

  grid.innerHTML = slice.map(p => buildProductCard(p)).join('');
  attachWishlistEvents(grid);
  reObserveFadeIn(grid);

  // Toggle load more
  const loadBtn = $('#load-more-btn');
  if (loadBtn) loadBtn.style.display = count >= filtered.length ? 'none' : 'inline-flex';
}

(function initOffers() {
  renderProducts('all', visibleCount);

  // Filter tabs
  $$('.filter-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      $$('.filter-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected','true');
      currentFilter = tab.dataset.filter;
      visibleCount  = 8;
      renderProducts(currentFilter, visibleCount);
    });
  });

  // Load more
  const loadBtn = $('#load-more-btn');
  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      visibleCount += 4;
      renderProducts(currentFilter, visibleCount);
      showToast('✅ Mais ofertas carregadas!');
    });
  }
})();

/* ============================================
   BESTSELLERS
   ============================================ */
(function initBestsellers() {
  const grid = $('#bestsellers-grid');
  if (!grid) return;

  const top = PRODUCTS_DATA.filter(p => BESTSELLER_IDS.includes(p.id)).slice(0, 4);
  grid.innerHTML = top.map(p => buildProductCard(p)).join('');
  attachWishlistEvents(grid);
  reObserveFadeIn(grid);
})();

/* ============================================
   CATEGORY CARDS — Click to Filter
   ============================================ */
(function initCategoryCards() {
  $$('.category-card[data-category]').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.dataset.category;
      // Scroll to offers section
      const offersSection = $('#ofertas-dia');
      if (offersSection) offersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Update filter
      currentFilter = cat;
      visibleCount  = 8;
      setTimeout(() => {
        $$('.filter-tab').forEach(t => {
          const isMatch = t.dataset.filter === cat;
          t.classList.toggle('active', isMatch);
          t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        renderProducts(currentFilter, visibleCount);
      }, 400);
    });
  });
})();

/* ============================================
   WISHLIST (favorites)
   ============================================ */
let wishlist = JSON.parse(localStorage.getItem('achad_wishlist') || '[]');

function attachWishlistEvents(container) {
  $$('.product-wishlist', container).forEach(btn => {
    const id = Number(btn.dataset.id);
    updateWishlistBtn(btn, wishlist.includes(id));

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const idx = wishlist.indexOf(id);
      if (idx === -1) {
        wishlist.push(id);
        showToast('❤️ Salvo nos favoritos!');
      } else {
        wishlist.splice(idx, 1);
        showToast('🗑️ Removido dos favoritos');
      }
      localStorage.setItem('achad_wishlist', JSON.stringify(wishlist));
      updateWishlistBtn(btn, wishlist.includes(id));
    });
  });
}

function updateWishlistBtn(btn, isFav) {
  btn.classList.toggle('active', isFav);
  btn.innerHTML = isFav ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
  btn.setAttribute('aria-label', isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos');
}

/* ============================================
   SEARCH
   ============================================ */
(function initSearch() {
  const form = $('#search-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = $('#search-input').value.trim().toLowerCase();
    if (!query) return;

    const offersSection = $('#ofertas-dia');
    if (offersSection) offersSection.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
      currentFilter = 'all';
      visibleCount  = 20;
      $$('.filter-tab').forEach(t => {
        const isAll = t.dataset.filter === 'all';
        t.classList.toggle('active', isAll);
        t.setAttribute('aria-selected', isAll ? 'true' : 'false');
      });

      const grid = $('#products-grid');
      if (!grid) return;
      const results = PRODUCTS_DATA.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.categoryLabel.toLowerCase().includes(query)
      );
      if (results.length === 0) {
        grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem 0;">
          <i class="fas fa-search" style="font-size:3rem;color:var(--color-text-muted);"></i>
          <p style="color:var(--color-text-muted);margin-top:1rem;font-size:1.1rem;">
            Nenhum resultado para "<strong>${query}</strong>"
          </p>
          <p style="color:var(--color-text-muted);font-size:.875rem;margin-top:.5rem;">
            Tente buscar por outro produto ou categoria.
          </p>
        </div>`;
      } else {
        grid.innerHTML = results.map(p => buildProductCard(p)).join('');
        attachWishlistEvents(grid);
        reObserveFadeIn(grid);
        showToast(`🔍 ${results.length} resultado(s) encontrado(s)!`);
      }

      const loadBtn = $('#load-more-btn');
      if (loadBtn) loadBtn.style.display = 'none';
    }, 500);
  });
})();

/* ============================================
   NEWSLETTER FORM
   ============================================ */
(function initNewsletter() {
  const form = $('#newsletter-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailEl = $('#newsletter-email');
    const email = emailEl.value.trim();
    if (!email || !email.includes('@')) {
      showToast('⚠️ Digite um e-mail válido.');
      emailEl.focus();
      return;
    }
    showToast('🎉 Cadastro realizado! Em breve você receberá as melhores ofertas.');
    emailEl.value = '';
  });
})();

/* ============================================
   SMOOTH ANCHOR LINKS
   ============================================ */
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const target = $(link.getAttribute('href'));
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

/* ============================================
   RE-OBSERVE FADE IN (dynamic content)
   ============================================ */
const fadeObserver = new IntersectionObserver(
  (entries) => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); fadeObserver.unobserve(e.target); }
  }),
  { threshold: 0.08 }
);

function reObserveFadeIn(container) {
  $$('.fade-in:not(.visible)', container).forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 60}ms`;
    fadeObserver.observe(el);
  });
}

/* ============================================
   COUNTDOWN TICK ANIMATION (CSS)
   ============================================ */
(function addCountdownStyle() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes cd-tick-anim {
      0%   { transform: scale(1.05); color: var(--color-accent); }
      100% { transform: scale(1); color: #fff; }
    }
    .cd-tick { animation: cd-tick-anim .3s ease; }
  `;
  document.head.appendChild(style);
})();

/* ============================================
   FOOTER CATEGORY LINKS
   ============================================ */
document.querySelectorAll('[data-category]').forEach(link => {
  link.addEventListener('click', (e) => {
    if (link.tagName === 'A') e.preventDefault();
    const cat = link.dataset.category;
    const offersSection = $('#ofertas-dia');
    if (offersSection) offersSection.scrollIntoView({ behavior: 'smooth' });

    setTimeout(() => {
      currentFilter = cat;
      visibleCount  = 8;
      $$('.filter-tab').forEach(t => {
        const isMatch = t.dataset.filter === cat;
        t.classList.toggle('active', isMatch);
        t.setAttribute('aria-selected', isMatch ? 'true' : 'false');
      });
      renderProducts(currentFilter, visibleCount);
    }, 400);
  });
});

/* ============================================
   LOG (dev)
   ============================================ */
console.log('%cAchadinhos Divino 🌟', 'font-size:1.4rem;font-weight:bold;color:#FF6B00;');
console.log('Carregado com sucesso!');
