// Decorative, bounded Canvas animation. No network, dependencies, or input capture.
(() => {
  for (const host of document.querySelectorAll('.hero-art, .fox-art')) {
  const isFox = host.classList.contains('fox-art');
  const canvas = document.createElement('canvas');
  canvas.className = 'particle-field';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); continue; }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  let width = 0, height = 0, particles = [], frame = 0, last = 0;
  let visible = false, pointer = null, scrolling = false, scrollTimer;
  // Cache the glow once rather than running a blur for every particle every frame.
  const glow = document.createElement('canvas'); glow.width = glow.height = 32;
  const gc = glow.getContext('2d');
  if (!gc) { canvas.remove(); continue; }
  const gradient = gc.createRadialGradient(16,16,0,16,16,16);
  gradient.addColorStop(0,'rgba(225,235,255,1)');
  gradient.addColorStop(.2,'rgba(195,205,255,.8)');
  gradient.addColorStop(1,'rgba(170,170,255,0)');
  gc.fillStyle=gradient;gc.fillRect(0,0,32,32);
  const random = (min, max) => min + Math.random() * (max - min);
  function resize() {
    const rect = host.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const scale = 1;
    canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const count = width < 450 ? 24 : 44;
    particles = Array.from({length: count}, () => ({
      x: random(0, width), y: random(0, height), r: random(.9, 2.4),
      vx: random(-5, 5), vy: random(-12, -3), phase: random(0, Math.PI * 2)
    }));
    draw(0, 0);
  }
  function draw(dt, time) {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (pointer && dt) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, distance = Math.hypot(dx, dy);
        if (distance > 0 && distance < 110) {
          const force = (1 - distance / 110) * 28 * dt;
          p.x += dx / distance * force; p.y += dy / distance * force;
        }
      }
      if (p.y < -8) p.y = height + 8;
      if (p.x < -8) p.x = width + 8;
      if (p.x > width + 8) p.x = -8;
    }
    // A sparse constellation around the portrait, leaving its center unobscured.
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      for (let j = i + 1; j < Math.min(particles.length, i + 7); j++) {
        const q = particles[j], distance = Math.hypot(p.x - q.x, p.y - q.y);
        if (distance < 75) {
          ctx.strokeStyle = `rgba(174,187,255,${.17 * (1 - distance / 75)})`;
          ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      const center = p.x > width * .32 && p.x < width * .68 && p.y > height * .2 && p.y < height * .75;
      const alpha = (center && !isFox ? .22 : .8) + Math.sin(time * .001 + p.phase) * .12;
      ctx.globalAlpha = alpha;
      const size = p.r * 7;
      ctx.drawImage(glow, p.x-size/2, p.y-size/2, size, size);
      ctx.globalAlpha = 1;
    }
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || reduced.matches || scrolling) return;
    if (!last || now - last >= 40) {
      const dt = last ? Math.min((now - last) / 1000, .06) : 0;
      draw(dt, now); last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    if (reduced.matches) { pointer = null; draw(0, 0); }
    else if (visible && !document.hidden && !scrolling) frame = requestAnimationFrame(tick);
  }
  host.addEventListener('pointermove', event => {
    if (!finePointer.matches || reduced.matches) return;
    const rect = host.getBoundingClientRect();
    pointer = {x: event.clientX - rect.left, y: event.clientY - rect.top};
  }, {passive: true});
  host.addEventListener('pointerleave', () => { pointer = null; });
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(host);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('scroll', () => {
    scrolling = true; cancelAnimationFrame(frame); frame=0; clearTimeout(scrollTimer);
    scrollTimer=setTimeout(() => {scrolling=false;sync();},180);
  }, {passive:true});
  window.addEventListener('pagehide', () => { cancelAnimationFrame(frame); });
  window.addEventListener('pageshow', sync);
  }
})();
