/* ============================================================
   FREE ITEMS JS — free.js
   ============================================================ */

'use strict';

const DEMO_FREE_ITEMS = [
  {
    id: 'cine-vani-ott-movie-finder',
    title: 'CineVani: Hindi & South Indian OTT Movie Finder',
    category: 'tool',
    categoryLabel: 'Free Tool / App',
    badge: '100% Free Web App',
    summary: 'Discover Hindi original, Hindi-dubbed, and South Indian (Tamil, Telugu, Malayalam, Kannada) movies across Netflix, Amazon Prime Video, JioHotstar, ZEE5, and SonyLIV with IMDb filters and personal watchlists.',
    downloadUrl: 'https://hindi-ott-movies.vercel.app',
    repoUrl: 'https://github.com/Dipom98/cine-vani',
    instructions:
      "1. Click \"Open Live Site\" to launch CineVani in your browser.\n" +
      "2. Pick your OTT platforms (Netflix & Prime Video are selected by default, plus JioHotstar, ZEE5, SonyLIV, Apple TV, Disney+, MUBI, and more).\n" +
      "3. Use the South Indian Cinema filter (defaults to Hindi Dubbed Only, or switch to Tamil, Telugu, Malayalam, Kannada, or English audio).\n" +
      "4. Filter by region (70 supported markets), IMDb rating (6.0+ default or custom slider), genre, and release year.\n" +
      "5. Create a free account to save movies to your Want to Watch and Already Watched lists.",
    highlights: [
      'South Indian & Hindi-dubbed movie finder (Tamil, Telugu, Malayalam, Kannada)',
      'Multi-platform OTT search: Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV',
      '70-country region selector & IMDb rating filter',
      'Personal Want to Watch & Already Watched watchlist sync',
    ],
  },
  {
    id: 'pdf-size-decreaser',
    title: 'PDF Tool Hub (Compress, Merge & Split)',
    category: 'tool',
    categoryLabel: 'Free Tool / App',
    badge: '3-in-1 Free & Private',
    summary: 'All-in-one PDF suite: decrease PDF size (1 MB, 2 MB, 5 MB, 10 MB), merge multiple PDFs, and split pages into separate files right in your browser.',
    downloadUrl: '/pdf-tools',
    repoUrl: '',
    instructions:
      "1. Click \"Open Tool\" to launch the PDF Tool Hub.\n" +
      "2. Choose a tab: Decrease Size, Merge PDFs, or Split PDF.\n" +
      "3. Upload your file(s), choose your target size or page range, and download.\n" +
      "4. Everything runs 100% locally in your browser with zero server uploads.",
    highlights: [
      'Decrease PDF size to 1 MB, 2 MB, 5 MB, 10 MB or custom',
      'Merge multiple PDFs in any order you want',
      'Split by page range (e.g. 1-3, 5) or every page into a ZIP',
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

function primaryActionBtn(url, inModal = false) {
  if (!url) return '';
  if (url.startsWith('/')) {
    return `<a href="${url}" class="btn btn-primary" ${inModal ? '' : 'onclick="event.stopPropagation()"'}><i class="fas fa-rocket"></i> Open Tool</a>`;
  }
  const isFileDownload = /\.(zip|pdf|exe|dmg|apk|tar\.gz)(\?|$)/i.test(url) || url.includes('/releases/latest/download/');
  if (isFileDownload) {
    return `<a href="${url}" target="_blank" rel="noopener" class="btn btn-primary" ${inModal ? '' : 'onclick="event.stopPropagation()"'}><i class="fas fa-download"></i> ${inModal ? 'Download Free (.zip)' : 'Download Free'}</a>`;
  }
  return `<a href="${url}" target="_blank" rel="noopener" class="btn btn-primary" ${inModal ? '' : 'onclick="event.stopPropagation()"'}><i class="fas fa-external-link-alt"></i> Open Live Site</a>`;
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
        ${primaryActionBtn(item.downloadUrl, false)}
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
    ${primaryActionBtn(item.downloadUrl, true)}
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
