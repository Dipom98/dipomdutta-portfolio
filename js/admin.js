/* ============================================================
   ADMIN PORTAL JS — admin.js
   ============================================================ */

'use strict';

const API = 'api/portal.php';

let allBookings = [];
let allArticles = [];
let allProducts = [];
let allIdeas    = [];
let allFreeItems = [];
let activeBookingFilter = 'all';
let csrfToken = '';

/* ——— Elements ——— */
const loginView     = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const loginForm     = document.getElementById('loginForm');
const loginError    = document.getElementById('loginError');
const logoutBtn     = document.getElementById('logoutBtn');

const bookingsList      = document.getElementById('bookingsList');
const adminArticlesList = document.getElementById('adminArticlesList');
const adminProductsList = document.getElementById('adminProductsList');
const adminIdeasList    = document.getElementById('adminIdeasList');
const adminFreeList     = document.getElementById('adminFreeList');
const tabBookings       = document.getElementById('tabBookings');
const tabArticles       = document.getElementById('tabArticles');
const tabMarketplace    = document.getElementById('tabMarketplace');
const tabIdeas          = document.getElementById('tabIdeas');
const tabFree           = document.getElementById('tabFree');

const articleModal        = document.getElementById('articleModal');
const articleModalHeading = document.getElementById('articleModalHeading');
const articleForm         = document.getElementById('articleForm');
const articleError        = document.getElementById('articleError');
const affLinksContainer   = document.getElementById('affLinksContainer');

const productModal        = document.getElementById('productModal');
const productModalHeading = document.getElementById('productModalHeading');
const productForm         = document.getElementById('productForm');
const productError        = document.getElementById('productError');

const ideaModal        = document.getElementById('ideaModal');
const ideaModalHeading = document.getElementById('ideaModalHeading');
const ideaForm         = document.getElementById('ideaForm');
const ideaError        = document.getElementById('ideaError');

const freeModal        = document.getElementById('freeModal');
const freeModalHeading = document.getElementById('freeModalHeading');
const freeForm         = document.getElementById('freeForm');
const freeError        = document.getElementById('freeError');

const passModal   = document.getElementById('passModal');
const passForm    = document.getElementById('passForm');
const passError   = document.getElementById('passError');
const passSuccess = document.getElementById('passSuccess');

async function apiCall(action, method = 'GET', body = null) {
  const opts = { method, credentials: 'same-origin', headers: {} };
  if (csrfToken && method !== 'GET') {
    opts.headers['X-CSRF-Token'] = csrfToken;
  }
  if (body) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${API}?action=${encodeURIComponent(action)}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function esc(str) {
  return String(str ?? '')
    .replace(/&amp;/g, '&')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ——— Auth Check ——— */
async function checkSession() {
  try {
    const me = await apiCall('me');
    if (me.authenticated) {
      csrfToken = me.csrfToken || '';
      showDashboard();
    } else {
      showLogin();
    }
  } catch (err) {
    loginError.textContent = 'Admin backend requires PHP hosting (live on dipomdutta.com).';
    loginError.style.display = 'block';
    showLogin();
  }
}

function showLogin() {
  loginView.style.display = 'flex';
  dashboardView.style.display = 'none';
}

async function showDashboard() {
  loginView.style.display = 'none';
  dashboardView.style.display = 'block';
  await Promise.all([loadBookings(), loadArticles(), loadProducts(), loadIdeas(), loadFreeItems()]);
}

/* ——— Login / Logout ——— */
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.style.display = 'none';
  const username = document.getElementById('loginUser').value.trim();
  const password = document.getElementById('loginPass').value;

  try {
    const res = await apiCall('login', 'POST', { username, password });
    csrfToken = res.csrfToken || '';
    loginForm.reset();
    await showDashboard();
  } catch (err) {
    loginError.textContent = err.message || 'Invalid credentials';
    loginError.style.display = 'block';
  }
});

logoutBtn.addEventListener('click', async () => {
  await apiCall('logout', 'POST');
  showLogin();
});

