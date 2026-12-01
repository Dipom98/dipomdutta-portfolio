/* ============================================================
   IDEAS LAB JS — ideas.js
   ============================================================ */

'use strict';

const WEB3FORMS_KEY = '70b74c50-5906-4a68-8b56-292339114f84';

const DEMO_IDEAS = [
  {
    id: 'type-zero-local-voice',
    title: 'Type Zero: Local Voice Dictation & Meeting Note Taker',
    category: 'app',
    categoryLabel: 'App / Software',
    status: 'Prototype Built',
    summary: 'A 100% local, privacy-first desktop dictation app with voice cloning and automatic meeting summaries, with zero cloud subscriptions.',
    details: "Most dictation and AI meeting apps charge $15-$30/month and upload all your private audio to the cloud.\n\nType Zero runs speech-to-text and voice models locally on your own machine so students, creators, and professionals can dictate notes, clone their voice for quick drafts, and summarize lectures or calls privately.",
    instructions: "1. Download the desktop test build once released in Marketplace.\n2. Press the global hotkey from any app to start dictating.\n3. Open the Meeting Notes tab to record and auto-summarize calls locally.",
    liveUrl: '',
    allowCopy: true,
  },
  {
    id: 'malta-student-housing-hub',
    title: 'Malta Student Roommate & Verified Housing Finder',
    category: 'website',
    categoryLabel: 'Website / Platform',
    status: 'Open Idea',
    summary: 'A verified student-only platform for incoming international students in Malta to find trustworthy roommates and avoid rental scams.',
    details: "New international students arriving in Malta often struggle with Facebook rental groups, fake listings, and high agency fees.\n\nThis platform would verify student IDs or offer letters, match roommates by college and budget, and list verified shared rooms near campuses.",
    instructions: '',
    liveUrl: '',
    allowCopy: true,
  },
  {
    id: 'student-micro-investing-tracker',
    title: 'Student Micro-Investing & Side-Hustle Cashflow Tracker',
    category: 'business',
    categoryLabel: 'Business / SaaS',
    status: 'Looking for Collaborators',
    summary: 'A simple mobile-first tracker helping students split part-time income into expenses, emergency funds, SIPs, and side-hustle reinvestment.',
    details: "Most budgeting apps are bloated or built for full-time corporate salaries. Students need a dead-simple tool that tracks irregular part-time shifts, side-hustle earnings, and automatic monthly SIP targets.",
    instructions: '',
    liveUrl: '',
    allowCopy: true,
  },
];

let ideasData = [...DEMO_IDEAS];
let activeCat = 'all';
let searchQ = '';
let currentIdea = null;

const ideaGrid         = document.getElementById('ideaGrid');
const ideaEmpty        = document.getElementById('ideaEmpty');
const ideaSearch       = document.getElementById('ideaSearch');
const filterBtns       = document.querySelectorAll('#ideaFilters .filter-btn');
const modalOverlay     = document.getElementById('ideaModalOverlay');
const modalClose       = document.getElementById('ideaModalClose');
const collabBox        = document.getElementById('collabBox');
const collabForm       = document.getElementById('collabForm');
const collabFeedback   = document.getElementById('collabFeedback');
const yearEl           = document.getElementById('year');
const navToggle        = document.getElementById('navToggle');
const navMenu          = document.getElementById('navMenu');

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

function statusClass(status) {
  if (status === 'Prototype Built')           return 'ist-proto';
  if (status === 'Live & Ready to Try')       return 'ist-live';
  if (status === 'Looking for Collaborators') return 'ist-collab';
  return 'ist-open';
}

function ideaShareUrl(id) {
  return `${window.location.origin}/ideas/${encodeURIComponent(id)}`;
}

async function copyText(text, btn, doneHtml) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  if (btn) {
    const orig = btn.innerHTML;
    btn.classList.add('copied');
    btn.innerHTML = doneHtml;
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.innerHTML = orig;
    }, 2200);
  }
}

async function shareIdeaLink(title, url, btn) {
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (_) {}
  }
  await copyText(url, btn, '<i class="fas fa-check"></i> Copied!');
}

