(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shadow on scroll + mobile menu
  const header = document.getElementById('header');
  const menuBtn = document.getElementById('menuBtn');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  menuBtn.addEventListener('click', () => {
    const open = header.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('#nav a').forEach(a => a.addEventListener('click', () => {
    header.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Web dashboard tabs
  const tabs = [...document.querySelectorAll('.tour-tab')];
  const panels = [...document.querySelectorAll('.tour__panel')];
  const shots = [...document.querySelectorAll('.screen img')];
  const show = i => {
    tabs.forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
    panels.forEach((p, j) => p.classList.toggle('is-active', j === i));
    shots.forEach((s, j) => s.classList.toggle('is-active', j === i));
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => show(i)));

  // Count-up numbers
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = +el.dataset.count, pre = el.dataset.prefix || '';
      cio.unobserve(el);
      if (reduceMotion) return;
      const t0 = performance.now(), dur = 1300;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur);
        el.textContent = pre + Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(c => cio.observe(c));

  // Demo form: no backend yet, so hand the request to the visitor's email app
  const form = document.getElementById('demoForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.elements.name, email = form.elements.email;
    let ok = true;
    [name, email].forEach(f => {
      const v = f.value.trim();
      const valid = v && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
      f.style.borderColor = valid ? '' : '#d9473b';
      if (!valid) ok = false;
    });
    if (!ok) { (name.value.trim() ? email : name).focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const body = [
      `Name: ${d.name}`, `Email: ${d.email}`, `Phone: ${d.phone || '-'}`,
      `Farm size: ${d.size}`, `Main crop: ${d.crop || '-'}`, '', d.message || ''
    ].join('\n');
    window.location.href = `mailto:info@itarla.org?subject=${encodeURIComponent('iTarla demo request — ' + d.name)}&body=${encodeURIComponent(body)}`;
    form.classList.add('is-sent');
  });

  // Already logged in to the platform: send "Log in" straight to the farm map
  try {
    if (localStorage.getItem('token')) {
      document.querySelectorAll('a[href$="login.html"]').forEach(a => {
        a.href = a.getAttribute('href').replace('login.html', 'map.html');
        const t = a.querySelector('.hdr-btn__txt') || a;
        t.textContent = 'Open app';
      });
    }
  } catch {}

  document.getElementById('year').textContent = new Date().getFullYear();
})();