/* ——— Tabs ——— */
document.querySelectorAll('.a-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.a-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const key = tab.dataset.tab;
    tabBookings.style.display    = key === 'bookings' ? 'block' : 'none';
    tabArticles.style.display    = key === 'articles' ? 'block' : 'none';
    tabMarketplace.style.display = key === 'marketplace' ? 'block' : 'none';
    tabIdeas.style.display       = key === 'ideas' ? 'block' : 'none';
    tabFree.style.display        = key === 'free' ? 'block' : 'none';
  });
});

/* ——— Bookings ——— */
async function loadBookings() {
  const data = await apiCall('bookings');
  allBookings = data.bookings || [];
  updateStats();
  renderBookings();
}

function updateStats() {
  document.getElementById('statTotalBookings').textContent = allBookings.length;
  document.getElementById('statPendingBookings').textContent =
    allBookings.filter(b => b.status === 'Pending').length;
  document.getElementById('statConfirmedBookings').textContent =
    allBookings.filter(b => b.status === 'Confirmed').length;
  document.getElementById('statTotalArticles').textContent = allArticles.length;
  document.getElementById('statTotalProducts').textContent = allProducts.length;
  document.getElementById('statTotalIdeas').textContent = allIdeas.length;
}

function renderBookings() {
  const list = activeBookingFilter === 'all'
    ? allBookings
    : allBookings.filter(b => b.status === activeBookingFilter);

  if (!list.length) {
    bookingsList.innerHTML = `<div class="empty-box">No bookings in this view yet.</div>`;
    return;
  }

  bookingsList.innerHTML = list.map(b => {
    const waDigits = String(b.whatsapp || '').replace(/\D/g, '');
    const waLink = waDigits ? `https://wa.me/${waDigits}` : '#';
    const created = b.createdAt ? new Date(b.createdAt).toLocaleString() : '';

    return `
      <div class="bk-card" data-id="${esc(b.id)}">
        <div class="bk-top">
          <div>
            <div class="bk-name">${esc(b.name)}</div>
            <div class="bk-meta">
              <span><i class="fas fa-envelope"></i> <a href="mailto:${esc(b.email)}">${esc(b.email)}</a></span>
              <span><i class="fab fa-whatsapp"></i> <a href="${waLink}" target="_blank" rel="noopener">${esc(b.whatsapp)}</a></span>
              <span><i class="fas fa-tag"></i> ${esc(b.topic)}</span>
              <span><i class="far fa-clock"></i> Preferred: ${esc(b.preferredTime)}</span>
              ${created ? `<span><i class="far fa-calendar"></i> ${esc(created)}</span>` : ''}
            </div>
          </div>
          <span class="bk-status-badge st-${esc(b.status)}">${esc(b.status)}</span>
        </div>

        <div class="bk-details">
          <strong>Discussion Details:</strong> ${esc(b.notes)}
        </div>

        <div class="bk-controls">
          <div class="form-group">
            <label>Booking Status</label>
            <select class="bk-status-select">
              ${['Pending', 'Confirmed', 'Completed', 'Cancelled'].map(st =>
                `<option value="${st}" ${b.status === st ? 'selected' : ''}>${st}</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Admin Note</label>
            <input type="text" class="bk-note-input" value="${esc(b.adminNote || '')}" placeholder="Add private note (e.g. Sent Zoom link for Sat 5pm)" />
          </div>
          <div class="bk-actions">
            <button type="button" class="btn btn-primary btn-sm bk-save-btn"><i class="fas fa-save"></i> Save</button>
            <button type="button" class="btn-danger-icon bk-del-btn" title="Delete booking"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  bookingsList.querySelectorAll('.bk-card').forEach(card => {
    const id = card.dataset.id;
    const saveBtn = card.querySelector('.bk-save-btn');
    const delBtn  = card.querySelector('.bk-del-btn');

    saveBtn.addEventListener('click', async () => {
      const status    = card.querySelector('.bk-status-select').value;
      const adminNote = card.querySelector('.bk-note-input').value.trim();
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i>';
      try {
        await apiCall('update_booking', 'POST', { id, status, adminNote });
        await loadBookings();
      } catch (err) {
        alert(err.message);
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i class="fas fa-save"></i> Save';
      }
    });

    delBtn.addEventListener('click', async () => {
      if (!confirm('Delete this booking permanently?')) return;
      await apiCall('delete_booking', 'POST', { id });
      await loadBookings();
    });
  });
}

document.querySelectorAll('#bookingFilters .filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('#bookingFilters .filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    activeBookingFilter = chip.dataset.status;
    renderBookings();
  });
});

