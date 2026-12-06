const STORE_WHATSAPP = '';

const CATALOG = [
  {
    id: 'oled-novo',
    name: 'Switch OLED 64GB — Novo',
    condition: 'novo',
    tag: 'Novo • Chip',
    price: 2690,
    image: 'assets/console-oled.jpg',
    meta: 'Tela 7" • Desbloqueio em hardware • Garantia da loja'
  },
  {
    id: 'oled-seminovo',
    name: 'Switch OLED 64GB — Seminovo',
    condition: 'seminovo',
    tag: 'Seminovo • Chip',
    price: 2290,
    image: 'assets/console-oled.jpg',
    meta: 'Revisado em bancada • Modchip instalado • Garantia'
  },
  {
    id: 'v2-seminovo',
    name: 'Switch V2 32GB — Seminovo',
    condition: 'seminovo',
    tag: 'Seminovo • Chip',
    price: 1890,
    image: 'assets/console-v2.jpg',
    meta: 'Com Dock para TV • Pasta térmica nova • Modchip'
  },
  {
    id: 'v2-novo',
    name: 'Switch V2 32GB — Novo',
    condition: 'novo',
    tag: 'Novo • Opcional Chip',
    price: 2190,
    image: 'assets/console-v2.jpg',
    meta: 'Original ou desbloqueado • Dock e cabo HDMI'
  },
  {
    id: 'lite-seminovo',
    name: 'Switch Lite — Seminovo',
    condition: 'seminovo',
    tag: 'Seminovo • Chip',
    price: 1490,
    image: 'assets/console-lite.jpg',
    meta: 'Portátil revisado • Modchip instalado • Garantia'
  },
  {
    id: 'lite-novo',
    name: 'Switch Lite — Novo',
    condition: 'novo',
    tag: 'Novo • Chip',
    price: 1690,
    image: 'assets/console-lite.jpg',
    meta: 'Aparelho novo na caixa • Desbloqueio em hardware'
  }
];

let activeFilter = 'all';
let pageIndex = 0;
const PAGE_SIZE = 4;
let cartItems = [];

const catalogTrack = document.getElementById('catalogTrack');
const carouselDots = document.getElementById('carouselDots');
const prevSlideBtn = document.getElementById('prevSlide');
const nextSlideBtn = document.getElementById('nextSlide');
const filterChips = document.querySelectorAll('.filter-chip');

const cartCountEl = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const drawerBackdrop = document.getElementById('drawerBackdrop');
const cartList = document.getElementById('cartList');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const copyFeedback = document.getElementById('copyFeedback');

function formatBRL(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function getFilteredItems() {
  if (activeFilter === 'all') return CATALOG;
  return CATALOG.filter((item) => item.condition === activeFilter);
}

function renderCarousel() {
  const items = getFilteredItems();
  const maxOffset = Math.max(0, items.length - PAGE_SIZE);
  if (pageIndex > maxOffset) pageIndex = 0;

  const visible = items.slice(pageIndex, pageIndex + PAGE_SIZE);
  const cols = Math.min(PAGE_SIZE, Math.max(1, visible.length));
  catalogTrack.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  catalogTrack.innerHTML = visible
    .map(
      (item) => `
      <article class="mario-product-card">
        <div class="mpc-visual" data-detail="${item.id}">
          <span class="mpc-badge">${item.tag}</span>
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div class="mpc-body">
          <div class="mpc-title-row" data-detail="${item.id}" style="cursor:pointer;">
            <h3>${item.name}</h3>
            <span class="mpc-arrow">↗</span>
          </div>
          <p class="mpc-meta">${item.meta}</p>
          <div class="mpc-price">${formatBRL(item.price)}</div>
          <div class="mpc-card-actions">
            <button type="button" class="mpc-detail-btn" data-detail="${item.id}">Detalhes</button>
            <button type="button" class="mpc-btn" data-add="${item.id}">Adicionar ao carrinho</button>
          </div>
        </div>
      </article>
    `
    )
    .join('');

  const totalSteps = maxOffset + 1;
  document.querySelector('.carousel-nav').style.visibility = totalSteps > 1 ? 'visible' : 'hidden';
  carouselDots.innerHTML = Array.from({ length: totalSteps })
    .map((_, idx) => `<span class="dash ${idx === pageIndex ? 'active' : ''}"></span>`)
    .join('');

  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => addToCart(btn.dataset.add, { sourceEl: btn }));
  });

  document.querySelectorAll('[data-detail]').forEach((el) => {
    el.addEventListener('click', () => openProductModal(el.dataset.detail));
  });

  attachTilt('#catalogTrack .mario-product-card');
}

