/* The feature drawings. Each one shows the same lap as the hero and follows the same cursor. */
import {circuitPoint, curvatureAt, lateralAt, longitudinalAt, positions, speedAt} from './demo/track';
import {GAIN, MPH, PRIMARY, REFERENCE, colourOf, corners, differenceAt, lapSections, rgba, sectionAt, signed, speeds} from './lap.js';

const FONT = 'Saira, sans-serif', TEXT = '-apple-system, BlinkMacSystemFont, Inter, sans-serif';
const line = (q, points) => { q.beginPath(); points.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); };
const dot = (q, x, y, r = 4.5) => { q.fillStyle = '#fff'; q.beginPath(); q.arc(x, y, r, 0, Math.PI * 2); q.fill(); };

/** Speed for both laps above the running time difference. */
export function traceView(canvas) {
  // Ahead is up, so a lead that grows looks like one.
  const ahead = positions.map(p => -differenceAt(p)), high = Math.max(...ahead), low = Math.min(0, ...ahead);
  const layout = (width, height) => {
    const split = height * 0.7, foot = height - 40;
    return {
      split, end: height - 34,
      x: p => p * width,
      speed: v => 16 + (58 - v) / 42 * (split - 40),
      difference: v => foot - (-v - low) / (high - low) * (foot - split - 26)
    };
  };
  function scene(q, width, height) {
    const at = layout(width, height), small = width < 760;
    q.clearRect(0, 0, width, height);
    for (const corner of corners) { q.fillStyle = 'rgba(255,255,255,.045)'; q.fillRect(at.x(corner.start), 0, at.x(corner.end) - at.x(corner.start), at.end); }
    q.font = `600 ${small ? 13 : 16}px ${FONT}`; q.textAlign = 'center';
    corners.forEach((corner, i) => { q.fillStyle = rgba(colourOf(corner.delta), 1); q.fillText(small ? `${i + 1}` : corner.label, at.x((corner.start + corner.end) / 2), height - 10); });
    q.lineWidth = 1; q.textAlign = 'left'; q.font = `400 13px ${TEXT}`;
    for (const v of [20, 30, 40, 50]) { q.strokeStyle = 'rgba(255,255,255,.09)'; line(q, [[0, at.speed(v)], [width, at.speed(v)]]); q.stroke(); q.fillStyle = '#9a9a9a'; q.fillText(`${v}${v === 50 ? ' mph' : ''}`, 0, at.speed(v) - 6); }
    // The wall from the hero, laid flat.
    for (let i = 1; i < speeds.length; i++) {
      const a = speeds[i - 1], b = speeds[i], colour = colourOf(sectionAt(a.p).delta), top = at.speed(a.primary), wash = q.createLinearGradient(0, top, 0, at.split);
      wash.addColorStop(0, rgba(colour, 0.26)); wash.addColorStop(1, rgba(colour, 0));
      q.fillStyle = wash; q.fillRect(at.x(a.p), top, at.x(b.p) - at.x(a.p) + 0.6, at.split - top);
    }
    q.lineJoin = 'round'; q.setLineDash([5, 5]); q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 1.4;
    line(q, speeds.map(s => [at.x(s.p), at.speed(s.reference)])); q.stroke(); q.setLineDash([]);
    for (const section of lapSections) {
      const points = speeds.filter(s => s.p >= section.start - 0.002 && s.p <= section.end + 0.002).map(s => [at.x(s.p), at.speed(s.primary)]);
      for (const [wide, alpha] of [[8, 0.16], [2.4, 1]]) { q.lineWidth = wide; q.strokeStyle = rgba(colourOf(section.delta), alpha); line(q, points); q.stroke(); }
    }
    const zero = at.difference(0);
    for (let i = 1; i < positions.length; i++) {
      const from = positions[i - 1], p = positions[i], y = at.difference(differenceAt(p));
      q.fillStyle = rgba(colourOf(sectionAt(from).delta), 0.3); q.fillRect(at.x(from), Math.min(zero, y), at.x(p) - at.x(from) + 0.6, Math.abs(y - zero));
    }
    q.strokeStyle = 'rgba(255,255,255,.28)'; q.lineWidth = 1; line(q, [[0, zero], [width, zero]]); q.stroke();
    q.fillStyle = '#9a9a9a'; q.fillText('Time ahead', 0, at.split + 22);
    q.strokeStyle = '#fff'; q.lineWidth = 1.8; line(q, positions.map(p => [at.x(p), at.difference(differenceAt(p))])); q.stroke();
  }
  function marker(q, p, width, height) {
    const at = layout(width, height), x = at.x(p);
    q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = 1; line(q, [[x, 0], [x, at.end]]); q.stroke();
    dot(q, x, at.speed(speedAt(p, PRIMARY) * MPH)); dot(q, x, at.difference(differenceAt(p)), 3.5);
  }
  return {canvas, scene, marker, locate: (x, y, width) => Math.max(0, Math.min(0.9999, x / width))};
}

