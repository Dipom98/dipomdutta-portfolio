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
setTimeout(tick, 1200);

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

/* ——— Contact form ——— */
const form      = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', (e) => {
  e.preventDefault();

  const name    = document.getElementById('name').value.trim();
  const email   = document.getElementById('email').value.trim();
  const subject = document.getElementById('subject').value.trim();
  const message = document.getElementById('message').value.trim();

  if (!name || !email || !message) return;

  const body = `Hi Dipom,\n\n${message}\n\n—\nFrom: ${name}\nEmail: ${email}`;
  const href = `mailto:support@dipomdutta.com` +
    `?subject=${encodeURIComponent(subject || `Message from ${name}`)}` +
    `&body=${encodeURIComponent(body)}`;

  window.location.href = href;

  // Visual feedback
  const orig = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-check"></i> Opening your email app…';
  submitBtn.style.background = 'linear-gradient(135deg,#22c55e,#16a34a)';
  submitBtn.disabled = true;

  setTimeout(() => {
    submitBtn.innerHTML = orig;
    submitBtn.style.background = '';
    submitBtn.disabled = false;
    form.reset();
  }, 3200);
});

/* ——— Footer year ——— */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ——— Log ——— */
console.log('%c 🚀 dipomdutta.com — Built from Malta 🇲🇹', 'color:#8b5cf6;font-size:14px;font-weight:bold;');
