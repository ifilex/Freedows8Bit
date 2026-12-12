/* WineBOX Native Input Driver
   Detecta mandos Xbox, PlayStation, Nintendo, Steam Deck, Legion Go y
   genéricos. En apps nativas de WineBOX traduce el mando a teclado/mouse
   con una disposición tipo Steam Input. */
(function () {
  'use strict';
  if (window.WineBOXInputDriver) return;

  var LAYOUTS = {
    desktop: {
      label: 'Desktop',
      stick: { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
      dpad:  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
      a: 'Enter', b: 'Escape', x: 'Space', y: 'Tab',
      l: 'ControlLeft', r: 'ShiftLeft', start: 'Enter', select: 'Escape'
    },
    game: {
      label: 'Game',
      stick: { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' },
      dpad:  { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
      a: 'Space', b: 'Escape', x: 'ControlLeft', y: 'KeyE',
      l: 'ShiftLeft', r: 'KeyR', start: 'Enter', select: 'Tab'
    }
  };

  var KEY_META = {
    ArrowUp:['ArrowUp',38], ArrowDown:['ArrowDown',40], ArrowLeft:['ArrowLeft',37], ArrowRight:['ArrowRight',39],
    Enter:['Enter',13], Escape:['Escape',27], Space:[' ',32], Tab:['Tab',9],
    ShiftLeft:['Shift',16], ControlLeft:['Control',17], AltLeft:['Alt',18],
    KeyW:['w',87], KeyA:['a',65], KeyS:['s',83], KeyD:['d',68], KeyE:['e',69], KeyR:['r',82],
    KeyQ:['q',81], KeyF:['f',70], KeyC:['c',67], KeyV:['v',86], KeyX:['x',88], KeyZ:['z',90]
  };

  var enabled = true;
  var savedLayout = 'auto';
  try {
    var settings = JSON.parse(localStorage.getItem('wineboxSettings') || '{}');
    if (settings.inputDriverEnabled === false) enabled = false;
    if (settings.inputDriverLayout === 'game' || settings.inputDriverLayout === 'desktop') savedLayout = settings.inputDriverLayout;
  } catch (e) {}

  var keySources = {};
  var mouseSources = {};
  var device = null;
  var padIndex = null;
  var targetKey = '';
  var mouseX = 0;
  var mouseY = 0;
  var layoutOverride = savedLayout !== 'auto' ? savedLayout : null;
  var lastTime = 0;
  var widget = null;
  var widgetButton = null;
  var widgetPanel = null;
  var widgetIdleTimer = null;
  var widgetOpen = false;

  function getPads() {
    try { return navigator.getGamepads ? Array.prototype.slice.call(navigator.getGamepads()).filter(Boolean) : []; }
    catch (e) { return []; }
  }

  function detectDevice(pad) {
    var id = String(pad.id || '').toLowerCase();
    var ua = String(navigator.userAgent || '').toLowerCase();
    var type = 'generic';
    var label = 'Generic';

    if (/steam deck|steam virtual|valve|28de/.test(id) || /steam ?deck|steamos/.test(ua)) {
      type = 'steamdeck'; label = 'Steam Deck';
    } else if (/legion|lenovo|17ef/.test(id) || /legion/.test(ua)) {
      type = 'legion'; label = 'Legion Go';
    } else if (/xbox|xinput|microsoft|045e/.test(id)) {
      type = 'xbox'; label = 'Xbox';
    } else if (/dualsense|dualshock|playstation|sony|054c|wireless controller/.test(id)) {
      type = 'playstation'; label = 'PlayStation 5';
    } else if (/nintendo|switch|joy-con|pro controller|057e/.test(id)) {
      type = 'nintendo'; label = 'Nintendo Switch';
    } else if (/android/.test(ua)) {
      type = 'android'; label = 'Android';
    } else if (/windows/.test(ua)) {
      type = 'generic-windows'; label = 'Generic Windows';
    }

    // Muchos mandos internos de Legion Go se presentan como Xbox.
    // En Windows táctil y pantalla de handheld, usar el perfil Legion.
    if (type === 'xbox' && /windows/.test(ua) &&
        (navigator.maxTouchPoints || 0) > 0 &&
        window.screen && window.screen.width <= 2800 && window.screen.height <= 1800) {
      type = 'legion';
      label = 'Legion Go / Windows handheld';
    }
    return { type: type, label: label, id: pad.id || '' };
  }

  function isNintendo() { return device && device.type === 'nintendo'; }

  function getTaskManager() {
    try {
      if (typeof taskManager !== 'undefined' && taskManager) return taskManager;
    } catch (e) {}
    return window.taskManager || null;
  }

  function activeWindow() {
    var manager = getTaskManager();
    if (!manager || !manager.activeWindowId) return null;
    return (manager.openWindows || []).find(function (w) {
      return w && w.id === manager.activeWindowId;
    }) || null;
  }

  function isExcluded(win) {
    if (!win || !win.iframe) return true;
    var src = '';
    try { src = String(win.iframe.getAttribute('src') || ''); } catch (e) {}
    if (/webretro\.html|emulator\.html/i.test(src)) return true;
    if (/program manager/i.test(win.title || '')) return true;
    return false;
  }

  function appMeta(win) {
    var list = Array.isArray(window.appData) ? window.appData : [];
    return list.find(function (a) { return a && a.name === win.title; }) || null;
  }

  function layoutFor(win) {
    if (layoutOverride && LAYOUTS[layoutOverride]) return LAYOUTS[layoutOverride];
    var meta = appMeta(win);
    var category = meta && meta.category ? meta.category : 'apps';
    return (category === 'games' || category === 'arcade' || category === 'rts') ? LAYOUTS.game : LAYOUTS.desktop;
  }

  function overlaysOpen() {
    try {
      var launcher = document.getElementById('launcher');
      if (launcher && launcher.classList.contains('open')) return true;
      if (typeof isMenuOpen !== 'undefined' && isMenuOpen) return true;
      var modal = document.querySelector('.modal-overlay.visible, .settings-modal.visible');
      if (modal) return true;
    } catch (e) {}
    return false;
  }

  function keyEvent(code, down) {
    var meta = KEY_META[code] || [code, 0];
    var ev;
    try {
      ev = new KeyboardEvent(down ? 'keydown' : 'keyup', {
        code: code,
        key: meta[0],
        keyCode: meta[1],
        which: meta[1],
        bubbles: true,
        cancelable: true,
        composed: true
      });
    } catch (e) { return null; }
    try {
      Object.defineProperty(ev, 'keyCode', { value: meta[1] });
      Object.defineProperty(ev, 'which', { value: meta[1] });
    } catch (e) {}
    return ev;
  }

  function nativeSend(msg) {
    try {
      window.dispatchEvent(new CustomEvent('winebox-input', { detail: msg }));
    } catch (e) {}
    try {
      if (window.WineBOXInputNative && typeof window.WineBOXInputNative.input === 'function') {
        window.WineBOXInputNative.input(msg);
      }
    } catch (e) {}
  }

  function postToApp(win, msg) {
    try {
      var frameWindow = win.iframe.contentWindow;
      if (!frameWindow) return;
      msg.source = 'winebox-input-driver';
      frameWindow.postMessage(msg, '*');
    } catch (e) {}
  }

  function appDocument(win) {
    try {
      var doc = win.iframe.contentDocument;
      if (doc && doc.body) return doc;
    } catch (e) {}
    return null;
  }

  function dispatchToApp(win, code, down) {
    var ev = keyEvent(code, down);
    if (!ev) return;
    var doc = appDocument(win);
    if (doc) {
      var el = doc.querySelector('canvas') || doc.activeElement || doc.body;
      try { el.dispatchEvent(ev); } catch (e) {}
      return;
    }
    postToApp(win, { type: 'WB_KEY', code: code, key: KEY_META[code] ? KEY_META[code][0] : code, keyCode: KEY_META[code] ? KEY_META[code][1] : 0, down: down });
  }

  function dispatchMouse(win, dx, dy) {
    if (!dx && !dy) return;
    var doc = appDocument(win);
    if (doc) {
      var w = doc.defaultView || window;
      var maxX = w.innerWidth ? w.innerWidth - 1 : 0;
      var maxY = w.innerHeight ? w.innerHeight - 1 : 0;
      mouseX = Math.max(0, Math.min(maxX, mouseX + dx));
      mouseY = Math.max(0, Math.min(maxY, mouseY + dy));
      var el = null;
      try { el = doc.elementFromPoint(mouseX, mouseY); } catch (e) {}
      if (!el) el = doc.querySelector('canvas') || doc.activeElement || doc.body;
      var ev;
      try {
        ev = new MouseEvent('mousemove', {
          bubbles: true, cancelable: true, view: w,
          clientX: mouseX, clientY: mouseY
        });
        Object.defineProperty(ev, 'movementX', { value: dx });
        Object.defineProperty(ev, 'movementY', { value: dy });
      } catch (e) { return; }
      try { el.dispatchEvent(ev); } catch (e) {}
      try {
        if (typeof PointerEvent === 'function') {
          var pe = new PointerEvent('pointermove', {
            bubbles: true, cancelable: true, view: w,
            pointerId: 1, pointerType: 'mouse', isPrimary: true,
            clientX: mouseX, clientY: mouseY
          });
          Object.defineProperty(pe, 'movementX', { value: dx });
          Object.defineProperty(pe, 'movementY', { value: dy });
          el.dispatchEvent(pe);
        }
      } catch (e) {}
      return;
    }
    postToApp(win, { type: 'WB_MOUSE', dx: dx, dy: dy });
  }

  function dispatchClick(win, button, down) {
    var doc = appDocument(win);
    if (doc) {
      var w = doc.defaultView || window;
      var el = null;
      try { el = doc.elementFromPoint(mouseX, mouseY); } catch (e) {}
      if (!el) el = doc.querySelector('canvas') || doc.activeElement || doc.body;
      var ev;
      try {
        ev = new MouseEvent(down ? 'mousedown' : 'mouseup', {
          bubbles: true, cancelable: true, view: w,
          button: button, buttons: down ? (button === 2 ? 2 : 1) : 0,
          clientX: mouseX, clientY: mouseY
        });
      } catch (e) { return; }
      try { el.dispatchEvent(ev); } catch (e) {}
      try {
        if (typeof PointerEvent === 'function') {
          var pe = new PointerEvent(down ? 'pointerdown' : 'pointerup', {
            bubbles: true, cancelable: true, view: w,
            pointerId: 1, pointerType: 'mouse', isPrimary: true,
            button: button, buttons: down ? (button === 2 ? 2 : 1) : 0,
            clientX: mouseX, clientY: mouseY
          });
          el.dispatchEvent(pe);
        }
      } catch (e) {}
      if (!down && button === 0) {
        try { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: w, clientX: mouseX, clientY: mouseY })); } catch (e) {}
      }
      return;
    }
    postToApp(win, { type: 'WB_CLICK', button: button, down: down });
  }

  function setKey(source, code, down) {
    if (!code) return;
    if (!keySources[code]) keySources[code] = new Set();
    var set = keySources[code];
    var was = set.size > 0;
    if (down) set.add(source); else set.delete(source);
    var active = set.size > 0;
    if (was === active) return;
    var win = activeWindow();
    if (!win) return;
    dispatchToApp(win, code, active);
    nativeSend({ type: 'key', code: code, down: active });
  }

  function setMouse(source, button, down) {
    if (!mouseSources[button]) mouseSources[button] = new Set();
    var set = mouseSources[button];
    var was = set.size > 0;
    if (down) set.add(source); else set.delete(source);
    var active = set.size > 0;
    if (was === active) return;
    var win = activeWindow();
    if (!win) return;
    dispatchClick(win, button, active);
    nativeSend({ type: 'mousebutton', button: button, down: active });
  }

  function releaseAll() {
    Object.keys(keySources).forEach(function (code) {
      if (keySources[code].size) {
        keySources[code].clear();
        var win = activeWindow();
        if (win && !isExcluded(win)) dispatchToApp(win, code, false);
      }
    });
    Object.keys(mouseSources).forEach(function (button) {
      if (mouseSources[button].size) {
        mouseSources[button].clear();
        var win = activeWindow();
        if (win && !isExcluded(win)) dispatchClick(win, Number(button), false);
      }
    });
  }

  function buttonValue(pad, index) {
    var b = pad.buttons && pad.buttons[index];
    if (!b) return 0;
    if (typeof b.value === 'number') return Math.max(b.pressed ? 1 : 0, b.value);
    return b.pressed ? 1 : 0;
  }

  function triggerValue(pad, index) {
    var v = buttonValue(pad, index);
    if (v > 0.12) return v;
    // Algunos mandos genéricos exponen los gatillos como ejes 4/5.
    if (pad.axes && pad.axes.length > 5 && !String(pad.mapping || '').includes('standard')) {
      var axis = pad.axes[index === 6 ? 4 : 5];
      if (typeof axis === 'number') return Math.max(0, axis);
    }
    return 0;
  }

  function processPad(pad, win, layout) {
    var dz = 0.22;
    var ax = pad.axes && pad.axes.length > 0 ? pad.axes[0] : 0;
    var ay = pad.axes && pad.axes.length > 1 ? pad.axes[1] : 0;
    if (Math.abs(ax) < dz) ax = 0;
    if (Math.abs(ay) < dz) ay = 0;

    setKey('stick', layout.stick.left, ax < -dz);
    setKey('stick', layout.stick.right, ax > dz);
    setKey('stick', layout.stick.up, ay < -dz);
    setKey('stick', layout.stick.down, ay > dz);

    var b = pad.buttons || [];
    function pressed(i) { return b[i] && (b[i].pressed || b[i].value > 0.55); }

    setKey('dpad', layout.dpad.left, pressed(14));
    setKey('dpad', layout.dpad.right, pressed(15));
    setKey('dpad', layout.dpad.up, pressed(12));
    setKey('dpad', layout.dpad.down, pressed(13));

    var face = isNintendo() ? { a: 1, b: 0, x: 3, y: 2 } : { a: 0, b: 1, x: 2, y: 3 };
    setKey('a', layout.a, pressed(face.a));
    setKey('b', layout.b, pressed(face.b));
    setKey('x', layout.x, pressed(face.x));
    setKey('y', layout.y, pressed(face.y));
    setKey('l', layout.l, pressed(4));
    setKey('r', layout.r, pressed(5));
    setKey('start', layout.start, pressed(9));
    setKey('select', layout.select, pressed(8));
    setKey('ls', 'ShiftLeft', pressed(10));

    setMouse('lt', 2, triggerValue(pad, 6) > 0.22);
    setMouse('rt', 0, triggerValue(pad, 7) > 0.22);
    setMouse('r3', 1, pressed(11));

    var rx = pad.axes && pad.axes.length > 2 ? pad.axes[2] : 0;
    var ry = pad.axes && pad.axes.length > 3 ? pad.axes[3] : 0;
    if (Math.abs(rx) < 0.16) rx = 0;
    if (Math.abs(ry) < 0.16) ry = 0;
    if (rx || ry) {
      var now = performance.now();
      var dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
      lastTime = now;
      dispatchMouse(win, rx * 950 * dt, ry * 950 * dt);
    }
  }

  function widgetStyle() {
    if (document.getElementById('winebox-controller-style')) return;
    var style = document.createElement('style');
    style.id = 'winebox-controller-style';
    style.textContent = [
      '#winebox-controller-widget{position:fixed;right:12px;top:44px;z-index:99998;font-family:"Segoe UI",system-ui,sans-serif}',
      '#winebox-controller-toggle{width:34px;height:34px;border-radius:50%;border:1px solid rgba(150,200,240,.35);background:rgba(8,16,24,.28);color:#dcecff;font-size:16px;line-height:1;cursor:pointer;opacity:.18;transition:opacity .2s,background .2s;backdrop-filter:blur(2px)}',
      '#winebox-controller-toggle:hover,#winebox-controller-toggle.open{opacity:1;background:rgba(18,32,46,.8)}',
      '#winebox-controller-panel{display:none;position:absolute;right:0;top:40px;width:278px;background:rgba(8,16,24,.94);border:1px solid rgba(102,192,244,.38);border-radius:9px;padding:10px 11px;color:#dcecff;box-shadow:0 8px 28px rgba(0,0,0,.45)}',
      '#winebox-controller-panel.open{display:block}',
      '.wb-cp-head{display:flex;align-items:center;gap:6px;margin-bottom:4px}',
      '.wb-cp-head b{font-size:12px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.wb-cp-close{width:22px;height:22px;border:0;border-radius:5px;background:rgba(255,255,255,.08);color:#dcecff;cursor:pointer;font-size:14px;line-height:1}',
      '.wb-cp-layout{font-size:10px;color:#7fd6ff;margin-bottom:7px}',
      '.wb-cp-row{display:flex;gap:6px;font-size:10px;line-height:1.5;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.05)}',
      '.wb-cp-row span:first-child{color:#9fb4c7;min-width:72px}',
      '.wb-cp-row span:last-child{color:#eaf6ff}',
      '.wb-cp-actions{display:flex;flex-wrap:wrap;gap:5px;margin-top:9px}',
      '.wb-cp-actions button{border:1px solid rgba(150,200,240,.28);background:rgba(255,255,255,.06);color:#dcecff;border-radius:5px;font-size:9px;padding:4px 6px;cursor:pointer}',
      '.wb-cp-actions button.active{background:rgba(102,192,244,.85);color:#06111a}'
    ].join('');
    document.head.appendChild(style);
  }

  function mappingsFor(layout) {
    if (layout === LAYOUTS.game) {
      return [
        ['Stick izq', 'WASD'],
        ['Stick der', 'Mouse'],
        ['Cruceta', 'Flechas'],
        ['RT / LT', 'Clic izq / der'],
        ['L1 / R1', 'Shift / R'],
        ['A / B', 'Espacio / Esc'],
        ['X / Y', 'Ctrl / E'],
        ['Start / Select', 'Enter / Tab']
      ];
    }
    return [
      ['Stick izq', 'Flechas'],
      ['Stick der', 'Mouse'],
      ['Cruceta', 'Flechas'],
      ['RT / LT', 'Clic izq / der'],
      ['L1 / R1', 'Ctrl / Shift'],
      ['A / B', 'Enter / Esc'],
      ['X / Y', 'Espacio / Tab'],
      ['Start / Select', 'Enter / Esc']
    ];
  }

  function currentLayoutObject() {
    var win = activeWindow();
    return layoutFor(win || { title: '' });
  }

  function updateWidget() {
    if (!widget) return;
    if (!device) { widget.style.display = 'none'; return; }
    widget.style.display = 'block';
    var layout = currentLayoutObject();
    if (widgetPanel) {
      widgetPanel.querySelector('[data-wb-device]').textContent =
        (device.label || 'Gamepad') + (device.type === 'nintendo' ? ' (Nintendo)' : '');
      widgetPanel.querySelector('[data-wb-layout]').textContent = 'Layout: ' + layout.label;
      var rows = widgetPanel.querySelector('[data-wb-rows]');
      rows.innerHTML = '';
      mappingsFor(layout).forEach(function (pair) {
        var row = document.createElement('div');
        row.className = 'wb-cp-row';
        var a = document.createElement('span'); a.textContent = pair[0];
        var b = document.createElement('span'); b.textContent = pair[1];
        row.appendChild(a); row.appendChild(b); rows.appendChild(row);
      });
      widgetPanel.querySelectorAll('[data-wb-set-layout]').forEach(function (btn) {
        var mode = btn.getAttribute('data-wb-set-layout');
        var active = (mode === 'auto' && !layoutOverride) || (mode !== 'auto' && layoutOverride === mode);
        btn.classList.toggle('active', active);
      });
      var toggle = widgetPanel.querySelector('[data-wb-toggle-driver]');
      if (toggle) toggle.textContent = enabled ? 'Desactivar driver' : 'Activar driver';
    }
  }

  function setWidgetIdle() {
    if (!widgetButton) return;
    clearTimeout(widgetIdleTimer);
    if (!widgetOpen) {
      widgetIdleTimer = setTimeout(function () {
        if (widgetButton && !widgetOpen) widgetButton.style.opacity = '';
      }, 6500);
    }
  }

  function showWidget() {
    if (!widget) return;
    widget.style.display = 'block';
    if (widgetButton) {
      widgetButton.style.opacity = '1';
      widgetButton.classList.remove('open');
    }
    setWidgetIdle();
  }

  function buildWidget() {
    if (widget) return;
    widgetStyle();
    widget = document.createElement('div');
    widget.id = 'winebox-controller-widget';
    widgetButton = document.createElement('button');
    widgetButton.id = 'winebox-controller-toggle';
    widgetButton.type = 'button';
    widgetButton.title = 'Funciones del mando';
    widgetButton.setAttribute('aria-label', 'Funciones del mando');
    widgetButton.textContent = '🎮';
    widgetPanel = document.createElement('div');
    widgetPanel.id = 'winebox-controller-panel';
    widgetPanel.innerHTML = '<div class="wb-cp-head"><b data-wb-device>Gamepad</b><button type="button" class="wb-cp-close" aria-label="Cerrar">×</button></div>' +
      '<div class="wb-cp-layout" data-wb-layout>Layout: Desktop</div>' +
      '<div data-wb-rows></div>' +
      '<div class="wb-cp-actions">' +
      '<button type="button" data-wb-set-layout="auto">Auto</button>' +
      '<button type="button" data-wb-set-layout="game">Juego</button>' +
      '<button type="button" data-wb-set-layout="desktop">Escritorio</button>' +
      '<button type="button" data-wb-toggle-driver>Desactivar driver</button>' +
      '</div>';
    widget.appendChild(widgetButton);
    widget.appendChild(widgetPanel);
    document.body.appendChild(widget);

    widgetButton.addEventListener('click', function (e) {
      e.stopPropagation();
      widgetOpen = !widgetOpen;
      widgetPanel.classList.toggle('open', widgetOpen);
      widgetButton.classList.toggle('open', widgetOpen);
      widgetButton.style.opacity = '1';
      if (widgetOpen) updateWidget();
      else setWidgetIdle();
    });
    widgetPanel.querySelector('.wb-cp-close').addEventListener('click', function (e) {
      e.stopPropagation();
      widgetOpen = false;
      widgetPanel.classList.remove('open');
      widgetButton.classList.remove('open');
      setWidgetIdle();
    });
    widgetPanel.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () {
      if (!widgetOpen) return;
      widgetOpen = false;
      if (widgetPanel) widgetPanel.classList.remove('open');
      if (widgetButton) {
        widgetButton.classList.remove('open');
        widgetButton.style.opacity = '';
      }
      setWidgetIdle();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && widgetOpen) {
        widgetOpen = false;
        if (widgetPanel) widgetPanel.classList.remove('open');
        if (widgetButton) widgetButton.classList.remove('open');
      }
    });
    widgetPanel.querySelectorAll('[data-wb-set-layout]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var mode = btn.getAttribute('data-wb-set-layout');
        layoutOverride = mode === 'auto' ? null : mode;
        try {
          var s = JSON.parse(localStorage.getItem('wineboxSettings') || '{}');
          s.inputDriverLayout = layoutOverride || 'auto';
          localStorage.setItem('wineboxSettings', JSON.stringify(s));
        } catch (err) {}
        updateWidget();
      });
    });
    widgetPanel.querySelector('[data-wb-toggle-driver]').addEventListener('click', function (e) {
      e.stopPropagation();
      setEnabled(!enabled);
      updateWidget();
    });
    widget.style.display = 'none';
  }

  function showHud(layout) {
    buildWidget();
    showWidget();
    updateWidget();
  }

  function tick() {
    var pads = getPads();
    var pad = pads[0] || null;
    var win = activeWindow();
    var canDrive = enabled && pad && win && !isExcluded(win) && !overlaysOpen();

    if (!pad) {
      if (device) { releaseAll(); device = null; padIndex = null; }
      if (widget) {
        widget.style.display = 'none';
        widgetOpen = false;
        if (widgetPanel) widgetPanel.classList.remove('open');
      }
      setTimeout(tick, 80);
      return;
    }

    var nextDevice = detectDevice(pad);
    if (!device || device.type !== nextDevice.type) {
      releaseAll();
      device = nextDevice;
      showHud(layoutFor(win || { title: '' }));
    }

    if (!canDrive) {
      releaseAll();
      setTimeout(tick, 30);
      return;
    }

    if (padIndex !== pad.index) {
      releaseAll();
      padIndex = pad.index;
    }

    var b = pad.buttons || [];
    if (b[8] && b[8].pressed && b[9] && b[9].pressed) {
      releaseAll();
      setTimeout(tick, 30);
      return;
    }

    var nextTarget = win.id + '|' + (win.iframe ? win.iframe.getAttribute('src') : '');
    if (nextTarget !== targetKey) {
      releaseAll();
      targetKey = nextTarget;
      var targetDoc = appDocument(win);
      if (targetDoc) {
        var tv = targetDoc.defaultView || window;
        mouseX = (tv.innerWidth || 800) / 2;
        mouseY = (tv.innerHeight || 600) / 2;
      } else {
        mouseX = 400;
        mouseY = 300;
      }
      try { win.iframe.focus(); } catch (e) {}
    }

    var layout = layoutFor(win);
    processPad(pad, win, layout);
    if (widgetOpen) updateWidget();
    setTimeout(tick, 24);
  }

  function setEnabled(value) {
    enabled = !!value;
    if (!enabled) releaseAll();
    try {
      var settings = JSON.parse(localStorage.getItem('wineboxSettings') || '{}');
      settings.inputDriverEnabled = enabled;
      localStorage.setItem('wineboxSettings', JSON.stringify(settings));
    } catch (e) {}
    if (widgetButton) widgetButton.style.opacity = '';
    updateWidget();
  }

  window.WineBOXInputDriver = {
    get enabled() { return enabled; },
    get device() { return device; },
    get layout() { var w = activeWindow(); return w && !isExcluded(w) ? layoutFor(w).label : null; },
    debug: function () {
      var w = activeWindow();
      return {
        active: !!w,
        title: w && w.title,
        src: w && w.iframe && w.iframe.getAttribute('src'),
        excluded: w ? isExcluded(w) : null,
        overlays: overlaysOpen(),
        rt: getPads()[0] ? triggerValue(getPads()[0], 7) : null,
        lt: getPads()[0] ? triggerValue(getPads()[0], 6) : null,
        mouse0: mouseSources[0] ? mouseSources[0].size : 0,
        mouse2: mouseSources[2] ? mouseSources[2].size : 0
      };
    },
    setLayout: function (mode) {
      layoutOverride = (mode === 'game' || mode === 'desktop') ? mode : null;
      try {
        var s = JSON.parse(localStorage.getItem('wineboxSettings') || '{}');
        s.inputDriverLayout = layoutOverride || 'auto';
        localStorage.setItem('wineboxSettings', JSON.stringify(s));
      } catch (e) {}
      updateWidget();
    },
    setEnabled: setEnabled,
    release: releaseAll
  };

  setTimeout(tick, 900);
})();
