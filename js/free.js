/* ============================================================
   FREE ITEMS JS — free.js
   ============================================================ */

'use strict';

const DEMO_FREE_ITEMS = [
  {
    id: 'pdf-size-decreaser',
    title: 'PDF Size Decreaser (No Quality Loss)',
    category: 'tool',
    categoryLabel: 'Free Tool / App',
    badge: '100% Free & Private',
    summary: 'Shrink any PDF to your target size (1 MB, 2 MB, 5 MB, 10 MB, or custom) right in your browser while preserving crisp readability.',
    downloadUrl: '/pdf-compressor',
    repoUrl: '',
    instructions:
      "1. Click \"Open Tool\" to launch the PDF Size Decreaser.\n" +
      "2. Upload or drag-and-drop your PDF file.\n" +
      "3. Select your desired target size (1 MB, 2 MB, 5 MB, 10 MB, or enter a custom MB).\n" +
      "4. Click \"Decrease PDF Size\" and download your optimized PDF. Files never leave your device.",
    highlights: [
      'Choose target size: 1 MB, 2 MB, 5 MB, 10 MB or custom',
      'Lossless structural pass first (0% quality loss)',
      'High-DPI smart optimization if further reduction is needed',
      '100% private: files never leave your device',
    ],
  },
  {
    id: 'yt-shield-youtube-ad-blocker',
    title: 'YT Shield: YouTube Ad Blocker (Chrome Extension)',
    category: 'extension',
    categoryLabel: 'Chrome Extension',
    badge: '100% Free & Open Source',
    summary: 'A lightweight, privacy-focused Chrome Manifest V3 extension that blocks YouTube video ads, sponsored feed cards, banner promos, and ad-tracking requests with zero external dependencies.',
    downloadUrl: 'https://github.com/Dipom98/youtube-ad-blocker/releases/latest/download/youtube-ad-blocker.zip',
    repoUrl: 'https://github.com/Dipom98/youtube-ad-blocker',
    instructions:
      "1. Download the Extension\n" +
      "Click the \"Download Free (.zip)\" button to get youtube-ad-blocker.zip.\n\n" +
      "2. Unzip the File\n" +
      "- macOS: Double-click youtube-ad-blocker.zip to extract it.\n" +
      "- Windows: Right-click youtube-ad-blocker.zip -> Extract All...\n\n" +
      "3. Load into Chrome (or Brave / Edge / Arc)\n" +
      "- Open chrome://extensions (or edge://extensions / brave://extensions).\n" +
      "- Turn on Developer mode using the toggle in the top-right corner.\n" +
      "- Click \"Load unpacked\" and select the extracted youtube-ad-blocker folder (the folder containing manifest.json).\n" +
      "- Open or reload YouTube (https://www.youtube.com).\n\n" +
      "How to Use:\n" +
      "- Automatic Protection: Once loaded, YT Shield blocks ads immediately with no setup.\n" +
      "- Toolbar Badge: Click the puzzle icon and pin YT Shield to see total ads blocked.\n" +
      "- Popup Controls: Toggle protection On/Off, view stats, or reset the counter.",
    highlights: [
      'Blocks pre-roll & mid-roll YouTube video ads',
      'Hides sponsored feed cards & banner promos',
      'Works on Chrome, Brave, Edge & Arc (Manifest V3)',
      'Zero tracking, zero external dependencies',
    ],
  },
];

let freeItemsData = [...DEMO_FREE_ITEMS];
let activeCat = 'all';

const freeGrid     = document.getElementById('freeGrid');
const freeEmpty    = document.getElementById('freeEmpty');
const filterBtns   = document.querySelectorAll('#freeFilters .filter-btn');
const modalOverlay = document.getElementById('freeModalOverlay');
const modalClose   = document.getElementById('freeModalClose');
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

function freeShareUrl(id) {
  return `${window.location.origin}/free/${encodeURIComponent(id)}`;
}