document.getElementById('refreshBookingsBtn').addEventListener('click', loadBookings);

/* ——— Articles ——— */
async function loadArticles() {
  const data = await apiCall('articles');
  allArticles = data.articles || [];
  updateStats();
  renderAdminArticles();
}

function renderAdminArticles() {
  if (!allArticles.length) {
    adminArticlesList.innerHTML = `<div class="empty-box">No articles yet. Click "New Article" to write your first post.</div>`;
    return;
  }

  adminArticlesList.innerHTML = allArticles.map(a => `
    <article class="a-art-card" data-id="${esc(a.id)}">
      <div class="a-art-head">
        <span class="admin-pill">${esc(a.categoryLabel || a.category)}</span>
        <span style="font-size:.78rem;color:var(--text-3);">${esc(a.date)} • ${esc(a.readTime)}</span>
      </div>
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.excerpt)}</p>
      <div class="a-art-actions">
        <button type="button" class="btn btn-secondary btn-sm art-edit-btn"><i class="fas fa-edit"></i> Edit</button>
        <button type="button" class="btn-danger-icon art-del-btn" title="Delete article"><i class="fas fa-trash"></i></button>
      </div>
    </article>
  `).join('');

  adminArticlesList.querySelectorAll('.a-art-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.art-edit-btn').addEventListener('click', () => {
      const art = allArticles.find(x => x.id === id);
      if (art) openArticleModal(art);
    });
    card.querySelector('.art-del-btn').addEventListener('click', async () => {
      if (!confirm('Delete this article?')) return;
      await apiCall('delete_article', 'POST', { id });
      await loadArticles();
    });
  });
}

function contentArrayToText(arr) {
  return (arr || []).map(block => {
    const m = String(block).match(/^<h3>(.*?)<\/h3>$/i);
    return m ? `## ${m[1]}` : block;
  }).join('\n\n');
}

function textToContentArray(txt) {
  return txt.split(/\r?\n\r?\n/)
    .map(b => b.trim())
    .filter(Boolean)
    .map(b => b.startsWith('## ') ? `<h3>${b.slice(3).trim()}</h3>` : b);
}

/* ——— Image Upload Helper ——— */
function setImgPreview(previewId, url) {
  const el = document.getElementById(previewId);
  if (!el) return;
  if (url) {
    el.innerHTML = `<img src="${esc(url)}" alt="Preview" />`;
    el.style.display = 'block';
  } else {
    el.innerHTML = '';
    el.style.display = 'none';
  }
}

