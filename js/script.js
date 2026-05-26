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

// === SCROLL-DRIVEN REELS ===
(function () {
  const section   = document.getElementById('reels');
  const track     = document.getElementById('reels-track');
  const slides    = track ? [...track.querySelectorAll('.reel-slide')] : [];
  const dotsWrap  = document.getElementById('reels-dots');
  const hint      = document.querySelector('.reels-hint');
  if (!section || !slides.length) return;

  const total = slides.length;

  // Build dots
  const dots = slides.map((_, i) => {
    const d = document.createElement('button');
    d.className = 'reel-dot' + (i === 0 ? ' active' : '');
    d.setAttribute('aria-label', 'Reel ' + (i + 1));
    d.addEventListener('click', () => scrollToReel(i));
    dotsWrap.appendChild(d);
    return d;
  });

  // Scroll to a specific reel by adjusting window scroll position
  function scrollToReel(idx) {
    const sectionTop  = section.offsetTop;
    const scrollRange = section.offsetHeight - window.innerHeight;
    const target = sectionTop + (idx / (total - 1)) * scrollRange;
    window.scrollTo({ top: target, behavior: 'smooth' });
  }

  let activeIdx = -1;

  function setActive(idx) {
    if (idx === activeIdx) return;
    activeIdx = idx;

    slides.forEach((s, i) => {
      const isActive = i === idx;
      s.classList.toggle('active', isActive);
      // All videos autoplay — just ensure active one is playing if browser paused it
      const vid = s.querySelector('video');
      if (vid.paused) vid.play().catch(() => {});
    });

    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    if (hint) hint.classList.toggle('hidden', idx > 0);
  }

  function onScroll() {
    const sectionTop  = section.getBoundingClientRect().top + window.scrollY;
    const scrollRange = section.offsetHeight - window.innerHeight;
    const scrolled    = window.scrollY - sectionTop;

    // Only animate while inside the section
    if (scrolled < 0 || scrolled > scrollRange) return;

    const progress = scrolled / scrollRange; // 0 → 1

    const slideW   = slides[0].offsetWidth + 32; // width + gap
    const maxShift = (total - 1) * slideW;

    track.style.transform = `translateX(-${progress * maxShift}px)`;

    // Snap active index
    const rawIdx = progress * (total - 1);
    const idx    = Math.min(total - 1, Math.max(0, Math.round(rawIdx)));
    setActive(idx);
  }

  // Initialise first slide as active
  setActive(0);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
})();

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
