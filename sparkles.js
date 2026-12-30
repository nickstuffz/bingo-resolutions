// Falling pixel sparkles. Drawn small, then scaled up by CSS so the pixels stay chunky.
(() => {
  const PIXEL = 2; // screen pixels per sparkle pixel
  const COLORS = ['#ffffff', '#ff9ecf', '#b9a3ff', '#9ee7ff', '#ffe58a'];
  const canvas = document.getElementById('sparkles');
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let sparkles = [];
  let last = 0;

  const random = (max) => Math.random() * max;

  const make = (y) => ({
    x: Math.floor(random(canvas.width)),
    y,
    speed: 12 + random(36), // sparkle pixels per second
    size: Math.floor(random(3)), // 0 = dot, 1 = small plus, 2 = big plus
    color: COLORS[Math.floor(random(COLORS.length))],
    phase: random(Math.PI * 2),
  });

  function resize() {
    canvas.width = Math.ceil(window.innerWidth / PIXEL);
    canvas.height = Math.ceil(window.innerHeight / PIXEL);
    const count = Math.floor((canvas.width * canvas.height) / 2800);
    // Keep the sparkles already falling; only add or trim to suit the new size.
    sparkles = sparkles.slice(0, count);
    while (sparkles.length < count) sparkles.push(make(random(canvas.height)));
    draw(0);
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of sparkles) {
      const y = Math.floor(s.y);
      // Twinkle: the arms grow and shrink over time.
      const arm = Math.round(s.size * (0.5 + 0.5 * Math.sin(time / 300 + s.phase)));
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - arm, y, arm * 2 + 1, 1);
      ctx.fillRect(s.x, y - arm, 1, arm * 2 + 1);
    }
  }

  function tick(time) {
    const seconds = Math.min((time - last) / 1000, 0.1);
    last = time;
    if (!still.matches) {
      sparkles.forEach((s, i) => {
        s.y += s.speed * seconds;
        if (s.y > canvas.height + 2) sparkles[i] = make(-2);
      });
      draw(time);
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(tick);
})();