function renderIdeas() {
  const q = searchQ.trim().toLowerCase();
  const list = ideasData.filter(item => {
    const matchCat = activeCat === 'all' || item.category === activeCat;
    const matchQ   = !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      (item.details || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!list.length) {
    ideaGrid.innerHTML = '';
    ideaEmpty.style.display = 'block';
    return;
  }

  ideaEmpty.style.display = 'none';
  ideaGrid.innerHTML = list.map(item => `
    <article class="idea-card" data-id="${item.id}">
      <div class="idea-badges-row">
        <span class="idea-cat-pill">${item.categoryLabel || item.category}</span>
        <span class="idea-status-pill ${statusClass(item.status)}">${item.status}</span>
      </div>
      <h3 class="idea-card-title">${item.title}</h3>
      <p class="idea-card-summary">${item.summary}</p>
      ${(item.liveUrl || item.instructions) ? `
        <div class="idea-card-meta">
          ${item.instructions ? '<span><i class="fas fa-terminal"></i> Has Instructions</span>' : ''}
          ${item.liveUrl ? '<span><i class="fas fa-external-link-alt"></i> Live Link Available</span>' : ''}
        </div>
      ` : ''}
      <div class="idea-card-footer">
        <button type="button" class="share-btn idea-share-btn" data-id="${item.id}" aria-label="Share idea">
          <i class="fas fa-share-alt"></i> Share
        </button>
        <span>Explore Idea <i class="fas fa-arrow-right"></i></span>
      </div>
    </article>
  `).join('');

  ideaGrid.querySelectorAll('.idea-share-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = ideasData.find(x => x.id === btn.dataset.id);
      if (item) shareIdeaLink(item.title, ideaShareUrl(item.id), btn);
    });
  });

  ideaGrid.querySelectorAll('.idea-card').forEach(card => {
    card.addEventListener('click', () => {
      const item = ideasData.find(x => x.id === card.dataset.id);
      if (item) openIdeaModal(item, true);
    });
  });
}

function openIdeaModal(item, pushHistory = false) {
  currentIdea = item;
  collabBox.style.display = 'none';
  collabFeedback.style.display = 'none';
  collabForm.reset();

  document.getElementById('ideaModalCat').textContent = item.categoryLabel || item.category;
  const stEl = document.getElementById('ideaModalStatus');
  stEl.textContent = item.status;
  stEl.className = `idea-status-pill ${statusClass(item.status)}`;

  document.getElementById('ideaModalOpenBadge').style.display = item.allowCopy !== false ? 'inline-flex' : 'none';
  document.getElementById('ideaModalTitle').textContent = item.title;
  document.getElementById('ideaModalSummary').textContent = item.summary;

  const detailsEl = document.getElementById('ideaModalDetails');
  detailsEl.innerHTML = String(item.details || '')
    .split(/\r?\n\r?\n/)
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => `<p>${p.replace(/\n/g, '<br/>')}</p>`)
    .join('');

  const instBox = document.getElementById('ideaInstructionsBox');
  const instEl  = document.getElementById('ideaModalInstructions');
  if (item.instructions && item.instructions.trim()) {
    instEl.textContent = item.instructions;
    instBox.style.display = 'block';
  } else {
    instBox.style.display = 'none';
  }

  const actionsEl = document.getElementById('ideaModalActions');
  actionsEl.innerHTML = `
    ${item.liveUrl ? `
      <a href="${item.liveUrl}" target="_blank" rel="noopener" class="btn btn-primary">
        <i class="fas fa-external-link-alt"></i> Try Live Link
      </a>
    ` : ''}
    <button type="button" class="btn ${item.liveUrl ? 'btn-secondary' : 'btn-primary'}" id="openCollabBtn">
      <i class="fas fa-handshake"></i> Collaborate With Me
    </button>
    ${item.allowCopy !== false ? `
      <button type="button" class="btn btn-secondary" id="copyIdeaBtn">
        <i class="fas fa-copy"></i> Copy Idea Brief
      </button>
    ` : ''}
    <button type="button" class="share-btn" id="ideaModalShareBtn" style="padding:12px 18px;font-size:.86rem;">
      <i class="fas fa-share-alt"></i> Share
    </button>
  `;

  document.getElementById('openCollabBtn').addEventListener('click', () => {
    collabBox.style.display = collabBox.style.display === 'none' ? 'block' : 'none';
    if (collabBox.style.display === 'block') {
      document.getElementById('colName').focus();
    }
  });

  const copyBtn = document.getElementById('copyIdeaBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const brief =
        `IDEA: ${item.title}\n` +
        `Category: ${item.categoryLabel || item.category}\n` +
        `Summary: ${item.summary}\n\n` +
        `Details:\n${item.details}\n` +
        (item.instructions ? `\nInstructions:\n${item.instructions}\n` : '') +
        (item.liveUrl ? `\nLive Link: ${item.liveUrl}\n` : '') +
        `\nShared from ${ideaShareUrl(item.id)}`;
      copyText(brief, copyBtn, '<i class="fas fa-check"></i> Idea Copied!');
    });
  }

  document.getElementById('ideaModalShareBtn').addEventListener('click', (e) => {
    shareIdeaLink(item.title, ideaShareUrl(item.id), e.currentTarget);
  });

  if (pushHistory && window.history && window.history.pushState) {
    window.history.pushState({ ideaId: item.id }, '', `/ideas/${encodeURIComponent(item.id)}`);
  }

  document.body.style.overflow = 'hidden';
  modalOverlay.classList.add('open');
}

