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
  try {
    var settings = JSON.parse(localStorage.getItem('wineboxSettings') || '{}');
    if (settings.inputDriverEnabled === false) enabled = false;
  } catch (e) {}

  var keySources = {};
  var mouseSources = {};
  var device = null;
  var padIndex = null;
  var targetKey = '';
  var lastTime = 0;
  var hud = null;
  var hudTimer = null;
  var lastHudText = '';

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
        window.screen && window.screen.width <= 2100 && window.screen.height <= 1400) {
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
      var el = doc.querySelector('canvas') || doc.activeElement || doc.body;
      var ev;
      try {
        ev = new MouseEvent('mousemove', {
          bubbles: true, cancelable: true, view: doc.defaultView,
          clientX: (doc.defaultView ? doc.defaultView.innerWidth : 0) / 2,
          clientY: (doc.defaultView ? doc.defaultView.innerHeight : 0) / 2
        });
        Object.defineProperty(ev, 'movementX', { value: dx });
        Object.defineProperty(ev, 'movementY', { value: dy });
      } catch (e) { return; }
      try { el.dispatchEvent(ev); } catch (e) {}
      return;
    }
    postToApp(win, { type: 'WB_MOUSE', dx: dx, dy: dy });
  }

  function dispatchClick(win, button, down) {
    var doc = appDocument(win);
    if (doc) {
      var el = doc.querySelector('canvas') || doc.activeElement || doc.body;
      var x = (doc.defaultView ? doc.defaultView.innerWidth : 0) / 2;
      var y = (doc.defaultView ? doc.defaultView.innerHeight : 0) / 2;
      var ev;
      try {
        ev = new MouseEvent(down ? 'mousedown' : 'mouseup', {
          bubbles: true, cancelable: true, view: doc.defaultView,
          button: button, buttons: down ? (button === 2 ? 2 : 1) : 0,
          clientX: x, clientY: y
        });
      } catch (e) { return; }
      try { el.dispatchEvent(ev); } catch (e) {}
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

    setMouse('lt', 2, pressed(6));
    setMouse('rt', 0, pressed(7));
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

  function showHud(layout) {
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'winebox-input-hud';
      hud.style.cssText = 'position:fixed;right:12px;top:48px;z-index:99999;pointer-events:none;background:rgba(8,16,24,.82);color:#dcecff;border:1px solid rgba(102,192,244,.35);border-radius:7px;padding:5px 9px;font:11px "Segoe UI",system-ui,sans-serif;letter-spacing:.02em;opacity:0;transition:opacity .2s;';
      document.body.appendChild(hud);
    }
    var text = (device ? device.label : 'Gamepad') + ' · ' + layout.label;
    if (text === lastHudText) return;
    lastHudText = text;
    hud.textContent = text;
    hud.style.opacity = '1';
    clearTimeout(hudTimer);
    hudTimer = setTimeout(function () { if (hud) hud.style.opacity = '0'; }, 2500);
  }

  function tick() {
    var pads = getPads();
    var pad = pads[0] || null;
    var win = activeWindow();
    var canDrive = enabled && pad && win && !isExcluded(win) && !overlaysOpen();

    if (!pad) {
      if (device) { releaseAll(); device = null; padIndex = null; }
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
      try { win.iframe.focus(); } catch (e) {}
    }

    var layout = layoutFor(win);
    processPad(pad, win, layout);
    showHud(layout);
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
        overlays: overlaysOpen()
      };
    },
    setEnabled: setEnabled,
    release: releaseAll
  };

  setTimeout(tick, 900);
})();
