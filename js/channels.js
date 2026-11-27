/* ============================================================
   CHANNELS PAGE JS — channels.js
   DIPOM DUTTA PORTFOLIO
   ============================================================

   Uses YouTube RSS feeds (via rss2json.com — free, no API key needed)
   Channel IDs:
     DIPOM Abroad : UCM2Lu8RNPUnVG6x81KQPB4Q
     DIPOM Talks  : UCAEbr0UOhM1iGR3TR4VFaNw
   ============================================================ */

'use strict';

/* ——— Config ——— */
const CHANNELS = {
  abroad: {
    id:     'UCM2Lu8RNPUnVG6x81KQPB4Q',
    name:   'DIPOM Abroad',
    handle: '@dipomabroad',
    url:    'https://www.youtube.com/@dipomabroad',
    badge:  'abroad',
    tabClass: 'abroad-icon',
  },
  talks: {
    id:     'UCAEbr0UOhM1iGR3TR4VFaNw',
    name:   'DIPOM Talks',
    handle: '@dipomtalks',
    url:    'https://www.youtube.com/@dipomtalks',
    badge:  'talks',
    tabClass: 'talks-icon',
  },
};

/* rss2json proxy — converts YouTube RSS to JSON (free, CORS-safe) */
const RSS2JSON  = 'https://api.rss2json.com/v1/api.json';
const YT_RSS    = (channelId) =>
  `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
const FEED_URL  = (channelId) =>
  `${RSS2JSON}?rss_url=${encodeURIComponent(YT_RSS(channelId))}`;

/* Video ID from YouTube watch URL, Shorts URL, or guid */
const videoIdFrom = (url) => {
  if (!url) return null;
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|yt:video:)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
};

const thumbHQ = (videoId) =>
  `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;

/* Format date */
const fmtDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/* Smart summary from RSS description (strip HTML, clean up, limit length) */
function makeSummary(raw, maxChars = 320) {
  if (!raw) return '';
  // Strip HTML tags
  const txt = raw.replace(/<[^>]*>/g, ' ')
                 .replace(/&amp;/g, '&')
                 .replace(/&lt;/g, '<')
                 .replace(/&gt;/g, '>')
                 .replace(/&nbsp;/g, ' ')
                 .replace(/&#39;/g, "'")
                 .replace(/\s+/g, ' ')
                 .trim();

  // Remove common YouTube cruft
  const lines = txt.split(/[.!?]\s+/)
    .map(l => l.trim())
    .filter(l => l.length > 20 &&
      !l.toLowerCase().includes('subscribe') &&
      !l.toLowerCase().includes('http') &&
      !l.toLowerCase().includes('instagram') &&
      !l.toLowerCase().includes('telegram') &&
      !l.toLowerCase().includes('follow me'));

  const summary = lines.slice(0, 4).join('. ').trim();
  if (!summary) return txt.slice(0, maxChars) + (txt.length > maxChars ? '…' : '');
  return summary.length > maxChars
    ? summary.slice(0, maxChars) + '…'
    : summary;
}

/* ——— State ——— */
let activeTab    = 'abroad';
let videoCache   = {};   // { abroad: [...], talks: [...] }

/* ——— DOM Refs ——— */
const videoGrid   = document.getElementById('videoGrid');
const chError     = document.getElementById('chError');
const statusLoading = document.getElementById('statusLoading');
const statusCount   = document.getElementById('statusCount');
const chVisitBtn    = document.getElementById('chVisitBtn');
const errorYtLink   = document.getElementById('errorYtLink');
const modalOverlay  = document.getElementById('modalOverlay');
const modalClose    = document.getElementById('modalClose');
const modalIframe   = document.getElementById('modalIframe');
const modalTitle    = document.getElementById('modalTitle');
const modalMeta     = document.getElementById('modalMeta');
const modalSummary  = document.getElementById('modalSummary');
const modalYtLink   = document.getElementById('modalYtLink');
const modalChannelBadge = document.getElementById('modalChannelBadge');
const yearEl        = document.getElementById('year');
const navToggle     = document.getElementById('navToggle');
const navMenu       = document.getElementById('navMenu');

/* ——— Navbar ——— */
document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeNav));
navToggle.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  const [a, b, c] = navToggle.querySelectorAll('span');
  if (open) {
    a.style.transform = 'rotate(45deg) translate(5px,5px)';
    b.style.opacity = '0';
    c.style.transform = 'rotate(-45deg) translate(5px,-5px)';
  } else closeNav();
});
function closeNav() {
  navMenu.classList.remove('open');
  navToggle.querySelectorAll('span').forEach(s => s.style.cssText = '');
}

