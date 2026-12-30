// Theme picker. The colors themselves live in style.css.
(() => {
  const KEY = 'resolution-bingo-theme';
  const swatches = [...document.querySelectorAll('.swatch')];

  function apply(theme) {
    document.documentElement.dataset.theme = theme;
    for (const swatch of swatches) swatch.setAttribute('aria-pressed', swatch.dataset.theme === theme);
    document.dispatchEvent(new Event('themechange')); // the sparkles repaint
  }

  for (const swatch of swatches) {
    swatch.addEventListener('click', () => {
      localStorage.setItem(KEY, swatch.dataset.theme);
      apply(swatch.dataset.theme);
    });
  }

  const saved = localStorage.getItem(KEY);
  apply(swatches.some((s) => s.dataset.theme === saved) ? saved : 'candy');
})();
