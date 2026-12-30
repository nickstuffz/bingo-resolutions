// Theme picker and each theme's pixel art. The colors live in style.css.
(() => {
  const KEY = 'resolution-bingo-theme';

  // Pixel art: one character per pixel. '.' is see-through, letters are theme
  // colors (see colorsOf below).
  const bridge = ['..a.....a..', '..a.....a..', '.aaa...aaa.', '.aaa...aaa.', 'a.a.a.a.a.a', '..a..a..a..', 'aaaaaaaaaaa', '..a.....a..', 'llalllllall', 'lllllllllll'];
  const gull = ['ww.......ww', '..ww...ww..', '....wwwss..', '.....w.....'];
  const fog = ['....bbbb.....', '..bbbbbbbb...', '.bbbbbbbbbbb.', 'bbbbbbbbbbbbb'];
  const cableCar = ['...dddddddddd...', '.dddddddddddddd.', '.assassassassaa.', '.assassassassaa.', '.aaaaaaaaaaaaaa.', '.wwwwwwwwwwwwww.', '.aaaaaaaaaaaaaa.', 'dddddddddddddddd', '..ll........ll..'];
  const sunIcon = ['....sss....', '..sssssss..', '.sssssssss.', 'sssssssssss', '...........', 'aaaaaaaaaaa', '...........', '.bbbbbbbbb.', '...........', '...bbbbb...'];
  const cloud = ['......aaaa.......', '....aaaaaaaa.aa..', '..aaaaaaaaaaaaaa.', '.aaaaaaaaaaaaaaaa', '..bbbbbbbbbbbbb..'];
  const bird = ['kk.....kk', '..kk.kk..', '....k....'];

  const fish = ['a....aaaa...', 'aa..aaaaaa..', 'aaaaaaaaawa.', 'aaaaaaaaakaa', 'aaaaaaaaaaaa', 'aa..aaaaaa..', 'a....aaaa...'];
  const angelfish = ['...ss......', '...sss.....', '....sss....', '....wsws...', 's..swswss..', 'sswswswsks.', 'sswswswssss', 's..swswss..', '....wsws...', '....sss....', '...sss.....', '...ss......'];
  const puffer = ['....l.l.l....', '...lllllll...', '..lllllllll..', 'l.llllllwkll.', 'llllllllwwll.', '.lllllllllll.', 'l.wwwwwwwwll.', '..wwwwwwwww..', '...wwwwwww...', '....l.l.l....'];
  const jellyfish = ['...bbbbb...', '.bbwwbbbbb.', 'bbwbbbbbbbb', 'bbbbbbbbbbb', 'bbbbbbbbbbb', '.b.b.b.b.b.', '.b..b.b..b.', '..b.b..b.b.', '.b..b.b..b.', '.b.b...b...'];
  const bubble = ['.lll.', 'lw..l', 'l...l', 'l...l', '.lll.'];
  const pine = ['.....d.....', '....ddd....', '...ddddd...', '..ddddddd..', '....ddd....', '...ddddd...', '..ddddddd..', '.ddddddddd.', '...ddddd...', '.ddddddddd.', 'ddddddddddd', '....nnn....', '....nnn....'];
  const leaf = ['....aaa', '..aaaaa', '.aaawaa', '.aawaaa', 'aawaaa.', 'awaaa..', 'n......'];
  const glint = ['....b....', '....b....', '....a....', '...awa...', 'bbawwwabb', '...awa...', '....a....', '....b....', '....b....'];
  const orb = ['..aaaa..', '.awwaaa.', 'awwaaaab', 'aaaaaabb', 'bbbbbbbb', 'dddbbbbd', '.aaaaaa.', '..bbbb..'];
  const mesa = ['........sss', '........sss', '..aaaaa....', '..bbbbb....', '..aaaaa....', '.bbbbbbb...', '.ddddddd.a.', 'bbbbbbbbbbb', 'ddddddddddd'];
  const hawk = ['nn.........nn', '.nnn.....nnn.', '..nnnn.nnnn..', '....nnnnn....', '.....nwnss...', '......n......'];
  const tumbleweed = ['...nnn...', '.nn.n.nn.', '.n.n.n.n.', 'nn..n..nn', 'n.nnnnn.n', 'nn..n..nn', '.n.n.n.n.', '.nn.n.nn.', '...nnn...'];
  const cactus = ['.....gg.....', '....gggg....', '....gygg....', 'gg..gggg....', 'gg..gygg..gg', 'gg..gggg..gg', 'gggggygg..gg', '.ggggggg..gg', '....gygggggg', '....ggggggg.', '....gygg....', '....gggg....', '....gygg....', '....gggg....'];
  // Two frames, so the snake slithers as it goes.
  const snake = [
    ['....................yyy.', '...................yykyy', '....yyy.......yyy..yyyrr', '..yyydyyy...yyydyyyyy...', '.yy.....yyyyy.....yy....', 'y.........y.............'],
    ['....................yyy.', '...................yykyy', '.........yyy.......yyyrr', '..y....yyydyyy...yyyy...', '.yyyyyyy.....yyyyy......', 'y..yy..........y........'],
  ];
  const recolor = (art, from, to) => art.map((row) => row.replaceAll(from, to));

  // Block letters for the free square.
  const LETTERS = {
    F: ['######', '######', '##....', '##....', '#####.', '#####.', '##....', '##....', '##....'],
    R: ['#####.', '######', '##..##', '##..##', '#####.', '####..', '##.##.', '##..##', '##..##'],
    E: ['######', '######', '##....', '##....', '#####.', '#####.', '##....', '######', '######'],
  };

  // label: the theme button's name. icon: its picture.
  // free: the free square's background (a color letter or hex) and, optionally,
  //   faces: the letter color for each row (white if left out).
  // scene: which scenery background.js draws.
  // sprites: [art, motion] pairs that drift by. motion: 'fall', 'rise' or 'swim'.
  // spacing (optional): background area per sprite; higher means fewer.
  // ground (optional): [frames, how many, speed, positions] along the bottom.
  //   Positions are fractions of the width; left out, the items are spread evenly.
  const THEMES = {
    sf: {
      label: 'San Francisco', icon: bridge, free: { background: '#1f4a66' }, scene: 'bay', spacing: 30000,
      sprites: [[gull, 'swim'], [fog, 'swim']],
      ground: [[[cableCar], 2, 10]],
    },
    ocean: {
      label: 'Fish', icon: fish, free: { background: 'd' }, scene: 'seaweed',
      sprites: [[fish, 'swim'], [recolor(fish, 'a', 's'), 'swim'], [recolor(fish, 'a', 'b'), 'swim'], [angelfish, 'swim'], [puffer, 'swim'], [jellyfish, 'rise'], [bubble, 'rise'], [bubble, 'rise']],
    },
    forest: {
      label: 'Trees', icon: pine, free: { background: 'd' }, scene: 'treeline',
      sprites: [[leaf, 'fall'], [recolor(leaf, 'a', 's'), 'fall'], [recolor(leaf, 'a', 'l'), 'fall']],
    },
    chrome: {
      label: 'Chrome', icon: glint,
      // Letters shaded like a mirror: bright sky over a dark horizon.
      free: { background: 'k', faces: ['#ffffff', '#ffffff', '#e6e9ef', '#c9ced8', '#6b7280', '#8b919c', '#c9ced8', '#e6e9ef', '#ffffff'] },
      scene: 'planets', spacing: 45000, // few and far between
      sprites: [[glint, 'fall'], [orb, 'fall']],
    },
    canyon: {
      label: 'Canyon', icon: mesa, free: { background: 'a' }, scene: 'mesas', spacing: 80000,
      sprites: [[hawk, 'swim']],
      ground: [[[cactus], 5, 0], [snake, 2, 7], [[tumbleweed], 2, 18]],
    },
    sunset: {
      label: 'Sunset', icon: sunIcon, free: { background: 'a' }, scene: 'dusk', spacing: 26000,
      sprites: [[cloud, 'swim'], [recolor(cloud, 'a', 'l'), 'swim'], [bird, 'swim']],
    },
  };

  function colorsOf(element) {
    const style = getComputedStyle(element);
    const get = (name) => style.getPropertyValue(`--${name}`).trim();
    return {
      a: get('accent'), b: get('border'), d: get('shadow'), l: get('label'), s: get('spark'), k: get('ink'),
      w: '#ffffff', n: '#8a5a33', g: '#5f9e4a', y: '#d9c45a', r: '#e5484d',
    };
  }

  // Call draw for every visible character of some pixel art.
  function eachPixel(art, draw) {
    art.forEach((row, y) => [...row].forEach((char, x) => {
      if (char !== '.') draw(char, x, y);
    }));
  }

  // Render pixel art to a small canvas, one canvas pixel per character.
  function paint(art, colors) {
    const canvas = document.createElement('canvas');
    canvas.width = art[0].length;
    canvas.height = art.length;
    const ctx = canvas.getContext('2d');
    eachPixel(art, (char, x, y) => {
      ctx.fillStyle = colors[char];
      ctx.fillRect(x, y, 1, 1);
    });
    return canvas;
  }

  // "FREE" centered on a flat background.
  function paintFreeSquare({ free }, colors) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 40;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = colors[free.background] ?? free.background;
    ctx.fillRect(0, 0, 40, 40);

    const letters = (dx, dy, color) => [...'FREE'].forEach((letter, i) => {
      eachPixel(LETTERS[letter], (char, x, y) => {
        ctx.fillStyle = Array.isArray(color) ? color[y] : color;
        ctx.fillRect(7 + i * 7 + x + dx, 15 + y + dy, 1, 1);
      });
    });
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) letters(dx, dy, colors.k); // outline
    }
    letters(0, 0, free.faces ?? colors.w);
    return canvas.toDataURL();
  }

  function apply(name) {
    const root = document.documentElement;
    root.dataset.theme = name;
    const theme = THEMES[name];
    const colors = colorsOf(root);
    root.style.setProperty('--free', `url(${paintFreeSquare(theme, colors)})`);
    for (const button of $themes.children) button.setAttribute('aria-pressed', button.dataset.theme === name);
    // background.js redraws with the new art.
    document.dispatchEvent(new CustomEvent('themechange', {
      detail: {
        colors,
        scene: theme.scene,
        spacing: theme.spacing ?? 14000,
        sprites: theme.sprites.map(([art, motion]) => ({ image: paint(art, colors), motion })),
        ground: (theme.ground ?? []).map(([frames, count, speed, at]) => ({ frames: frames.map((art) => paint(art, colors)), count, speed, at })),
      },
    }));
  }

  const $themes = document.getElementById('themes');
  for (const [name, theme] of Object.entries(THEMES)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.theme = name; // gives the button this theme's colors
    button.title = theme.label;
    button.setAttribute('aria-label', `${theme.label} theme`);
    button.innerHTML = '<svg><use href="#pixel-circle"/></svg>';
    $themes.append(button);

    button.append(paint(theme.icon, colorsOf(button)));

    button.addEventListener('click', () => {
      apply(name);
      storage.set(KEY, name);
    });
  }

  const saved = storage.get(KEY);
  apply(Object.hasOwn(THEMES, saved) ? saved : 'sf');
})();
