// سلوك مشترك لصفحات الأنظمة: ظل النافبار، ظهور الأقسام، وتكبير الصور
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// قائمة الموبايل: الزرار بيتعمل هنا عشان مايتكررش في كل صفحة
const navLinks = nav.querySelector('.nav-links');
const navActions = nav.querySelector('.nav-actions');
if (navLinks && navActions) {
  const burger = document.createElement('button');
  burger.className = 'nav-burger';
  burger.type = 'button';
  burger.setAttribute('aria-label', 'القائمة');
  burger.setAttribute('aria-expanded', 'false');
  burger.innerHTML = '<svg class="m" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  navActions.appendChild(burger);
  // زرار "كل الأنظمة" بيستخبى على الموبايل، فبنحطه جوه القائمة
  const home = navActions.querySelector('.nav-home');
  if (home) {
    const link = document.createElement('a');
    link.className = 'only-menu';
    link.href = home.getAttribute('href');
    link.textContent = '← كل الأنظمة';
    navLinks.appendChild(link);
  }
  const setOpen = (open) => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  navLinks.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  // تمييز القسم الحالي في النافبار
  const spy = [...navLinks.querySelectorAll('a[href^="#"]')]
    .map(a => ({ a, sec: document.querySelector(a.getAttribute('href')) }))
    .filter(x => x.sec);
  const markActive = () => {
    const y = window.scrollY + 120;
    let current = null;
    spy.forEach(x => { if (x.sec.offsetTop <= y) current = x; });
    spy.forEach(x => x.a.classList.toggle('active', x === current));
  };
  window.addEventListener('scroll', markActive, { passive: true });
  markActive();
}

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
document.querySelectorAll('.frame img, .dark-frame img').forEach(img => {
  img.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
  });
});
function closeLightbox(){ lightbox.classList.remove('open'); lightboxImg.src = ''; }
document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });

// لما الصفحة تتفتح من الجهاز (file://) المتصفح بيعرض محتوى الفولدر بدل index.html
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (/^(https?:|mailto:|#)/.test(href)) return;
    const [path, hash] = href.split('#');
    if (path.endsWith('/')) a.setAttribute('href', path + 'index.html' + (hash !== undefined ? '#' + hash : ''));
  });
}

const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
