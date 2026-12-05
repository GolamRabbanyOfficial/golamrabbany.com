(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EMAIL = 'contact.golamrabbany@gmail.com';
  // run a DOM change inside a view transition when the browser can
  const flow = (fn) => (document.startViewTransition && !calm ? document.startViewTransition(fn) : (fn(), null));

  $('#year').textContent = new Date().getFullYear();

  /* ----- blur-fade in, staggered per group ----- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -6% 0px' });
  $$('.hero, .sec').forEach((sec) => $$('.fade', sec).forEach((el, i) => {
    el.style.setProperty('--i', Math.min(i, 7));
    io.observe(el);
  }));

  /* ----- credential strip: built from the badges and icons already on the page ----- */
  const strip = $('#strip');
  const esc = (t) => t.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const row = (cls, html) => {
    const m = document.createElement('div');
    m.className = 'marq ' + cls;
    m.innerHTML = `<div class="marq-track">${html}${html}</div>`;
    strip.append(m);
  };
  row('', $$('#certGrid li').map((li) => `<a class="m-item m-cert" href="${$('a', li).href}" target="_blank" rel="noopener" tabindex="-1"><img src="${$('img', li).getAttribute('src')}" alt="" width="46" height="46" fetchpriority="low" decoding="async"><span><b>${esc($('b', li).textContent)}</b>${esc($('span', li).textContent)}</span></a>`).join(''));
  row('rev', $$('.skills li').map((li) => { const img = $('img', li); return `<span class="m-item m-tool">${img ? `<img src="${img.getAttribute('src')}" alt="" width="20" height="20" fetchpriority="low" decoding="async">` : '<i></i>'}<b>${esc(li.textContent)}</b></span>`; }).join(''));
  new IntersectionObserver(([e]) => strip.classList.toggle('is-off', !e.isIntersecting)).observe(strip);

  /* ----- portrait drifts with the pointer ----- */
  const hero = $('.hero');
  if (fine && !calm) {
    let raf = 0;
    hero.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = hero.getBoundingClientRect();
        hero.style.setProperty('--px', ((e.clientX / innerWidth - 0.5) * 2).toFixed(3));
        hero.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(3));
      });
    });
    hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
  }

  /* ----- numbers count up once ----- */
  if (!calm) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const dd = e.target, n = +dd.dataset.n, sfx = dd.dataset.s || '', t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 1300);
        dd.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + sfx;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }));
    $$('.nums dd[data-n]').forEach((dd) => cio.observe(dd));
  }

  /* ----- expandable rows ----- */
  const toggle = (acc, open) => {
    const head = $('.acc-head', acc);
    const on = open ?? !acc.classList.contains('is-open');
    acc.classList.toggle('is-open', on);
    head.setAttribute('aria-expanded', on);
  };
  $$('.acc').forEach((acc) => $('.acc-head', acc).addEventListener('click', () => toggle(acc)));

  /* ----- highlight that glides between rows ----- */
  if (fine) $$('.glide').forEach((list) => {
    const bg = document.createElement('li');
    bg.className = 'glide-bg';
    bg.setAttribute('aria-hidden', 'true');
    list.append(bg);
    const place = (li) => {
      bg.style.transform = `translateY(${li.offsetTop}px)`;
      bg.style.height = li.offsetHeight + 'px';
      bg.style.opacity = 1;
    };
    let cur = null;
    list.addEventListener('pointerover', (e) => {
      const li = e.target.closest('li:not(.glide-bg)');
      if (li && list.contains(li)) { cur = li; place(li); }
    });
    list.addEventListener('pointerleave', () => { cur = null; bg.style.opacity = 0; });
    list.addEventListener('transitionend', (e) => { if (cur && e.propertyName === 'grid-template-rows') place(cur); });
    // follow the row while it opens or closes
    list.addEventListener('click', () => {
      const t0 = performance.now();
      const tick = (now) => { if (cur) place(cur); if (now - t0 < 420) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
  });

  /* ----- segmented controls: sliding pill, filters, tabs ----- */
  $$('.seg').forEach((seg) => {
    const pill = document.createElement('i');
    pill.className = 'seg-pill';
    seg.append(pill);
    const btns = $$('button', seg);
    const isTabs = seg.matches('.seg-tabs');
    const attr = isTabs ? 'aria-selected' : 'aria-pressed';
    const move = () => {
      const b = btns.find((x) => x.getAttribute(attr) === 'true');
      if (!b) { pill.style.opacity = 0; return; }
      pill.style.cssText = `opacity:1;width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`;
    };
    const target = seg.dataset.filter && $(seg.dataset.filter);
    if (target) $$(':scope > li', target).forEach((li, i) => { li.style.viewTransitionName = `${target.id}-${i}`; });
    btns.forEach((b) => b.addEventListener('click', () => {
      const was = b.getAttribute(attr) === 'true';
      if (isTabs) {
        btns.forEach((x) => {
          const on = x === b && !was;                       // clicking the open tab closes it
          x.setAttribute(attr, on);
          document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
        });
      } else if (!was) {
        btns.forEach((x) => x.setAttribute(attr, x === b));
        flow(() => $$(':scope > li', target).forEach((li) => {
          if (li.dataset.cat) li.classList.toggle('hide', b.dataset.f !== 'all' && li.dataset.cat !== b.dataset.f);
        }));
      }
      move();
    }));
    if (isTabs) {
      btns.forEach((b) => { b.tabIndex = 0; });
      seg.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        btns[(btns.indexOf(document.activeElement) + d + btns.length) % btns.length].focus();
      });
    }
    move();
    addEventListener('resize', move);
    if (document.fonts) document.fonts.ready.then(move);
  });

  /* ----- section rail ----- */
  const rail = $('#rail');
  const secs = $$('[data-nav]');
  secs.forEach((s) => {
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.innerHTML = `<span>${s.dataset.nav}</span>`;
    a.setAttribute('aria-label', s.dataset.nav);
    rail.append(a);
  });
  /* ----- menu: highlight rests on the current section and glides to the hovered link ----- */
  const menu = $('#menu');
  const mbg = document.createElement('i');
  mbg.className = 'menu-bg';
  menu.append(mbg);
  const links = $$('a', menu);
  let hov = null;
  const placeMenu = () => {
    const a = hov || links.find((x) => x.classList.contains('on'));
    if (!a || a.matches('.menu-cta')) { mbg.style.opacity = 0; return; }
    mbg.style.cssText = `opacity:1;width:${a.offsetWidth}px;transform:translateX(${a.offsetLeft}px)`;
  };
  links.forEach((a) => {
    a.addEventListener('pointerenter', () => { hov = a; placeMenu(); });
    a.addEventListener('focus', () => { hov = a; placeMenu(); });
    a.addEventListener('blur', () => { hov = null; placeMenu(); });
  });
  menu.addEventListener('pointerleave', () => { hov = null; placeMenu(); });
  addEventListener('resize', placeMenu);
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$('a', rail).forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
    // sections without a menu link light up the one before them
    let id = e.target.id;
    for (let i = secs.indexOf(e.target); i >= 0 && !links.some((a) => a.hash === '#' + id); i--) id = secs[i].id;
    links.forEach((a) => a.classList.toggle('on', a.hash === '#' + id));
    const on = links.find((a) => a.classList.contains('on'));
    if (on && menu.scrollWidth > menu.clientWidth) menu.scrollTo({ left: on.offsetLeft - menu.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
    placeMenu();
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach((s) => spy.observe(s));

  /* ----- dock magnification ----- */
  const dock = $('#dock');
  if (fine && !calm) {
    const items = $$('a, button', dock);
    dock.addEventListener('pointermove', (e) => items.forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      el.style.setProperty('--s', (1 + 0.36 * Math.max(0, 1 - d / 110)).toFixed(3));
    }));
    dock.addEventListener('pointerleave', () => items.forEach((el) => el.style.setProperty('--s', 1)));
  }

  /* ----- theme ----- */
  const setTheme = (t) => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
  const flipTheme = (e) => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const r = $('#themeBtn').getBoundingClientRect();
    root.style.setProperty('--vx', (e?.clientX || r.left + r.width / 2) + 'px');
    root.style.setProperty('--vy', (e?.clientY || r.top + r.height / 2) + 'px');
    root.classList.add('vt-theme');
    const vt = flow(() => setTheme(next));
    if (vt) vt.finished.finally(() => root.classList.remove('vt-theme'));
    else root.classList.remove('vt-theme');
  };
  $('#themeBtn').addEventListener('click', flipTheme);

  /* ----- toast, copy, lightbox ----- */
  const toastEl = $('#toast');
  let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); };
  const copyMail = async () => { try { await navigator.clipboard.writeText(EMAIL); toast('Email address copied'); } catch { location.href = 'mailto:' + EMAIL; } };
  $('#copyMail').addEventListener('click', copyMail);
  const lightbox = $('#lightbox');
  $$('.shot').forEach((b) => b.addEventListener('click', () => {
    const img = $('#lightboxImg');
    img.src = b.dataset.full;
    img.alt = $('img', b).alt;
    lightbox.showModal();
  }));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });

  /* ----- search palette, indexed from what is on the page ----- */
  const cmdk = $('#cmdk'), cin = $('#cmdkIn'), clist = $('#cmdkList');
  const go = (el) => el.scrollIntoView({ block: 'center' });
  const entries = [
    ...secs.map((s) => ({ t: s.dataset.nav, g: 'Section', run: () => s.scrollIntoView() })),
    ...$$('[data-k]').map((el) => ({
      t: el.dataset.k, g: el.dataset.g,
      x: el.textContent.replace(/\s+/g, ' ').toLowerCase(),
      run: () => { if (el.matches('.acc')) toggle(el, true); go(el); },
    })),
    ...$$('.skills li').map((li) => ({ t: li.textContent.trim(), g: 'Skill', run: () => go(li) })),
    ...$$('.dock a[href^="http"], .dock a[href^="mailto"]').map((a) => ({ t: a.getAttribute('aria-label'), g: 'Link', run: () => window.open(a.href, a.target || '_self') })),
    { t: 'Copy email address', g: 'Action', run: copyMail },
    { t: 'Switch theme', g: 'Action', run: () => flipTheme() },
    { t: 'Resume', g: 'Link', run: () => window.open('https://www.linkedin.com/in/golamrabbany/', '_blank') },
  ];
  let shown = [], sel = 0;
  const render = () => {
    const q = cin.value.trim().toLowerCase();
    shown = entries.filter((e) => !q || e.t.toLowerCase().includes(q) || e.g.toLowerCase().includes(q) || (e.x && e.x.includes(q)));
    sel = 0;
    clist.innerHTML = shown.length
      ? shown.map((e, i) => `<li role="option" data-i="${i}" aria-selected="${i === 0}">${e.t.replace(/&/g, '&amp;').replace(/</g, '&lt;')}<span>${e.g}</span></li>`).join('')
      : '<li class="empty">Nothing found</li>';
  };
  const pick = (i) => { const e = shown[i]; if (!e) return; cmdk.close(); setTimeout(e.run, 40); };
  const mark = (i) => {
    if (!shown.length) return;
    sel = (i + shown.length) % shown.length;
    $$('li', clist).forEach((li, k) => li.setAttribute('aria-selected', k === sel));
    clist.children[sel]?.scrollIntoView({ block: 'nearest' });
  };
  const openCmdk = () => { if (cmdk.open) return; cin.value = ''; render(); cmdk.showModal(); requestAnimationFrame(() => cin.focus()); };
  $$('[data-cmdk]').forEach((b) => b.addEventListener('click', openCmdk));
  cin.addEventListener('input', render);
  cin.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(sel); }
  });
  clist.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) pick(+li.dataset.i); });
  clist.addEventListener('pointermove', (e) => { const li = e.target.closest('li[data-i]'); if (li && +li.dataset.i !== sel) mark(+li.dataset.i); });
  cmdk.addEventListener('click', (e) => { if (e.target === cmdk) cmdk.close(); });
  addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); openCmdk(); }
  });
})();
