/* One lap drawn as a wall of light: height is speed, colour is time against the reference lap. */
import {SAMPLE_COUNT, circuitPoint, lapTimes, positions, sections, speedAt} from './demo/track';

const PRIMARY = 4;
const REFERENCE = 2;
const GAIN = [51, 203, 209];
const LOSS = [239, 179, 91];
const EVEN = [150, 172, 178];
const EVEN_WITHIN = 0.005; // seconds; below this a section counts as level
const STRIPS = 1800;

const primary = lapTimes(PRIMARY);
const reference = lapTimes(REFERENCE);
const timeAt = (times, p) => {
  const at = p * (SAMPLE_COUNT - 1), i = Math.min(SAMPLE_COUNT - 2, Math.floor(at));
  return times[i] + (times[i + 1] - times[i]) * (at - i);
};
/** Every section with its time against the reference lap. Negative is faster. */
export const heroSections = sections.map(section => ({
  ...section,
  delta: (timeAt(primary, section.end) - timeAt(primary, section.start)) - (timeAt(reference, section.end) - timeAt(reference, section.start))
}));
/** The figures under the hero, so the page and the drawing always agree. */
export const heroFigures = {
  primary: primary.at(-1),
  reference: reference.at(-1),
  gained: heroSections.reduce((sum, s) => sum + Math.min(0, s.delta), 0),
  lost: heroSections.reduce((sum, s) => sum + Math.max(0, s.delta), 0)
};
export const signed = value => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(3)}`;

const colourOf = delta => delta > EVEN_WITHIN ? LOSS : delta < -EVEN_WITHIN ? GAIN : EVEN;
const rgba = (colour, alpha) => `rgba(${colour.join(',')},${alpha})`;

export function createHero(canvas, toggle) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = document.createElement('canvas');
  const outline = positions.map(circuitPoint);
  const middle = axis => (Math.max(...outline.map(p => p[axis])) + Math.min(...outline.map(p => p[axis]))) / 2;
  const centre = {x: middle('x'), y: middle('y')};
  let width = 0, height = 0, ratio = 1, strips = [], frame = 0, last = 0, clock = 0;
  let paused = false, suspended = false, visible = true, pointer = null;

  /** Projects metres to screen space, scaled so the finished wall fills `box`. */
  function projector(small) {
    const turn = small ? -0.62 : -0.3, pitch = small ? 0.68 : 0.47, distance = 330;
    const cos = Math.cos(turn), sin = Math.sin(turn);
    const raw = (x, y, z) => {
      const X = (x - centre.x) * cos + (y - centre.y) * sin, Y = (x - centre.x) * sin - (y - centre.y) * cos;
      const depth = distance - Y * Math.cos(pitch) - z * Math.sin(pitch), scale = distance / depth;
      return [X * scale, (Y * Math.sin(pitch) - z * Math.cos(pitch)) * scale, depth];
    };
    const box = small ? {left: 0.07, right: 0.93, top: 0.3, bottom: 0.7} : {left: 0.25, right: 0.94, top: 0.23, bottom: 0.815};
    const points = positions.flatMap(p => { const {x, y} = circuitPoint(p); return [raw(x, y, 0), raw(x, y, lift(speedAt(p, PRIMARY)))]; });
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    const scale = Math.min(width * (box.right - box.left) / (right - left), height * (box.bottom - box.top) / (bottom - top));
    const x0 = width * (box.left + box.right) / 2 - scale * (left + right) / 2, y0 = height * (box.top + box.bottom) / 2 - scale * (top + bottom) / 2;
    return (x, y, z) => { const [X, Y, depth] = raw(x, y, z); return [x0 + X * scale, y0 + Y * scale, depth]; };
  }
  const lift = speed => 1.5 + Math.max(0, (speed - 30) / 57) ** 1.2 * 26;

  function drawScene() {
    const small = width < 760, project = projector(small);
    scene.width = canvas.width; scene.height = canvas.height;
    const q = scene.getContext('2d');
    q.setTransform(ratio, 0, 0, ratio, 0, 0);
    q.fillStyle = '#000'; q.fillRect(0, 0, width, height);
    q.lineWidth = 1; q.strokeStyle = 'rgba(90,120,128,.17)'; q.beginPath();
    for (let g = -260; g <= 260; g += 13) {
      for (const [a, b] of [[[g, -110], [g, 260]], [[-260, g], [260, g]]]) {
        if (a[1] < -110) continue;
        const from = project(centre.x + a[0], centre.y + a[1], 0), to = project(centre.x + b[0], centre.y + b[1], 0);
        q.moveTo(from[0], from[1]); q.lineTo(to[0], to[1]);
      }
    }
    q.stroke();
    strips = Array.from({length: STRIPS}, (_, i) => {
      const p = i / STRIPS, {x, y} = circuitPoint(p), section = heroSections.find(s => p < s.end) ?? heroSections.at(-1);
      return {p, colour: colourOf(section.delta), foot: project(x, y, 0), top: project(x, y, lift(speedAt(p, PRIMARY)))};
    });
    const depths = strips.map(s => s.foot[2]), near = Math.min(...depths), far = Math.max(...depths);
    // Far wall first, so nearer parts of the lap cover it.
    for (const s of [...strips].sort((a, b) => b.foot[2] - a.foot[2])) {
      const fade = 1 - 0.5 * (s.foot[2] - near) / (far - near), wall = q.createLinearGradient(0, s.top[1], 0, s.foot[1]);
      wall.addColorStop(0, rgba(s.colour, 0.72 * fade)); wall.addColorStop(0.3, rgba(s.colour, 0.28 * fade)); wall.addColorStop(1, rgba(s.colour, 0.03));
      q.strokeStyle = wall; q.lineWidth = 1.1; q.beginPath(); q.moveTo(s.top[0], s.top[1]); q.lineTo(s.foot[0], s.foot[1]); q.stroke();
    }
    q.lineJoin = 'round';
    for (const [edge, line, alpha] of [['foot', 1.6, 0.5], ['top', 12, 0.1], ['top', 6, 0.2], ['top', 2.4, 1]]) {
      for (let i = 0; i < STRIPS; i += 10) {
        q.strokeStyle = rgba(strips[i].colour, alpha); q.lineWidth = line; q.beginPath();
        for (let j = i; j <= i + 10; j++) { const [x, y] = strips[j % STRIPS][edge]; if (j === i) q.moveTo(x, y); else q.lineTo(x, y); }
        q.stroke();
      }
    }
    const shade = q.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, 'rgba(0,0,0,.7)'); shade.addColorStop(0.3, 'rgba(0,0,0,0)'); shade.addColorStop(0.72, 'rgba(0,0,0,0)'); shade.addColorStop(1, '#000');
    q.fillStyle = shade; q.fillRect(0, 0, width, height);
    q.font = `600 ${small ? 14 : 17}px Saira, sans-serif`; q.textAlign = 'center'; q.strokeStyle = 'rgba(0,0,0,.85)'; q.lineWidth = 6;
    heroSections.filter(s => s.kind === 'corner').forEach((s, i) => {
      const [x, y] = strips[Math.round((s.start + s.end) / 2 * STRIPS)].foot, text = small ? `T${i + 1}` : `${s.label}  ${signed(s.delta)}`;
      const half = q.measureText(text).width / 2 + 10, middle = Math.max(half, Math.min(width - half, x)), at = y + (small ? 20 : 26);
      q.strokeText(text, middle, at);
      q.fillStyle = rgba(colourOf(s.delta), 1); q.fillText(text, middle, at);
    });
  }

  function lapFraction() {
    if (pointer !== null) return pointer;
    let i = 1; while (i < SAMPLE_COUNT - 1 && primary[i] < clock) i++;
    return (i - 1 + (clock - primary[i - 1]) / (primary[i] - primary[i - 1])) / (SAMPLE_COUNT - 1);
  }
  function paint() {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.drawImage(scene, 0, 0);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const p = lapFraction(), {foot, top} = strips[Math.floor(p * STRIPS) % STRIPS];
    context.strokeStyle = '#fff'; context.lineWidth = 2; context.beginPath(); context.moveTo(foot[0], foot[1]); context.lineTo(top[0], top[1]); context.stroke();
    context.fillStyle = '#fff'; context.beginPath(); context.arc(top[0], top[1], 4.5, 0, Math.PI * 2); context.fill();
    const text = `${Math.round(speedAt(p, PRIMARY) * 0.621371)} mph`;
    context.font = `600 ${width < 760 ? 18 : 24}px Saira, sans-serif`; context.textAlign = 'center';
    context.strokeStyle = 'rgba(0,0,0,.85)'; context.lineWidth = 7; context.lineJoin = 'round'; context.strokeText(text, top[0], top[1] - 18);
    context.fillText(text, top[0], top[1] - 18);
  }
  const running = () => !paused && !suspended && visible && !still.matches && !document.hidden;
  function tick(now) {
    frame = 0;
    if (!running()) return;
    if (pointer === null) clock = (clock + Math.min(0.1, (now - last) / 1000)) % primary.at(-1);
    last = now; paint(); frame = requestAnimationFrame(tick);
  }
  function update() {
    canvas.dataset.state = running() ? 'running' : 'still';
    toggle.hidden = still.matches;
    if (running()) { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
    else { cancelAnimationFrame(frame); frame = 0; if (strips.length) paint(); }
  }
  function resize() {
    if (canvas.clientWidth === width && canvas.clientHeight === height) return;
    width = canvas.clientWidth; height = canvas.clientHeight; ratio = Math.min(2, devicePixelRatio || 1);
    if (!width || !height) return;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    drawScene(); paint();
  }

  // Move a mouse along the lap to read the speed there.
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    let best = 45, found = null;
    for (const s of strips) {
      const down = Math.max(s.top[1], Math.min(s.foot[1], y)), away = Math.hypot(x - s.foot[0], y - down);
      if (away < best) { best = away; found = s.p; }
    }
    pointer = found; if (!frame) paint();
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; if (!frame) paint(); });
  toggle.addEventListener('click', () => { paused = !paused; toggle.textContent = paused ? 'Play the lap' : 'Pause the lap'; update(); });
  still.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  clock = primary[Math.round((SAMPLE_COUNT - 1) * 0.33)]; // start on the long east straight
  // The labels need the real font, but never wait on it for the first picture.
  resize(); update();
  document.fonts.load('600 17px Saira').then(() => { drawScene(); paint(); }).catch(() => {});
  return {suspend() { suspended = true; update(); }, resume() { suspended = false; update(); }};
}
