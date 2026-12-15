// Two families of interpolated curves. Only draw while the introduction is visible.
(() => {
  const canvas = document.querySelector('#waves');
  const context = canvas.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('#animation');
  let visible = false, paused = reduced.matches, frame, last, phase = 0;
  const {sin, cos, PI} = Math;

  function draw() {
    const dark = document.documentElement.dataset.theme !== 'light';
    context.clearRect(0, 0, 1000, 680);
    const gradient = context.createLinearGradient(0, 0, 1000, 0);
    const colors = dark
      ? ['#1350ab00','#1664ef','#69edff','#3980ff','#9e96ff','#4b88ff']
      : ['#3976e800','#4888e8','#0aa1cd','#2757e9','#6b49de','#3973d8'];
    colors.forEach((color, i) => gradient.addColorStop([0,.29,.47,.63,.86,1][i],color));
    context.strokeStyle = gradient;
    context.lineWidth = 1.1;
    for (let i = 0; i < 108; i++) {
      const t = i/107, arc = sin(t*PI), k = cos(phase + 3*t);
      const bend = sin(phase*.7 + 4*t);
      const x = 515 + 124*t + 35*k;
      const y = 180 + 228*t + 65*bend;
      context.globalAlpha = .22 + .54*arc;
      context.beginPath();
      context.moveTo(0, 512 - 135*t);
      context.bezierCurveTo(260, 620 - 140*t, 286 + 170*t, 450 - 430*arc + 26*k, x, y);
      context.bezierCurveTo(2*x - 286 - 170*t, 2*y - 450 + 430*arc - 26*k, 815 + 230*t, 18 + 520*t + 90*k, 1100, 24 + 355*t);
      context.stroke();
    }
    for (let i = 0; i < 64; i++) {
      const t = i/63;
      const shift = 65*sin(phase + t*2.9);
      context.globalAlpha = .09 + .29*t;
      context.beginPath();
      context.moveTo(-10, 405 + 145*t);
      context.bezierCurveTo(450, 360 - 400*t, 594 + 30*t, 735 - 130*t + shift, 1040, 315 - 245*t);
      context.stroke();
    }
    context.globalAlpha = 1;
  }
  function tick(now) {
    if (now-last >= 1000/24) {
      phase += Math.min(now-last, 100)/3200;
      draw();
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (visible && !paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    toggle.setAttribute('aria-label', paused ? 'Play waves' : 'Pause waves');
    toggle.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    context.setTransform(canvas.width/1000,0,0,canvas.height/680,0,0);
    draw();
  }).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, {attributeFilter:['data-theme']});
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  toggle.onclick = () => { paused = !paused; update(); };
  reduced.onchange = () => { paused = reduced.matches; update(); };
  document.addEventListener('visibilitychange',update);
  update();
})();