async function handleImageUpload(fileInputId, targetInputId, previewId, errorEl) {
  const fileInput = document.getElementById(fileInputId);
  const targetInput = document.getElementById(targetInputId);
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;

  const fd = new FormData();
  fd.append('image', file);
  try {
    const res = await fetch(`${API}?action=upload_image`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: csrfToken ? { 'X-CSRF-Token': csrfToken } : {},
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Upload failed');
    targetInput.value = data.url;
    setImgPreview(previewId, data.url);
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.style.display = 'block';
  } finally {
    fileInput.value = '';
  }
}

document.getElementById('artImageFile').addEventListener('change', () =>
  handleImageUpload('artImageFile', 'artImage', 'artImagePreview', articleError)
);
document.getElementById('artImage').addEventListener('input', (e) =>
  setImgPreview('artImagePreview', e.target.value.trim())
);
document.getElementById('prodImageFile').addEventListener('change', () =>
  handleImageUpload('prodImageFile', 'prodImage', 'prodImagePreview', productError)
);
document.getElementById('prodImage').addEventListener('input', (e) =>
  setImgPreview('prodImagePreview', e.target.value.trim())
);

/* ——— Affiliate Links Builder ——— */
function addAffLinkRow(label = '', url = '') {
  const row = document.createElement('div');
  row.className = 'aff-row';
  row.innerHTML = `
    <input type="text" class="aff-label" placeholder="Link label (e.g. Best Broker)" value="${esc(label)}" />
    <input type="url" class="aff-url" placeholder="https://affiliate-link.com/..." value="${esc(url)}" />
    <button type="button" class="btn-danger-icon aff-rem" title="Remove link"><i class="fas fa-trash"></i></button>
  `;
  row.querySelector('.aff-rem').addEventListener('click', () => row.remove());
  affLinksContainer.appendChild(row);
}

document.getElementById('addAffLinkBtn').addEventListener('click', () => addAffLinkRow());

function openArticleModal(article = null) {
  articleError.style.display = 'none';
  affLinksContainer.innerHTML = '';
  if (article) {
    articleModalHeading.textContent = 'Edit Article';
    document.getElementById('artId').value       = article.id;
    document.getElementById('artTitle').value    = article.title;
    document.getElementById('artCategory').value = article.category || 'abroad';
    document.getElementById('artDate').value     = article.date || '';
    document.getElementById('artReadTime').value = article.readTime || '';
    document.getElementById('artImage').value    = article.image || '';
    document.getElementById('artExcerpt').value  = article.excerpt || '';
    document.getElementById('artContent').value  = contentArrayToText(article.content);
    setImgPreview('artImagePreview', article.image || '');
    (article.affiliateLinks || []).forEach(l => addAffLinkRow(l.label, l.url));
  } else {
    articleModalHeading.textContent = 'New Article';
    articleForm.reset();
    document.getElementById('artId').value = '';
    document.getElementById('artDate').value = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    document.getElementById('artReadTime').value = '4 min read';
    setImgPreview('artImagePreview', '');
  }
  articleModal.classList.add('open');
}

function closeArticleModal() {
  articleModal.classList.remove('open');
}

document.getElementById('newArticleBtn').addEventListener('click', () => openArticleModal(null));
document.getElementById('closeArticleModal').addEventListener('click', closeArticleModal);
document.getElementById('cancelArticleBtn').addEventListener('click', closeArticleModal);

articleForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  articleError.style.display = 'none';

  const affiliateLinks = Array.from(affLinksContainer.querySelectorAll('.aff-row'))
    .map(row => ({
      label: row.querySelector('.aff-label').value.trim(),
      url:   row.querySelector('.aff-url').value.trim(),
    }))
    .filter(l => l.label && l.url);

  const payload = {
    id:             document.getElementById('artId').value.trim(),
    title:          document.getElementById('artTitle').value.trim(),
    category:       document.getElementById('artCategory').value,
    date:           document.getElementById('artDate').value.trim() || 'Nov 2026',
    readTime:       document.getElementById('artReadTime').value.trim() || '4 min read',
    image:          document.getElementById('artImage').value.trim(),
    excerpt:        document.getElementById('artExcerpt').value.trim(),
    content:        textToContentArray(document.getElementById('artContent').value),
    affiliateLinks,
  };

  try {
    await apiCall('save_article', 'POST', payload);
    closeArticleModal();
    await loadArticles();
  } catch (err) {
    articleError.textContent = err.message;
    articleError.style.display = 'block';
  }
});

/* ——— Marketplace Products ——— */
async function loadProducts() {
  const data = await apiCall('products');
  allProducts = data.products || [];
  updateStats();
  renderAdminProducts();
}

