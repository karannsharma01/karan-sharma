(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Footer year
  $('#year').textContent = new Date().getFullYear();

  // Scroll progress + sticky nav background + active link
  const bar = $('#progress'), nav = $('#nav');
  const links = $$('.nav nav a');
  const targets = links.map(a => $(a.getAttribute('href')));
  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    bar.style.transform = `scaleX(${p})`;
    nav.classList.toggle('solid', scrollY > 40);
    document.documentElement.style.setProperty('--scroll-p', p.toFixed(4));
    const hp = Math.min(scrollY / innerHeight, 1);
    document.documentElement.style.setProperty('--hero-y', (hp * 56).toFixed(1));
    document.documentElement.style.setProperty('--hero-o', Math.max(1 - hp * 1.15, 0).toFixed(3));
    let cur = -1;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Staggered delays for timeline & skill chips
  $$('.timeline li').forEach((li, i) => { li.style.transitionDelay = `${i * 80}ms`; });
  $$('.chips li').forEach((li, i) => { li.style.transitionDelay = `${Math.min(i, 16) * 28}ms`; });

  // Reveal on scroll (staggered inside grids)
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.children].filter(c => c.classList.contains('rv'));
      e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 5) * 70}ms`;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  $$('.rv').forEach(el => io.observe(el));

  // How I work tabs
  const tabs = $$('[role="tab"]');
  const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
  function selectTab(i, moveFocus = false) {
    tabs.forEach((t, n) => {
      const on = n === i;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (panels[n]) panels[n].hidden = !on;
    });
    if (moveFocus) tabs[i].focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); selectTab((i + 1) % tabs.length, true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); selectTab((i - 1 + tabs.length) % tabs.length, true); }
    });
  });

  // Animated counters
  const co = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
      co.unobserve(el);
      const t0 = performance.now();
      (function tick(t) {
        const p = Math.min((t - t0) / 1400, 1), v = end * (1 - Math.pow(1 - p, 3));
        el.textContent = v.toFixed(dec);
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => co.observe(el));

  // Rotating word in the headline
  const rot = $('#rot'), words = ['ship.', 'scale.', 'hold up.', 'last.'];
  let w = 0;
  setInterval(() => {
    rot.classList.add('out');
    setTimeout(() => { w = (w + 1) % words.length; rot.textContent = words[w]; rot.classList.remove('out'); }, 350);
  }, 2600);

  // Pointer effects (mouse devices only)
  if (matchMedia('(pointer: fine)').matches) {
    const glow = $('#glow');
    addEventListener('pointermove', e => {
      glow.classList.add('on');
      glow.style.transform = `translate(${e.clientX - 340}px, ${e.clientY - 340}px)`;
    });
    $$('.spot').forEach(c => c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    }));
    $$('.magnet').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  // Background: precision interactive dot-matrix with magnetic ripple & Coral spotlight
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W = innerWidth, H = innerHeight, pts = [], cols = 0, rows = 0;
  let mouse = { x: -999, y: -999, active: false };
  let cursor = { x: W * 0.72, y: H * 0.42 };
  const GAP = 38;
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    cols = Math.ceil(W / GAP) + 1;
    rows = Math.ceil(H / GAP) + 1;
    const ox = (W - (cols - 1) * GAP) * 0.5;
    const oy = (H - (rows - 1) * GAP) * 0.5;
    pts = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hx = ox + c * GAP, hy = oy + r * GAP;
        pts.push({ hx, hy, x: hx, y: hy, c, r });
      }
    }
  }
  function frame(t = 0) {
    ctx.clearRect(0, 0, W, H);
    if (mouse.active) {
      cursor.x += (mouse.x - cursor.x) * 0.14;
      cursor.y += (mouse.y - cursor.y) * 0.14;
    } else {
      const ix = W * 0.74 + Math.cos(t * 0.00045) * 90;
      const iy = H * 0.42 + Math.sin(t * 0.00055) * 55;
      cursor.x += (ix - cursor.x) * 0.03;
      cursor.y += (iy - cursor.y) * 0.03;
    }

    const radius = 210;
    const waveT = t * 0.0014;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const dx = p.hx - cursor.x, dy = p.hy - cursor.y;
      const d = Math.hypot(dx, dy);
      const near = d < radius ? 1 - d / radius : 0;

      // Subtle magnetic outward ripple near cursor + gentle spring
      let tx = p.hx, ty = p.hy;
      if (near > 0 && d > 0.01) {
        const push = Math.pow(near, 1.45) * 16;
        tx += (dx / d) * push;
        ty += (dy / d) * push;
      }
      p.x += (tx - p.x) * 0.16;
      p.y += (ty - p.y) * 0.16;

      // Subtle diagonal breathing sheen across the dot grid
      const breath = (Math.sin(p.c * 0.35 + p.r * 0.25 - waveT) + 1) * 0.5;
      const baseA = 0.055 + breath * 0.035;
      const glowA = near * (mouse.active ? 0.72 : 0.42);
      const r = 1.05 + near * 1.25;

      if (near > 0.02) {
        const mix = near;
        const cr = Math.round(255);
        const cg = Math.round(255 - mix * 148);
        const cb = Math.round(255 - mix * 181);
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${(baseA + glowA).toFixed(3)})`;
      } else {
        ctx.fillStyle = `rgba(255,255,255,${baseA.toFixed(3)})`;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, 6.283);
      ctx.fill();

      // Delicate architectural grid hairlines inside the inner spotlight
      if (near > 0.22) {
        const lineA = Math.pow((near - 0.22) / 0.78, 1.3) * (mouse.active ? 0.2 : 0.1);
        ctx.strokeStyle = `rgba(255,107,74,${lineA.toFixed(3)})`;
        ctx.lineWidth = 0.85;
        if (p.c + 1 < cols) {
          const right = pts[i + 1];
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(right.x, right.y); ctx.stroke();
        }
        if (p.r + 1 < rows) {
          const down = pts[i + cols];
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(down.x, down.y); ctx.stroke();
        }
      }
    }
    requestAnimationFrame(frame);
  }
  const onPointer = e => { mouse = { x: e.clientX, y: e.clientY, active: true }; };
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('mousemove', onPointer, { passive: true });
  document.addEventListener('mouseleave', () => { mouse.active = false; });
  addEventListener('blur', () => { mouse.active = false; });
  addEventListener('resize', size);
  size();
  requestAnimationFrame(frame);

  // Direct mail form (Web3Forms when configured, FormSubmit fallback, Gmail/mailto fallback)
  const WEB3FORMS_KEY = ''; // Paste free key from https://web3forms.com for silent 1-click inbox delivery
  const form = $('#mail-form'), status = $('#form-status'), submitBtn = $('#mail-submit');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const sender = $('#sender-email').value.trim();
      const subject = $('#mail-subject').value.trim();
      const body = $('#mail-body').value.trim();
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
      status.className = 'form-status';
      status.textContent = '';

      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);

      try {
        let res;
        if (WEB3FORMS_KEY) {
          res = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            signal: ctrl.signal,
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              access_key: WEB3FORMS_KEY,
              email: sender,
              subject,
              message: body
            })
          });
        } else {
          res = await fetch('https://formsubmit.co/ajax/karansharma21004@gmail.com', {
            method: 'POST',
            signal: ctrl.signal,
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ email: sender, _subject: subject, message: body })
          });
        }
        clearTimeout(timer);
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false || data.success === 'false') {
          throw new Error(data.message || 'Service unavailable');
        }
        status.className = 'form-status ok';
        status.textContent = 'Message sent! I’ll get back to you soon.';
        form.reset();
      } catch {
        clearTimeout(timer);
        const fullBody = `From: ${sender}\n\n${body}`;
        const mailtoUrl = `mailto:karansharma21004@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
        const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=karansharma21004@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;
        status.className = 'form-status ok';
        status.innerHTML = '';
        status.append('Opening email draft… ');
        const link = document.createElement('a');
        link.href = gmailUrl;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'Open in Gmail ↗';
        status.appendChild(link);
        location.href = mailtoUrl;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send message';
      }
    });
  }
})();
