// Project a tube around a trefoil curve. Its parallel filaments rotate with the
// local frame, so dragging the knot changes both the crossings and the light.
(() => {
  const canvas = document.querySelector('#ribbon');
  const ctx = canvas.getContext('2d');
  const button = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI, hypot } = Math;
  const count = 240;
  const strands = 54;
  let width, height, scale, last = 0, phase = 0, frame;
  let yaw = 0, tilt = 0, pointer;
  let visible = false, playing = !reduced.matches;

  function draw() {
    const a = .36 + tilt + .21 * sin(phase);
    const b = yaw - .25 + .26 * sin(phase * .78);
    const c = -.48 + .21 * sin(phase * .63);
    const rings = Array.from({ length: count }, (_, i) => {
      const t = i * 2 * PI / count;
      const x = sin(t) + 2 * sin(2*t);
      const y = cos(t) - 2 * cos(2*t);
      const z = -1.12 * sin(3*t);
      const v = y * cos(a) - z * sin(a);
      const w = y * sin(a) + z * cos(a);
      const u = x * cos(b) + w * sin(b);
      return { t, x: u*cos(c) - v*sin(c), y: u*sin(c) + v*cos(c), z: w*cos(b) - x*sin(b) };
    });
    const xs = rings.map(p => p.x), ys = rings.map(p => p.y);
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const my = (Math.max(...ys) + Math.min(...ys)) / 2;
    rings.forEach((p, i) => {
      const next = rings[(i+1) % count], prev = rings[(i+count-1) % count];
      const dx = next.x-prev.x, dy = next.y-prev.y, dz = next.z-prev.z;
      const r = hypot(dx,dy) || 1;
      const slope = dz / hypot(dx,dy,dz);
      p.points = Array.from({length:strands+1}, (_, j) => {
        const angle = j * PI / strands;
        const wide = .66 * cos(angle);
        const deep = .61 * sin(angle) * slope;
        return [
          (p.x - mx + (wide*dy - deep*dx)/r) * scale + width/2,
          (p.y - my - (wide*dx + deep*dy)/r) * scale + height*.49
        ];
      });
      p.next = next;
    });
    ctx.clearRect(0,0,width,height);
    ctx.lineCap = 'round';
    for (const p of rings.sort((u,v) => u.z-v.z)) {
      const hue = 229 + 42 * sin(p.t * 2 - .8 + phase*.5);
      const depth = Math.max(.42, .85 + .18*p.z);
      const first = p.points[0], end = p.points[strands];
      const n = p.next.points;
      ctx.fillStyle = `hsl(${hue} 78% ${13*depth}%)`;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(...first);
      ctx.lineTo(...n[0]);
      ctx.lineTo(...n[strands]);
      ctx.lineTo(...end);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      for (let j=0; j<=strands; j++) {
        const k = j / strands;
        const glow = (1 + cos(k*6.28 - p.t*3 + phase)) / 2;
        const light = (36 + 33*glow + 20*Math.pow(cos(k*PI),8)) * depth;
        ctx.strokeStyle = `hsl(${Math.round(hue+24*k-12)} 98% ${Math.round(Math.min(91,light))}%)`;
        ctx.lineWidth = scale * (.008 + .009 * glow);
        ctx.beginPath();
        ctx.moveTo(...p.points[j]);
        ctx.lineTo(...n[j]);
        ctx.stroke();
      }
    }
  }
  function animate(now) {
    if (now-last >= 1000/24) {
      phase += Math.min(now-last, 75) / 2600;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function update() {
    cancelAnimationFrame(frame);
    if (playing && visible && !pointer) frame = requestAnimationFrame(animate);
    button.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
  }
  update();
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    scale = Math.min(width*.128, height*.117);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  button.onclick = () => { playing = !playing; update(); };
  reduced.onchange = () => { playing = !reduced.matches; update(); };
  canvas.onpointerdown = e => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    pointer = e;
    update();
  };
  canvas.onpointermove = e => {
    if (e.pointerId !== pointer?.pointerId) return;
    yaw += (e.clientX - pointer.clientX) * .009;
    tilt -= (e.clientY - pointer.clientY) * .009;
    pointer = e;
    draw();
  };
  canvas.onlostpointercapture = () => { pointer = null; update(); };
})();
