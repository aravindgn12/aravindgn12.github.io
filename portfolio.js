(() => {
  const get = id => document.getElementById(id);
  const element = (tag, text, className = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    return el;
  };
  const theme = get('theme');
  function setTheme(dark) {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-label', dark ? 'Use light theme' : 'Use dark theme');
    theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    document.querySelector('meta[name=theme-color]').content = dark ? '#0b1018' : '#fbfcff';
  }
  let dark = true;
  try { dark = localStorage.getItem('theme') !== 'light'; } catch {}
  setTheme(dark);
  theme.onclick = () => {
    setTheme(document.documentElement.dataset.theme !== 'dark');
    try { localStorage.setItem('theme', document.documentElement.dataset.theme); } catch {}
  };
  const menu = get('menu');
  const nav = get('nav');
  function toggleNav(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('expanded', open);
    menu.querySelector('use').setAttribute('href', open ? '#close' : '#bars');
  }
  menu.onclick = () => {
    const open = !nav.classList.contains('expanded');
    toggleNav(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  };
  document.addEventListener('focusin', event => {
    if (!nav.contains(event.target) && event.target !== menu) toggleNav(false);
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleNav(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('expanded')) {
      toggleNav(false);
      menu.focus();
    }
  });

  function payroll() {
    const amount = get('amount');
    const approve = get('approve');
    const reviewers = ['A', 'B', 'C'];
    let votes, rejected;
    function render() {
      const total = amount.valueAsNumber;
      const valid = amount.validity.valid;
      const needed = total <= 1000000 ? 1 : total < 2500000 ? 2 : 3;
      const done = rejected || votes >= needed;
      approve.disabled = get('reject').disabled = !valid || done;
      approve.textContent = valid && !done ? `Approve as reviewer ${reviewers[votes]}` : 'Approve';
      get('steps').replaceChildren();
      if (!valid) {
        get('paystate').textContent = 'Check the batch total';
        get('rule').textContent = 'Enter a whole number from 1 to 999,999,999.';
        return;
      }
      get('paystate').textContent = rejected ? 'Rejected' : done ? 'Approved' : `Pending · ${votes} of ${needed} approvals`;
      get('rule').textContent = rejected ? 'The batch closes without a debit.' :
        done ? 'All required reviewers approved. The portal would now debit the simulated balance.' :
        [
          'Up to and including ₹1,000,000, one reviewer can approve the batch.',
          'Above ₹1,000,000 and below ₹2,500,000, two different reviewers must approve.',
          'At ₹2,500,000 and above, three different reviewers must approve.'
        ][needed - 1];
      reviewers.slice(0, needed).forEach((name, i) => {
        const prefix = i < votes ? '✓ ' : rejected && i === votes ? '✕ ' : '';
        get('steps').append(element('span', prefix + 'Reviewer ' + name, i < votes ? 'active' : ''));
      });
    }
    function restart() {
      votes = 0;
      rejected = false;
      render();
    }
    amount.oninput = restart;
    for (const preset of document.querySelectorAll('[data-amount]')) {
      preset.onclick = () => { amount.value = preset.dataset.amount; restart(); };
    }
    approve.onclick = () => { votes++; render(); };
    get('reject').onclick = () => { rejected = true; render(); };
    get('reset').onclick = () => { amount.value = amount.defaultValue; restart(); };
    restart();
  }

  function catalog() {
    const books = [
      ['Sea & Sky', 'A. Example', 'Blue Press', '2024-02-29', 'Art · Painting · Paperback'],
      ['The Night Garden', 'R. Vale', 'Fern House', '2022-06-12', 'Science · Botany · Hardcover'],
      ['Patterns in Water', 'M. Sen', 'Blue Press', '2023-09-08', 'Art · Photography · Hardcover'],
      ['A Map of Small Things', 'T. Reed', 'North Editions', '2024-10-03', 'Fiction · Short stories · Paperback'],
      ['Field Notes on Clouds', 'R. Vale', 'North Editions', '2025-04-22', 'Science · Weather · Hardcover']
    ];
    const query = get('query');
    function search() {
      const term = query.value.trim().toLowerCase();
      const results = books.filter(row => row.slice(0, 4).some(value => value.toLowerCase().includes(term)));
      get('matches').textContent = results.length + (results.length === 1 ? ' book' : ' books');
      get('books').replaceChildren();
      if (!results.length) get('books').append(element('p', 'No matches. Try “Blue Press” or “2024”.'));
      for (const [title, author, publisher, date, subjects] of results) {
        const book = document.createElement('details');
        const heading = element('summary', title);
        heading.append(element('span', author));
        book.append(heading, element('p', publisher + ' · ' + date), element('p', subjects));
        get('books').append(book);
      }
    }
    query.oninput = search;
    get('clear').onclick = () => { query.value = ''; search(); query.focus(); };
    search();
  }

  function ml() {
    const images = [
      ['Prepare an image', 'The training script resizes each RGB image to 300 × 300 pixels. EfficientNet handles pixel scaling internally.', ['300', '×', '300', '×', '3']],
      ['Extract visual features', 'During training, the ImageNet weights in EfficientNetB3 stay fixed. Global average pooling reduces each feature map to one value.', ['RGB', '→', 'EfficientNetB3', '→', 'Pool']],
      ['Score four classes', 'The head uses dropout during training and softmax to produce four scores that sum to one. The CPU check verifies their shape and sum. It does not measure accuracy.', ['Glioma', 'Meningioma', 'No tumor', 'Pituitary']]
    ];
    const tokens = ['Start', 'प', '◌ा', 'न', '◌ी'];
    const lesson = get('lesson');
    const copy = element('div', '');
    copy.setAttribute('aria-live', 'polite');
    const controls = element('div', '', 'actions');
    const previous = element('button', 'Previous', 'button outlined');
    const counter = element('span', '');
    const next = element('button', 'Next →', 'button primary');
    controls.append(previous, counter, next);
    lesson.append(copy, controls);
    let step = 0, vision = false;
    function render() {
      const count = vision ? images.length : tokens.length;
      const target = tokens[step+1] || 'End';
      const [title, body, parts] = vision ? images[step] : [
        'Water → पानी',
        `The decoder can see the English word and the highlighted input tokens. Its next training target is “${target}”. Striped tokens are hidden by the causal mask.`,
        tokens
      ];
      const row = element('div', '', 'tokens');
      parts.forEach((token, i) => {
        const masked = !vision && i > step;
        const tile = element('span', token, masked ? 'masked' : 'active');
        if (masked) tile.setAttribute('aria-label', token + ' hidden');
        row.append(tile);
      });
      copy.replaceChildren(element('h3', title), row, element('p', body));
      if (!vision) copy.append(element('p', 'The baseline splits Hindi into Unicode code points. Dotted circles show where vowel signs attach.'));
      previous.disabled = step === 0;
      next.textContent = step === count - 1 ? 'Restart' : 'Next →';
      counter.textContent = `${step+1} / ${count}`;
      get('disclaimer').textContent = vision ? 'Educational diagram only. No inference or clinical use.' : 'Training example only. No live translation.';
      const path = vision ? 'brain-tumor-classification' : 'english-hindi-translation';
      get('source').href = get('ml').querySelector('.source').href + '/blob/main/' + path + '/train.py';
    }
    for (const tab of [get('language'), get('vision')]) {
      tab.onclick = () => {
        vision = tab === get('vision');
        get('language').setAttribute('aria-pressed', !vision);
        get('vision').setAttribute('aria-pressed', vision);
        step = 0;
        render();
      };
    }
    previous.onclick = () => { step--; render(); };
    next.onclick = () => { step = (step + 1) % (vision ? images.length : tokens.length); render(); };
    render();
  }

  const projects = new Map([['payroll', payroll], ['catalog', catalog], ['ml', ml]]);
  const viewer = get('viewer');
  const share = get('share');
  const status = share.querySelector('span');
  const views = document.querySelectorAll('[data-view]');
  const sections = Array.from(nav.querySelectorAll('a'), link => get(link.hash.slice(1)));
  let current, shareTimer, opener;
  function highlight() {
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    let section = sections.filter(el => el.getBoundingClientRect().top <= innerHeight*.35).pop();
    if (bottom) section = get(location.hash === '#education' ? 'education' : 'contact');
    for (const link of nav.querySelectorAll('a')) {
      if (link.hash === '#' + section?.id) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', highlight, {passive:true});
  window.addEventListener('resize', highlight);
  window.addEventListener('hashchange', highlight);
  highlight();

  const matchView = hash => /^#(?:(demo)-(payroll|catalog|ml)|(preview)-(payroll|catalog)|(architecture)-(payroll))$/.exec(hash);
  function showProject(id, view) {
    const project = get(id);
    const isDemo = view === 'demo';
    const isImage = view === 'preview';
    if (id !== current) {
      current = id;
      get('viewer-title').textContent = project.querySelector('h3').textContent;
      get('source').href = project.querySelector('.source').href;
      get('stage').replaceChildren(get(id + '-demo').content.cloneNode(true));
      get('disclaimer').textContent = id === 'catalog' ? 'Fictional books. Search runs in this browser.' : 'Local simulation. No payments are sent.';
      projects.get(id)();
    }
    viewer.dataset.mode = view;
    get('stage').hidden = !isDemo;
    get('disclaimer').hidden = !isDemo;
    get('preview').hidden = !isImage;
    viewer.querySelector('.art').hidden = view !== 'architecture';
    if (isImage) {
      const img = project.querySelector('img');
      const full = get('preview').querySelector('img');
      full.src = img.src;
      full.alt = img.alt;
      get('original').href = img.src;
    }
    viewer.querySelector('.views').hidden = id === 'ml';
    for (const tab of views) {
      tab.href = '#' + tab.dataset.view + '-' + id;
      tab.hidden = !matchView(tab.hash);
      if (tab.dataset.view === view) tab.setAttribute('aria-current','true');
      else tab.removeAttribute('aria-current');
    }
    status.textContent = 'Copy link';
    viewer.querySelector('.panel').scrollTop = 0;
    if (!viewer.open) viewer.showModal();
  }
  function route() {
    const hash = location.hash;
    if (matchView(hash)) {
      const [view,id] = hash.slice(1).split('-');
      if (!viewer.open && !opener) get(id).scrollIntoView({behavior:'instant',block:'center'});
      showProject(id,view);
    } else if (viewer.open) {
      viewer.close();
      if (opener) opener.focus({preventScroll:true});
      opener = null;
    }
  }
  // Each project gets a single history entry. Switching views preserves the
  // running example. Back returns to the same project and scroll position.
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !matchView(link.hash) || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!viewer.open) {
      opener = link;
      history.pushState({project:true},'',link.hash);
    } else history.replaceState(history.state,'',link.hash);
    route();
  });
  function dismiss() {
    if (opener && history.state?.project) {
      history.back();
    } else {
      const project = get(current);
      history.replaceState(null,'','#work');
      route();
      project.querySelector('.story .button').focus({preventScroll:true});
      project.scrollIntoView({behavior:'instant', block:'center'});
    }
  }
  get('dismiss').onclick = dismiss;
  viewer.oncancel = e => { e.preventDefault(); dismiss(); };
  viewer.onclick = e => {
    const rect = viewer.getBoundingClientRect();
    if (e.target === viewer && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) dismiss();
  };
  share.onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Copied';
      clearTimeout(shareTimer);
      shareTimer = setTimeout(() => { status.textContent = 'Copy link'; }, 2200);
    } catch {
      window.prompt('Copy the project link', location.href);
    }
  };
  window.addEventListener('hashchange',route);
  route();
})();