/** Cornering against braking and drive, one point per sample. */
export function gripView(canvas) {
  const layout = (width, height) => { const scale = Math.min(width / 5.2, height / 3.1); return (p, lap) => [width / 2 - lateralAt(p, lap) * scale, height * 0.44 - longitudinalAt(p, lap) * scale]; };
  function scene(q, width, height) {
    const at = layout(width, height), scale = Math.min(width / 5.2, height / 3.1), x = width / 2, y = height * 0.44;
    q.clearRect(0, 0, width, height); q.lineWidth = 1; q.strokeStyle = 'rgba(255,255,255,.13)';
    for (const g of [1, 2]) { q.beginPath(); q.arc(x, y, g * scale, 0, Math.PI * 2); q.stroke(); }
    line(q, [[0, y], [width, y]]); q.stroke(); line(q, [[x, 0], [x, height]]); q.stroke();
    q.fillStyle = '#9a9a9a'; q.font = `400 13px ${TEXT}`; q.textAlign = 'left';
    q.fillText('1 g', x + scale * 0.72 + 5, y + scale * 0.72 + 12); q.fillText('2 g', x + scale * 1.42 + 5, y + scale * 1.42 + 12);
    for (const [lap, colour, size] of [[REFERENCE, 'rgba(255,255,255,.4)', 1.1], [PRIMARY, rgba(GAIN, 0.9), 1.6]]) {
      q.fillStyle = colour;
      for (const p of positions) { const [a, b] = at(p, lap); q.beginPath(); q.arc(a, b, size, 0, Math.PI * 2); q.fill(); }
    }
  }
  function marker(q, p, width, height) {
    const [x, y] = layout(width, height)(p, PRIMARY);
    q.strokeStyle = '#fff'; q.lineWidth = 1.5; line(q, [[width / 2, height * 0.44], [x, y]]); q.stroke(); dot(q, x, y);
  }
  return {canvas, scene, marker};
}

/** Time gained or lost in each turn, as bars either side of the reference lap. */
export function sectionsView(canvas) {
  const most = Math.max(...corners.map(c => Math.abs(c.delta)));
  const layout = (width, height) => ({row: (height - 24) / corners.length, zero: width * 0.52, scale: width * 0.2 / most});
  function row(q, corner, i, width, height, lit) {
    const {row, zero, scale} = layout(width, height), y = 12 + i * row, colour = colourOf(corner.delta), size = Math.min(19, row * 0.52);
    q.font = `600 ${size}px ${FONT}`; q.textAlign = 'left'; q.fillStyle = lit ? '#fff' : '#bbb'; q.fillText(corner.label, 28, y + row * 0.68);
    q.fillStyle = rgba(colour, lit ? 1 : 0.55); q.fillRect(Math.min(zero, zero + corner.delta * scale), y + row * 0.26, Math.max(2, Math.abs(corner.delta) * scale), row * 0.48);
    q.textAlign = 'right'; q.fillStyle = rgba(colour, 1); q.fillText(signed(corner.delta), width - 28, y + row * 0.68);
  }
  function scene(q, width, height) {
    const {zero} = layout(width, height);
    q.clearRect(0, 0, width, height); q.strokeStyle = 'rgba(255,255,255,.28)'; q.lineWidth = 1; line(q, [[zero, 8], [zero, height - 8]]); q.stroke();
    corners.forEach((corner, i) => row(q, corner, i, width, height, false));
  }
  function marker(q, p, width, height) {
    const i = corners.findIndex(corner => p >= corner.start && p < corner.end);
    if (i < 0) return;
    const {row: tall} = layout(width, height);
    q.clearRect(0, 12 + i * tall, width, tall); q.fillStyle = 'rgba(255,255,255,.08)'; q.fillRect(0, 12 + i * tall, width, tall);
    row(q, corners[i], i, width, height, true);
  }
  return {canvas, scene, marker};
}

