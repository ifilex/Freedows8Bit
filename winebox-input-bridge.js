/* Puente de entrada WineBOX para apps DOSBox/Wine/web.
   El shell envía teclado/mouse por postMessage; este script los inyecta
   dentro del documento de la app, que puede estar en otro origen. */
(function () {
  'use strict';
  if (window.__WINEBOX_INPUT_BRIDGE__) return;
  window.__WINEBOX_INPUT_BRIDGE__ = true;

  // Cerrar la app desde WineBOX no debe abrir "¿abandonar página?".
  try {
    Object.defineProperty(window, 'onbeforeunload', {
      configurable: true,
      get: function () { return null; },
      set: function () { /* ignorar */ }
    });
  } catch (e) {
    try { window.onbeforeunload = null; } catch (e2) {}
  }
  window.addEventListener('beforeunload', function (event) {
    try { event.stopImmediatePropagation(); } catch (e) {}
    try { event.returnValue = null; } catch (e) {}
  }, true);

  function target() {
    var canvas = document.querySelector('canvas');
    if (canvas) return canvas;
    var active = document.activeElement;
    if (active && active !== document.body) return active;
    return document.body || document.documentElement;
  }

  function keyInfo(code) {
    var map = {
      ArrowUp:    { key: 'ArrowUp',    keyCode: 38 },
      ArrowDown:  { key: 'ArrowDown',  keyCode: 40 },
      ArrowLeft:  { key: 'ArrowLeft',  keyCode: 37 },
      ArrowRight: { key: 'ArrowRight', keyCode: 39 },
      Enter:      { key: 'Enter',      keyCode: 13 },
      Escape:     { key: 'Escape',     keyCode: 27 },
      Space:      { key: ' ',          keyCode: 32 },
      Tab:        { key: 'Tab',        keyCode: 9 },
      ShiftLeft:  { key: 'Shift',      keyCode: 16 },
      ControlLeft:{ key: 'Control',    keyCode: 17 },
      AltLeft:    { key: 'Alt',        keyCode: 18 },
      KeyW:       { key: 'w',          keyCode: 87 },
      KeyA:       { key: 'a',          keyCode: 65 },
      KeyS:       { key: 's',          keyCode: 83 },
      KeyD:       { key: 'd',          keyCode: 68 },
      KeyE:       { key: 'e',          keyCode: 69 },
      KeyR:       { key: 'r',          keyCode: 82 },
      KeyQ:       { key: 'q',          keyCode: 81 },
      KeyF:       { key: 'f',          keyCode: 70 },
      KeyC:       { key: 'c',          keyCode: 67 },
      KeyV:       { key: 'v',          keyCode: 86 },
      KeyX:       { key: 'x',          keyCode: 88 },
      KeyZ:       { key: 'z',          keyCode: 90 }
    };
    return map[code] || { key: code, keyCode: 0 };
  }

  function makeKey(code, down) {
    var info = keyInfo(code);
    var event;
    try {
      event = new KeyboardEvent(down ? 'keydown' : 'keyup', {
        code: code,
        key: info.key,
        keyCode: info.keyCode,
        which: info.keyCode,
        bubbles: true,
        cancelable: true,
        composed: true
      });
    } catch (e) { return null; }
    try {
      Object.defineProperty(event, 'keyCode', { value: info.keyCode });
      Object.defineProperty(event, 'which', { value: info.keyCode });
      Object.defineProperty(event, 'charCode', { value: 0 });
    } catch (e) {}
    return event;
  }

  function mouseEvent(type, button, down, x, y) {
    x = typeof x === 'number' ? x : window.innerWidth / 2;
    y = typeof y === 'number' ? y : window.innerHeight / 2;
    var ev;
    try {
      ev = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        view: window,
        button: button || 0,
        buttons: down ? (button === 2 ? 2 : 1) : 0,
        clientX: x,
        clientY: y
      });
    } catch (e) { return null; }
    return ev;
  }

  function dispatchKey(msg) {
    var ev = makeKey(msg.code, !!msg.down);
    if (!ev) return;
    var el = target();
    try { el.dispatchEvent(ev); } catch (e) {}
  }

  var cursorX = window.innerWidth / 2;
  var cursorY = window.innerHeight / 2;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function pointTarget(x, y) {
    try {
      var el = document.elementFromPoint(x, y);
      if (el) return el;
    } catch (e) {}
    return target();
  }

  function dispatchMouse(msg) {
    var dx = Number(msg.dx) || 0;
    var dy = Number(msg.dy) || 0;
    if (!dx && !dy) return;
    cursorX = clamp(cursorX + dx, 0, window.innerWidth - 1);
    cursorY = clamp(cursorY + dy, 0, window.innerHeight - 1);
    var el = pointTarget(cursorX, cursorY);
    var ev;
    try {
      ev = new MouseEvent('mousemove', {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: cursorX,
        clientY: cursorY
      });
      Object.defineProperty(ev, 'movementX', { value: dx });
      Object.defineProperty(ev, 'movementY', { value: dy });
    } catch (e) { return; }
    try { el.dispatchEvent(ev); } catch (e) {}
    try {
      if (typeof PointerEvent === 'function') {
        var pe = new PointerEvent('pointermove', {
          bubbles: true, cancelable: true, view: window,
          pointerId: 1, pointerType: 'mouse', isPrimary: true,
          clientX: cursorX, clientY: cursorY
        });
        Object.defineProperty(pe, 'movementX', { value: dx });
        Object.defineProperty(pe, 'movementY', { value: dy });
        el.dispatchEvent(pe);
      }
    } catch (e) {}
  }

  function dispatchClick(msg) {
    var button = msg.button === 2 ? 2 : 0;
    var down = !!msg.down;
    var el = pointTarget(cursorX, cursorY);
    var ev = mouseEvent(down ? 'mousedown' : 'mouseup', button, down, cursorX, cursorY);
    if (ev) {
      try { el.dispatchEvent(ev); } catch (e) {}
    }
    try {
      if (typeof PointerEvent === 'function') {
        var pe = new PointerEvent(down ? 'pointerdown' : 'pointerup', {
          bubbles: true, cancelable: true, view: window,
          pointerId: 1, pointerType: 'mouse', isPrimary: true,
          button: button, buttons: down ? (button === 2 ? 2 : 1) : 0,
          clientX: cursorX, clientY: cursorY
        });
        el.dispatchEvent(pe);
      }
    } catch (e) {}
    if (!down && button === 0) {
      try { el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: cursorX, clientY: cursorY })); } catch (e) {}
    }
  }

  window.addEventListener('message', function (event) {
    if (event.source !== window.parent) return;
    var data = event.data;
    if (!data || data.source !== 'winebox-input-driver') return;
    if (data.type === 'WB_KEY') dispatchKey(data);
    else if (data.type === 'WB_MOUSE') dispatchMouse(data);
    else if (data.type === 'WB_CLICK') dispatchClick(data);
    else if (data.type === 'WB_UNLOAD') {
      try { window.onbeforeunload = null; } catch (e) {}
    }
  }, false);

  try {
    window.parent.postMessage({ source: 'winebox-input-bridge', type: 'WB_READY' }, '*');
  } catch (e) {}
})();
