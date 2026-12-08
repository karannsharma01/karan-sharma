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

  // Background: smooth Antigravity-style cursor-following dot field
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W = innerWidth, H = innerHeight, pts = [];
  let mouse = { x: -999, y: -999, active: false };
  let cursor = { x: -999, y: -999 };
  function size() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(140, Math.max(55, Math.floor((W * H) / 10000)));
    pts = Array.from({ length: n }, (_, idx) => {
      const hx = Math.random() * W, hy = Math.random() * H;
      return {
        x: hx, y: hy, hx, hy, vx: 0, vy: 0, near: 0,
        r: 1.5 + Math.random() * 1.0,
        angle: (idx / n) * Math.PI * 2 + Math.random(),
        orbit: 34 + Math.random() * 115,
        speed: (Math.random() > .5 ? 1 : -1) * (0.005 + Math.random() * 0.007),
        drift: Math.random() * Math.PI * 2
      };
    });
  }
  function frame(t = 0) {
    ctx.clearRect(0, 0, W, H);
    if (mouse.active) {
      if (cursor.x < -500) { cursor.x = mouse.x; cursor.y = mouse.y; }
      cursor.x += (mouse.x - cursor.x) * 0.1;
      cursor.y += (mouse.y - cursor.y) * 0.1;
    }
    const time = t * 0.00075;
    for (const p of pts) {
      const homeX = p.hx + Math.sin(time + p.drift) * 16;
      const homeY = p.hy + Math.cos(time * 0.9 + p.drift) * 16;
      let near = 0;
      if (mouse.active) {
        const dx = cursor.x - p.x, dy = cursor.y - p.y, d = Math.hypot(dx, dy);
        if (d < 270) {
          near = 1 - d / 270;
          p.angle += p.speed;
          const tx = cursor.x + Math.cos(p.angle) * p.orbit;
          const ty = cursor.y + Math.sin(p.angle) * p.orbit;
          p.vx += (tx - p.x) * (0.009 + near * 0.015);
          p.vy += (ty - p.y) * (0.009 + near * 0.015);
        }
      }
      if (near === 0) {
        p.vx += (homeX - p.x) * 0.012;
        p.vy += (homeY - p.y) * 0.012;
      }
      p.vx *= 0.88;
      p.vy *= 0.88;
      p.x += p.vx;
      p.y += p.vy;
      p.near = near;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const alpha = 0.36 + a.near * 0.58;
      const rad = a.r + a.near * 1.15;
      ctx.fillStyle = `rgba(255,107,74,${alpha.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(a.x, a.y, rad, 0, 6.283); ctx.fill();
      if (a.near > 0.04) {
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j];
          if (b.near <= 0.04) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 130) {
            const lineA = (1 - d / 130) * Math.min(a.near, b.near) * 0.45;
            ctx.strokeStyle = `rgba(255,120,88,${lineA.toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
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
