// Dot bullets for the resolutions box. A textarea can't style its own lines,
// so an invisible copy of the text sits on top and draws a bullet beside each one.
(() => {
  const box = document.getElementById('goals');
  const layer = document.getElementById('bullets');
  const inner = layer.firstElementChild;

  function draw() {
    const caretLine = document.activeElement === box
      ? box.value.slice(0, box.selectionStart).split('\n').length - 1
      : -1;

    layer.style.width = `${box.clientWidth}px`;
    layer.style.height = `${box.clientHeight}px`;
    inner.replaceChildren(...box.value.split('\n').map((line, i) => {
      const row = document.createElement('div');
      row.className = line.trim() || i === caretLine ? 'line bullet' : 'line';
      row.textContent = line || '\u200b'; // keeps empty lines their full height
      return row;
    }));
    inner.style.transform = `translateY(${-box.scrollTop}px)`;
  }

  for (const type of ['input', 'focus', 'blur', 'scroll']) box.addEventListener(type, draw);
  document.addEventListener('selectionchange', draw); // caret moved
  new ResizeObserver(draw).observe(box); // box resized
  document.fonts.ready.then(draw);
})();
