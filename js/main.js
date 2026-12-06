/* ============================================================
   DIPOM DUTTA PORTFOLIO — main.js
   ============================================================ */

'use strict';

/* ——— Navbar: scroll behaviour ——— */
const navbar    = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navMenu   = document.getElementById('navMenu');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 24);
}, { passive: true });

/* ——— Mobile menu toggle ——— */
function closeMenu() {
  navMenu.classList.remove('open');
  const [a, b, c] = navToggle.querySelectorAll('span');
  a.style.transform = b.style.opacity = c.style.transform = '';
}

navToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  const [a, b, c] = navToggle.querySelectorAll('span');
  if (isOpen) {
    a.style.transform = 'rotate(45deg) translate(5px, 5px)';
    b.style.opacity   = '0';
    c.style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    a.style.transform = b.style.opacity = c.style.transform = '';
  }
});

document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', closeMenu));

/* ——— Typewriter effect ——— */
const typeEl = document.getElementById('typewriter');
const roles  = [
  'IT for Business Student',
  'Finance Creator',
  'Abroad Journey Creator',
  'Software Developer',
  'Content Creator',
];

let ri = 0, ci = 0, deleting = false;

function tick() {
  if (!typeEl) return;
  const word = roles[ri];
  typeEl.textContent = word.slice(0, deleting ? ci-- : ++ci);

  if (!deleting && ci === word.length) {
    setTimeout(() => { deleting = true; tick(); }, 2000);
    return;
  }
  if (deleting && ci < 0) {
    deleting = false;
    ci = 0;
    ri = (ri + 1) % roles.length;
  }
  setTimeout(tick, deleting ? 55 : 85);
}
if (typeEl) setTimeout(tick, 1200);

/* ——— Scroll-reveal (IntersectionObserver) ——— */
const revealEls = document.querySelectorAll('.reveal');

