/* One clock and one cursor for every drawing on the page. */
import {fractionAt, primary, timeAt} from './lap.js';

const START = 0.33; // begin on the long east straight

/**
 * A view is {canvas, scene, marker, locate}: `scene` draws what never moves, once per size;
 * `marker` draws the cursor each frame; `locate` turns a mouse position into a lap fraction.
 */
export function createStage({views, toggles, slider, onMove}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let clock = timeAt(primary, START), paused = false, suspended = false, hover = null, frame = 0, last = 0;
  const stages = views.filter(view => view.canvas).map(view => ({...view, context: view.canvas.getContext('2d'), layer: document.createElement('canvas'), width: 0, height: 0, ratio: 1, visible: false}));
  const position = () => hover ?? fractionAt(clock);

  function prepare(stage) {
    const {canvas, layer} = stage;
    stage.width = canvas.clientWidth; stage.height = canvas.clientHeight; stage.ratio = Math.min(2, devicePixelRatio || 1);
    if (!stage.width || !stage.height) return;
    canvas.width = layer.width = Math.round(stage.width * stage.ratio); canvas.height = layer.height = Math.round(stage.height * stage.ratio);
    const q = layer.getContext('2d');
    q.setTransform(stage.ratio, 0, 0, stage.ratio, 0, 0);
    stage.scene(q, stage.width, stage.height);
    paint(stage, position());
  }
  function paint(stage, p) {
    if (!stage.width) return;
    const q = stage.context;
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, stage.canvas.width, stage.canvas.height); q.drawImage(stage.layer, 0, 0);
    q.setTransform(stage.ratio, 0, 0, stage.ratio, 0, 0);
    stage.marker(q, p, stage.width, stage.height);
  }
  function show(all = false) {
    const p = position();
    for (const stage of stages) if (all || stage.visible) paint(stage, p);
    if (document.activeElement !== slider || !paused) slider.value = String(p);
    onMove(p);
  }
  const allowed = () => !paused && !suspended && !still.matches && !document.hidden;
  const running = () => allowed() && stages.some(stage => stage.visible);
  function tick(now) {
    frame = 0;
    if (!running()) return;
    if (hover === null) clock = (clock + Math.min(0.1, (now - last) / 1000)) % primary.at(-1);
    last = now; show(); frame = requestAnimationFrame(tick);
  }
  function update() {
    for (const stage of stages) stage.canvas.dataset.state = allowed() && stage.visible ? 'running' : 'still';
    for (const toggle of toggles) { toggle.hidden = still.matches; toggle.dataset.paused = String(paused); toggle.textContent = paused ? 'Play the lap' : 'Pause the lap'; }
    if (running()) { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
    else { cancelAnimationFrame(frame); frame = 0; show(true); }
  }

  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) stages.find(stage => stage.canvas === entry.target).visible = entry.isIntersecting;
    update();
  });
  const sized = new ResizeObserver(entries => {
    for (const entry of entries) {
      const stage = stages.find(item => item.canvas === entry.target);
      if (stage.width !== stage.canvas.clientWidth || stage.height !== stage.canvas.clientHeight) prepare(stage);
    }
  });
  for (const stage of stages) {
    prepare(stage); seen.observe(stage.canvas); sized.observe(stage.canvas);
    if (!stage.locate) continue;
    stage.canvas.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const box = stage.canvas.getBoundingClientRect();
      hover = stage.locate(event.clientX - box.left, event.clientY - box.top, stage.width, stage.height);
      if (!frame) show();
    });
    stage.canvas.addEventListener('pointerleave', () => { hover = null; if (!frame) show(); });
  }
  for (const toggle of toggles) toggle.addEventListener('click', () => { paused = !paused; update(); });
  slider.addEventListener('input', () => { hover = null; paused = true; clock = timeAt(primary, Number(slider.value)); update(); });
  still.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  update();
  // Labels need the real font, but the first picture never waits for it.
  document.fonts.load('600 17px Saira').then(() => stages.forEach(prepare)).catch(() => {});
  return {suspend() { suspended = true; update(); }, resume() { suspended = false; update(); }};
}
