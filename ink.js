(() => {
  'use strict';
  const W = 320, H = 145, MAX_STROKES = 80, MAX_POINTS = 960;
  const palette = [
    ['栗子棕', '#664032'], ['草莓红', '#e65371'], ['橘子橙', '#eb9222'],
    ['薄荷绿', '#168674'], ['海湾蓝', '#3f80ca'], ['葡萄紫', '#9b63bd'],
  ];
  const number = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

  // Each stroke is [palette index, x, y, ...]. At most 8001 ASCII bytes in compact JSON.
  // Copy individual integers so neither supplied markup nor object properties survive.
  function sanitize(raw) {
    if (!Array.isArray(raw) || !raw.length || raw.length > MAX_STROKES) return null;
    const strokes = [];
    let remaining = MAX_POINTS;
    for (let i = 0; i < raw.length; i++) {
      const line = raw[i];
      if (!Array.isArray(line) || line.length < 3 || line.length % 2 === 0 ||
          line.length > remaining * 2 + 1 || !number(line[0], palette.length - 1)) return null;
      const stroke = [line[0]];
      for (let j = 1; j < line.length; j += 2) {
        const x = line[j], y = line[j + 1];
        if (!number(x, W) || !number(y, H)) return null;
        stroke.push(x, y);
        remaining--;
      }
      strokes.push(stroke);
    }
    return strokes;
  }

  function path(line) {
    const color = palette[line[0]][1];
    if (line.length === 3) {
      return '<circle cx="' + line[1] + '" cy="' + line[2] + '" r="2" fill="' + color + '"/>';
    }
    let d = 'M' + line[1] + ' ' + line[2];
    // Midpoint curves smooth out small fluctuations from drawing with a finger.
    for (let i = 3; i + 3 < line.length; i += 2) {
      d += 'Q' + line[i] + ' ' + line[i + 1] + ' ' + (line[i] + line[i + 2]) / 2 +
           ' ' + (line[i + 1] + line[i + 3]) / 2;
    }
    d += 'L' + line[line.length - 2] + ' ' + line[line.length - 1];
    return '<path d="' + d + '" stroke="' + color + '"/>';
  }

  function picture(strokes) {
    return '<svg class="pigink-picture" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 145" ' +
      'role="img" aria-label="手绘涂鸦" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">' +
      strokes.map(path).join('') + '</svg>';
  }

  function preview(raw) {
    const strokes = sanitize(raw);
    return strokes ? picture(strokes) : '';
  }

  function editor(raw) {
    const strokes = sanitize(raw) || [];
    const swatches = palette.map(([name, color], i) =>
      '<button type="button" data-pen="' + i + '" aria-label="' + name + '" aria-pressed="' +
      (i === 0) + '" style="--pigink-color:' + color + '"><i></i></button>').join('');
    return '<section class="pigink" aria-label="手账涂鸦">' +
      '<div class="pigink-tools"><b>小画板</b>' +
        '<button type="button" data-ink="undo"><span aria-hidden="true">↶</span> 撤销</button>' +
        '<button type="button" data-ink="clear">清空</button></div>' +
      '<div class="pigink-paper">' + picture(strokes) + '</div>' +
      '<div class="pigink-pens" role="group" aria-label="选择画笔颜色">' + swatches + '</div>' +
      '<div class="pigink-note" role="status"></div>' +
      '<div class="pigink-footer"><button type="button" data-ink="cancel" class="sub">取消</button>' +
      '<button type="button" data-ink="save" class="primary">保存涂鸦</button></div></section>';
  }

  function bind(root, raw, onSave, onCancel) {
    const panel = root.matches?.('.pigink') ? root : root.querySelector('.pigink');
    const paper = panel.querySelector('.pigink-paper');
    const canvas = paper.querySelector('svg');
    const note = panel.querySelector('.pigink-note');
    const undo = panel.querySelector('[data-ink="undo"]');
    const clear = panel.querySelector('[data-ink="clear"]');
    let lines = sanitize(raw) || [], cleared = null, color = 0, active = null;
    let count = lines.reduce((n, line) => n + (line.length - 1) / 2, 0);
    const full = () => count >= MAX_POINTS || lines.length >= MAX_STROKES;
    function controls() {
      clear.disabled = !lines.length;
      undo.disabled = !lines.length && !cleared;
      note.textContent = full() ? '纸上画满啦，可以保存，或撤销几笔再画。' :
        !lines.length && cleared ? '保存后将移除这张涂鸦，撤销可恢复。' :
        palette[color][0] + ' · 在纸上画一画，也可以点出小圆点。';
    }
    function redraw() {
      canvas.innerHTML = lines.map(path).join('');
      count = lines.reduce((n, line) => n + (line.length - 1) / 2, 0);
      controls();
    }
    function plot(e, final) {
      if (!active || active.id !== e.pointerId || count >= MAX_POINTS) return;
      const {box, line} = active;
      const x = Math.round(Math.max(0, Math.min(W, (e.clientX - box.left) * W / box.width)));
      const y = Math.round(Math.max(0, Math.min(H, (e.clientY - box.top) * H / box.height)));
      if (!number(x, W) || !number(y, H)) return;
      if (line.length > 1) {
        const dx = x - line[line.length - 2], dy = y - line[line.length - 1];
        if (dx * dx + dy * dy < (final ? 1 : 6)) return;
      }
      line.push(x, y);
      count++;
      // Only redraw the current stroke. Other strokes stay on the page untouched.
      active.layer.innerHTML = path(line);
    }
    paper.onpointerdown = e => {
      if (active || e.button !== 0 || full()) return;
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      e.preventDefault();
      paper.setPointerCapture(e.pointerId);
      const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      canvas.appendChild(layer);
      const line = [color];
      lines.push(line);
      active = {id: e.pointerId, box, line, layer};
      plot(e, true);
    };
    paper.onpointermove = e => plot(e, false);
    function finish(e) {
      if (!active || active.id !== e.pointerId) return;
      if (e.type === 'pointerup') plot(e, true);
      if (active.line.length < 3) lines.pop();
      active = null;
      controls();
    }
    paper.onpointerup = paper.onpointercancel = paper.onlostpointercapture = finish;
    panel.onclick = e => {
      const button = e.target.closest('button');
      if (!button || button.disabled || active) return;
      if (button.hasAttribute('data-pen')) {
        color = Number(button.dataset.pen);
        for (const pen of panel.querySelectorAll('[data-pen]')) {
          pen.setAttribute('aria-pressed', String(pen === button));
        }
        controls();
        return;
      }
      switch (button.dataset.ink) {
        case 'undo':
          if (lines.length) lines.pop();
          else if (cleared) { lines = cleared; cleared = null; }
          redraw();
          break;
        case 'clear':
          cleared = lines;
          lines = [];
          redraw();
          break;
        case 'cancel': onCancel(); break;
        case 'save': {
          const ink = sanitize(lines);
          if (lines.length && !ink) {
            note.textContent = '有一笔没画好，请撤销后再试。';
          } else if (!onSave(ink)) {
            note.textContent = '保存失败了，画还在这里，请再试一次。';
          }
          break;
        }
      }
    };
    controls();
  }
  globalThis.PigInk = {sanitize, preview, editor, bind};
})();
