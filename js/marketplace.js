/* ============================================================
   MARKETPLACE PAGE JS — marketplace.js
   ============================================================ */

'use strict';

const DEMO_PRODUCTS = [
  {
    id: 'malta-student-guide',
    title: 'Malta Student Survival Guide',
    category: 'course',
    categoryLabel: 'Courses & Guides',
    price: '€19',
    status: 'Available',
    image: '',
    buyUrl: '',
    description: 'Step-by-step eBook and checklist covering Malta visa prep, accommodation hunting, budgeting, and first-90-days setup.',
    highlights: ['Visa & Permit Checklist', 'Monthly Malta Budget Sheet', 'Housing & Transport Tips'],
  },
  {
    id: 'dipom-talks-investing-kit',
    title: 'DIPOM Talks: Beginner Investing Starter Kit',
    category: 'course',
    categoryLabel: 'Courses & Guides',
    price: '€29',
    status: 'Available',
    image: '',
    buyUrl: '',
    description: 'Practical video modules and spreadsheets on stocks, mutual funds, SIP planning, and building your first portfolio.',
    highlights: ['SIP & Compounding Calculator', 'Stock Research Template', 'Risk Management Basics'],
  },
  {
    id: 'type-zero-early-access',
    title: 'Type Zero Pro (Early Access)',
    category: 'digital',
    categoryLabel: 'Digital Tools',
    price: '€15',
    status: 'Coming Soon',
    image: '',
    buyUrl: '',
    description: 'Lifetime early-access license for Type Zero local desktop dictation, voice cloning, and meeting notes.',
    highlights: ['100% Offline & Private', 'Fast Desktop Dictation', 'Meeting Note Summaries'],
  },
  {
    id: 'dipom-minimalist-hoodie',
    title: 'DIPOM Minimalist Hoodie (Malta Edition)',
    category: 'merch',
    categoryLabel: 'Merchandise',
    price: '€45',
    status: 'Coming Soon',
    image: '',
    buyUrl: '',
    description: 'Heavyweight organic cotton hoodie with subtle embroidered Dipom. branding.',
    highlights: ['400 GSM Cotton', 'Unisex Relaxed Fit', 'Limited First Drop'],
  },
];

let productsData = [...DEMO_PRODUCTS];
let activeCat = 'all';
let searchQ = '';

const mpGrid       = document.getElementById('mpGrid');
const mpEmpty      = document.getElementById('mpEmpty');
const mpSearch     = document.getElementById('mpSearch');
const filterBtns   = document.querySelectorAll('#mpFilters .filter-btn');
const modalOverlay = document.getElementById('mpModalOverlay');
const modalClose   = document.getElementById('mpModalClose');
const yearEl       = document.getElementById('year');
const navToggle    = document.getElementById('navToggle');
const navMenu      = document.getElementById('navMenu');

/* ——— Navbar ——— */
function closeNav() {
  navMenu.classList.remove('open');
  navToggle.querySelectorAll('span').forEach(s => { s.style.cssText = ''; });
}
navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  const [a, b, c] = navToggle.querySelectorAll('span');
  if (open) {
    a.style.transform = 'rotate(45deg) translate(5px,5px)';
    b.style.opacity = '0';
    c.style.transform = 'rotate(-45deg) translate(5px,-5px)';
  } else closeNav();
});
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeNav));
if (yearEl) yearEl.textContent = new Date().getFullYear();

function iconFor(cat) {
  if (cat === 'merch')   return 'fas fa-tshirt';
  if (cat === 'digital') return 'fas fa-laptop-code';
  if (cat === 'service') return 'fas fa-video';
  return 'fas fa-graduation-cap';
}

function statusClass(status) {
  if (status === 'Coming Soon') return 'mp-st-soon';
  if (status === 'Sold Out')    return 'mp-st-soldout';
  return 'mp-st-available';
}

function productShareUrl(id) {
  return `${window.location.origin}/marketplace/${encodeURIComponent(id)}`;
}

async function shareProductLink(title, url, btn) {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (_) {}
  }
  try {
    await navigator.clipboard.writeText(url);
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = url;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  if (btn) {
    const orig = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = orig;
    }, 2000);
  }
}

