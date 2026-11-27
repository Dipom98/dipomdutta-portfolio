/* ============================================================
   ARTICLES PAGE JS — articles.js
   Add new written posts to the ARTICLES array below.
   ============================================================ */

'use strict';

const ARTICLES = [
  {
    id: 'moving-to-malta-reality',
    category: 'abroad',
    categoryLabel: 'Abroad Life',
    title: 'Moving to Malta as an International Student: What Nobody Tells You',
    date: 'Nov 2026',
    readTime: '5 min read',
    excerpt: 'Beyond the sunny Mediterranean photos, here is the honest reality of rent, paperwork, part-time work, and settling into student life in Malta.',
    content: [
      'When people hear you are moving to Malta to study, they immediately picture blue lagoons, historic streets, and year-round sunshine. While all of that is real, the first few months as an international student come with a steep learning curve.',
      '<h3>1. Housing &amp; Cost of Living</h3>',
      'Finding a good room near your college or workplace takes patience. Shared apartments are the norm for students, and budgeting properly for rent, groceries, and transport in your first 90 days makes a huge difference.',
      '<h3>2. Paperwork &amp; Patience</h3>',
      'Whether it is residence permits, bank accounts, or local registrations, European bureaucracy moves at its own pace. Keeping every document organized from day one saves weeks of stress.',
      '<h3>3. Why I Document Everything on DIPOM Abroad</h3>',
      'I started DIPOM Abroad so future students from India and elsewhere do not have to guess what the real process looks like. If you are planning your move, check out the channel or book a 1-on-1 call from the home page.'
    ]
  },
  {
    id: 'student-investing-mindset',
    category: 'finance',
    categoryLabel: 'Finance',
    title: 'How to Think About Money &amp; Investing in Your 20s',
    date: 'Nov 2026',
    readTime: '4 min read',
    excerpt: 'You do not need a massive salary to start building financial discipline. Here is how I approach stocks, mutual funds, and side hustles.',
    content: [
      'Most students wait until they land their "first big job" to start learning about money. The problem is that financial habits are built long before your income grows.',
      '<h3>Start With Consistency, Not Big Capital</h3>',
      'Whether you are looking at index funds, mutual funds, or individual stocks, learning how compounding and risk management work early gives you a massive head start.',
      '<h3>Build Skills That Create Cash Flow</h3>',
      'Investing multiplies money, but skills and side hustles generate it. On DIPOM Talks, I break down both sides: growing your income and making your money work for you.'
    ]
  },
  {
    id: 'building-type-zero',
    category: 'tech',
    categoryLabel: 'Tech & Projects',
    title: 'Why I Am Building Type Zero as a Local-First Voice App',
    date: 'Nov 2026',
    readTime: '4 min read',
    excerpt: 'Most modern dictation and meeting-note apps lock you into monthly cloud subscriptions. Here is why I wanted something fast and local.',
    content: [
      'As a student and creator, I take a lot of notes, outline video scripts, and sit through lectures and meetings. Most voice-to-text tools send everything to the cloud and charge recurring fees.',
      '<h3>Local Speed &amp; Privacy</h3>',
      'With Type Zero, the goal is simple: fast desktop dictation, voice cloning, and meeting notes that run locally on your machine.',
      '<h3>Currently in Testing</h3>',
      'Right now Type Zero is in active testing while I refine accuracy and performance alongside my studies at Global College Malta.'
    ]
  }
];

let articlesData = [...ARTICLES];

/* ——— DOM ——— */
const artGrid         = document.getElementById('artGrid');
const artEmpty        = document.getElementById('artEmpty');
const artSearch       = document.getElementById('artSearch');
const filterBtns      = document.querySelectorAll('.filter-btn');
const modalOverlay    = document.getElementById('artModalOverlay');
const modalClose      = document.getElementById('artModalClose');
const modalCat        = document.getElementById('artModalCat');
const modalTitle      = document.getElementById('artModalTitle');
const modalMeta       = document.getElementById('artModalMeta');
const modalCover      = document.getElementById('artModalCover');
const modalImg        = document.getElementById('artModalImg');
const modalBody       = document.getElementById('artModalBody');
const modalLinks      = document.getElementById('artModalLinks');
const yearEl          = document.getElementById('year');
const navToggle       = document.getElementById('navToggle');
const navMenu         = document.getElementById('navMenu');

let currentCat = 'all';
let currentQuery = '';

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
  } else {
    closeNav();
  }
});
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeNav));

if (yearEl) yearEl.textContent = new Date().getFullYear();

function articleShareUrl(id) {
  return `${window.location.origin}/articles/${encodeURIComponent(id)}`;
}

