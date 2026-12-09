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
      glow.style.transform = `translate(${e.clientX - 270}px, ${e.clientY - 270}px)`;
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

  // Background: dynamic free-floating Antigravity-style cursor-repelling dots (no fixed pivots)
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W = innerWidth, H = innerHeight, pts = [];
  let mouse = { x: -999, y: -999, active: false };
  let cursor = { x: -999, y: -999 };
  const palette = [
    [255, 107, 74],  // coral
    [255, 148, 114], // warm peach
    [255, 255, 255]  // crisp white
  ];
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(200, Math.max(85, Math.floor((W * H) / 7200)));
    pts = Array.from({ length: n }, () => {
      const color = palette[Math.random() < 0.6 ? 0 : (Math.random() < 0.65 ? 1 : 2)];
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.25 + Math.random() * 0.45;
      return {
        x: Math.random() * W,
        y: Math.random() * H,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        angle,
        speed,
        turn: (Math.random() - 0.5) * 0.014,
        r: 1.35 + Math.random() * 1.15,
        color,
        baseA: color[0] === 255 && color[1] === 255 ? 0.22 : 0.38
      };
    });
  }
  function drawPill(x, y, vx, vy, r, color, alpha) {
    const speed = Math.hypot(vx, vy);
    ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${alpha.toFixed(3)})`;
    if (speed > 0.75) {
      const len = Math.min(r * 2 + speed * 1.7, r * 5);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(vy, vx));
      ctx.beginPath();
      ctx.roundRect(-len * 0.5, -r * 0.85, len, r * 1.7, r);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.283);
      ctx.fill();
    }
  }
  function frame() {
    ctx.clearRect(0, 0, W, H);
    if (mouse.active) {
      if (cursor.x < -500) { cursor.x = mouse.x; cursor.y = mouse.y; }
      cursor.x += (mouse.x - cursor.x) * 0.16;
      cursor.y += (mouse.y - cursor.y) * 0.16;
    }

    const radius = 210;
    for (const p of pts) {
      p.angle += p.turn;
      const dvx = Math.cos(p.angle) * p.speed;
      const dvy = Math.sin(p.angle) * p.speed;

      let near = 0;
      if (mouse.active) {
        const dx = p.x - cursor.x, dy = p.y - cursor.y, d = Math.hypot(dx, dy);
        if (d < radius && d > 0.01) {
          near = 1 - d / radius;
          const force = Math.pow(near, 1.35) * 2.4;
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }
      }
      // Smoothly blend back to free-floating drift without pulling to any fixed point
      p.vx = p.vx * 0.94 + dvx * 0.06;
      p.vy = p.vy * 0.94 + dvy * 0.06;
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -12) p.x = W + 12;
      else if (p.x > W + 12) p.x = -12;
      if (p.y < -12) p.y = H + 12;
      else if (p.y > H + 12) p.y = -12;

      const boost = Math.min(1, Math.max(near, (Math.hypot(p.vx, p.vy) - p.speed) / 3));
      const alpha = p.baseA + boost * 0.56;
      drawPill(p.x, p.y, p.vx, p.vy, p.r + boost * 0.7, p.color, alpha);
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
