// Animated pixel background: twinkles, the theme's drifting sprites and its
// scenery. Drawn small, then scaled up by CSS so the pixels stay chunky.
(() => {
  const PIXEL = 2; // screen pixels per canvas pixel
  const SPRITE = 2; // canvas pixels per sprite pixel, so the art is readable
  const canvas = document.getElementById('background');
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let theme = null;
  let twinkles = [];
  let drifters = [];
  let walkers = []; // things on the ground
  let last = 0;

  const random = (max) => Math.random() * max;
  const pick = (items) => items[Math.floor(random(items.length))];
  const dot = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };

  const makeTwinkle = () => ({
    x: Math.floor(random(canvas.width)),
    y: random(canvas.height),
    speed: 6 + random(18),
    size: Math.floor(random(3)),
    color: pick(['#ffffff', theme.colors.a, theme.colors.b, theme.colors.l, theme.colors.s]),
    phase: random(Math.PI * 2),
  });

  function makeDrifter() {
    const { image, motion } = pick(theme.sprites);
    const speed = 8 + random(16); // canvas pixels per second
    const direction = Math.random() < 0.5 ? -1 : 1;
    return {
      image,
      x: random(canvas.width),
      y: random(canvas.height),
      vx: motion === 'swim' ? speed * direction : 0,
      vy: motion === 'fall' ? speed : motion === 'rise' ? -speed : 0,
      phase: random(Math.PI * 2),
    };
  }

  // Spread each kind of ground item evenly across the width.
  const makeWalkers = () => theme.ground.flatMap(({ frames, count, speed, at }, kind) =>
    Array.from({ length: count }, (_, i) => ({
      frames,
      x: (at ? at[i] : (i + 0.3 + kind * 0.23) / count) * canvas.width,
      vx: speed * (i % 2 ? -1 : 1),
    })));

  // Keep what is already moving; only add or trim to suit the screen size.
  function fill(items, area, make) {
    const count = Math.floor((canvas.width * canvas.height) / area);
    const kept = items.slice(0, count);
    while (kept.length < count) kept.push(make());
    return kept;
  }

  function resize() {
    canvas.width = Math.ceil(window.innerWidth / PIXEL);
    canvas.height = Math.ceil(window.innerHeight / PIXEL);
    ctx.imageSmoothingEnabled = false; // resizing the canvas resets this
    if (!theme) return;
    twinkles = fill(twinkles, 4000, makeTwinkle);
    drifters = fill(drifters, theme.spacing, makeDrifter);
    walkers = makeWalkers();
    draw(0);
  }

  // Half the width of a circle of radius r, at height y from its center.
  const halfWidth = (r, y) => Math.round(Math.sqrt(r * r - y * y));

  // A shaded metal planet, optionally ringed.
  function planet(cx, cy, r, ringed) {
    const shades = ['#ffffff', '#e6e9ef', '#c9ced8', '#9aa0ab', '#6b7280', '#4a4f59'];
    for (let y = -r; y <= r; y += 2) {
      const half = halfWidth(r, y);
      dot(cx - half, cy + y, half * 2, 2, shades[Math.min(5, Math.floor(((y + r) / (2 * r)) * 6))]);
    }
    dot(cx - r / 2, cy - r / 2, 3, 3, '#ffffff'); // shine
    if (!ringed) return;
    for (let x = -r * 1.7; x <= r * 1.7; x += 1) {
      const dip = Math.sqrt(1 - (x / (r * 1.7)) ** 2) * r * 0.35;
      dot(cx + x, cy + dip - x * 0.12, 2, 2, '#e6e9ef');
    }
  }

  const scenes = {
    planets() {
      // Sunk partly below the bottom edge: [position across, height, radius, ringed].
      const planets = [
        [0.07, 20, 38, true], [0.15, 8, 18, false], [0.21, 48, 9, false], [0.29, 6, 30, false], [0.39, 30, 12, true],
        [0.48, 2, 44, false], [0.58, 42, 8, false], [0.66, 12, 24, true], [0.74, 52, 11, false], [0.81, 22, 17, false],
        [0.92, 4, 52, true], [0.99, 58, 10, false],
      ];
      for (const [at, lift, r, ringed] of planets) {
        planet(Math.round(at * canvas.width), canvas.height - lift, r, ringed);
      }
    },
    bay() {
      const floor = canvas.height - 6;
      const deck = floor - 26;
      const red = theme.colors.a;
      dot(0, deck + 8, canvas.width, floor - deck - 8, '#1d4258'); // water
      // Bridge towers with cables sagging between them.
      const span = 180;
      for (let x = 0; x < canvas.width; x += 3) {
        const along = ((((x - 40) % span) + span) % span) / span; // 0 at a tower
        const sag = Math.round((1 - (2 * along - 1) ** 2) * 52); // lowest mid-span
        const cable = deck - 62 + sag;
        dot(x, cable, 2, 2, red);
        if (x % 12 === 0) dot(x, cable, 1, deck - cable, theme.colors.d); // hanger
      }
      for (let x = 40; x < canvas.width; x += span) {
        dot(x - 4, deck - 64, 3, floor - deck + 64, red);
        dot(x + 3, deck - 64, 3, floor - deck + 64, red);
        for (const y of [deck - 58, deck - 40, deck - 20]) dot(x - 4, y, 10, 3, red);
      }
      dot(0, deck, canvas.width, 4, red);
      dot(0, floor, canvas.width, 6, '#4a4a55'); // street
    },
    dusk() {
      // A striped setting sun behind two ranges of hills.
      const cx = Math.round(canvas.width * 0.13);
      const r = 44;
      for (let y = -r; y <= 0; y += 2) {
        if (y > -22 && (y + 22) % 7 < 2) continue; // gaps near the horizon
        const half = halfWidth(r, y);
        dot(cx - half, canvas.height - 24 + y, half * 2, 2, y < -26 ? theme.colors.s : theme.colors.a);
      }
      for (const [color, height, wave] of [[theme.colors.d, 26, 41], [theme.colors.k, 14, 23]]) {
        for (let x = 0; x < canvas.width; x += 2) {
          const top = height + Math.round(Math.sin(x / wave) * 7 + Math.sin(x / (wave * 2.7)) * 5);
          dot(x, canvas.height - top, 2, top, color);
        }
      }
    },
    seaweed(time) {
      for (let x = 6; x < canvas.width; x += 23) {
        const height = 24 + (x * 7) % 40;
        for (let i = 0; i < height; i += 2) {
          const sway = Math.sin(time / 900 + x + i / 9) * 3;
          dot(x + sway, canvas.height - i, 3, 2, theme.colors.d);
        }
      }
      // Coral: branching stems with a round brain coral between them.
      const coral = ['#ff7a8a', '#ff9f5a', '#c77dff'];
      for (let x = 20, i = 0; x < canvas.width; x += 44, i++) {
        const color = coral[i % 3];
        const height = 18 + (i * 13) % 22;
        dot(x, canvas.height - height, 4, height, color);
        for (let y = 6, side = 1; y < height - 4; y += 7, side = -side) {
          dot(side > 0 ? x + 4 : x - 7, canvas.height - y, 7, 3, color);
          dot(side > 0 ? x + 8 : x - 7, canvas.height - y - 9, 3, 9, color);
        }
        for (let row = 0; row < 9; row += 2) {
          const half = halfWidth(9, 8 - row);
          dot(x + 22 - half, canvas.height - 9 + row, half * 2, 2, coral[(i + 1) % 3]);
        }
      }
    },
    treeline() {
      // Rows of triangles with trunks, taller and shorter by turns.
      for (let x = 0, i = 0; x < canvas.width + 20; x += 17, i++) {
        const height = 30 + (i * 37) % 34;
        for (let row = 0; row < height; row += 2) {
          const half = Math.round(((row % 16) + row / 3) / 3) + 1;
          dot(x - half, canvas.height - height + row - 6, half * 2 + 1, 2, theme.colors.d);
        }
        dot(x - 1, canvas.height - 6, 3, 6, theme.colors.n);
      }
    },
    mesas() {
      // Flat-topped cliffs in bands of rock, far ones first.
      const bands = [theme.colors.b, theme.colors.d, theme.colors.n];
      for (let x = 0, i = 0; x < canvas.width; x += 47, i++) {
        const height = 28 + (i * 41) % 52;
        for (let row = 0; row < height; row += 2) {
          const inset = Math.max(0, 12 - Math.floor(row / 3));
          dot(x + inset, canvas.height - height + row, 56 - inset * 2, 2, bands[Math.floor((height - row) / 8) % 3]);
        }
      }
      dot(0, canvas.height - 6, canvas.width, 6, '#c98a55'); // sand
    },
  };

  // Draw a sprite centered on x, y, mirrored if it is heading left.
  function drawSprite(image, x, y, mirrored) {
    const width = image.width * SPRITE;
    const height = image.height * SPRITE;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (mirrored) ctx.scale(-1, 1);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of twinkles) {
      // The arms grow and shrink over time.
      const arm = Math.round(s.size * (0.5 + 0.5 * Math.sin(time / 300 + s.phase)));
      dot(s.x - arm, s.y, arm * 2 + 1, 1, s.color);
      dot(s.x, s.y - arm, 1, arm * 2 + 1, s.color);
    }
    scenes[theme.scene]?.(time);
    for (const d of drifters) {
      const sway = Math.sin(time / 700 + d.phase) * 3;
      // Sway across the direction of travel.
      drawSprite(d.image, d.x + (d.vy ? sway : 0), d.y + (d.vx ? sway : 0), d.vx < 0);
    }
    for (const w of walkers) {
      const image = w.frames[Math.floor(time / 300) % w.frames.length];
      const y = canvas.height - (image.height * SPRITE) / 2 - 3; // feet on the ground
      drawSprite(image, w.x, y, w.vx < 0);
    }
  }

  // Move something, sending it back in from the other side once it leaves.
  function move(item, vx, vy, seconds) {
    const margin = 28; // enough for the largest sprite to leave the screen
    const wrap = (value, size) => (value > size + margin ? -margin : value < -margin ? size + margin : value);
    item.x = wrap(item.x + vx * seconds, canvas.width);
    if (vy) item.y = wrap(item.y + vy * seconds, canvas.height);
  }

  function tick(time) {
    const seconds = Math.min((time - last) / 1000, 0.1);
    last = time;
    if (theme && !still.matches) {
      for (const s of twinkles) move(s, 0, s.speed, seconds);
      for (const d of drifters) move(d, d.vx, d.vy, seconds);
      for (const w of walkers) move(w, w.vx, 0, seconds);
      draw(time);
    }
    requestAnimationFrame(tick);
  }

  document.addEventListener('themechange', (event) => {
    theme = event.detail;
    twinkles = [];
    drifters = [];
    resize();
  });
  window.addEventListener('resize', resize);
  requestAnimationFrame(tick);
})();