/* ——— Footer year ——— */
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ——— Fetch videos from rss2json ——— */
async function fetchVideos(channelKey) {
  if (videoCache[channelKey]) return videoCache[channelKey];

  const ch  = CHANNELS[channelKey];
  const url = FEED_URL(ch.id);

  const res  = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);

  const data = await res.json();
  if (data.status !== 'ok') throw new Error('Feed error');

  const videos = (data.items || []).map(item => ({
    id:          videoIdFrom(item.link) || videoIdFrom(item.guid) || '',
    title:       item.title || 'Untitled',
    link:        item.link,
    pubDate:     item.pubDate,
    thumbnail:   item.thumbnail || (videoIdFrom(item.link) ? thumbHQ(videoIdFrom(item.link)) : ''),
    description: item.description || item.content || '',
    summary:     makeSummary(item.description || item.content || ''),
    channelKey,
  })).filter(v => v.id);

  videoCache[channelKey] = videos;
  return videos;
}

/* ——— Render video cards ——— */
function renderCards(videos, channelKey) {
  const ch = CHANNELS[channelKey];

  if (!videos.length) {
    showError(channelKey);
    return;
  }

function videoShareUrl(channelKey, videoId) {
  return `${window.location.origin}/channels/${encodeURIComponent(channelKey)}/${encodeURIComponent(videoId)}`;
}

async function shareVideoLink(title, url, btn) {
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

  videoGrid.innerHTML = videos.map((v, i) => `
    <article class="video-card reveal" style="transition-delay:${i * 0.06}s" data-idx="${i}" data-channel="${channelKey}">
      <div class="card-thumb">
        <img
          src="${v.thumbnail || `https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`}"
          alt="${escHtml(v.title)}"
          loading="lazy"
          onerror="this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg'"
        />
        <div class="play-overlay">
          <div class="play-btn-big"><i class="fas fa-play"></i></div>
        </div>
        <span class="card-channel-badge badge-${channelKey}">${ch.name}</span>
      </div>
      <div class="card-body">
        <div class="card-date"><i class="far fa-calendar-alt"></i> ${fmtDate(v.pubDate)}</div>
        <h3 class="card-title">${escHtml(v.title)}</h3>
        <div class="card-summary-label"><i class="fas fa-align-left"></i> Summary</div>
        <p class="card-summary ${!v.summary ? 'no-summary' : ''}">
          ${v.summary || 'No description available for this video.'}
        </p>
        <div class="card-watch-btn" style="justify-content:space-between;">
          <span><i class="fas fa-play-circle"></i> Watch Video <i class="fas fa-arrow-right"></i></span>
          <button type="button" class="share-btn vid-share-btn" data-idx="${i}" aria-label="Share video">
            <i class="fas fa-share-alt"></i> Share
          </button>
        </div>
      </div>
    </article>
  `).join('');

  videoGrid.querySelectorAll('.vid-share-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = parseInt(btn.dataset.idx, 10);
      const v = videos[idx];
      if (v) shareVideoLink(v.title, videoShareUrl(channelKey, v.id), btn);
    });
  });

  // Attach click handlers
  videoGrid.querySelectorAll('.video-card').forEach(card => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.dataset.idx, 10);
      openModal(videos[idx], channelKey, true);
    });
  });

  // Trigger reveal animations
  requestAnimationFrame(() => {
    videoGrid.querySelectorAll('.reveal').forEach(el => {
      setTimeout(() => el.classList.add('visible'), 50);
    });
  });
}

/* ——— Show skeletons ——— */
function showSkeletons() {
  videoGrid.innerHTML = Array(6).fill(`
    <div class="video-skeleton" aria-hidden="true">
      <div class="sk-thumb"></div>
      <div class="sk-line long"></div>
      <div class="sk-line short"></div>
      <div class="sk-line medium"></div>
    </div>
  `).join('');
}