function renderAdminProducts() {
  if (!allProducts.length) {
    adminProductsList.innerHTML = `<div class="empty-box">No products yet. Click "Add Product" to create your first item.</div>`;
    return;
  }

  adminProductsList.innerHTML = allProducts.map(p => `
    <article class="a-art-card" data-id="${esc(p.id)}">
      <div class="a-art-head">
        <span class="admin-pill">${esc(p.categoryLabel || p.category)}</span>
        <span style="font-weight:700;color:var(--amber-lite);">${esc(p.price)} • ${esc(p.status)}</span>
      </div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      <div class="a-art-actions">
        <button type="button" class="btn btn-secondary btn-sm prod-edit-btn"><i class="fas fa-edit"></i> Edit</button>
        <button type="button" class="btn-danger-icon prod-del-btn" title="Delete product"><i class="fas fa-trash"></i></button>
      </div>
    </article>
  `).join('');

  adminProductsList.querySelectorAll('.a-art-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.prod-edit-btn').addEventListener('click', () => {
      const prod = allProducts.find(x => x.id === id);
      if (prod) openProductModal(prod);
    });
    card.querySelector('.prod-del-btn').addEventListener('click', async () => {
      if (!confirm('Delete this product?')) return;
      await apiCall('delete_product', 'POST', { id });
      await loadProducts();
    });
  });
}

function openProductModal(prod = null) {
  productError.style.display = 'none';
  if (prod) {
    productModalHeading.textContent = 'Edit Product';
    document.getElementById('prodId').value         = prod.id;
    document.getElementById('prodTitle').value      = prod.title;
    document.getElementById('prodCategory').value   = prod.category || 'course';
    document.getElementById('prodPrice').value      = prod.price || '';
    document.getElementById('prodStatus').value     = prod.status || 'Available';
    document.getElementById('prodImage').value      = prod.image || '';
    document.getElementById('prodBuyUrl').value     = prod.buyUrl || '';
    document.getElementById('prodDesc').value       = prod.description || '';
    document.getElementById('prodHighlights').value = (prod.highlights || []).join('\n');
    setImgPreview('prodImagePreview', prod.image || '');
  } else {
    productModalHeading.textContent = 'Add Marketplace Product';
    productForm.reset();
    document.getElementById('prodId').value = '';
    setImgPreview('prodImagePreview', '');
  }
  productModal.classList.add('open');
}

function closeProductModal() {
  productModal.classList.remove('open');
}

document.getElementById('newProductBtn').addEventListener('click', () => openProductModal(null));
document.getElementById('closeProductModal').addEventListener('click', closeProductModal);
document.getElementById('cancelProductBtn').addEventListener('click', closeProductModal);

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  productError.style.display = 'none';

  const highlights = document.getElementById('prodHighlights').value
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  const payload = {
    id:          document.getElementById('prodId').value.trim(),
    title:       document.getElementById('prodTitle').value.trim(),
    category:    document.getElementById('prodCategory').value,
    price:       document.getElementById('prodPrice').value.trim() || 'Free',
    status:      document.getElementById('prodStatus').value,
    image:       document.getElementById('prodImage').value.trim(),
    buyUrl:      document.getElementById('prodBuyUrl').value.trim(),
    description: document.getElementById('prodDesc').value.trim(),
    highlights,
  };

  try {
    await apiCall('save_product', 'POST', payload);
    closeProductModal();
    await loadProducts();
  } catch (err) {
    productError.textContent = err.message;
    productError.style.display = 'block';
  }
});

/* ——— Ideas Lab ——— */
async function loadIdeas() {
  const data = await apiCall('ideas');
  allIdeas = data.ideas || [];
  updateStats();
  renderAdminIdeas();
}