function closeIdeaModal(pushHistory = true) {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  if (pushHistory && window.history && window.history.pushState && window.location.pathname.startsWith('/ideas/')) {
    window.history.pushState({}, '', '/ideas');
  }
}

document.getElementById('collabCancelBtn').addEventListener('click', () => {
  collabBox.style.display = 'none';
});

collabForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!currentIdea) return;
  const name    = document.getElementById('colName').value.trim();
  const contact = document.getElementById('colContact').value.trim();
  const msg     = document.getElementById('colMessage').value.trim();
  if (!name || !contact || !msg) return;

  const btn = document.getElementById('collabSubmitBtn');
  const orig = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Sending...';

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: `Idea Collaboration Request: ${currentIdea.title}`,
        from_name: name,
        contact,
        idea_title: currentIdea.title,
        idea_url: ideaShareUrl(currentIdea.id),
        message: msg,
      }),
    });
    if (!res.ok) throw new Error('Failed');
    collabFeedback.textContent = `Thanks, ${name}! Your collaboration proposal has been sent to Dipom.`;
    collabFeedback.style.display = 'block';
    collabForm.reset();
  } catch (_) {
    window.location.href =
      `mailto:support@dipomdutta.com?subject=${encodeURIComponent(`Collaborate on Idea: ${currentIdea.title}`)}` +
      `&body=${encodeURIComponent(`Name: ${name}\nContact: ${contact}\n\nProposal:\n${msg}`)}`;
  } finally {
    btn.disabled = false;
    btn.innerHTML = orig;
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    renderIdeas();
  });
});

ideaSearch.addEventListener('input', (e) => {
  searchQ = e.target.value;
  renderIdeas();
});

modalClose.addEventListener('click', () => closeIdeaModal(true));
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeIdeaModal(true);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeIdeaModal(true);
});

function checkDeepLinkIdea() {
  const m = window.location.pathname.match(/^\/ideas\/([^/]+)\/?$/);
  if (!m) return;
  const slug = decodeURIComponent(m[1]);
  const found = ideasData.find(x => x.id === slug);
  if (found) openIdeaModal(found, false);
}

window.addEventListener('popstate', () => {
  const m = window.location.pathname.match(/^\/ideas\/([^/]+)\/?$/);
  if (m) {
    const found = ideasData.find(x => x.id === decodeURIComponent(m[1]));
    if (found) openIdeaModal(found, false);
  } else {
    closeIdeaModal(false);
  }
});

async function loadIdeas() {
  renderIdeas();
  checkDeepLinkIdea();
  try {
    const res = await fetch('api/portal.php?action=ideas', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.ideas)) {
      ideasData = data.ideas;
      renderIdeas();
      checkDeepLinkIdea();
    }
  } catch (_) {
    // Fallback to demo ideas on static host
  }
}

loadIdeas();
