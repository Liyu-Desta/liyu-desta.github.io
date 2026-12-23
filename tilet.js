// Weaves a tilet band from a name. Every diamond is one letter, read from left to right.
// The patterns are made by this code. They are not copied from any designer.

const PALETTES = {
  // ground, thread 1, thread 2, thread 3, white
  green:  ['#0a5a3d', '#f5b82e', '#d6352b', '#12293f', '#fffdf5'],
  indigo: ['#2a1fa8', '#ffc83d', '#ff6b57', '#7fd6c2', '#ffffff'],
  wine:   ['#5a1728', '#e9b44c', '#1f8a8a', '#e88b9c', '#fff6ea'],
  night:  ['#0d3b3a', '#f0a63a', '#c4492d', '#8fc7a8', '#fff3dc'],
  red:    ['#b3261e', '#ffcb45', '#0a5a3d', '#1b2a52', '#fffdf5'],
  blue:   ['#17357e', '#f5b82e', '#e2543f', '#53b3a4', '#fffdf5'],
};

const lettersOf = (name) => [...name.toUpperCase()].filter((c) => /\p{L}/u.test(c));

const SEED = 54; // chosen so that every letter from A to Z gets its own diamond

// The rings of colour inside one letter's diamond. The same letter always gives the same diamond.
function letterRings(ch, count) {
  const n = ch.codePointAt(0), rings = [];
  for (let r = 0; r < count; r++) {
    let c = 1 + ((Math.imul(n * 29 + r * 13 + SEED, 2654435761) >>> 16) % 4);
    if (c === rings[r - 1]) c = 1 + (c % 4);
    rings.push(c);
  }
  rings[count - 1] = 4;                                  // a white line around every diamond
  if (rings[count - 2] === 4) rings[count - 2] = 1;
  return rings;
}

export function makeTilet(name, rows) {
  const letters = lettersOf(name);
  if (!letters.length) letters.push('A');
  const edge = rows >= 30 ? 10 : 3;                       // small bands have a simple edge
  const inner = rows - edge * 2, half = (inner - 1) / 2, reach = Math.floor(half);
  const period = inner + 5 + (inner % 2 ? 0 : 1);
  const count = Math.max(3, Math.floor(reach / 2) + 1);
  const rings = letters.map((l) => letterRings(l, count));
  const shape = letters.map((l) => l.codePointAt(0) % 4);
  const wrap = (v, m) => ((v % m) + m) % m;

  const colourAt = (x, y) => {
    const e = Math.min(y, rows - 1 - y);
    if (e < edge) {
      if (edge === 3) return [1, 4, 0][e];
      if (e === 0 || e === 8) return 1;
      if (e === 1 || e === 9) return e === 1 ? 4 : 0;
      if (e === 2) return 0;
      const tri = Math.abs(wrap(x, 10) - 5);              // the zigzag along the edge
      return e - 3 === tri ? 4 : e - 3 > tri ? 2 : 0;
    }
    const i = Math.floor(x / period), k = wrap(i, letters.length);
    const px = Math.abs(wrap(x, period) - (period - 1) / 2), py = Math.abs(y - (rows - 1) / 2);
    let d = px + py;
    if (shape[k] === 1) d = Math.floor(px / 2) * 2 + Math.floor(py / 2) * 2;     // steps
    if (d <= reach + .5) {
      const ring = Math.min(count - 1, Math.floor(d / 2));
      if (shape[k] === 2 && Math.min(px, py) < 1 && d < reach - 3) return 4;     // a cross inside
      if (shape[k] === 3 && Math.abs(px - py) < 1 && d < reach - 3) return 1;    // a star inside
      return rings[k][ring];
    }
    const corner = (period - 1) / 2 - px + (half - py);   // small triangles between the diamonds
    if (corner < reach * .62) {
      const c = Math.floor(corner / 2);
      return c >= Math.floor(reach * .31) - 0 ? 0 : [1, 2, 4, 3][c % 4];
    }
    return 0;
  };
  return { rows, period, letters, colourAt };
}

// One stitch of each colour, drawn once and then reused.
function stitches(palette, s) {
  return palette.map((colour) => {
    const c = document.createElement('canvas'); c.width = c.height = s;
    const g = c.getContext('2d');
    g.fillStyle = colour; g.fillRect(0, 0, s, s);
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, 0, s, Math.max(1, s * .22));
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, s - Math.max(1, s * .2), s, s);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(s - Math.max(1, s * .14), 0, s, s);
    return c;
  });
}

const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Draws the band in a canvas. With `time`, the cloth grows from left to right like on a loom.
export function weave(canvas, name, { palette = 'green', stitch = 6, time = 0, upright = false, whole = false } = {}) {
  cancelAnimationFrame(canvas.frame);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (whole) {                                            // make the band long enough for the whole name
    const px = Math.max(2, Math.round(stitch * dpr)), h = Math.max(9, Math.round((canvas.clientHeight * dpr) / px) | 1);
    const { period, letters } = makeTilet(name, h);
    canvas.style.width = `max(100%, ${period * letters.length * px / dpr}px)`;
  }
  const box = canvas.getBoundingClientRect();
  if (!box.width || !box.height) return;
  const long = upright ? box.height : box.width, wide = upright ? box.width : box.height;
  const s = Math.max(2, Math.round(stitch * dpr)), rows = Math.max(9, Math.round((wide * dpr) / s) | 1);
  const cols = Math.ceil((long * dpr) / s), t = makeTilet(name, rows), tiles = stitches(PALETTES[palette], s);
  canvas.width = (upright ? rows : cols) * s; canvas.height = (upright ? cols : rows) * s;
  const g = canvas.getContext('2d'), done = new Array(rows).fill(0);
  const upTo = (p) => {
    for (let y = 0; y < rows; y++) {
      const lag = ((y * 37) % 11) / 11 * .09;
      const end = Math.min(cols, Math.floor((p * 1.09 - lag) * cols));
      for (let x = done[y]; x < end; x++) {
        const tile = tiles[t.colourAt(x, y)];
        if (upright) g.drawImage(tile, y * s, x * s); else g.drawImage(tile, x * s, y * s);
      }
      done[y] = Math.max(done[y], end);
    }
  };
  const size = { letters: t.letters, width: t.period / cols * 100 };   // width of one diamond, in % of the band
  if (!time || calm.matches) { upTo(1); return size; }
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, Math.max(0, (now - start) / time));
    upTo(p === 1 ? 1 : 1 - (1 - p) ** 2);
    if (p < 1) canvas.frame = requestAnimationFrame(step);
  };
  canvas.frame = requestAnimationFrame(step);
  return size;
}

// A picture of the whole name, for the visitor to keep.
export function tiletPicture(name, palette) {
  const s = 10, rows = 45, t = makeTilet(name, rows), tiles = stitches(PALETTES[palette], s);
  const c = document.createElement('canvas'), cols = t.period * t.letters.length;
  c.width = cols * s; c.height = rows * s;
  const g = c.getContext('2d');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) g.drawImage(tiles[t.colourAt(x, y)], x * s, y * s);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

export { lettersOf };
