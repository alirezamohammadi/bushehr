/* =========================================================
   اسکریپت مشترک — نوار چسبان، انیمیشن، چک‌لیست و لایت‌باکس
   ========================================================= */
(function(){
  "use strict";

  /* ---------- نوار بالای چسبان ---------- */
  const bar = document.getElementById('topbar');
  if (bar) {
    const onScroll = () => bar.classList.toggle('is-stuck', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive:true});
  }

  /* ---------- ظاهر شدن با اسکرول ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, {threshold:0.12, rootMargin:'0px 0px -8% 0px'});
    revealEls.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- لینک فعال در ناوبری ---------- */
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = links
    .map(a => ({link: a, section: document.querySelector(a.getAttribute('href'))}))
    .filter(x => x.section);
  if (sections.length) {
    let ticking = false;
    const setActive = () => {
      ticking = false;
      const y = window.scrollY + 140;
      let current = null;
      sections.forEach(x => {
        const top = x.section.getBoundingClientRect().top + window.scrollY;
        if (top <= y) current = x;
      });
      links.forEach(a => a.classList.remove('is-active'));
      if (current) current.link.classList.add('is-active');
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; window.requestAnimationFrame(setActive); }
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    window.addEventListener('resize', onScroll, {passive:true});
    setActive();
  }

  /* ---------- چک‌لیست سفر ---------- */
  const boxes = [...document.querySelectorAll('.check input')];
  const barEl = document.getElementById('bar');
  const countEl = document.getElementById('count');
  if (boxes.length && barEl && countEl) {
    const KEY = 'bushehr-trip-checklist-v1';
    const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);

    const paint = () => {
      const done = boxes.filter(b => b.checked).length;
      barEl.style.width = (done / boxes.length * 100) + '%';
      countEl.textContent = fa(done) + ' از ' + fa(boxes.length);
    };
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      boxes.forEach((b, i) => b.checked = !!saved[i]);
    } catch (e) {}
    boxes.forEach((b) => b.addEventListener('change', () => {
      paint();
      try { localStorage.setItem(KEY, JSON.stringify(boxes.map(x => x.checked))); } catch (e) {}
    }));
    paint();
  }

  /* ---------- لایت‌باکس تصاویر ---------- */
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCap');
  const closeBtn = document.getElementById('lbClose');

  const captionOf = (el, img) => {
    const direct = el.querySelector('h4, h3');
    if (direct) return direct.textContent.trim();
    const stay = el.closest('.stay');
    if (stay) {
      const t = stay.querySelector('.stay__title');
      if (t) return t.textContent.trim();
    }
    const banner = el.closest('.banner');
    if (banner) {
      const t = banner.querySelector('h3');
      if (t) return t.textContent.trim();
    }
    return img.alt || '';
  };

  const openLb = (el) => {
    const img = el.tagName === 'IMG' ? el : el.querySelector('img');
    if (!img) return;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || '';
    lbCap.textContent = captionOf(el, img);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (closeBtn) closeBtn.focus();
  };

  const closeLb = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.card, .stay__media, .banner > img').forEach(el => {
    el.addEventListener('click', () => openLb(el));
    if (el.tagName !== 'IMG') {
      el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(el); }
      });
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLb);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });
})();
