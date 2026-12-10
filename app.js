(function () {
  'use strict';
  const C = window.Contrast;
  const $ = (id) => document.getElementById(id);

  const els = {
    fgColor: $('fg-color'), fgHex: $('fg-hex'),
    bgColor: $('bg-color'), bgHex: $('bg-hex'),
    preview: $('preview'), ratio: $('ratio'), checks: $('checks'),
    fix: $('fix'), fixes: $('fixes'), swap: $('swap'),
  };

  const state = { fg: '#5b6b7a', bg: '#f4f1ea' };

  const CHECKS = [
    ['aaNormal', 'AA · normal text', 4.5],
    ['aaLarge', 'AA · large text', 3],
    ['aaaNormal', 'AAA · normal text', 7],
    ['aaaLarge', 'AAA · large text', 4.5],
    ['uiComponents', 'UI components', 3],
  ];

  function readHash() {
    const m = location.hash.match(/^#([0-9a-f]{6})-([0-9a-f]{6})$/i);
    if (m) {
      state.fg = '#' + m[1].toLowerCase();
      state.bg = '#' + m[2].toLowerCase();
    }
  }

  function writeHash() {
    history.replaceState(null, '', '#' + state.fg.slice(1) + '-' + state.bg.slice(1));
  }

  function render() {
    const fg = C.parseHex(state.fg);
    const bg = C.parseHex(state.bg);
    els.fgColor.value = state.fg;
    els.bgColor.value = state.bg;
    els.preview.style.color = state.fg;
    els.preview.style.background = state.bg;

    const r = C.ratio(fg, bg);
    const shown = Math.floor(r * 100) / 100; // never round a failing ratio up to a pass
    els.ratio.textContent = shown.toFixed(2);

    const g = C.grade(r);
    els.checks.innerHTML = '';
    for (const [key, label, min] of CHECKS) {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = label + ' (' + min + ':1)';
      const badge = document.createElement('span');
      badge.className = 'badge ' + (g[key] ? 'pass' : 'fail');
      badge.textContent = g[key] ? 'PASS' : 'FAIL';
      li.append(name, badge);
      els.checks.append(li);
    }

    renderFixes(fg, bg, r);
    writeHash();
  }

  function renderFixes(fg, bg, r) {
    els.fixes.innerHTML = '';
    const targets = [[4.5, 'AA'], [7, 'AAA']].filter(([t]) => r < t);
    for (const [t, label] of targets) {
      const s = C.suggest(fg, bg, t);
      if (!s) continue;
      const hex = C.toHex(s);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fix-btn';
      btn.title = 'Use ' + hex + ' as the text colour';
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.style.background = hex;
      const code = document.createElement('code');
      code.textContent = hex;
      const small = document.createElement('small');
      small.textContent = label + ' · ' + (Math.floor(C.ratio(s, bg) * 100) / 100).toFixed(2) + ':1';
      btn.append(chip, code, small);
      btn.addEventListener('click', () => { state.fg = hex; els.fgHex.value = hex; render(); });
      els.fixes.append(btn);
    }
    els.fix.hidden = els.fixes.children.length === 0;
  }

  function bindHex(input, key) {
    input.addEventListener('input', () => {
      const c = C.parseHex(input.value);
      input.classList.toggle('invalid', !c);
      if (c) { state[key] = C.toHex(c); render(); }
    });
    input.addEventListener('blur', () => {
      input.value = state[key];
      input.classList.remove('invalid');
    });
  }

  function bindPicker(picker, input, key) {
    picker.addEventListener('input', () => {
      state[key] = picker.value.toLowerCase();
      input.value = state[key];
      input.classList.remove('invalid');
      render();
    });
  }

  bindHex(els.fgHex, 'fg');
  bindHex(els.bgHex, 'bg');
  bindPicker(els.fgColor, els.fgHex, 'fg');
  bindPicker(els.bgColor, els.bgHex, 'bg');

  els.swap.addEventListener('click', () => {
    [state.fg, state.bg] = [state.bg, state.fg];
    els.fgHex.value = state.fg;
    els.bgHex.value = state.bg;
    render();
  });

  readHash();
  els.fgHex.value = state.fg;
  els.bgHex.value = state.bg;
  render();
})();