function renderProducts() {
  const q = searchQ.trim().toLowerCase();
  const list = productsData.filter(p => {
    const matchCat = activeCat === 'all' || p.category === activeCat;
    const matchQ   = !q ||
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.categoryLabel || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!list.length) {
    mpGrid.innerHTML = '';
    mpEmpty.style.display = 'block';
    return;
  }

  mpEmpty.style.display = 'none';
  mpGrid.innerHTML = list.map(p => `
    <article class="mp-card" data-id="${p.id}">
      <div class="mp-thumb">
        ${p.image
          ? `<img src="${p.image}" alt="${p.title}" loading="lazy" />`
          : `<i class="${iconFor(p.category)} mp-thumb-icon"></i>`}
        <span class="mp-status-badge ${statusClass(p.status)}">${p.status}</span>
      </div>
      <div class="mp-body">
        <div class="mp-cat-row">
          <span class="mp-cat-pill">${p.categoryLabel || p.category}</span>
          <span class="mp-price">${p.price}</span>
        </div>
        <h3 class="mp-title">${p.title}</h3>
        <p class="mp-desc">${p.description}</p>
        <div class="mp-footer">
          <button type="button" class="share-btn mp-share-btn" data-id="${p.id}" aria-label="Share product">
            <i class="fas fa-share-alt"></i> Share
          </button>
          <span>View Details <i class="fas fa-arrow-right"></i></span>
        </div>
      </div>
    </article>
  `).join('');

  mpGrid.querySelectorAll('.mp-share-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prod = productsData.find(x => x.id === btn.dataset.id);
      if (prod) shareProductLink(prod.title, productShareUrl(prod.id), btn);
    });
  });

  mpGrid.querySelectorAll('.mp-card').forEach(card => {
    card.addEventListener('click', () => {
      const prod = productsData.find(x => x.id === card.dataset.id);
      if (prod) openProductModal(prod, true);
    });
  });
}

function openProductModal(p, pushHistory = false) {
  const media = document.getElementById('mpModalMedia');
  media.innerHTML = p.image
    ? `<img src="${p.image}" alt="${p.title}" />`
    : `<i class="${iconFor(p.category)} mp-thumb-icon" style="font-size:3.5rem;"></i>`;

  document.getElementById('mpModalCat').textContent = p.categoryLabel || p.category;
  const stEl = document.getElementById('mpModalStatus');
  stEl.textContent = p.status;
  stEl.className = `mp-status-pill ${statusClass(p.status)}`;

  document.getElementById('mpModalTitle').textContent = p.title;
  document.getElementById('mpModalPrice').textContent = p.price;
  document.getElementById('mpModalDesc').textContent = p.description;

  const hlEl = document.getElementById('mpModalHighlights');
  const highlights = Array.isArray(p.highlights) ? p.highlights : [];
  hlEl.innerHTML = highlights.map(h => `<li><i class="fas fa-check-circle"></i> <span>${h}</span></li>`).join('');

  const actionsEl = document.getElementById('mpModalActions');
  const shareBtnHtml = `
    <button type="button" class="btn btn-secondary" id="mpModalShareBtn">
      <i class="fas fa-share-alt"></i> Share Product
    </button>
  `;
  if (p.buyUrl && p.status !== 'Sold Out') {
    actionsEl.innerHTML = `
      <a href="${p.buyUrl}" target="_blank" rel="noopener" class="btn btn-primary">
        <i class="fas fa-shopping-cart"></i> Buy Now (${p.price})
      </a>
      ${shareBtnHtml}
    `;
  } else {
    const mailHref = `mailto:support@dipomdutta.com?subject=${encodeURIComponent(`Marketplace Inquiry: ${p.title}`)}`;
    actionsEl.innerHTML = `
      <a href="${mailHref}" class="btn btn-primary">
        <i class="fas fa-envelope"></i> Request / Pre-Order via Email
      </a>
      ${shareBtnHtml}
      <p class="mp-payment-note">Online card checkout is being integrated soon. You can reserve or ask about this item directly via email.</p>
    `;
  }

  document.getElementById('mpModalShareBtn').addEventListener('click', (e) => {
    shareProductLink(p.title, productShareUrl(p.id), e.currentTarget);
  });

  if (pushHistory && window.history && window.history.pushState) {
    window.history.pushState({ productId: p.id }, '', `/marketplace/${encodeURIComponent(p.id)}`);
  }

  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('open');
}

function closeProductModal(pushHistory = true) {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  if (pushHistory && window.history && window.history.pushState && window.location.pathname.startsWith('/marketplace/')) {
    window.history.pushState({}, '', '/marketplace');
  }
}

function checkDeepLinkProduct() {
  const m = window.location.pathname.match(/^\/marketplace\/([^/]+)\/?$/);
  if (!m) return;
  const slug = decodeURIComponent(m[1]);
  const found = productsData.find(p => p.id === slug);
  if (found) openProductModal(found, false);
}

window.addEventListener('popstate', () => {
  const m = window.location.pathname.match(/^\/marketplace\/([^/]+)\/?$/);
  if (m) {
    const found = productsData.find(p => p.id === decodeURIComponent(m[1]));
    if (found) openProductModal(found, false);
  } else {
    closeProductModal(false);
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    renderProducts();
  });
});

mpSearch.addEventListener('input', (e) => {
  searchQ = e.target.value;
  renderProducts();
});

modalClose.addEventListener('click', closeProductModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeProductModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeProductModal();
});

async function loadProducts() {
  renderProducts();
  checkDeepLinkProduct();
  try {
    const res = await fetch('api/portal.php?action=products', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.products)) {
      productsData = data.products;
      renderProducts();
      checkDeepLinkProduct();
    }
  } catch (_) {
    // Fallback to demo items on static preview
  }
}

loadProducts();
