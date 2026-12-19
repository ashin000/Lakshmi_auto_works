(() => {
  'use strict';

  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  let tamil = false;
  const language = one('#language');
  const form = one('#message-form');
  const draft = one('#draft');
  const menu = one('#menu');
  const nav = one('#primary');

  // Each page contains its English copy and the corresponding Tamil text.
  const words = all('[data-ta]').map(el => [el, el.textContent]);
  const hints = all('[data-placeholder-ta]').map(el => [el, el.placeholder]);
  const labels = [
    ['#primary', 'Main', 'முதன்மை'],
    ['.footer nav', 'Footer', 'அடிக்குறிப்பு'],
    ['#prev', 'Previous photo', 'முந்தைய படம்'],
    ['#next', 'Next photo', 'அடுத்த படம்'],
    ['.slider', 'Service photos', 'சேவைப் படங்கள்'],
    ['#filters', 'Filter by symptom', 'பிரச்சினையைத் தேர்ந்தெடுக்கவும்']
  ];

  function refreshHours() {
    const state = Workshop.hours(new Date(), tamil);
    all('[data-hours]').forEach(el => {
      el.hidden = false;
      el.textContent = state.label;
    });
    all('[data-days]').forEach(row => {
      row.classList.toggle('current', row.dataset.days.includes(String(state.day)));
    });
  }

  function setLanguage(useTamil) {
    tamil = useTamil;
    document.documentElement.lang = tamil ? 'ta' : 'en-IN';
    words.forEach(([el, english]) => { el.textContent = tamil ? el.dataset.ta : english; });
    hints.forEach(([el, english]) => { el.placeholder = tamil ? el.dataset.placeholderTa : english; });
    labels.forEach(([selector, en, ta]) => {
      const el = one(selector);
      if (el) el.setAttribute('aria-label', tamil ? ta : en);
    });
    const label = language.querySelector('span');
    label.lang = tamil ? 'en' : 'ta';
    label.textContent = tamil ? 'English' : 'தமிழ்';
    language.hidden = false;
    all('.notice, #result-count, #slide-label').forEach(el => { el.textContent = ''; });
    setMenu(false);
    refreshHours();
    if (draft && !draft.hidden) prepare();
    if (form) {
      one('#issue').setCustomValidity('');
      one('#vehicle').setCustomValidity('');
    }
  }

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open
      ? (tamil ? 'மூடு' : 'Close menu')
      : (tamil ? 'பட்டியல்' : 'Open menu'));
    nav.classList.toggle('open', open);
  }

  document.body.classList.add('has-menu');
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open) nav.querySelector('a').focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.masthead')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) setMenu(false);
  });
  language.addEventListener('click', () => {
    setLanguage(!tamil);
    try { localStorage.setItem('lekshmi-lang', tamil ? 'ta' : 'en'); }
    catch { /* Keep the toggle functional when storage is unavailable. */ }
  });

  const gallery = one('.slider');
  if (gallery) {
    const slides = all('.slide');
    const captions = [
      ['LED headlamp', 'முன்விளக்கு'],
      ['Battery testing', 'பேட்டரி சோதனை'],
      ['Alternator', 'ஆல்டர்னேட்டர்']
    ];
    let current = 0;
    function move(by) {
      current = (current + by + slides.length) % slides.length;
      slides.forEach((el, index) => el.classList.toggle('is-active', index === current));
      one('#number').textContent = String(current + 1).padStart(2, '0');
      one('.meter').style.setProperty('--progress', (current + 1) * 100 / slides.length + '%');
      one('#slide-label').textContent = captions[current][tamil ? 1 : 0];
    }
    one('#next').addEventListener('click', () => move(1));
    one('#prev').addEventListener('click', () => move(-1));
    gallery.hidden = false;
  }

  const filters = one('#filters');
  if (filters) {
    const cards = all('[data-topics]');
    function filter(topic) {
      let count = 0;
      for (const card of cards) {
        card.hidden = topic !== 'all' && !card.dataset.topics.split(' ').includes(topic);
        if (!card.hidden) count++;
      }
      all('[data-filter]').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === topic));
      });
      one('#result-count').textContent = count + (tamil ? ' சேவைகள்' : ' matching services');
    }
    filters.addEventListener('click', event => {
      const button = event.target.closest('[data-filter]');
      if (button) filter(button.dataset.filter);
    });
    window.addEventListener('hashchange', () => {
      const card = cards.find(el => '#' + el.id === location.hash);
      if (card && card.hidden) {
        filter('all');
        card.scrollIntoView();
      }
    });
    filters.hidden = false;
  }

  function prepare() {
    const service = one('#service');
    const message = Workshop.makeMessage(
      one('#vehicle').value,
      service.value ? service.selectedOptions[0].textContent : '',
      one('#issue').value,
      tamil
    );
    one('#message').value = message;
    one('#message').scrollTop = 0;
    one('#message-status').textContent = '';
    form.hidden = true;
    draft.hidden = false;
  }

  if (form) {
    const choice = new URLSearchParams(location.search).get('service');
    const service = one('#service');
    if ([...service.options].some(option => option.value === choice)) service.value = choice;
    form.hidden = false;
    for (const field of [one('#issue'), one('#vehicle')]) {
      field.addEventListener('input', () => field.setCustomValidity(''));
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      for (const field of [one('#vehicle'), one('#issue')]) {
        if (!field.value.trim()) {
          field.setCustomValidity(tamil ? 'விவரங்களை நிரப்பவும்.' : 'Please enter some details.');
          field.reportValidity();
          return;
        }
      }
      prepare();
      one('#message').focus();
      one('#message').setSelectionRange(0, 0);
    });
    one('#edit').addEventListener('click', () => {
      form.hidden = false;
      draft.hidden = true;
      one('#vehicle').focus();
    });
  }

  all('[data-copy]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const id = button.dataset.copy;
      const source = document.getElementById(id);
      const output = document.getElementById(id + '-status');
      try {
        await navigator.clipboard.writeText(source.value || source.textContent);
        output.textContent = tamil ? 'நகலெடுக்கப்பட்டது.' : (id === 'address' ? 'Address copied.' : 'Message copied.');
      } catch {
        // Clipboard access varies on mobile and local file previews.
        if (id === 'message') {
          source.focus();
          source.select();
        } else {
          const range = document.createRange();
          range.selectNodeContents(source);
          const selection = window.getSelection();
          selection.removeAllRanges();
          selection.addRange(range);
        }
        output.textContent = tamil
          ? 'தேர்ந்தெடுத்த உரையை நகலெடுக்கவும்.'
          : 'Text selected. Use Copy on your device.';
      }
    });
  });

  let saved = null;
  try { saved = localStorage.getItem('lekshmi-lang'); } catch { /* English by default. */ }
  setLanguage(saved === 'ta');
  if (one('[data-hours]')) window.setInterval(refreshHours, 60000);
})();