function renderAdminIdeas() {
  if (!allIdeas.length) {
    adminIdeasList.innerHTML = `<div class="empty-box">No ideas yet. Click "New Idea" to post your first idea.</div>`;
    return;
  }

  adminIdeasList.innerHTML = allIdeas.map(item => `
    <article class="a-art-card" data-id="${esc(item.id)}">
      <div class="a-art-head">
        <span class="admin-pill">${esc(item.categoryLabel || item.category)}</span>
        <span style="font-size:.78rem;font-weight:700;color:var(--amber-lite);">${esc(item.status)}</span>
      </div>
      <h3>${esc(item.title)}</h3>
      <p>${esc(item.summary)}</p>
      <div class="a-art-actions">
        <button type="button" class="btn btn-secondary btn-sm idea-edit-btn"><i class="fas fa-edit"></i> Edit</button>
        <button type="button" class="btn-danger-icon idea-del-btn" title="Delete idea"><i class="fas fa-trash"></i></button>
      </div>
    </article>
  `).join('');

  adminIdeasList.querySelectorAll('.a-art-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.idea-edit-btn').addEventListener('click', () => {
      const item = allIdeas.find(x => x.id === id);
      if (item) openIdeaModal(item);
    });
    card.querySelector('.idea-del-btn').addEventListener('click', async () => {
      if (!confirm('Delete this idea?')) return;
      await apiCall('delete_idea', 'POST', { id });
      await loadIdeas();
    });
  });
}

function openIdeaModal(item = null) {
  ideaError.style.display = 'none';
  if (item) {
    ideaModalHeading.textContent = 'Edit Idea';
    document.getElementById('ideaId').value           = item.id;
    document.getElementById('ideaTitle').value        = item.title;
    document.getElementById('ideaCategory').value     = item.category || 'business';
    document.getElementById('ideaStatus').value       = item.status || 'Open Idea';
    document.getElementById('ideaSummary').value      = item.summary || '';
    document.getElementById('ideaDetails').value      = item.details || '';
    document.getElementById('ideaInstructions').value = item.instructions || '';
    document.getElementById('ideaLiveUrl').value      = item.liveUrl || '';
  } else {
    ideaModalHeading.textContent = 'New Idea';
    ideaForm.reset();
    document.getElementById('ideaId').value = '';
  }
  ideaModal.classList.add('open');
}

function closeIdeaModal() {
  ideaModal.classList.remove('open');
}

document.getElementById('newIdeaBtn').addEventListener('click', () => openIdeaModal(null));
document.getElementById('closeIdeaModal').addEventListener('click', closeIdeaModal);
document.getElementById('cancelIdeaBtn').addEventListener('click', closeIdeaModal);

ideaForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  ideaError.style.display = 'none';

  const payload = {
    id:           document.getElementById('ideaId').value.trim(),
    title:        document.getElementById('ideaTitle').value.trim(),
    category:     document.getElementById('ideaCategory').value,
    status:       document.getElementById('ideaStatus').value,
    summary:      document.getElementById('ideaSummary').value.trim(),
    details:      document.getElementById('ideaDetails').value.trim(),
    instructions: document.getElementById('ideaInstructions').value.trim(),
    liveUrl:      document.getElementById('ideaLiveUrl').value.trim(),
    allowCopy:    true,
  };

  try {
    await apiCall('save_idea', 'POST', payload);
    closeIdeaModal();
    await loadIdeas();
  } catch (err) {
    ideaError.textContent = err.message;
    ideaError.style.display = 'block';
  }
});

/* ——— Free Items ——— */
async function loadFreeItems() {
  const data = await apiCall('free_items');
  allFreeItems = data.items || [];
  renderAdminFreeItems();
}