// Stagger siblings inside grid/stats containers
document.querySelectorAll('.channels-grid, .projects-grid, .about-stats').forEach(grid => {
  grid.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.1}s`;
  });
});

const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    revealObs.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

revealEls.forEach(el => revealObs.observe(el));

/* ——— Active nav link on scroll ——— */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');

const sectionObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
  });
}, { threshold: 0.35 });

sections.forEach(s => sectionObs.observe(s));

/* ——— Subtle parallax on hero image ——— */
const heroSection = document.querySelector('.hero');
const heroImage   = document.getElementById('heroImage');

if (heroImage && heroSection && window.matchMedia('(hover: hover)').matches) {
  heroSection.addEventListener('mousemove', (e) => {
    const r = heroSection.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width  - 0.5) * 14;
    const y = ((e.clientY - r.top)  / r.height - 0.5) * 10;
    heroImage.style.transform = `translate(${x}px, ${y}px)`;
  }, { passive: true });

  heroSection.addEventListener('mouseleave', () => {
    heroImage.style.transform = '';
  });
}

/* ——— Orbs follow mouse (subtle) ——— */
const orb1 = document.querySelector('.orb-1');
const orb2 = document.querySelector('.orb-2');

if (orb1 && orb2 && window.matchMedia('(hover: hover)').matches) {
  let raf;
  document.addEventListener('mousemove', (e) => {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const x = e.clientX / window.innerWidth;
      const y = e.clientY / window.innerHeight;
      orb1.style.transform = `translate(${x * 45}px, ${y * 35}px)`;
      orb2.style.transform = `translate(${-x * 30}px, ${-y * 25}px)`;
    });
  }, { passive: true });
}

/* ——— Web3Forms Config (paste your free key from https://web3forms.com) ——— */
const WEB3FORMS_KEY = '70b74c50-5906-4a68-8b56-292339114f84';

async function sendToWeb3Forms(payload) {
  if (!WEB3FORMS_KEY) return { skipped: true };
  const res = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: WEB3FORMS_KEY, ...payload }),
  });
  const data = await res.json();
  if (!res.ok || !data.success) throw new Error(data.message || 'Submission failed');
  return data;
}

/* ——— Contact form ——— */
const form      = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) return;

    const orig = submitBtn.innerHTML;
    submitBtn.disabled = true;

    if (WEB3FORMS_KEY) {
      submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Sending…';
      try {
        await sendToWeb3Forms({
          subject: subject || `Portfolio Contact from ${name}`,
          from_name: name,
          email,
          message,
        });
        submitBtn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
        submitBtn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
        form.reset();
      } catch (err) {
        submitBtn.innerHTML = '<i class="fas fa-exclamation-circle"></i> Failed — try email';
      }
      setTimeout(() => {
        submitBtn.innerHTML = orig;
        submitBtn.style.background = '';
        submitBtn.disabled = false;
      }, 3200);
      return;
    }

    const body = `Hi Dipom,\n\n${message}\n\n—\nFrom: ${name}\nEmail: ${email}`;
    const href = `mailto:support@dipomdutta.com` +
      `?subject=${encodeURIComponent(subject || `Message from ${name}`)}` +
      `&body=${encodeURIComponent(body)}`;

    window.location.href = href;

    submitBtn.innerHTML = '<i class="fas fa-check"></i> Opening your email app…';
    submitBtn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';

    setTimeout(() => {
      submitBtn.innerHTML = orig;
      submitBtn.style.background = '';
      submitBtn.disabled = false;
      form.reset();
    }, 3200);
  });
}

/* ——— Consulting Booking Modal & Anti-Spam CAPTCHA ——— */
const bookingOverlay      = document.getElementById('bookingOverlay');
const openBookingBtn      = document.getElementById('openBookingBtn');
const bookingClose        = document.getElementById('bookingClose');
const bookingDoneBtn      = document.getElementById('bookingDoneBtn');
const bookingForm         = document.getElementById('bookingForm');
const bookingFormView     = document.getElementById('bookingFormView');
const bookingSuccessView  = document.getElementById('bookingSuccessView');
const bookingSuccessMsg   = document.getElementById('bookingSuccessMsg');
const bookingEmailFallback= document.getElementById('bookingEmailFallback');
const bookingError        = document.getElementById('bookingError');
const captchaQuestion     = document.getElementById('captchaQuestion');
const captchaAnswer       = document.getElementById('captchaAnswer');
const captchaRefresh      = document.getElementById('captchaRefresh');

let expectedCaptcha = 0;

function generateCaptcha() {
  if (!captchaQuestion) return;
  const a = Math.floor(Math.random() * 9) + 2;
  const b = Math.floor(Math.random() * 9) + 2;
  expectedCaptcha = a + b;
  captchaQuestion.textContent = `${a} + ${b} = ?`;
  if (captchaAnswer) captchaAnswer.value = '';
}

function openBookingModal() {
  if (!bookingOverlay) return;
  bookingFormView.style.display = 'block';
  bookingSuccessView.style.display = 'none';
  bookingError.style.display = 'none';
  generateCaptcha();
  document.body.style.overflow = 'hidden';
  bookingOverlay.classList.add('open');
}

function closeBookingModal() {
  if (!bookingOverlay) return;
  bookingOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

if (openBookingBtn) openBookingBtn.addEventListener('click', openBookingModal);
if (bookingClose)   bookingClose.addEventListener('click', closeBookingModal);
if (bookingDoneBtn) bookingDoneBtn.addEventListener('click', closeBookingModal);
if (captchaRefresh) captchaRefresh.addEventListener('click', generateCaptcha);

if (bookingOverlay) {
  bookingOverlay.addEventListener('click', (e) => {
    if (e.target === bookingOverlay) closeBookingModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bookingOverlay.classList.contains('open')) closeBookingModal();
  });
}

if (bookingForm) {
  const bookingSubmitBtn = document.getElementById('bookingSubmit');
  bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    bookingError.style.display = 'none';

    const honeypot = document.getElementById('bkWebsite').value.trim();
    if (honeypot) return; // Silent spam block

    const name     = document.getElementById('bkName').value.trim();
    const email    = document.getElementById('bkEmail').value.trim();
    const whatsapp = document.getElementById('bkWhatsapp').value.trim();
    const topic    = document.getElementById('bkTopic').value;
    const prefDate = document.getElementById('bkDate').value.trim();
    const notes    = document.getElementById('bkNotes').value.trim();
    const consent  = document.getElementById('bkConsent');
    const ans      = parseInt(captchaAnswer.value.trim(), 10);

    if (consent && !consent.checked) {
      bookingError.textContent = 'Please agree to the Privacy Policy before submitting your booking.';
      bookingError.style.display = 'block';
      return;
    }

    if (!name || !email || !whatsapp || !notes) {
      bookingError.textContent = 'Please fill in all required fields (Name, Email, WhatsApp, and Discussion Details).';
      bookingError.style.display = 'block';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      bookingError.textContent = 'Please enter a valid email address.';
      bookingError.style.display = 'block';
      return;
    }

    if (whatsapp.replace(/\D/g, '').length < 7) {
      bookingError.textContent = 'Please enter a valid WhatsApp number with country code.';
      bookingError.style.display = 'block';
      return;
    }

    if (Number.isNaN(ans) || ans !== expectedCaptcha) {
      bookingError.textContent = 'Incorrect CAPTCHA answer. Please solve the verification math problem and try again.';
      bookingError.style.display = 'block';
      generateCaptcha();
      return;
    }

    const origBtnHtml = bookingSubmitBtn.innerHTML;
    bookingSubmitBtn.disabled = true;
    bookingSubmitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Submitting…';

    // 1) Save booking to Hostinger server for Admin Portal (graceful fallback if static host)
    try {
      await fetch('api/portal.php?action=book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          whatsapp,
          topic,
          preferredTime: prefDate || 'Flexible',
          notes,
        }),
      });
    } catch (_) {
      // Ignore if running on static GitHub Pages without PHP
    }

    // 2) Send email notification via Web3Forms
    if (WEB3FORMS_KEY) {
      try {
        await sendToWeb3Forms({
          subject: `New Video Call Booking: ${name} (${topic})`,
          from_name: name,
          email,
          whatsapp,
          topic,
          preferred_time: prefDate || 'Flexible',
          message: notes,
        });
      } catch (err) {
        bookingError.textContent = 'Could not send booking right now. Please try again or email support@dipomdutta.com.';
        bookingError.style.display = 'block';
        bookingSubmitBtn.disabled = false;
        bookingSubmitBtn.innerHTML = origBtnHtml;
        return;
      }
    }
    bookingSubmitBtn.disabled = false;
    bookingSubmitBtn.innerHTML = origBtnHtml;

    // Build mailto fallback link for optional direct send
    const body =
      `New Video Call Consulting Request\n` +
      `-----------------------------------\n` +
      `Name: ${name}\n` +
      `Email: ${email}\n` +
      `WhatsApp: ${whatsapp}\n` +
      `Topic: ${topic}\n` +
      `Preferred Time: ${prefDate || 'Flexible'}\n\n` +
      `Discussion Details:\n${notes}`;

    bookingEmailFallback.href =
      `mailto:support@dipomdutta.com?subject=${encodeURIComponent(`Video Call Booking: ${name} (${topic})`)}` +
      `&body=${encodeURIComponent(body)}`;

    bookingSuccessMsg.textContent =
      `Thank you, ${name}! Your video call booking request has been received. You will be contacted shortly on WhatsApp (${whatsapp}) or Email (${email}) for the final booking confirmation.`;

    bookingFormView.style.display = 'none';
    bookingSuccessView.style.display = 'block';
    bookingForm.reset();
  });
}

// Auto-open booking modal if navigated from About page (?book=1)
if (new URLSearchParams(window.location.search).get('book') === '1') {
  openBookingModal();
}

// Smoothly scroll to contact section when visiting /contact
if (window.location.pathname.replace(/\/+$/, '') === '/contact') {
  const contactEl = document.getElementById('contact');
  if (contactEl) {
    setTimeout(() => contactEl.scrollIntoView({ behavior: 'smooth' }), 120);
  }
}

/* ——— Footer year ——— */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ——— Log ——— */
console.log('%c 🚀 dipomdutta.com — Built from Malta 🇲🇹', 'color:#8b5cf6;font-size:14px;font-weight:bold;');
