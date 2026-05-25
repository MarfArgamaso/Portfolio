/* =============================================
   MARF'S PORTFOLIO — script.js
   ============================================= */

// === NAVBAR: scroll effect + active link ===
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function onScroll() {
  // Scrolled style
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  // Active nav link based on scroll position
  let current = '';
  sections.forEach(section => {
    const top = section.offsetTop - 120;
    if (window.scrollY >= top) {
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// === HAMBURGER MENU ===
const hamburger = document.getElementById('hamburger');
const navLinksList = document.getElementById('nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksList.classList.toggle('open');
});

// Close menu when a link is clicked
navLinksList.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinksList.classList.remove('open');
  });
});

// === SCROLL ANIMATIONS (lightweight AOS replacement) ===
const aosElements = document.querySelectorAll('[data-aos]');

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-animate');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

aosElements.forEach(el => observer.observe(el));

// === PORTFOLIO FILTERS ===
const filterBtns = document.querySelectorAll('.port-filter');
const portItems  = document.querySelectorAll('.port-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    portItems.forEach(item => {
      const match = filter === 'all' || item.dataset.cat === filter;
      item.classList.toggle('hidden', !match);
    });
  });
});

// === LIGHTBOX ===
const lightbox = document.getElementById('lightbox');
const lbImg    = document.getElementById('lb-img');
const lbClose  = document.getElementById('lb-close');
const lbPrev   = document.getElementById('lb-prev');
const lbNext   = document.getElementById('lb-next');

let visibleItems = [];
let lbIndex = 0;

function openLightbox(index) {
  visibleItems = [...portItems].filter(i => !i.classList.contains('hidden'));
  lbIndex = index;
  lbImg.src = visibleItems[lbIndex].querySelector('img').src;
  lbImg.alt = visibleItems[lbIndex].querySelector('img').alt;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

portItems.forEach((item, i) => {
  item.addEventListener('click', () => {
    const visible = [...portItems].filter(p => !p.classList.contains('hidden'));
    const visIdx  = visible.indexOf(item);
    openLightbox(visIdx);
  });
});

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

lbPrev.addEventListener('click', e => {
  e.stopPropagation();
  lbIndex = (lbIndex - 1 + visibleItems.length) % visibleItems.length;
  lbImg.src = visibleItems[lbIndex].querySelector('img').src;
  lbImg.alt = visibleItems[lbIndex].querySelector('img').alt;
});

lbNext.addEventListener('click', e => {
  e.stopPropagation();
  lbIndex = (lbIndex + 1) % visibleItems.length;
  lbImg.src = visibleItems[lbIndex].querySelector('img').src;
  lbImg.alt = visibleItems[lbIndex].querySelector('img').alt;
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   lbPrev.click();
  if (e.key === 'ArrowRight')  lbNext.click();
});

// === SMOOTH SCROLL for anchor links ===
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 12;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});