function renderAdminFreeItems() {
  if (!allFreeItems.length) {
    adminFreeList.innerHTML = `<div class="empty-box">No free items yet. Click "Add Free Item" to publish one.</div>`;
    return;
  }

  adminFreeList.innerHTML = allFreeItems.map(item => `
    <article class="a-art-card" data-id="${esc(item.id)}">
      <div class="a-art-head">
        <span class="admin-pill">${esc(item.categoryLabel || item.category)}</span>
        <span style="font-size:.78rem;font-weight:700;color:var(--green);">${esc(item.badge || '100% Free')}</span>
      </div>
      <h3>${esc(item.title)}</h3>
      <p>${esc(item.summary)}</p>
      <div class="a-art-actions">
        <button type="button" class="btn btn-secondary btn-sm free-edit-btn"><i class="fas fa-edit"></i> Edit</button>
        <button type="button" class="btn-danger-icon free-del-btn" title="Delete free item"><i class="fas fa-trash"></i></button>
      </div>
    </article>
  `).join('');

  adminFreeList.querySelectorAll('.a-art-card').forEach(card => {
    const id = card.dataset.id;
    card.querySelector('.free-edit-btn').addEventListener('click', () => {
      const item = allFreeItems.find(x => x.id === id);
      if (item) openFreeModal(item);
    });
    card.querySelector('.free-del-btn').addEventListener('click', async () => {
      if (!confirm('Delete this free item?')) return;
      await apiCall('delete_free_item', 'POST', { id });
      await loadFreeItems();
    });
  });
}

function openFreeModal(item = null) {
  freeError.style.display = 'none';
  if (item) {
    freeModalHeading.textContent = 'Edit Free Item';
    document.getElementById('freeId').value           = item.id;
    document.getElementById('freeTitle').value        = item.title;
    document.getElementById('freeCategory').value     = item.category || 'extension';
    document.getElementById('freeBadge').value        = item.badge || '100% Free';
    document.getElementById('freeSummary').value      = item.summary || '';
    document.getElementById('freeDownloadUrl').value  = item.downloadUrl || '';
    document.getElementById('freeRepoUrl').value      = item.repoUrl || '';
    document.getElementById('freeHighlights').value   = (item.highlights || []).join('\n');
    document.getElementById('freeInstructions').value = item.instructions || '';
  } else {
    freeModalHeading.textContent = 'Add Free Item';
    freeForm.reset();
    document.getElementById('freeId').value = '';
    document.getElementById('freeBadge').value = '100% Free';
  }
  freeModal.classList.add('open');
}

function closeFreeModal() {
  freeModal.classList.remove('open');
}

document.getElementById('newFreeBtn').addEventListener('click', () => openFreeModal(null));
document.getElementById('closeFreeModal').addEventListener('click', closeFreeModal);
document.getElementById('cancelFreeBtn').addEventListener('click', closeFreeModal);

freeForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  freeError.style.display = 'none';

  const highlights = document.getElementById('freeHighlights').value
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);

  const payload = {
    id:           document.getElementById('freeId').value.trim(),
    title:        document.getElementById('freeTitle').value.trim(),
    category:     document.getElementById('freeCategory').value,
    badge:        document.getElementById('freeBadge').value.trim() || '100% Free',
    summary:      document.getElementById('freeSummary').value.trim(),
    downloadUrl:  document.getElementById('freeDownloadUrl').value.trim(),
    repoUrl:      document.getElementById('freeRepoUrl').value.trim(),
    highlights,
    instructions: document.getElementById('freeInstructions').value.trim(),
  };

  try {
    await apiCall('save_free_item', 'POST', payload);
    closeFreeModal();
    await loadFreeItems();
  } catch (err) {
    freeError.textContent = err.message;
    freeError.style.display = 'block';
  }
});

/* ——— Change Password ——— */
document.getElementById('openPassModalBtn').addEventListener('click', () => {
  passError.style.display = 'none';
  passSuccess.style.display = 'none';
  passForm.reset();
  passModal.classList.add('open');
});
document.getElementById('closePassModal').addEventListener('click', () => passModal.classList.remove('open'));

passForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  passError.style.display = 'none';
  passSuccess.style.display = 'none';

  const currentPassword = document.getElementById('curPass').value;
  const newPassword     = document.getElementById('newPass').value;

  try {
    await apiCall('change_password', 'POST', { currentPassword, newPassword });
    passSuccess.textContent = 'Password updated successfully!';
    passSuccess.style.display = 'block';
    passForm.reset();
  } catch (err) {
    passError.textContent = err.message;
    passError.style.display = 'block';
  }
});

checkSession();
