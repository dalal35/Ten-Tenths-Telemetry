/* The lap drawn as a wall of light: height is speed, colour is time against the reference lap. */
import {circuitPoint, positions, speedAt} from './demo/track';
import {MPH, PRIMARY, colourOf, corners, rgba, sectionAt, signed} from './lap.js';

const STRIPS = 1800;
/** Wall height in metres. A tall base and a small range keep it a ribbon, not a mountain range. */
const lift = speed => 5 + Math.max(0, (speed - 30) / 57) * 5.5;

/** `copy` is the text above the lap; the wall and its speed label always start below it. */
export function heroView(canvas, copy) {
  const outline = positions.map(circuitPoint);
  const middle = axis => (Math.max(...outline.map(p => p[axis])) + Math.min(...outline.map(p => p[axis]))) / 2;
  const centre = {x: middle('x'), y: middle('y')};
  let strips = [];

  /** Projects metres to screen space, scaled so the finished wall fills `box`. */
  function projector(width, height) {
    const small = width < 760, turn = small ? -0.62 : -0.3, pitch = small ? 0.68 : 0.47, distance = 330;
    const cos = Math.cos(turn), sin = Math.sin(turn);
    const raw = (x, y, z) => {
      const X = (x - centre.x) * cos + (y - centre.y) * sin, Y = (x - centre.x) * sin - (y - centre.y) * cos;
      const depth = distance - Y * Math.cos(pitch) - z * Math.sin(pitch), scale = distance / depth;
      return [X * scale, (Y * Math.sin(pitch) - z * Math.cos(pitch)) * scale, depth];
    };
    const clear = (copy.offsetTop + copy.offsetHeight + 50) / height;
    const box = small ? {left: 0.07, right: 0.93, top: clear, bottom: 0.88} : {left: 0.12, right: 0.88, top: clear, bottom: 0.91};
    const points = positions.flatMap(p => { const {x, y} = circuitPoint(p); return [raw(x, y, 0), raw(x, y, lift(speedAt(p, PRIMARY)))]; });
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    const scale = Math.min(width * (box.right - box.left) / (right - left), height * (box.bottom - box.top) / (bottom - top));
    const x0 = width * (box.left + box.right) / 2 - scale * (left + right) / 2, y0 = height * (box.top + box.bottom) / 2 - scale * (top + bottom) / 2;
    return (x, y, z) => { const [X, Y, depth] = raw(x, y, z); return [x0 + X * scale, y0 + Y * scale, depth]; };
  }

  function scene(q, width, height) {
    const small = width < 760, project = projector(width, height);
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
      const p = i / STRIPS, {x, y} = circuitPoint(p);
      return {p, colour: colourOf(sectionAt(p).delta), foot: project(x, y, 0), top: project(x, y, lift(speedAt(p, PRIMARY)))};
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
    corners.forEach((s, i) => {
      const [x, y] = strips[Math.round((s.start + s.end) / 2 * STRIPS)].foot, text = small ? `T${i + 1}` : `${s.label}  ${signed(s.delta)}`;
      const half = q.measureText(text).width / 2 + 10, middle = Math.max(half, Math.min(width - half, x)), at = y + (small ? 20 : 26);
      q.strokeText(text, middle, at);
      q.fillStyle = rgba(colourOf(s.delta), 1); q.fillText(text, middle, at);
    });
  }
  function marker(q, p, width) {
    const {foot, top} = strips[Math.floor(p * STRIPS) % STRIPS];
    q.strokeStyle = '#fff'; q.lineWidth = 2; q.beginPath(); q.moveTo(foot[0], foot[1]); q.lineTo(top[0], top[1]); q.stroke();
    q.fillStyle = '#fff'; q.beginPath(); q.arc(top[0], top[1], 4.5, 0, Math.PI * 2); q.fill();
    const text = `${Math.round(speedAt(p, PRIMARY) * MPH)} mph`;
    q.font = `600 ${width < 760 ? 18 : 24}px Saira, sans-serif`; q.textAlign = 'center';
    q.strokeStyle = 'rgba(0,0,0,.85)'; q.lineWidth = 7; q.lineJoin = 'round'; q.strokeText(text, top[0], top[1] - 18);
    q.fillText(text, top[0], top[1] - 18);
  }
  /** The nearest part of the wall, if the mouse is close to it. */
  function locate(x, y) {
    let best = 45, found = null;
    for (const s of strips) {
      const away = Math.hypot(x - s.foot[0], y - Math.max(s.top[1], Math.min(s.foot[1], y)));
      if (away < best) { best = away; found = s.p; }
    }
    return found;
  }
  return {canvas, scene, marker, locate};
}
