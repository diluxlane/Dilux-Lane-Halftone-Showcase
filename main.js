(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- preloader ---------- */
  var greetings = ['Hello', 'こんにちは', 'Bonjour', 'Hola', '안녕하세요', 'Ciao', 'Hallo', 'வணக்கம்'];
  var hello = document.getElementById('hello');
  var pre = document.getElementById('preloader');
  var started = false;

  function startSite() {
    if (started) return;
    started = true;
    document.body.classList.remove('is-loading');
    gsap.to(pre, { yPercent: -100, duration: reduce ? 0.01 : 0.9, ease: 'power4.inOut', onComplete: function () { pre.style.display = 'none'; } });
    var t = document.getElementById('heroTitle');
    if (!reduce) {
      gsap.from('.hero-title', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'power3.out', delay: 0.45 });
      gsap.from('.hero-sub, .hero-cta', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.8, stagger: 0.12 });
      gsap.from('.hdr', { y: -30, opacity: 0, duration: 0.9, ease: 'power3.out', delay: 0.8 });
      gsap.from('.hero-stage', { opacity: 0, duration: 1.4, ease: 'power2.out', delay: 0.5 });
      setTimeout(function () { t.classList.add('shine'); }, 500);
    }
  }
  (function cycle(i) {
    if (reduce) { startSite(); return; }
    hello.textContent = greetings[i];
    if (i < greetings.length - 1) setTimeout(function () { cycle(i + 1); }, 250);
    else setTimeout(startSite, 450);
  })(0);
  setTimeout(startSite, 5000);

  /* ---------- menu ---------- */
  var btn = document.getElementById('menuBtn');
  var panel = document.getElementById('menuPanel');
  var layers = document.querySelectorAll('.menu-layers .layer');
  var items = panel.querySelectorAll('li a, .menu-social');
  var open = false, tl;
  function setOpen(v) {
    open = v;
    btn.setAttribute('aria-expanded', v);
    btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    panel.setAttribute('aria-hidden', !v);
    document.body.classList.toggle('menu-open', v);
    if (tl) tl.kill();
    tl = gsap.timeline();
    if (v) {
      panel.style.visibility = 'visible';
      if (reduce) { gsap.set(panel, { xPercent: 0 }); gsap.set(items, { opacity: 1, yPercent: 0 }); return; }
      gsap.set(items, { yPercent: 110, opacity: 0 });
      tl.to(layers[0], { xPercent: 0, duration: 0.5, ease: 'power4.out' }, 0)
        .to(layers[1], { xPercent: 0, duration: 0.5, ease: 'power4.out' }, 0.07)
        .to(panel, { xPercent: 0, duration: 0.65, ease: 'power4.out' }, 0.14)
        .to(items, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'power4.out', stagger: 0.08 }, 0.3);
    } else {
      tl.to([panel, layers[1], layers[0]], { xPercent: 101, duration: 0.4, ease: 'power3.in', stagger: 0.04, onComplete: function () { panel.style.visibility = 'hidden'; } });
    }
  }
  gsap.set([panel, layers], { xPercent: 101 });
  btn.addEventListener('click', function () { setOpen(!open); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); });
  panel.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
  document.addEventListener('click', function (e) { if (open && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false); });

  /* ---------- hero dot-matrix canvas ---------- */
  var canvas = document.getElementById('heroCanvas');
  var ctx = canvas.getContext('2d');
  var img = new Image();
  var dots = [], step = 5, W = 0, H = 0, dpr = 1;
  var mouse = { x: -9999, y: -9999, active: false };
  var raf = null, hero = document.getElementById('hero');

  function build() {
    if (!img.complete || !img.naturalWidth) return;
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(rect.width)); H = Math.max(1, Math.round(rect.height));
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var ih = H * 0.88, iw = ih * img.naturalWidth / img.naturalHeight;
    if (iw > W * 0.95) { iw = W * 0.95; ih = iw * img.naturalHeight / img.naturalWidth; }
    var ix = Math.max(0, W * 0.54 - iw / 2);
    var iy = H * 0.04;
    var off = document.createElement('canvas');
    off.width = Math.round(iw); off.height = Math.round(ih);
    var o = off.getContext('2d', { willReadFrequently: true });
    o.drawImage(img, 0, 0, off.width, off.height);
    var data = o.getImageData(0, 0, off.width, off.height).data;
    dots = [];
    step = W < 1100 ? 4 : 5;
    for (var y = 0; y < off.height - step; y += step) {
      for (var x = 0; x < off.width - step; x += step) {
        var r = 0, g = 0, b = 0, a = 0, n = 0;
        for (var yy = 0; yy < step; yy += 2) for (var xx = 0; xx < step; xx += 2) {
          var p = ((y + yy) * off.width + (x + xx)) * 4;
          r += data[p]; g += data[p + 1]; b += data[p + 2]; a += data[p + 3]; n++;
        }
        a /= n; if (a < 40) continue;
        r /= n; g /= n; b /= n;
        var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        var size = step * (0.34 + 0.62 * Math.min(1, lum * 1.35)) * Math.min(1, a / 200);
        if (size < 0.9) continue;
        dots.push({ x: ix + x + step / 2, y: iy + y + step / 2, dx: 0, dy: 0, vx: 0, vy: 0, s: size, c: 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')' });
      }
    }
    draw(true);
  }

  function draw(force) {
    ctx.clearRect(0, 0, W, H);
    var moving = false, R = 120, R2 = R * R;
    var mx = mouse.x, my = mouse.y, act = mouse.active;
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      if (act) {
        var ex = d.x + d.dx - mx, ey = d.y + d.dy - my, dd = ex * ex + ey * ey;
        if (dd < R2) {
          var dist = Math.sqrt(dd) || 1, f = (1 - dist / R) * 3.2;
          d.vx += (ex / dist) * f; d.vy += (ey / dist) * f;
        }
      }
      if (d.dx !== 0 || d.dy !== 0 || d.vx !== 0 || d.vy !== 0) {
        d.vx += -d.dx * 0.06; d.vy += -d.dy * 0.06;
        d.vx *= 0.86; d.vy *= 0.86;
        d.dx += d.vx; d.dy += d.vy;
        if (Math.abs(d.dx) < 0.05 && Math.abs(d.dy) < 0.05 && Math.abs(d.vx) < 0.05 && Math.abs(d.vy) < 0.05) { d.dx = d.dy = d.vx = d.vy = 0; }
        else moving = true;
      }
      ctx.fillStyle = d.c;
      ctx.beginPath();
      ctx.arc(d.x + d.dx, d.y + d.dy, d.s / 2, 0, 6.2832);
      ctx.fill();
    }
    if (moving || act) { raf = requestAnimationFrame(function () { draw(); }); }
    else raf = null;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(function () { draw(); }); }

  img.onload = build;
  img.src = 'img/hero-subject.webp';
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  if (!reduce) {
    hero.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.active = true; kick();
    });
    hero.addEventListener('pointerleave', function () { mouse.active = false; kick(); });
  }
  // fade the fixed hero as the next section covers it
  ScrollTrigger.create({ trigger: '.hero-spacer', start: 'top top', end: 'bottom top', scrub: true,
    onUpdate: function (s) { hero.style.opacity = String(1 - s.progress * 0.35); },
    onLeave: function () { hero.style.visibility = 'hidden'; }, onEnterBack: function () { hero.style.visibility = 'visible'; } });

  /* ---------- per-letter title reveal ---------- */
  document.querySelectorAll('.reveal-title').forEach(function (el) {
    var text = el.textContent;
    el.setAttribute('aria-label', text);
    el.textContent = '';
    var wordWrap, letters = [];
    text.split(' ').forEach(function (word, wi, arr) {
      wordWrap = document.createElement('span');
      wordWrap.style.display = 'inline-block'; wordWrap.style.whiteSpace = 'nowrap'; wordWrap.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (c) {
        var o = document.createElement('span'); o.className = 'ch';
        var i = document.createElement('i'); i.textContent = c; o.appendChild(i); wordWrap.appendChild(o); letters.push(i);
      });
      el.appendChild(wordWrap);
      if (wi < arr.length - 1) { var sp = document.createElement('span'); sp.className = 'sp'; sp.setAttribute('aria-hidden', 'true'); sp.innerHTML = '&nbsp;'; el.appendChild(sp); }
    });
    if (reduce) return;
    gsap.set(letters, { yPercent: 115 });
    ScrollTrigger.create({ trigger: el, start: 'top 88%', onEnter: function () {
      gsap.to(letters, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.025 });
    }, onLeaveBack: function () { gsap.set(letters, { yPercent: 115 }); } });
  });

  /* ---------- tools tree ---------- */
  var tree = document.getElementById('toolsTree');
  if (tree && !reduce && window.innerWidth > 767) {
    var paths = tree.querySelectorAll('.tools-lines path'), dotsEl = tree.querySelectorAll('.tools-lines circle'), cards = tree.querySelectorAll('.tool-card');
    gsap.set(cards, { y: 24, scale: 0.96 });
    ScrollTrigger.create({ trigger: tree, start: 'top 80%', once: true, onEnter: function () {
      var t = gsap.timeline();
      t.from('.tools-pill', { opacity: 0, scale: 0.9, duration: 0.5, ease: 'power3.out' });
      paths.forEach(function (p, i) {
        t.to(p, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0.35 + i * 0.22);
        t.to(dotsEl[i], { opacity: 1, duration: 0.2 }, 0.9 + i * 0.22);
        t.to(cards[i], { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'power3.out' }, 0.85 + i * 0.22);
      });
    } });
  }

  /* ---------- marquee strip ---------- */
  var track = document.getElementById('stripTrack');
  if (track) {
    Array.prototype.slice.call(track.children).forEach(function (c) { var n = c.cloneNode(true); n.setAttribute('aria-hidden', 'true'); n.tabIndex = -1; track.appendChild(n); });
    var pos = 0, speed = 0.55, paused = false;
    track.addEventListener('pointerenter', function () { paused = true; });
    track.addEventListener('pointerleave', function () { paused = false; });
    if (!reduce) gsap.ticker.add(function () {
      if (paused) return;
      var half = track.scrollWidth / 2;
      pos -= speed; if (-pos >= half) pos += half;
      track.style.transform = 'translate3d(' + pos + 'px,0,0)';
    });
  }

  /* ---------- project cards ---------- */
  if (!reduce) document.querySelectorAll('.card').forEach(function (c) {
    gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' } });
  });

  /* ---------- contact form (opens email app, stores nothing) ---------- */
  var form = document.getElementById('contactForm'), note = document.getElementById('formNote');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = form.name.value.trim(), m = form.email.value.trim(), msg = form.message.value.trim();
    if (!n || !/^\S+@\S+\.\S+$/.test(m) || !msg) { note.textContent = 'Please add your name, a valid email and a message.'; return; }
    var body = msg + '\n\nFrom: ' + n + ' <' + m + '>';
    window.location.href = 'mailto:diluxlane@gmail.com?subject=' + encodeURIComponent('Portfolio enquiry from ' + n) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Opening your email app. If nothing opens, write to diluxlane@gmail.com.';
  });

  // smooth in-page anchors for fixed header
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (id.length < 2) return;
      var t = document.querySelector(id); if (!t) return;
      e.preventDefault();
      var y = id === '#hero' ? 0 : t.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
