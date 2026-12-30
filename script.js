const KEY = 'resolution-bingo';
const SLOTS = 24; // 5x5 grid minus the free space

const $ = (id) => document.getElementById(id);
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    // Cards saved with a different grid size are dropped.
    if (saved && Array.isArray(saved.squares)) {
      return { ...saved, squares: saved.squares.length === SLOTS + 1 ? saved.squares : [] };
    }
  } catch { /* unreadable: start over */ }
  return { name: '', goals: '', squares: [] };
}
let state = loadState();

const goalList = () => $('goals').value.split('\n').map((g) => g.trim()).filter(Boolean);

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function updateCount() {
  const n = goalList().length;
  $('count').textContent = n > SLOTS
    ? `${n} of ${SLOTS}. Remove ${n - SLOTS}.`
    : `${n} of ${SLOTS}. Empty squares are left blank.`;
  $('make').disabled = n > SLOTS;
}

let editing = false;

// Once a card exists, show either the card (form covered) or the form (card hidden).
function updateStatus() {
  const hasCard = state.squares.length > 0;
  const locked = hasCard && !editing;
  $('lock').hidden = !locked;
  $('form').inert = locked;
  $('result').hidden = !locked;
  $('cancel').hidden = !(hasCard && editing);
}

function render() {
  $('result').hidden = state.squares.length === 0; // must be visible for fitText
  const heading = state.name ? `${state.name}'s 2027 Bingo` : '';
  $('card-name').textContent = heading;
  $('card-name').hidden = !state.name;
  $('print-name').textContent = heading;
  $('print-name').hidden = !state.name;
  $('card').replaceChildren(...state.squares.map((square) => {
    const cell = document.createElement('div');
    cell.className = square.free ? 'square free' : 'square';
    const text = document.createElement('span');
    text.textContent = square.text;
    cell.append(text);
    return cell;
  }));
  fitText();
  updateStatus();
}

// Shrink any square's text until it fits. Sizes are stored relative to the
// square (cqi), so they still fit when the card is printed at another width.
function fitText() {
  if ($('result').hidden) return; // hidden squares can't be measured
  for (const cell of $('card').children) {
    const text = cell.firstElementChild;
    text.style.fontSize = ''; // start again from the normal size
    const style = getComputedStyle(cell);
    const width = cell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const height = cell.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    let size = parseFloat(getComputedStyle(text).fontSize);
    while (text.offsetHeight > height && size > 3) {
      size -= 0.5;
      text.style.fontSize = `${size}px`;
    }
    text.style.fontSize = `${(size / width) * 100}cqi`;
  }
}

$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const picked = goalList();
  if (picked.length > SLOTS) return;
  while (picked.length < SLOTS) picked.push('');
  const squares = shuffle(picked).map((text) => ({ text }));
  squares.splice(SLOTS / 2, 0, { text: 'FREE', free: true }); // center square
  state = { name: $('name').value.trim(), goals: $('goals').value, squares };
  localStorage.setItem(KEY, JSON.stringify(state));
  editing = false;
  render();
});

// No empty lines: block Enter where it would leave one behind, and tidy up
// after pasting or leaving the box.
const cleanLines = (value) => value.split('\n').map((g) => g.trim()).filter(Boolean).join('\n');

function removeEmptyLines() {
  const box = $('goals');
  const cleaned = cleanLines(box.value);
  if (cleaned === box.value) return;

  // Find where the cursor lands in the cleaned text.
  const before = box.value.slice(0, box.selectionStart);
  const kept = cleanLines(before);
  const caret = kept.length + (kept && /\n\s*$/.test(before) ? 1 : 0);

  box.value = cleaned;
  if (document.activeElement === box) box.setSelectionRange(caret, caret);
  box.dispatchEvent(new Event('input')); // refresh the count and bullets
}

$('goals').addEventListener('beforeinput', (event) => {
  if (event.inputType !== 'insertLineBreak' && event.inputType !== 'insertParagraph') return;
  const { value, selectionStart } = event.target;
  const lineSoFar = value.slice(0, selectionStart).split('\n').pop();
  if (!lineSoFar.trim()) event.preventDefault();
});
$('goals').addEventListener('input', (event) => {
  if (event.inputType === 'insertFromPaste' || event.inputType === 'insertFromDrop') removeEmptyLines();
});
$('goals').addEventListener('blur', () => {
  // Switching tabs or apps also fires blur; leave the line being typed alone then.
  if (document.activeElement !== $('goals')) removeEmptyLines();
});
$('goals').addEventListener('input', updateCount);
$('edit').addEventListener('click', () => {
  editing = true;
  updateStatus();
  $('goals').focus();
});
// Leave edit mode without touching the saved card.
$('cancel').addEventListener('click', () => {
  $('name').value = state.name;
  $('goals').value = state.goals;
  removeEmptyLines();
  $('goals').dispatchEvent(new Event('input'));
  editing = false;
  render();
});
$('print').addEventListener('click', () => window.print());
window.addEventListener('resize', fitText);
document.fonts.ready.then(fitText); // the pixel font changes text size once loaded
document.fonts.addEventListener('loadingdone', fitText); // fonts that arrive later

$('name').value = state.name;
$('goals').value = state.goals;
removeEmptyLines();
updateCount();
render();
