(() => {
  const get = id => document.getElementById(id);
  const dialog = get('demo');
  const element = (tag, text, className = '') => {
    const el = document.createElement(tag);
    el.textContent = text;
    el.className = className;
    return el;
  };
  get('theme').onclick = () => {
    const light = document.documentElement.dataset.theme !== 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    get('theme').setAttribute('aria-label', light ? 'Use dark theme' : 'Use light theme');
    get('theme').querySelector('use').setAttribute('href', light ? '#moon' : '#sun');
    document.querySelector('meta[name=theme-color]').content = light ? '#f7faff' : '#070b14';
  };

  const filters = document.querySelectorAll('[data-filter]');
  for (const button of filters) {
    button.onclick = () => {
      const filter = button.dataset.filter;
      filters.forEach(b => b.setAttribute('aria-pressed', b === button));
      for (const card of document.querySelectorAll('[data-type]')) {
        card.hidden = filter !== 'all' && card.dataset.type !== filter;
      }
    };
  }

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
      get('source').href = get('ml').querySelector('a').href + '/blob/main/' + path + '/train.py';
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
  function openDemo(id) {
    get('demo-title').textContent = get(id).querySelector('h3').textContent;
    get('demo-label').textContent = id === 'ml' ? 'Model walkthrough' : 'Interactive example';
    get('stage').replaceChildren(get(id + '-demo').content.cloneNode(true));
    get('source').href = get(id).querySelector('a').href;
    get('disclaimer').textContent = id === 'catalog' ? 'Fictional books. Search runs in this browser.' : 'Local simulation only. No payments are sent.';
    projects.get(id)();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  let previousHash = '#work';
  for (const button of document.querySelectorAll('[data-open]')) {
    button.onclick = () => {
      previousHash = location.hash;
      const id = button.dataset.open;
      history.replaceState(null, '', '#demo-' + id);
      openDemo(id);
    };
  }

  function followLink() {
    const id = location.hash.slice('#demo-'.length);
    if (!location.hash.startsWith('#demo-') || !projects.has(id)) {
      if (dialog.open) dismiss();
      return;
    }
    previousHash = '#work';
    document.querySelector('[data-filter="all"]').click();
    get(id).scrollIntoView({ block: 'center', behavior: 'instant' });
    get(id).querySelector('button').focus({preventScroll: true});
    openDemo(id);
  }
  get('dismiss').onclick = dismiss;
  dialog.oncancel = event => {
    event.preventDefault();
    dismiss();
  };
  dialog.onclick = event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) dismiss();
  };
  // Clean up synchronously. A queued close event could otherwise clear a new deep link.
  function dismiss() {
    dialog.close();
    get('stage').replaceChildren();
    if (location.hash.startsWith('#demo-')) {
      history.replaceState(null, '', location.pathname + location.search + previousHash);
    }
  }
  window.addEventListener('hashchange', followLink);
  followLink();
})();
