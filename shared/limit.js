/* Bảng hướng dẫn + giới hạn lượt, thời gian. Dùng chung cho mọi game.
   Cách gắn: <script src="../shared/limit.js" data-game="..."></script>
   Game gọi GameLimit.turn(ms) khi bé xong một lượt. */
(function () {
  var tag = document.currentScript, id = tag.dataset.game;
  var CFG = window.LIMIT_CONFIG, G = CFG && CFG.games[id];
  window.GameLimit = { turn: function () {} };
  if (!G) { console.warn('GameLimit: thiếu cấu hình cho', id); return; }

  var KEY = 'khuVuon.gioiHan', memory = null, ON = CFG.batGioiHan;
  var SESSION = CFG.phutMoiPhien * 60000, REST = CFG.phutNghi * 60000;
  var playing = false, ending = false, endsAt = 0, layer, hud, shown = 'guide';

  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function load() {
    var s = memory;
    try { s = JSON.parse(localStorage.getItem(KEY)) || s; } catch (e) {}
    s = s || { day: today(), sessions: 0, start: 0, turns: {} };
    if (s.day !== today()) { s.day = today(); s.sessions = 0; }
    return s;
  }
  function save(s) { memory = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function status() {
    var s = load(), now = Date.now(), used = s.turns[id] || 0;
    if (s.start && now < s.start + SESSION) return { kind: used >= G.luot ? 'noTurns' : 'active', s: s };
    var rested = !s.start || now >= s.start + SESSION + REST;
    if (s.sessions >= CFG.phienMoiNgay) return { kind: 'dayDone', s: s };
    return rested ? { kind: 'ready', s: s } : { kind: 'rest', s: s, until: s.start + SESSION + REST };
  }

  function el(name, cls, text) {
    var e = document.createElement(name);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function screen(kind) {
    var st = status(), box = el('div', 'gl-box');
    shown = kind;
    layer.className = 'gl-layer';
    layer.textContent = '';
    layer.appendChild(box);
    var add = function (tagName, text, cls) { box.appendChild(el(tagName, cls, text)); };
    var button = function (text, fn) {
      var b = el('button', 'gl-btn', text);
      b.type = 'button'; b.onclick = fn; box.appendChild(b); b.focus();
    };
    var home = function () { var a = el('a', 'gl-btn gl-home', '🏠 Về trang chủ'); a.href = '../index.html'; box.appendChild(a); };

    if (kind === 'guide') {
      add('div', G.icon, 'gl-icon');
      add('h2', G.ten);
      var list = el('ol');
      G.buoc.forEach(function (t) { list.appendChild(el('li', '', t)); });
      box.appendChild(list);
      if (ON) {
        var left = CFG.phienMoiNgay - st.s.sessions;
        add('p', 'Mỗi phiên ' + CFG.phutMoiPhien + ' phút, game này ' + G.luot + ' lượt. ' +
          (st.kind === 'active' ? 'Phiên đang chơi còn ' + Math.ceil((st.s.start + SESSION - Date.now()) / 60000) + ' phút.' : 'Hôm nay còn ' + left + ' phiên.'));
      }
      add('p', '👨‍👩‍👧 Ba mẹ ngồi cùng bé, cho bé ngồi cách xa màn hình nhé.', 'gl-note');
      button(playing ? '▶ Chơi tiếp' : '▶ Bắt đầu', start);
    } else if (kind === 'noTurns') {
      add('div', '🌟', 'gl-icon');
      add('h2', 'Bé chơi đủ lượt game này rồi!');
      add('p', 'Mình đứng dậy vươn vai, rồi chọn trò khác nhé.');
      home();
    } else {
      add('div', '🌳', 'gl-icon');
      add('h2', 'Mắt nghỉ ngơi nào!');
      add('p', 'Bé đứng dậy vận động, nhìn ra xa một chút nhé.');
      var now = status();
      add('p', now.kind === 'dayDone' ? 'Hôm nay mình chơi đủ rồi. Hẹn bé ngày mai!' :
        now.kind === 'rest' ? 'Chơi lại sau ' + Math.ceil((now.until - Date.now()) / 60000) + ' phút nữa.' : 'Mở lại game khi bé đã nghỉ nhé.', 'gl-note');
      home();
    }
  }
  function close() { shown = ''; layer.className = 'gl-layer gl-off'; layer.textContent = ''; }

  function start() {
    if (playing) { close(); return; }
    if (ON) {
      var st = status();
      if (st.kind !== 'ready' && st.kind !== 'active') { screen(st.kind); return; }
      if (st.kind === 'ready') { st.s.start = Date.now(); st.s.sessions++; st.s.turns = {}; save(st.s); }
      endsAt = st.s.start + SESSION;
    }
    playing = true;
    close();
    /* Bấm hộ nút bắt đầu riêng của game (nếu có), trong cùng một lần chạm để mở được âm thanh */
    var own = tag.dataset.start && document.querySelector(tag.dataset.start);
    if (own) own.click();
    update();
  }

  /* Chặn thao tác ngay, hiện màn hình kết thúc sau khi bé xem xong lời khen */
  function finish(kind, ms) {
    if (ending) return;
    ending = true;
    shown = 'shield';
    layer.className = 'gl-layer gl-clear';
    layer.textContent = '';
    setTimeout(function () {
      if (window.speechSynthesis) speechSynthesis.cancel();
      screen(kind);
    }, ms);
  }

  window.GameLimit.turn = function (ms) {
    if (!ON || !playing || ending) return;
    var s = load();
    s.turns[id] = (s.turns[id] || 0) + 1;
    save(s);
    update();
    if (Date.now() >= endsAt) finish('rest', ms || 0);
    else if (s.turns[id] >= G.luot) finish('noTurns', ms || 0);
  };

  function update() {
    if (!hud) return;
    var text = hud.firstChild;
    if (!ON || !playing) { text.textContent = ''; text.hidden = true; return; }
    var turns = Math.max(0, G.luot - (load().turns[id] || 0));
    var min = Math.max(0, Math.ceil((endsAt - Date.now()) / 60000));
    var soon = min <= CFG.phutCanhBao || (G.luot > 1 && turns <= 1);
    text.hidden = false;
    text.textContent = (soon ? '⏳ Sắp nghỉ rồi nhé · ' : '') + turns + ' lượt · ' + min + ' phút';
    text.className = soon ? 'gl-soon' : '';
    var grace = (G.choLuotDangDo || CFG.choLuotDangDo) * 1000;
    if (Date.now() >= endsAt + grace) finish('rest', 0);
  }

  /* Khi đang có bảng che, phím không được lọt xuống game (script này nạp trước game) */
  ['keydown', 'keyup'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      if (!shown || e.key === 'Tab') return;
      e.stopImmediatePropagation();
      var onButton = layer && layer.contains(document.activeElement) && (e.key === 'Enter' || e.key === ' ');
      if (!onButton) e.preventDefault();
    }, true);
  });

  var css = '.gl-layer{position:fixed;inset:0;top:0;left:0;right:0;bottom:0;z-index:2147483000;display:flex;overflow:auto;padding:12px;background:rgba(20,50,80,.75);touch-action:auto;font-family:"Baloo 2",system-ui,sans-serif;text-align:center}' +
    '.gl-layer.gl-off{display:none}.gl-layer.gl-clear{background:transparent}' +
    '.gl-box{margin:auto;box-sizing:border-box;width:100%;max-width:560px;background:#fffdf3;color:#24405f;border:8px solid #ffc928;border-radius:32px;padding:16px 20px}' +
    '.gl-box h2{margin:4px 0;font-size:28px;line-height:1.3}.gl-icon{font-size:52px;line-height:1.2}' +
    '.gl-box ol{display:inline-block;text-align:left;margin:8px 0;padding-left:28px;font-size:21px;font-weight:700;line-height:1.6}' +
    '.gl-box p{margin:6px 0;font-size:18px;font-weight:700}.gl-note{color:#8a4b00}' +
    '.gl-btn{display:inline-block;margin-top:8px;font:800 28px "Baloo 2",system-ui,sans-serif;color:#fff;background:#1f8a43;border:0;border-radius:99px;padding:8px 32px;box-shadow:0 5px 0 #12602c;cursor:pointer;text-decoration:none}' +
    '.gl-home{background:#2d6fb5;box-shadow:0 5px 0 #1c4a7d}' +
    '.gl-hud{position:fixed;z-index:2147482000;display:flex;gap:6px;align-items:center;pointer-events:none;font:800 14px "Baloo 2",system-ui,sans-serif}' +
    '.gl-hud span{background:rgba(255,255,255,.92);color:#24405f;border-radius:99px;padding:2px 10px}.gl-hud span.gl-soon{background:#ffd54a}.gl-hud span[hidden]{display:none}' +
    '.gl-hud button{pointer-events:auto;width:32px;height:32px;border-radius:50%;border:2px solid #24405f;background:#fff;padding:0;cursor:pointer;font-size:16px}';

  /* Chừa một dải ở đáy màn hình để thanh đếm lượt không đè lên nút của game */
  var ROOM = {
    latTheConVat: ':root{padding-bottom:40px!important}',
    nhanBietHinhDang: 'body{padding-bottom:40px!important}',
    bePhanBietDungSai: 'body{padding-bottom:44px!important}',
    doVuiConVat: '.app{padding-bottom:40px!important}',
    phanLoaiConVat: '.bin{bottom:40px!important}'
  };

  function mount() {
    var style = el('style', '', css + (ROOM[id] || ''));
    document.head.appendChild(style);
    layer = el('div', 'gl-layer');
    layer.setAttribute('role', 'dialog');
    hud = el('div', 'gl-hud');
    var help = el('button', '', '❓');
    help.type = 'button';
    help.setAttribute('aria-label', 'Xem hướng dẫn');
    help.onclick = function () { help.blur(); if (!ending) screen('guide'); };
    hud.appendChild(el('span'));
    hud.appendChild(help);
    var pos = tag.dataset.hud || 'bl';
    hud.style[pos.charAt(0) === 't' ? 'top' : 'bottom'] = '4px';
    hud.style[pos.charAt(1) === 'l' ? 'left' : 'right'] = '6px';
    document.body.appendChild(hud);
    document.body.appendChild(layer);
    var st = status();
    screen(!ON || st.kind === 'ready' || st.kind === 'active' ? 'guide' : st.kind);
    update();
    setInterval(update, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