function animateCatalogCards() {
  if (!window.gsap) return;
  window.gsap.fromTo(
    '#catalogTrack .mario-product-card',
    { y: 24, opacity: 0, scale: 0.96 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.45,
      stagger: 0.07,
      ease: 'back.out(1.4)',
      clearProps: 'transform,opacity'
    }
  );
}

let toastTimer = null;

function showToast(message) {
  const toastEl = document.getElementById('cartToast');
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2600);
}

function spawnPlusOne(sourceEl) {
  if (!sourceEl || !window.gsap) return;
  const rect = sourceEl.getBoundingClientRect();
  const burst = document.createElement('span');
  burst.className = 'plus-one-burst';
  burst.textContent = '+1';
  burst.style.left = `${rect.left + rect.width / 2 - 14}px`;
  burst.style.top = `${rect.top - 8}px`;
  document.body.appendChild(burst);

  window.gsap.to(burst, {
    y: -36,
    scale: 1.2,
    opacity: 0,
    duration: 0.7,
    ease: 'power2.out',
    onComplete: () => burst.remove()
  });
}

function addToCart(id, options = {}) {
  const product = CATALOG.find((c) => c.id === id);
  if (!product) return;

  const kitName = options.kitName || 'Console Padrão';
  const extraPrice = Number(options.extraPrice || 0);
  const unitPrice = product.price + extraPrice;
  const cartKey = `${id}__${kitName}`;
  const displayName = kitName === 'Console Padrão' ? product.name : `${product.name} (${kitName})`;

  const existing = cartItems.find((item) => item.cartKey === cartKey);
  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.push({ ...product, cartKey, name: displayName, price: unitPrice, qty: 1 });
  }

  updateCartUI();
  cartCountEl.classList.remove('pop');
  void cartCountEl.offsetWidth;
  cartCountEl.classList.add('pop');
  spawnPlusOne(options.sourceEl);
  openDrawer();
  showToast(`✓ ${displayName} adicionado ao carrinho`);
}

function changeQty(cartKey, delta) {
  const item = cartItems.find((c) => c.cartKey === cartKey);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cartItems = cartItems.filter((c) => c.cartKey !== cartKey);
  }
  updateCartUI();
}

function removeFromCart(cartKey) {
  cartItems = cartItems.filter((c) => c.cartKey !== cartKey);
  updateCartUI();
}

function updateCartUI() {
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalQty;
  cartTotalEl.textContent = formatBRL(subtotal);
  copyFeedback.textContent = '';

  if (cartItems.length === 0) {
    cartList.innerHTML = '<p style="color:#5a5a66;text-align:center;margin-top:32px;font-size:0.9rem;">Seu carrinho está vazio.</p>';
    checkoutBtn.disabled = true;
    return;
  }

  checkoutBtn.disabled = false;
  cartList.innerHTML = cartItems
    .map(
      (item) => `
      <div class="drawer-item">
        <div>
          <strong>${item.name}</strong>
          <span>${formatBRL(item.price)} un.</span>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" data-qty-dec="${item.cartKey}" aria-label="Diminuir quantidade">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" data-qty-inc="${item.cartKey}" aria-label="Aumentar quantidade">+</button>
          <button class="drawer-remove" data-remove="${item.cartKey}" aria-label="Remover item">✕</button>
        </div>
      </div>
    `
    )
    .join('');

  document.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => changeQty(btn.dataset.qtyDec, -1));
  });

  document.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => changeQty(btn.dataset.qtyInc, 1));
  });

  document.querySelectorAll('[data-remove]').forEach((btn) => {
    btn.addEventListener('click', () => removeFromCart(btn.dataset.remove));
  });
}

function openDrawer() {
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  drawerBackdrop.hidden = false;
}

function closeDrawer() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  drawerBackdrop.hidden = true;
}

prevSlideBtn.addEventListener('click', () => {
  const maxOffset = Math.max(0, getFilteredItems().length - PAGE_SIZE);
  const totalSteps = maxOffset + 1;
  pageIndex = (pageIndex - 1 + totalSteps) % totalSteps;
  renderCarousel();
  animateCatalogCards();
});