async function shareLink(title, url, btn) {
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

/* ——— Render Articles ——— */
function renderArticles() {
  const q = currentQuery.trim().toLowerCase();
  const filtered = articlesData.filter(a => {
    const matchesCat = currentCat === 'all' || a.category === currentCat;
    const matchesSearch = !q ||
      a.title.toLowerCase().includes(q) ||
      a.excerpt.toLowerCase().includes(q) ||
      a.categoryLabel.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  if (!filtered.length) {
    artGrid.innerHTML = '';
    artEmpty.style.display = 'block';
    return;
  }

  artEmpty.style.display = 'none';
  artGrid.innerHTML = filtered.map(a => `
    <article class="art-card" data-id="${a.id}">
      ${a.image ? `<div class="art-card-cover"><img src="${a.image}" alt="${a.title}" loading="lazy" /></div>` : ''}
      <div class="art-card-top">
        <span class="art-cat-pill cat-${a.category}">${a.categoryLabel}</span>
        <span class="art-read-time"><i class="far fa-clock"></i> ${a.readTime}</span>
      </div>
      <h3 class="art-card-title">${a.title}</h3>
      <p class="art-card-excerpt">${a.excerpt}</p>
      <div class="art-card-footer">
        <span><i class="far fa-calendar-alt"></i> ${a.date}</span>
        <div style="display:flex;align-items:center;gap:10px;">
          <button type="button" class="share-btn art-share-btn" data-id="${a.id}" aria-label="Share article">
            <i class="fas fa-share-alt"></i> Share
          </button>
          <span class="art-read-more">Read <i class="fas fa-arrow-right"></i></span>
        </div>
      </div>
    </article>
  `).join('');

  artGrid.querySelectorAll('.art-share-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const article = articlesData.find(item => item.id === btn.dataset.id);
      if (article) shareLink(article.title.replace(/&amp;/g, '&'), articleShareUrl(article.id), btn);
    });
  });

  artGrid.querySelectorAll('.art-card').forEach(card => {
    card.addEventListener('click', () => {
      const article = articlesData.find(item => item.id === card.dataset.id);
      if (article) openArticle(article, true);
    });
  });
}

function openArticle(article, pushHistory = false) {
  modalCat.className = `art-cat-pill cat-${article.category}`;
  modalCat.textContent = article.categoryLabel;
  modalTitle.innerHTML = article.title;
  modalMeta.innerHTML = `
    <span>${article.date} • ${article.readTime} • By Dipom Dutta</span>
    <button type="button" class="share-btn" id="artModalShareBtn" style="margin-left:12px;">
      <i class="fas fa-share-alt"></i> Share Article
    </button>
  `;
  document.getElementById('artModalShareBtn').addEventListener('click', (e) => {
    shareLink(article.title.replace(/&amp;/g, '&'), articleShareUrl(article.id), e.currentTarget);
  });

  if (pushHistory && window.history && window.history.pushState) {
    window.history.pushState({ articleId: article.id }, '', `/articles/${encodeURIComponent(article.id)}`);
  }

  if (article.image) {
    modalImg.src = article.image;
    modalImg.alt = article.title;
    modalCover.style.display = 'block';
  } else {
    modalCover.style.display = 'none';
    modalImg.src = '';
  }

  modalBody.innerHTML = article.content.map(block => {
    if (block.startsWith('<h')) return block;
    return `<p>${block}</p>`;
  }).join('');

  const links = Array.isArray(article.affiliateLinks) ? article.affiliateLinks : [];
  if (links.length) {
    modalLinks.innerHTML = `
      <h4><i class="fas fa-link"></i> Recommended &amp; Affiliate Links</h4>
      <div class="aff-links-grid">
        ${links.map(l => `
          <a href="${l.url}" target="_blank" rel="noopener noreferrer sponsored" class="aff-link-btn">
            <i class="fas fa-external-link-alt"></i> ${l.label}
          </a>
        `).join('')}
      </div>
    `;
    modalLinks.style.display = 'block';
  } else {
    modalLinks.style.display = 'none';
    modalLinks.innerHTML = '';
  }

  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('open');
}

function closeArticle(pushHistory = true) {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  if (pushHistory && window.history && window.history.pushState && window.location.pathname.startsWith('/articles/')) {
    window.history.pushState({}, '', '/articles');
  }
}

function checkDeepLinkArticle() {
  const m = window.location.pathname.match(/^\/articles\/([^/]+)\/?$/);
  if (!m) return;
  const slug = decodeURIComponent(m[1]);
  const found = articlesData.find(a => a.id === slug);
  if (found) openArticle(found, false);
}

window.addEventListener('popstate', () => {
  const m = window.location.pathname.match(/^\/articles\/([^/]+)\/?$/);
  if (m) {
    const found = articlesData.find(a => a.id === decodeURIComponent(m[1]));
    if (found) openArticle(found, false);
  } else {
    closeArticle(false);
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentCat = btn.dataset.cat;
    async function loadArticles() {
  renderArticles();
  checkDeepLinkArticle();
  try {
    const res = await fetch('api/portal.php?action=articles', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.articles)) {
      articlesData = data.articles;
      renderArticles();
      checkDeepLinkArticle();
    }
  } catch (_) {
    // Static fallback if PHP is not running (e.g. GitHub Pages)
  }
}

loadArticles();
  });
});

artSearch.addEventListener('input', (e) => {
  currentQuery = e.target.value;
  async function loadArticles() {
  renderArticles();
  checkDeepLinkArticle();
  try {
    const res = await fetch('api/portal.php?action=articles', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.articles)) {
      articlesData = data.articles;
      renderArticles();
      checkDeepLinkArticle();
    }
  } catch (_) {
    // Static fallback if PHP is not running (e.g. GitHub Pages)
  }
}

loadArticles();
});

modalClose.addEventListener('click', closeArticle);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeArticle();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeArticle();
});

async function loadArticles() {
  renderArticles();
  checkDeepLinkArticle();
  try {
    const res = await fetch('api/portal.php?action=articles', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.articles)) {
      articlesData = data.articles;
      renderArticles();
      checkDeepLinkArticle();
    }
  } catch (_) {
    // Static fallback if PHP is not running (e.g. GitHub Pages)
  }
}

loadArticles();
