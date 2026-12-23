import { weave, tiletPicture, lettersOf } from './tilet.js';

const MY_NAME = 'Liyu Desta';
const $ = (q) => document.querySelector(q);
const hero = $('#heroBand'), input = $('#yourName'), reads = $('#reads'), save = $('#save');
const phone = () => innerWidth < 640;
let name = MY_NAME, palette = 'green';

const COLOURS = ['green', 'red', 'blue', 'wine', 'indigo'];
const colourFor = (n) => COLOURS[[...n.toUpperCase()].reduce((a, c) => a + c.codePointAt(0), 0) % COLOURS.length];

function drawHero(time) {
  const size = weave(hero, name, { palette, stitch: phone() ? 5 : 7, time, whole: true });
  if (!size) return;
  // One letter under each diamond. The first time through the name is darker than the repeats.
  const row = [];
  for (let i = 0; i * size.width < 100; i++) {
    const s = document.createElement('span');
    s.textContent = size.letters[i % size.letters.length];
    s.style.width = `${size.width}%`;
    if (i < size.letters.length) s.className = 'first';
    row.push(s);
  }
  $('#letters').replaceChildren(...row);
  $('#letters').style.width = hero.style.width;
  // Slide to the letter that was typed last.
  const cloth = $('#cloth'), end = size.letters.length * size.width / 100 * hero.clientWidth;
  cloth.scrollLeft = name === MY_NAME ? 0 : end - cloth.clientWidth;
}
function drawBands() {
  document.querySelectorAll('canvas[data-weave]').forEach((c) => {
    const upright = c.dataset.dir === 'up' && innerWidth > 960;
    weave(c, c.dataset.weave, { palette: c.dataset.palette, stitch: +c.dataset.stitch || 4, upright });
  });
}

let wait;
input.addEventListener('input', () => {
  clearTimeout(wait);
  wait = setTimeout(() => {
    const typed = lettersOf(input.value).length ? input.value.trim() : '';
    name = typed || MY_NAME;
    palette = typed ? colourFor(typed) : 'green';
    reads.textContent = `The tilet now reads ${name}`;
    hero.setAttribute('aria-label', `A tilet band woven from the name ${name}`);
    save.hidden = !typed;
    drawHero(900);
  }, 250);
});
$('#weaveForm').addEventListener('submit', (e) => { e.preventDefault(); input.blur(); });

save.addEventListener('click', async () => {
  const url = URL.createObjectURL(await tiletPicture(name, palette));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'my-tilet.png' });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
});

let width = innerWidth, later;
addEventListener('resize', () => {
  if (innerWidth === width) return; // phones resize when the address bar hides
  width = innerWidth; clearTimeout(later);
  later = setTimeout(() => { drawHero(0); drawBands(); }, 150);
});

drawHero(1900);
drawBands();
