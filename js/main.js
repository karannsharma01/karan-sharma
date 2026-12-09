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

  // Background: fluid Antigravity-style cursor-following particle field
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W = innerWidth, H = innerHeight, pts = [], followers = [];
  let mouse = { x: W * 0.68, y: H * 0.45, active: false };
  let cursor = { x: W * 0.68, y: H * 0.45, vx: 0, vy: 0 };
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
    const cols = Math.max(8, Math.round(W / 105));
    const rows = Math.max(6, Math.round(H / 105));
    const cw = W / cols, ch = H / rows;
    pts = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hx = (c + 0.15 + Math.random() * 0.7) * cw;
        const hy = (r + 0.15 + Math.random() * 0.7) * ch;
        const color = palette[Math.random() < 0.62 ? 0 : (Math.random() < 0.7 ? 1 : 2)];
        pts.push({
          x: hx, y: hy, hx, hy, vx: 0, vy: 0, near: 0,
          r: 1.25 + Math.random() * 1.15,
          color,
          baseA: color[0] === 255 && color[1] === 255 ? 0.18 : 0.34,
          phase: Math.random() * Math.PI * 2,
          freq: 0.6 + Math.random() * 0.7,
          swirl: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.45)
        });
      }
    }
    followers = Array.from({ length: 28 }, (_, i) => {
      const color = palette[i % 5 === 0 ? 2 : (i % 2 === 0 ? 0 : 1)];
      return {
        x: cursor.x, y: cursor.y, vx: 0, vy: 0,
        angle: (i / 28) * Math.PI * 2,
        orbit: 26 + (i % 7) * 14 + Math.random() * 14,
        speed: (i % 2 === 0 ? 1 : -1) * (0.008 + Math.random() * 0.01),
        ease: 0.035 + (i % 6) * 0.014,
        r: 1.4 + Math.random() * 1.3,
        color,
        alpha: color[1] === 255 ? 0.45 : 0.72
      };
    });
  }
  function drawPill(x, y, vx, vy, r, color, alpha) {
    const speed = Math.hypot(vx, vy);
    ctx.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${alpha.toFixed(3)})`;
    if (speed > 0.35) {
      const len = Math.min(r * 2 + speed * 2.2, r * 5.2);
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
  function frame(t = 0) {
    ctx.clearRect(0, 0, W, H);
    const prevX = cursor.x, prevY = cursor.y;
    if (mouse.active) {
      cursor.x += (mouse.x - cursor.x) * 0.095;
      cursor.y += (mouse.y - cursor.y) * 0.095;
    } else {
      const idleX = W * 0.72 + Math.cos(t * 0.0004) * 70;
      const idleY = H * 0.44 + Math.sin(t * 0.0005) * 45;
      cursor.x += (idleX - cursor.x) * 0.02;
      cursor.y += (idleY - cursor.y) * 0.02;
    }
    cursor.vx = cursor.x - prevX;
    cursor.vy = cursor.y - prevY;

    const time = t * 0.0008;
    for (const p of pts) {
      const homeX = p.hx + Math.sin(time * p.freq + p.phase) * 18;
      const homeY = p.hy + Math.cos(time * p.freq * 0.85 + p.phase) * 18;
      const dx = p.x - cursor.x, dy = p.y - cursor.y, d = Math.hypot(dx, dy);
      let near = 0;
      if (d < 250 && d > 0.01) {
        near = 1 - d / 250;
        const nx = dx / d, ny = dy / d;
        // Soft repulsion at center, gentle ring attraction + fluid swirl outside 54px
        if (d < 54) {
          const push = (1 - d / 54) * 0.55;
          p.vx += nx * push;
          p.vy += ny * push;
        } else {
          const pull = near * 0.085;
          p.vx -= nx * pull;
          p.vy -= ny * pull;
        }
        // Tangential flow + slight wake carry from cursor velocity
        p.vx += (-ny * p.swirl * near * 0.16) + cursor.vx * near * 0.045;
        p.vy += (nx * p.swirl * near * 0.16) + cursor.vy * near * 0.045;
      }
      // Always gently spring back toward weightless drifting home position
      p.vx += (homeX - p.x) * 0.012;
      p.vy += (homeY - p.y) * 0.012;
      p.vx *= 0.90;
      p.vy *= 0.90;
      p.x += p.vx;
      p.y += p.vy;
      p.near = near;
      const alpha = p.baseA + near * 0.58;
      drawPill(p.x, p.y, p.vx, p.vy, p.r + near * 0.75, p.color, alpha);
    }

    // Silky cursor-trailing micro-swarm (visible even during fast sweeps)
    const spread = mouse.active ? 1 : 1.45;
    for (const f of followers) {
      f.angle += f.speed;
      const tx = cursor.x + Math.cos(f.angle) * f.orbit * spread;
      const ty = cursor.y + Math.sin(f.angle) * f.orbit * spread;
      const ox = f.x, oy = f.y;
      f.x += (tx - f.x) * f.ease;
      f.y += (ty - f.y) * f.ease;
      f.vx = f.x - ox;
      f.vy = f.y - oy;
      drawPill(f.x, f.y, f.vx, f.vy, f.r, f.color, mouse.active ? f.alpha : f.alpha * 0.45);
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