async function shareFreeLink(title, url, btn) {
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

function renderFreeItems() {
  const list = freeItemsData.filter(item => activeCat === 'all' || item.category === activeCat);

  if (!list.length) {
    freeGrid.innerHTML = '';
    freeEmpty.style.display = 'block';
    return;
  }

  freeEmpty.style.display = 'none';
  freeGrid.innerHTML = list.map(item => `
    <article class="free-card" data-id="${item.id}">
      <div class="free-badges-row">
        <span class="free-cat-pill">${item.categoryLabel || item.category}</span>
        <span class="free-badge-pill">${item.badge || '100% Free'}</span>
      </div>
      <h2 class="free-card-title">${item.title}</h2>
      <p class="free-card-summary">${item.summary}</p>
      <ul class="free-highlights">
        ${(item.highlights || []).map(h => `<li><i class="fas fa-check-circle"></i> <span>${h}</span></li>`).join('')}
      </ul>
      <div class="free-card-actions">
        ${item.downloadUrl.startsWith('/')
          ? `<a href="${item.downloadUrl}" class="btn btn-primary" onclick="event.stopPropagation()"><i class="fas fa-rocket"></i> Open Tool</a>`
          : `<a href="${item.downloadUrl}" target="_blank" rel="noopener" class="btn btn-primary" onclick="event.stopPropagation()"><i class="fas fa-download"></i> Download Free</a>`}
        <button type="button" class="btn btn-secondary free-guide-btn" data-id="${item.id}">
          <i class="fas fa-book-open"></i> How to Use
        </button>
        ${item.repoUrl ? `
          <a href="${item.repoUrl}" target="_blank" rel="noopener" class="btn btn-secondary" onclick="event.stopPropagation()">
            <i class="fab fa-github"></i> Info / Repo
          </a>
        ` : ''}
        <button type="button" class="share-btn free-share-btn" data-id="${item.id}" aria-label="Share free item">
          <i class="fas fa-share-alt"></i> Share
        </button>
      </div>
    </article>
  `).join('');

  freeGrid.querySelectorAll('.free-guide-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = freeItemsData.find(x => x.id === btn.dataset.id);
      if (item) openFreeModal(item, true);
    });
  });

  freeGrid.querySelectorAll('.free-share-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = freeItemsData.find(x => x.id === btn.dataset.id);
      if (item) shareFreeLink(item.title, freeShareUrl(item.id), btn);
    });
  });
}

function openFreeModal(item, pushHistory = false) {
  document.getElementById('freeModalCat').textContent = item.categoryLabel || item.category;
  document.getElementById('freeModalBadge').textContent = item.badge || '100% Free';
  document.getElementById('freeModalTitle').textContent = item.title;
  document.getElementById('freeModalSummary').textContent = item.summary;

  document.getElementById('freeModalHighlights').innerHTML =
    (item.highlights || []).map(h => `<li><i class="fas fa-check-circle"></i> <span>${h}</span></li>`).join('');

  const instBox = document.getElementById('freeInstructionsBox');
  const instEl  = document.getElementById('freeModalInstructions');
  if (item.instructions && item.instructions.trim()) {
    instEl.textContent = item.instructions;
    instBox.style.display = 'block';
  } else {
    instBox.style.display = 'none';
  }

  const actionsEl = document.getElementById('freeModalActions');
  actionsEl.innerHTML = `
    ${item.downloadUrl.startsWith('/')
      ? `<a href="${item.downloadUrl}" class="btn btn-primary"><i class="fas fa-rocket"></i> Open Tool</a>`
      : `<a href="${item.downloadUrl}" target="_blank" rel="noopener" class="btn btn-primary"><i class="fas fa-download"></i> Download Free (.zip)</a>`}
    ${item.repoUrl ? `
      <a href="${item.repoUrl}" target="_blank" rel="noopener" class="btn btn-secondary">
        <i class="fab fa-github"></i> View GitHub Repo
      </a>
    ` : ''}
    <button type="button" class="share-btn" id="freeModalShareBtn" style="padding:12px 18px;font-size:.86rem;">
      <i class="fas fa-share-alt"></i> Share
    </button>
  `;

  document.getElementById('freeModalShareBtn').addEventListener('click', (e) => {
    shareFreeLink(item.title, freeShareUrl(item.id), e.currentTarget);
  });

  if (pushHistory && window.history && window.history.pushState) {
    window.history.pushState({ freeId: item.id }, '', `/free/${encodeURIComponent(item.id)}`);
  }

  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('open');
}

function closeFreeModal(pushHistory = true) {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  if (pushHistory && window.history && window.history.pushState && window.location.pathname.startsWith('/free/')) {
    window.history.pushState({}, '', '/free');
  }
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    renderFreeItems();
  });
});

modalClose.addEventListener('click', () => closeFreeModal(true));
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeFreeModal(true);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeFreeModal(true);
});

function checkDeepLinkFree() {
  const m = window.location.pathname.match(/^\/free\/([^/]+)\/?$/);
  if (!m) return;
  const slug = decodeURIComponent(m[1]);
  const found = freeItemsData.find(x => x.id === slug);
  if (found) openFreeModal(found, false);
}

window.addEventListener('popstate', () => {
  const m = window.location.pathname.match(/^\/free\/([^/]+)\/?$/);
  if (m) {
    const found = freeItemsData.find(x => x.id === decodeURIComponent(m[1]));
    if (found) openFreeModal(found, false);
  } else {
    closeFreeModal(false);
  }
});

async function loadFreeItems() {
  renderFreeItems();
  checkDeepLinkFree();
  try {
    const res = await fetch('api/portal.php?action=free_items', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.items)) {
      freeItemsData = data.items;
      renderFreeItems();
      checkDeepLinkFree();
    }
  } catch (_) {
    // Fallback to demo items on static host
  }
}

loadFreeItems();
