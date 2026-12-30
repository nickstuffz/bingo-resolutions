// Card building, saving and the edit/locked states of the page.
const KEY = 'resolution-bingo'; // localStorage key
const SIZES = [3, 5]; // grid sizes on offer
const DEFAULT_SIZE = 5;

const $ = (id) => document.getElementById(id);
const toLines = (value) => value.split('\n').map((line) => line.trim()).filter(Boolean);

// ---- Saved state ----

function loadState() {
  const empty = { name: '', goals: '', size: DEFAULT_SIZE, squares: [] };
  try {
    const saved = JSON.parse(storage.get(KEY));
    if (saved && Array.isArray(saved.squares)) {
      const size = SIZES.includes(saved.size) ? saved.size : DEFAULT_SIZE;
      // A card that doesn't fill its grid is dropped.
      return { ...empty, ...saved, size, squares: saved.squares.length === size * size ? saved.squares : [] };
    }
  } catch { /* unreadable: start over */ }
  return empty;
}

let state = loadState();
let editing = false;
let size = state.size; // the picked grid size; the card keeps its own until remade

const slots = () => size * size - 1; // every square but the free one

// ---- Card ----

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function makeSquares(goals) {
  const blanks = Array(slots() - goals.length).fill('');
  const squares = shuffle([...goals, ...blanks]).map((text) => ({ text }));
  squares.splice(slots() / 2, 0, { text: 'FREE', free: true }); // center square
  return squares;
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
  $('card-name').textContent = `${state.name}'s 2027 Bingo`;
  $('card-name').hidden = !state.name;
  $('card').style.setProperty('--size', state.size);
  $('card').replaceChildren(...state.squares.map((square) => {
    const cell = document.createElement('div');
    cell.className = square.free ? 'square free' : 'square';
    const text = document.createElement('span');
    text.textContent = square.text;
    cell.append(text);
    return cell;
  }));
  updateStatus();
  fitText(); // after updateStatus: the card must be visible
}

// ---- Resolutions box ----

function updateCount() {
  const n = toLines($('goals').value).length;
  const max = slots();
  $('max').textContent = max;
  $('count').textContent = n > max
    ? `${n} of ${max}. Remove ${n - max}.`
    : `${n} of ${max}. Empty squares are left blank.`;
  $('make').disabled = n > max;
}

// ---- Grid size ----

function setSize(value) {
  size = value;
  for (const button of $('sizes').children) button.setAttribute('aria-pressed', Number(button.dataset.size) === size);
  updateCount();
}

// Also tells the other input listeners (count, bullets) about the new text.
function setGoals(value) {
  $('goals').value = value;
  $('goals').dispatchEvent(new Event('input'));
}

function removeEmptyLines() {
  const box = $('goals');
  const cleaned = toLines(box.value).join('\n');
  if (cleaned === box.value) return;

  // Find where the cursor lands in the cleaned text.
  const before = box.value.slice(0, box.selectionStart);
  const kept = toLines(before).join('\n');
  const caret = kept.length + (kept && /\n\s*$/.test(before) ? 1 : 0);

  setGoals(cleaned);
  if (document.activeElement === box) box.setSelectionRange(caret, caret);
}

// Put the saved name and list back in the form and show the saved card.
function showSaved() {
  editing = false;
  $('name').value = state.name;
  setSize(state.size);
  setGoals(toLines(state.goals).join('\n'));
  render();
}

// ---- Events ----

$('goals').addEventListener('input', updateCount);

// A made card can't change size, so picking another one reopens the form.
// The card is only replaced on Make; Cancel goes back to it.
$('sizes').addEventListener('click', (event) => {
  const picked = Number(event.target.dataset.size);
  if (!picked || picked === size) return;
  setSize(picked);
  if (state.squares.length) {
    editing = true;
    updateStatus();
  }
});

// No empty lines: block Enter where it would leave one behind, and tidy up
// after pasting or leaving the box.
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

// The Make button is disabled when there are too many lines, which blocks submit.
$('form').addEventListener('submit', (event) => {
  event.preventDefault();
  const goals = toLines($('goals').value);
  state = { name: $('name').value.trim(), goals: goals.join('\n'), size, squares: makeSquares(goals) };
  storage.set(KEY, JSON.stringify(state));
  editing = false;
  render();
});
$('edit').addEventListener('click', () => {
  editing = true;
  updateStatus();
  $('goals').focus();
});
$('cancel').addEventListener('click', showSaved);
$('print').addEventListener('click', () => window.print());

window.addEventListener('resize', fitText);
document.fonts.addEventListener('loadingdone', fitText); // web fonts change text size

showSaved();