nextSlideBtn.addEventListener('click', () => {
  const maxOffset = Math.max(0, getFilteredItems().length - PAGE_SIZE);
  const totalSteps = maxOffset + 1;
  pageIndex = (pageIndex + 1) % totalSteps;
  renderCarousel();
  animateCatalogCards();
});

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    filterChips.forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    activeFilter = chip.dataset.filter;
    pageIndex = 0;
    renderCarousel();
    animateCatalogCards();
  });
});

document.getElementById('openCartBtn').addEventListener('click', openDrawer);
document.getElementById('heroCartBtn').addEventListener('click', openDrawer);
document.getElementById('bannerOpenCartBtn').addEventListener('click', openDrawer);
document.getElementById('closeDrawerBtn').addEventListener('click', closeDrawer);
drawerBackdrop.addEventListener('click', closeDrawer);

checkoutBtn.addEventListener('click', async () => {
  if (cartItems.length === 0) return;
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const lines = cartItems.map(
    (item, idx) => `${idx + 1}. ${item.qty}x ${item.name} — ${formatBRL(item.price * item.qty)}`
  );
  const text = `Olá! Gostaria de finalizar meu pedido:\n\n${lines.join('\n')}\n\nTotal: ${formatBRL(subtotal)}`;

  if (STORE_WHATSAPP) {
    window.open(`https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    copyFeedback.textContent = 'Pedido copiado! Cole no WhatsApp da loja para finalizar.';
  } catch {
    copyFeedback.textContent = 'Resumo do pedido pronto para envio.';
  }
});

// FAQ Accordion
document.querySelectorAll('.faq-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const body = item.querySelector('.faq-body');
    const isOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.faq-btn').setAttribute('aria-expanded', 'false');
      other.querySelector('.faq-body').style.maxHeight = null;
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      body.style.maxHeight = `${body.scrollHeight}px`;
    }
  });
});

// Joy-Con Snap-Click Loader + GSAP Choreography
const joyconLoader = document.getElementById('joyconLoader');

function initGSAPAnimations() {
  if (!window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  // 1. Hero Entrance Timeline
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .from('.hero-text-box h1', { y: 36, opacity: 0, duration: 0.7, clearProps: 'transform,opacity' })
    .from('.hero-text-box p', { y: 24, opacity: 0, duration: 0.55, clearProps: 'transform,opacity' }, '-=0.45')
    .from('.hero-actions > *', { y: 20, opacity: 0, scale: 0.92, stagger: 0.1, duration: 0.45, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }, '-=0.35')
    .from('.hero-console-art', { scale: 0.88, x: 40, opacity: 0, duration: 0.75, ease: 'back.out(1.3)', clearProps: 'transform,opacity' }, '-=0.55')
    .from('.hero-deco', { scale: 0, rotation: -45, opacity: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(2)', clearProps: 'transform,opacity' }, '-=0.5');

  // Continuous gentle float on Hero console & shapes
  gsap.to('.hero-console-art', {
    y: -10,
    duration: 2.8,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
    delay: 0.8
  });

  gsap.to('.hero-deco', {
    y: -14,
    rotation: 12,
    duration: 3.2,
    stagger: { each: 0.4, from: 'random' },
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut'
  });

  // 2. Consoles em destaque (#destaques)
  gsap.from('.catalog-header', {
    y: 28,
    opacity: 0,
    duration: 0.6,
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#destaques', start: 'top 86%', once: true }
  });

  gsap.from('#catalogTrack .mario-product-card', {
    y: 38,
    opacity: 0,
    scale: 0.94,
    duration: 0.55,
    stagger: 0.09,
    ease: 'back.out(1.4)',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#catalogTrack', start: 'top 86%', once: true }
  });

  // 2b. Compare os Modelos (#comparar)
  gsap.from('.compare-card', {
    y: 32,
    opacity: 0,
    duration: 0.6,
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#comparar', start: 'top 86%', once: true }
  });

  // 3. Sobre os consoles e o desbloqueio (#desbloqueio)
  gsap.from('.unlock-heading', {
    y: 28,
    opacity: 0,
    duration: 0.6,
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '#desbloqueio', start: 'top 84%', once: true }
  });

  const featureCards = gsap.utils.toArray('.feature-big-card');
  featureCards.forEach((card, i) => {
    gsap.from(card, {
      x: i % 2 === 0 ? -42 : 42,
      opacity: 0,
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: card, start: 'top 86%', once: true }
    });
  });

  gsap.from('.big-card-list li', {
    x: -16,
    opacity: 0,
    stagger: 0.06,
    duration: 0.45,
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.two-col-cards', start: 'top 82%', once: true }
  });

  gsap.to('.unlock-deco', {
    y: -36,
    rotation: 24,
    scrollTrigger: { trigger: '#desbloqueio', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });

  // 4. Game Strip (.strip-section)
  gsap.from('.strip-tile', {
    y: 44,
    rotation: -3,
    opacity: 0,
    duration: 0.55,
    stagger: 0.08,
    ease: 'back.out(1.5)',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.strip-cards', start: 'top 88%', once: true }
  });

  gsap.to('.strip-watermark', {
    x: -120,
    scrollTrigger: { trigger: '.strip-section', start: 'top bottom', end: 'bottom top', scrub: 1 }
  });

  // 5. Wide Cart Banner (.wide-red-banner)
  gsap.from('.wide-red-banner', {
    scale: 0.94,
    y: 36,
    opacity: 0,
    duration: 0.65,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.wide-red-banner', start: 'top 88%', once: true }
  });

  gsap.from('.cart-console-card', {
    y: -28,
    opacity: 0,
    stagger: 0.1,
    duration: 0.6,
    ease: 'back.out(1.7)',
    clearProps: 'opacity',
    scrollTrigger: { trigger: '.wide-red-banner', start: 'top 84%', once: true }
  });

  gsap.to('.cart-console-card', {
    y: -6,
    duration: 2.2,
    stagger: 0.3,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut'
  });

  // 6. FAQ
  gsap.from('.faq-item', {
    y: 22,
    opacity: 0,
    stagger: 0.09,
    duration: 0.5,
    clearProps: 'transform,opacity',
    scrollTrigger: { trigger: '.faq-list', start: 'top 88%', once: true }
  });
}

if (joyconLoader) {
  setTimeout(() => {
    joyconLoader.classList.add('hidden');
    initGSAPAnimations();
  }, 850);
} else {
  initGSAPAnimations();
}

// Mobile Menu Toggle & Scroll Active Nav
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
const navPills = document.querySelectorAll('.nav-pill');

if (mobileMenuBtn && mainNav) {
  mobileMenuBtn.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
  });

  navPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      mainNav.classList.remove('open');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Active Nav Link on Scroll
const trackedSections = Array.from(navPills)
  .map((pill) => {
    const id = pill.getAttribute('href')?.replace('#', '');
    return id ? { pill, el: document.getElementById(id) } : null;
  })
  .filter((item) => item && item.el);

const backToTopBtn = document.getElementById('backToTop');
if (backToTopBtn) {
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

window.addEventListener(
  'scroll',
  () => {
    const scrollPos = window.scrollY + 140;
    let current = trackedSections[0];
    for (const sec of trackedSections) {
      if (sec.el.offsetTop <= scrollPos) current = sec;
    }
    if (current) {
      navPills.forEach((p) => p.classList.toggle('active', p === current.pill));
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', window.scrollY > 450);
    }
  },
  { passive: true }
);

// Quick-View & Kit Configurator Modal
const productModal = document.getElementById('productModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalMeta = document.getElementById('modalMeta');
const modalPrice = document.getElementById('modalPrice');
const modalAddBtn = document.getElementById('modalAddBtn');
const kitPills = document.querySelectorAll('.kit-pill');

let activeModalProduct = null;
let selectedKit = { name: 'Console Padrão', add: 0 };

function openProductModal(id) {
  const product = CATALOG.find((c) => c.id === id);
  if (!product || !productModal) return;

  activeModalProduct = product;
  selectedKit = { name: 'Console Padrão', add: 0 };
  kitPills.forEach((p, idx) => p.classList.toggle('active', idx === 0));

  modalImg.src = product.image;
  modalImg.alt = product.name;
  modalTitle.textContent = product.name;
  modalMeta.textContent = product.meta;
  modalPrice.textContent = formatBRL(product.price);
  productModal.hidden = false;

  if (window.gsap) {
    window.gsap.fromTo(
      '.product-modal',
      { scale: 0.92, opacity: 0, y: 18 },
      { scale: 1, opacity: 1, y: 0, duration: 0.3, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }
    );
  }
}

function closeProductModal() {
  if (productModal) productModal.hidden = true;
}

kitPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    kitPills.forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    selectedKit = {
      name: pill.dataset.kitName || 'Console Padrão',
      add: Number(pill.dataset.kitAdd || 0)
    };
    if (activeModalProduct) {
      modalPrice.textContent = formatBRL(activeModalProduct.price + selectedKit.add);
    }
  });
});

if (modalAddBtn) {
  modalAddBtn.addEventListener('click', () => {
    if (!activeModalProduct) return;
    addToCart(activeModalProduct.id, {
      kitName: selectedKit.name,
      extraPrice: selectedKit.add,
      sourceEl: modalAddBtn
    });
    closeProductModal();
  });
}

if (closeModalBtn) closeModalBtn.addEventListener('click', closeProductModal);
if (productModal) {
  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeProductModal();
  });
}

// Interactive Model Comparator (#comparar)
const COMPARE_MODELS = {
  oled: {
    catalogId: 'oled-novo',
    title: 'Switch OLED 64GB',
    desc: 'Tela vibrante de 7 polegadas com contraste superior, áudio aprimorado e base reforçada para jogar na mesa ou na TV.',
    image: 'assets/console-oled.jpg',
    price: 2690,
    screen: ['7" OLED', 98],
    battery: ['Até 9h', 92],
    port: ['Híbrido', 82],
    tv: ['Sim • Dock', 100]
  },
  v2: {
    catalogId: 'v2-novo',
    title: 'Switch V2 32GB',
    desc: 'Equilíbrio perfeito entre desempenho portátil e jogatina na TV com Dock inclusa, Joy-Cons destacáveis e bateria otimizada.',
    image: 'assets/console-v2.jpg',
    price: 2190,
    screen: ['6.2" LCD', 80],
    battery: ['Até 9h', 90],
    port: ['Híbrido', 84],
    tv: ['Sim • Dock', 100]
  },
  lite: {
    catalogId: 'lite-novo',
    title: 'Switch Lite',
    desc: 'Focado 100% em portabilidade: corpo leve e compacto com direcional clássico integrado para levar no bolso ou mochila.',
    image: 'assets/console-lite.jpg',
    price: 1690,
    screen: ['5.5" Portátil', 72],
    battery: ['Até 7h', 76],
    port: ['Ultra Leve', 100],
    tv: ['Somente Portátil', 25]
  }
};

let activeCompareKey = 'oled';
const compareTabs = document.querySelectorAll('.compare-tab');
const compareImg = document.getElementById('compareImg');
const compareTitle = document.getElementById('compareTitle');
const compareDesc = document.getElementById('compareDesc');
const comparePrice = document.getElementById('comparePrice');
const compareAddBtn = document.getElementById('compareAddBtn');

function updateCompare(key) {
  const data = COMPARE_MODELS[key];
  if (!data) return;
  activeCompareKey = key;

  compareImg.src = data.image;
  compareImg.alt = data.title;
  compareTitle.textContent = data.title;
  compareDesc.textContent = data.desc;
  comparePrice.textContent = formatBRL(data.price);

  document.getElementById('valScreen').textContent = data.screen[0];
  document.getElementById('valBattery').textContent = data.battery[0];
  document.getElementById('valPort').textContent = data.port[0];
  document.getElementById('valTv').textContent = data.tv[0];

  const bars = [
    ['barScreen', data.screen[1]],
    ['barBattery', data.battery[1]],
    ['barPort', data.port[1]],
    ['barTv', data.tv[1]]
  ];

  bars.forEach(([id, pct]) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.gsap) {
      window.gsap.fromTo(el, { width: '0%' }, { width: `${pct}%`, duration: 0.45, ease: 'power2.out' });
    } else {
      el.style.width = `${pct}%`;
    }
  });

  if (window.gsap) {
    window.gsap.fromTo(
      compareImg,
      { scale: 0.9, opacity: 0.5 },
      { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.6)', clearProps: 'transform,opacity' }
    );
  }
}

compareTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    compareTabs.forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    updateCompare(tab.dataset.compare);
  });
});

if (compareAddBtn) {
  compareAddBtn.addEventListener('click', () => {
    const data = COMPARE_MODELS[activeCompareKey];
    if (data) addToCart(data.catalogId, { sourceEl: compareAddBtn });
  });
}

// 3D Tilt Hover on Desktop
function attachTilt(selector) {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  document.querySelectorAll(selector).forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-5px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

attachTilt('.strip-tile');
renderCarousel();
updateCartUI();