/* ——— Show error ——— */
function showError(channelKey) {
  videoGrid.innerHTML = '';
  chError.style.display = 'block';
  errorYtLink.href = CHANNELS[channelKey].url;
  errorYtLink.textContent = `Open ${CHANNELS[channelKey].name}`;
  errorYtLink.prepend(Object.assign(document.createElement('i'), { className: 'fab fa-youtube' }));
}

/* ——— HTML escape ——— */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ——— Load a channel tab ——— */
async function loadTab(channelKey) {
  const ch = CHANNELS[channelKey];

  // Update visit button
  chVisitBtn.href = ch.url;
  chVisitBtn.innerHTML = `<i class="fab fa-youtube"></i> Visit ${ch.name}`;

  // Update error link
  errorYtLink.href = ch.url;

  chError.style.display  = 'none';
  statusLoading.style.display = 'inline-flex';
  statusCount.style.display   = 'none';

  if (!videoCache[channelKey]) showSkeletons();

  try {
    const videos = await fetchVideos(channelKey);
    renderCards(videos, channelKey);
    statusLoading.style.display = 'none';
    statusCount.style.display   = 'inline';
    statusCount.textContent     = `${videos.length} video${videos.length !== 1 ? 's' : ''} loaded`;
  } catch (err) {
    console.error('Feed error:', err);
    statusLoading.style.display = 'none';
    showError(channelKey);
  }
}

/* ——— Tab switching ——— */
document.querySelectorAll('.ch-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.tab;
    if (key === activeTab) return;

    activeTab = key;
    document.querySelectorAll('.ch-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    loadTab(key);
  });
});

/* ——— Modal open ——— */
function openModal(video, channelKey, pushHistory = false) {
  const ch = CHANNELS[channelKey];

  // Set iframe src with autoplay
  modalIframe.src = `https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0&modestbranding=1`;

  // Channel badge
  modalChannelBadge.className = `modal-channel-badge modal-badge-${channelKey}`;
  modalChannelBadge.innerHTML = `<i class="fab fa-youtube"></i> ${ch.name}`;

  // Title
  modalTitle.textContent = video.title;

  // Meta + Share button
  modalMeta.innerHTML = `
    <span>Published ${fmtDate(video.pubDate)}</span>
    <button type="button" class="share-btn" id="vidModalShareBtn" style="margin-left:12px;">
      <i class="fas fa-share-alt"></i> Share Video
    </button>
  `;
  document.getElementById('vidModalShareBtn').addEventListener('click', (e) => {
    shareVideoLink(video.title, videoShareUrl(channelKey, video.id), e.currentTarget);
  });

  if (pushHistory && window.history && window.history.pushState) {
    window.history.pushState({ channelKey, videoId: video.id }, '', `/channels/${encodeURIComponent(channelKey)}/${encodeURIComponent(video.id)}`);
  }

  // Summary (full description in modal, truncated on card)
  const fullSummary = makeSummary(video.description, 1200);
  modalSummary.textContent = fullSummary || 'No description available for this video.';

  // YouTube link
  modalYtLink.href = video.link;

  // Open
  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('open');
  modalOverlay.focus();
}

/* ——— Modal close ——— */
function closeModal(pushHistory = true) {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  // Stop video — clear src then restore empty
  modalIframe.src = '';
  if (pushHistory && window.history && window.history.pushState && /^\/channels\/[^/]+\/[^/]+/.test(window.location.pathname)) {
    window.history.pushState({}, '', '/channels');
  }
}

modalClose.addEventListener('click', () => closeModal(true));
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal(true);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeModal(true);
});

/* ——— Kick off (support /channels/<channel>/<videoId> deep-links) ——— */
async function initChannels() {
  const m = window.location.pathname.match(/^\/channels\/([^/]+)\/([^/]+)\/?$/);
  if (m && CHANNELS[m[1]]) {
    const chKey = m[1];
    const vidId = decodeURIComponent(m[2]);
    activeTab = chKey;
    document.querySelectorAll('.ch-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === chKey));
    await loadTab(chKey);
    const found = (videoCache[chKey] || []).find(v => v.id === vidId);
    if (found) openModal(found, chKey, false);
    return;
  }
  loadTab('abroad');
}

initChannels();

console.log('%c 📺 dipomdutta.com/channels — Built from Malta 🇲🇹', 'color:#8b5cf6;font-weight:bold;');