/** The same moment from the seat: the track edges ahead, coloured like the hero. */
export function onboardView(canvas) {
  const EYE = 1.05, HALF = 3.1, AHEAD = 70;
  let length = 0;
  positions.slice(1).forEach((p, i) => { const a = circuitPoint(positions[i]), b = circuitPoint(p); length += Math.hypot(b.x - a.x, b.y - a.y); });
  const wrap = p => ((p % 1) + 1) % 1;
  const heading = p => { const a = circuitPoint(wrap(p - 0.002)), b = circuitPoint(wrap(p + 0.002)); return Math.atan2(b.y - a.y, b.x - a.x); };
  function scene(q, width, height) { q.clearRect(0, 0, width, height); }
  function marker(q, p, width, height) {
    const horizon = height * 0.4, focal = width * 0.62, from = circuitPoint(p), ahead = circuitPoint(wrap(p + 7 / length));
    const look = Math.atan2(ahead.y - from.y, ahead.x - from.x), cos = Math.cos(look), sin = Math.sin(look), lean = Math.max(-0.07, Math.min(0.07, curvatureAt(p) * 0.45));
    // `hold` keeps points beside the kart just in front of it, so the road reaches the bottom edge.
    const project = (x, y, hold) => { const dx = x - from.x, dy = y - from.y, along = dx * cos + dy * sin, depth = hold ? Math.max(0.5, along) : along; return depth < 0.5 || along < -4 ? null : [width / 2 - (dy * cos - dx * sin) / depth * focal, horizon + EYE / depth * focal, depth]; };
    q.save(); q.translate(width / 2, horizon); q.rotate(lean); q.translate(-width / 2, -horizon);
    const sky = q.createLinearGradient(0, horizon - 70, 0, horizon); sky.addColorStop(0, 'rgba(14,111,138,0)'); sky.addColorStop(1, 'rgba(14,111,138,.38)');
    q.fillStyle = sky; q.fillRect(-60, horizon - 70, width + 120, 70);
    // The hero's ground grid, seen from the seat.
    q.strokeStyle = 'rgba(90,120,128,.2)'; q.lineWidth = 1; q.beginPath();
    const cell = 6, gx = Math.round(from.x / cell) * cell, gy = Math.round(from.y / cell) * cell;
    for (let g = -72; g <= 72; g += cell) for (const across of [true, false]) {
      let last = null;
      for (let t = -72; t <= 72; t += 3) { const at = across ? project(gx + t, gy + g) : project(gx + g, gy + t); if (at && last) { q.moveTo(last[0], last[1]); q.lineTo(at[0], at[1]); } last = at; }
    }
    q.stroke();
    const rows = [];
    for (let metre = Math.floor(p * length) - 2; metre <= p * length + AHEAD; metre++) {
      const at = wrap(metre / length), {x, y} = circuitPoint(at), turn = heading(at), nx = -Math.sin(turn) * HALF, ny = Math.cos(turn) * HALF;
      const left = project(x + nx, y + ny, true), right = project(x - nx, y - ny, true);
      rows.push(left && right ? {left, right, rung: metre % 3 === 0, colour: colourOf(sectionAt(at).delta)} : null);
    }
    for (let i = rows.length - 1; i > 0; i--) {
      const near = rows[i - 1], far = rows[i];
      if (!near || !far) continue;
      const fade = Math.min(1, 7 / far.left[2] + 0.12);
      q.fillStyle = rgba(far.colour, 0.1 * fade); q.beginPath(); q.moveTo(near.left[0], near.left[1]); q.lineTo(far.left[0], far.left[1]); q.lineTo(far.right[0], far.right[1]); q.lineTo(near.right[0], near.right[1]); q.fill();
      if (far.rung) { q.strokeStyle = rgba(far.colour, 0.28 * fade); q.lineWidth = 1; line(q, [far.left, far.right]); q.stroke(); }
      for (const side of ['left', 'right']) for (const [wide, alpha] of [[7, 0.15], [2.2, 1]]) { q.strokeStyle = rgba(far.colour, alpha * fade); q.lineWidth = wide; line(q, [near[side], far[side]]); q.stroke(); }
    }
    q.restore();
    q.textAlign = 'left'; q.fillStyle = '#fff'; q.font = `600 34px ${FONT}`; q.strokeStyle = 'rgba(0,0,0,.8)'; q.lineWidth = 7; q.lineJoin = 'round';
    const speed = `${Math.round(speedAt(p, PRIMARY) * MPH)} mph`; q.strokeText(speed, 28, height - 26); q.fillText(speed, 28, height - 26);
    q.textAlign = 'right'; q.font = `600 20px ${FONT}`; const load = `${Math.abs(lateralAt(p, PRIMARY)).toFixed(1)} g`; q.strokeText(load, width - 28, height - 26); q.fillText(load, width - 28, height - 26);
  }
  return {canvas, scene, marker};
}

/** Keeps the readouts above the trace on the cursor. */
export function readouts(root) {
  const field = name => root.querySelector(`[data-read=${name}]`), place = field('place'), speed = field('speed'), other = field('reference'), gap = field('difference');
  return p => {
    const difference = differenceAt(p);
    place.textContent = sectionAt(p).label; speed.textContent = (speedAt(p, PRIMARY) * MPH).toFixed(1); other.textContent = (speedAt(p, REFERENCE) * MPH).toFixed(1);
    gap.textContent = `${signed(difference)} s`; gap.className = difference > 0 ? 'loss' : 'gain';
  };
}
