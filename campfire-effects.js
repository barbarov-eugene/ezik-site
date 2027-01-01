/* Sparse embers above the existing fire, without repainting the scene. */
(() => {
  const scene = document.querySelector('.hero-scene');
  const canvas = document.querySelector('.campfire-particles');
  if (!scene || !canvas || !('MutationObserver' in window)) return;
  const media = window.matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const width = 320, height = 400, maxParticles = 76;
  let context, frame = 0, running = false, lastTime = null, emission = 0;
  let particles = [];
  const random = (min, max) => min + Math.random() * (max - min);

  function ember(age = 0) {
    return {x: random(106, 162), y: random(340, 357), age,
      life: random(2.5, 4.1), speed: random(90, 145), drift: random(-18, 23),
      phase: random(0, Math.PI * 2), radius: random(.85, 2.1)};
  }

  function draw(delta) {
    particles.forEach(p => { p.age += delta; });
    particles = particles.filter(p => p.age < p.life);
    emission += delta * 24;
    while (emission >= 1 && particles.length < maxParticles) {
      particles.push(ember());
      emission -= 1;
    }
    if (particles.length === maxParticles) emission = 0;
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'lighter';
    context.lineCap = 'round';
    for (const p of particles) {
      const progress = p.age / p.life;
      const x = p.x + p.drift * p.age + Math.sin(p.phase + p.age * 3) * 15 * progress;
      const y = p.y - p.speed * p.age + 5 * p.age * p.age;
      context.globalAlpha = Math.min(p.age / .12, 1) * (1 - progress) ** .75 * (.82 + .18 * Math.sin(p.phase + p.age * 8));
      context.strokeStyle = `rgb(255,${Math.round(220 - progress * 100)},65)`;
      context.shadowColor = '#ff8d32';
      context.shadowBlur = 9;
      context.lineWidth = p.radius;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x - p.drift * .02, y + 2.5 + p.radius * 2);
      context.stroke();
      context.fillStyle = "#fff0bb";
      context.beginPath();
      context.arc(x, y, p.radius * .65, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    context.shadowBlur = 0;
  }

  function tick(time) {
    frame = 0;
    if (!running) return;
    if (lastTime === null) lastTime = time;
    const elapsed = (time - lastTime) / 1000;
    if (elapsed >= 1 / 30) {
      draw(Math.min(elapsed, .06));
      lastTime = time;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    const quiet = scene.classList.contains('motion-quiet');
    const active = media.matches && !quiet && !document.hidden &&
      scene.classList.contains('atmosphere-running');
    if (active && !running) {
      if (!context) {
        context = canvas.getContext('2d', {alpha: true});
        if (!context) return;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      if (!particles.length) {
        particles = Array.from({length: 24}, () => ember(random(.1, 2.2)));
        draw(0);
      }
      running = true;
      lastTime = null;
      frame = requestAnimationFrame(tick);
    } else if (!active && running) {
      running = false;
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
    }
    if ((!media.matches || quiet) && context) {
      context.clearRect(0, 0, width, height);
      particles = [];
      emission = 0;
    }
  }

  new MutationObserver(sync).observe(scene, {attributes: true, attributeFilter: ['class']});
  media.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
