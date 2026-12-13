(() => {
  'use strict';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const data = window.PORTFOLIO_DATA || { projects: [], services: [], socials: [], whatsapp: '' };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const safeURL = value => { try { const u = new URL(String(value)); return u.protocol === 'https:' && !u.username && !u.password ? u.href : ''; } catch { return ''; } };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  $('#servicesGrid').innerHTML = data.services.map((s, i) => `<article class="service-card reveal"><span class="service-index">${esc(s.icon || String(i+1).padStart(2,'0'))}</span><div><h3>${esc(s.title)}</h3><p>${esc(s.description)}</p></div><span class="service-mark">↗</span></article>`).join('');
  $('#projectsGrid').innerHTML = data.projects.map((p, i) => `<article class="project-card reveal"><div class="project-visual"><div class="project-browser"><div class="browser-bar"><span></span><span></span><span></span><small>learnsimply.ethiodeploy.app</small></div><div class="browser-content"><div class="browser-nav"><b>LearnSimply</b><i></i><i></i><i></i></div><div class="browser-hero"><small>LEARN SOMETHING NEW</small><strong>التعلّم<br><em>بطريقتك.</em></strong><span></span></div><div class="browser-cards"><i></i><i></i><i></i></div></div></div><span class="project-visual-label">PROJECT / ${String(i+1).padStart(2,'0')}</span></div><div class="project-details"><div class="project-meta"><span>${esc(p.category)}</span><span>${esc(p.status || 'مشروع')}</span></div><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><div class="project-tech">${(p.technologies || []).map(t => `<span>${esc(t)}</span>`).join('')}</div><div class="project-bottom">${safeURL(p.url) ? `<a href="${safeURL(p.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" aria-label="زيارة مشروع ${esc(p.name)} في نافذة جديدة">زيارة المشروع ↗</a>` : '<span>رابط المشروع سيُضاف لاحقاً</span>'}<b>0${i+1}</b></div></div></article>`).join('');

  const socials = data.socials.map(s => { const url = safeURL(s.url); return url ? `<a href="${url}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"><span>${esc(s.name)}</span><b>↗</b></a>` : ''; }).join('');
  $('#contactSocials').innerHTML = socials;
  const phone = String(data.whatsapp || '').replace(/\D/g, '');
  if (phone) $('#whatsappLink').href = `https://wa.me/${phone}?text=${encodeURIComponent('مرحباً عمر، أريد التواصل معك بخصوص مشروع ويب.')}`;

  // Theme
  const themeBtn = $('#themeToggle');
  const setTheme = (theme, save = false) => {
    document.documentElement.dataset.theme = theme;
    themeBtn.querySelector('.theme-glyph').textContent = theme === 'dark' ? '☼' : '☾';
    themeBtn.querySelector('.theme-text').textContent = theme === 'dark' ? 'فاتح' : 'داكن';
    $('meta[name="theme-color"]').content = theme === 'dark' ? '#10120f' : '#f2f0e9';
    if (save) { try { localStorage.setItem('omar-portfolio-theme', theme); } catch {} }
  };
  setTheme(document.documentElement.dataset.theme || 'dark');
  themeBtn.addEventListener('click', () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true));

  // Mobile navigation
  const menuBtn = $('#menuToggle'), menu = $('#navMenu');
  const closeMenu = () => { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-open'); };
  menuBtn.addEventListener('click', () => { const open = !menu.classList.contains('open'); menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); document.body.classList.toggle('menu-open', open); });
  // Consistent smooth scrolling for every same-page anchor (nav, hero CTAs, logo and footer).
  // Explicit user navigation remains smooth even when the OS reduces decorative motion.
  let scrollFrame = 0;
  const smoothScrollTo = (target) => {
    if (!target) return;
    cancelAnimationFrame(scrollFrame);
    const header = $('.header');
    const headerOffset = target.id === 'top' ? 0 : (header ? header.getBoundingClientRect().height : 0) + 16;
    const startY = window.scrollY;
    const endY = Math.max(0, target.getBoundingClientRect().top + startY - headerOffset);
    const distance = endY - startY;
    if (Math.abs(distance) < 2) return;
    const duration = Math.min(1100, Math.max(550, Math.abs(distance) * 0.55));
    let startTime = 0;
    const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = now => {
      if (!startTime) startTime = now;
      const progress = Math.min(1, (now - startTime) / duration);
      window.scrollTo(0, startY + distance * easeInOutCubic(progress));
      if (progress < 1) scrollFrame = requestAnimationFrame(step);
      else scrollFrame = 0;
    };
    scrollFrame = requestAnimationFrame(step);
  };
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.replaceState(null, '', hash);
    smoothScrollTo(target);
    if (link.closest('#navMenu')) closeMenu();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // Reveal and scroll state
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .12 });
    revealItems.forEach((el, i) => { el.style.setProperty('--delay', `${(i % 4) * 90}ms`); revealObserver.observe(el); });
  } else revealItems.forEach(el => el.classList.add('visible'));
  const progress = $('#scrollProgress'), toTop = $('#toTop'), sections = $$('main section[id]'), navLinks = $$('.nav-link');
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`;
    toTop.classList.toggle('show', scrollY > 550);
    let current = 'home'; sections.forEach(s => { if (scrollY >= s.offsetTop - 190) current = s.id; });
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
  addEventListener('resize', update, { passive: true }); update();
  toTop.addEventListener('click', () => smoothScrollTo($('#top')));
  $('#year').textContent = new Date().getFullYear();
})();
