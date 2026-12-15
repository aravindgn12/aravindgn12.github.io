// An exploded view of the public training app. The plane transform projects
// a square onto the page, keeping controls and labels in screen coordinates.
(() => {
  const get = id => document.getElementById(id);
  const view = get('drawing');
  const layers = [
    ['Payroll portal', 'Explore the three layers'],
    ['React', 'Enter payments or import a sheet'],
    ['Spring Boot', 'Validate the batch and count approvals'],
    ['PostgreSQL', 'Store payments and review decisions']
  ];
  const colors = ['#08a3cb','#1749ea','#6643dd'];
  const series = (count, fn) => Array.from({length:count}, (_,i) => fn(i)).join('');
  const art = [
    `<rect x="24" y="24" width="192" height="192" rx="8" fill="#fff" fill-opacity=".73"/>
     <path d="M24 56H216" stroke-width="2"/>
     ${series(3,i=>`<circle cx="${40+i*12}" cy="40" r="3.2" fill="currentColor"/>`)}
     <rect x="39" y="74" width="72" height="10" rx="2" fill="currentColor"/>
     <rect x="156" y="70" width="44" height="20" rx="4" fill="currentColor"/>
     ${series(4,i=>`<g transform="translate(40 ${107+i*25})"><rect width="159" height="17" rx="3" fill="currentColor" fill-opacity=".09" stroke-opacity=".45"/><path d="M7 8h${[52,80,59,69][i]}M112 8h18" stroke-width="3"/><path d="m142 8 3 3 6-6" stroke-width="2"/></g>`)}`,
    `${series(4,i=>`<g transform="rotate(${90*i} 120 120)">
       ${series(5,j=>`<path d="M${92+14*j} 82V${68-j%2*13}l${(j-2)*14} -21V22"/><circle cx="${64+28*j}" cy="20" r="3" fill="white"/>`)}</g>`)}
     <rect x="78" y="78" width="84" height="84" rx="11" fill="#f8fcff" stroke-width="2"/>
     <rect x="85" y="85" width="70" height="70" rx="7" fill="#1444da"/>
     <path d="m109 108-13 12 13 12m22-24 13 12-13 12m-6-31-10 38" stroke="white" stroke-width="5"/>`,
    `${series(3,i=>`<g transform="translate(32 ${33+i*62})">
        <rect width="176" height="48" rx="5" fill="#fafaff" fill-opacity=".69" stroke-width="2"/>
        <path d="M15 17h70m-70 13h48" stroke-width="4"/>
        ${series(3,j=>`<circle cx="${130+j*14}" cy="24" r="3.6" fill="currentColor"/>`)}</g>`)}`
  ];
  function plate(i) {
    const height = 133 + 112*i;
    const color = colors[i];
    return `<g class="plane" data-layer="${i+1}" transform="translate(218 ${height})" style="color:${color}">
      <path d="M-191 0v11l191 97 191-97V0L0 97Z" fill="url(#edge${i})" stroke="currentColor"/>
      <path d="M-191 0 0-97 191 0 0 97Z" fill="url(#plate${i})" stroke="currentColor" stroke-width="1.5"/>
      <path d="M-187 1 0 96 187 1" stroke="white" stroke-width="1.5" fill="none"/>
      <path d="M-175 0 0-89 175 0 0 89Z" stroke="currentColor" opacity=".55" fill="none"/>
      <g transform="matrix(.69 .35 -.69 .35 0 -84)" stroke="${i===1?'#a2edff':color}" fill="none" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${art[i]}</g>
      <g fill="currentColor"><circle cx="164" cy="-13" r="4"/><path d="M164-13l33-28h112" fill="none" stroke="currentColor"/>
        <text x="201" y="-52" font-size="14" font-weight="700" font-family="Manrope, sans-serif">${layers[i+1][0]}</text></g>
    </g>`;
  }
  view.innerHTML = `<svg class="stack" viewBox="0 0 540 480" role="img" aria-label="React interface, Spring Boot service and PostgreSQL database">
    <defs>
      ${colors.map((color,i)=>`<linearGradient id="plate${i}" x2="1" y2=".55">
        <stop stop-color="${['#c5f8ff','#1585ff','#e8ddff'][i]}"/><stop offset="1" stop-color="${['#73d8fe','#213ed4','#a893ff'][i]}"/></linearGradient>
        <linearGradient id="edge${i}"><stop stop-color="${color}"/><stop offset=".5" stop-color="${color}"/><stop offset=".502" stop-color="#142592"/><stop offset="1" stop-color="${color}"/></linearGradient>`).join('')}
      <pattern id="dots" patternUnits="userSpaceOnUse" width="17" height="17"><circle cx="8" cy="8" r="1" fill="#7281bb" opacity=".35"/></pattern>
      <radialGradient id="fade"><stop offset=".48" stop-color="white"/><stop offset="1" stop-color="black"/></radialGradient>
      <mask id="vignette"><rect width="100%" height="100%" fill="url(#fade)"/></mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#dots)" mask="url(#vignette)"/>
    <g fill="none" stroke="#8c9dcc" stroke-width=".8" stroke-dasharray="4 5">
      <path d="M27 85v312M409 85v312M218 5v470M2 120 438 341M3 370 431 152M27 357l191 97 191-97"/>
    </g>
    <path d="M27 375 218 278 409 375 218 472Z" fill="#4831c8" opacity=".12"/>
    ${[2,1,0].map(i=>plate(i)).join('')}
    ${[27,409,218].map((x,i)=>`<g pointer-events="none" transform="translate(${x} ${i===2?242:145})">
      <path d="M0 0v100m0 12v100" stroke="#5174da" fill="none"/>
      <path class="traffic" d="M0 0v100m0 12v100" stroke-width="4" stroke-linecap="round" stroke="#1274ff" stroke-dasharray="7 93" fill="none"/>
      ${[0,100,112,212].map(y=>`<circle cy="${y}" r="3.4" fill="#fff" stroke="#2552ed" stroke-width="1.8"/>`).join('')}
    </g>`).join('')}
  </svg>`;
  let index = 0;
  function select(next) {
    index = (next + layers.length) % layers.length;
    get('layer-name').textContent = layers[index][0];
    get('layer-note').textContent = layers[index][1];
    for (const plane of view.querySelectorAll('.plane')) {
      plane.classList.toggle('dim', index !== 0 && index !== Number(plane.dataset.layer));
    }
  }
  view.onclick = event => {
    const plane = event.target.closest('.plane');
    if (plane) select(index === Number(plane.dataset.layer) ? 0 : Number(plane.dataset.layer));
  };
  get('previous-layer').onclick = () => select(index-1);
  get('next-layer').onclick = () => select(index+1);
  const motion = get('motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function pause(value) {
    view.classList.toggle('paused', value);
    motion.setAttribute('aria-label', value ? 'Play animation' : 'Pause animation');
    motion.querySelector('use').setAttribute('href', value ? '#play' : '#pause');
  }
  pause(reduced.matches);
  reduced.onchange = () => pause(reduced.matches);
  motion.onclick = () => pause(!view.classList.contains('paused'));
})();
