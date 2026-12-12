/* Controles táctiles y gamepad para WebRetro · WineBOX
   WebRetro no incluye joystick táctil ni soporte de mando.
   Este script traduce mandos estándar (Xbox, PS5, Android, Steam Deck,
   Legion Go) y un joystick táctil a los atajos de teclado de WebRetro. */
(function () {
  'use strict';

  var KEYS = {
    up:     { code: 'ArrowUp',    key: 'ArrowUp',    keyCode: 38 },
    down:   { code: 'ArrowDown',  key: 'ArrowDown',  keyCode: 40 },
    left:   { code: 'ArrowLeft',  key: 'ArrowLeft',  keyCode: 37 },
    right:  { code: 'ArrowRight', key: 'ArrowRight', keyCode: 39 },
    a:      { code: 'KeyH',       key: 'h',          keyCode: 72 },
    b:      { code: 'KeyG',       key: 'g',          keyCode: 71 },
    x:      { code: 'KeyY',       key: 'y',          keyCode: 89 },
    y:      { code: 'KeyT',       key: 't',          keyCode: 84 },
    l:      { code: 'KeyE',       key: 'e',          keyCode: 69 },
    r:      { code: 'KeyP',       key: 'p',          keyCode: 80 },
    l2:     { code: 'KeyR',       key: 'r',          keyCode: 82 },
    r2:     { code: 'KeyO',       key: 'o',          keyCode: 79 },
    start:  { code: 'Enter',      key: 'Enter',      keyCode: 13 },
    select: { code: 'Space',      key: ' ',          keyCode: 32 }
  };

  var ACTIONS = Object.keys(KEYS);
  var actionSources = {};
  var actionActive = {};
  ACTIONS.forEach(function (a) { actionSources[a] = new Set(); actionActive[a] = false; });

  var isTouch = (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
    ('ontouchstart' in window) ||
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var root = null;
  var gamepadIndex = null;
  var hasGamepad = false;

  function getCanvas() { return document.getElementById('canvas'); }

  function dispatchKey(action, down) {
    var info = KEYS[action];
    if (!info) return;
    var init = {
      code: info.code,
      key: info.key,
      keyCode: info.keyCode,
      which: info.keyCode,
      bubbles: true,
      cancelable: true,
      composed: true
    };
    var event;
    try { event = new KeyboardEvent(down ? 'keydown' : 'keyup', init); }
    catch (e) { return; }
    // Algunos núcleos Emscripten leen keyCode/which además de code.
    try {
      Object.defineProperty(event, 'keyCode', { value: info.keyCode });
      Object.defineProperty(event, 'which', { value: info.keyCode });
      Object.defineProperty(event, 'charCode', { value: 0 });
    } catch (e) {}

    var canvas = getCanvas();
    try {
      if (canvas) canvas.dispatchEvent(event);
      else document.dispatchEvent(event);
    } catch (e) {}
  }

  function setAction(action, source, on) {
    if (!actionSources[action]) return;
    var sources = actionSources[action];
    if (on) sources.add(source);
    else sources.delete(source);

    var active = sources.size > 0;
    if (active === actionActive[action]) return;
    actionActive[action] = active;

    if (active && action === 'start' && !isGameStarted()) {
      var startButton = document.getElementById('startbutton');
      if (startButton && startButton.offsetParent !== null) {
        try { startButton.click(); } catch (e) {}
        return;
      }
    }
    dispatchKey(action, active);
  }

  function releaseAllSource(source) {
    ACTIONS.forEach(function (action) { setAction(action, source, false); });
  }

  function isGameStarted() {
    var canvas = getCanvas();
    if (!canvas || !canvas.width || canvas.width < 8) return false;
    var startButton = document.getElementById('startbutton');
    if (startButton && startButton.offsetParent !== null) return false;
    var loading = document.getElementById('loadingdiv');
    if (loading && loading.offsetParent !== null) return false;
    return true;
  }

  // ================= GAMEPAD =================
  function gamepads() {
    try {
      return navigator.getGamepads ? Array.prototype.slice.call(navigator.getGamepads()).filter(Boolean) : [];
    } catch (e) { return []; }
  }

  function firstGamepad() {
    var pads = gamepads();
    return pads.length ? pads[0] : null;
  }

  function buttonPressed(pad, index) {
    var b = pad.buttons && pad.buttons[index];
    if (!b) return false;
    return !!b.pressed || (typeof b.value === 'number' && b.value > 0.55);
  }

  function applyGamepad(pad) {
    var dz = 0.34;
    var ax = pad.axes && pad.axes.length > 1 ? pad.axes[0] : 0;
    var ay = pad.axes && pad.axes.length > 1 ? pad.axes[1] : 0;
    if (Math.abs(ax) < dz) ax = 0;
    if (Math.abs(ay) < dz) ay = 0;

    var dpadLeft = buttonPressed(pad, 14);
    var dpadRight = buttonPressed(pad, 15);
    var dpadUp = buttonPressed(pad, 12);
    var dpadDown = buttonPressed(pad, 13);

    setAction('left', 'pad', dpadLeft || ax < -dz);
    setAction('right', 'pad', dpadRight || ax > dz);
    setAction('up', 'pad', dpadUp || ay < -dz);
    setAction('down', 'pad', dpadDown || ay > dz);

    setAction('a', 'pad', buttonPressed(pad, 0));
    setAction('b', 'pad', buttonPressed(pad, 1));
    setAction('x', 'pad', buttonPressed(pad, 2));
    setAction('y', 'pad', buttonPressed(pad, 3));
    setAction('l', 'pad', buttonPressed(pad, 4));
    setAction('r', 'pad', buttonPressed(pad, 5));
    setAction('l2', 'pad', buttonPressed(pad, 6));
    setAction('r2', 'pad', buttonPressed(pad, 7));
    setAction('select', 'pad', buttonPressed(pad, 8));
    setAction('start', 'pad', buttonPressed(pad, 9));
  }

  function resetGamepad() {
    ACTIONS.forEach(function (action) { setAction(action, 'pad', false); });
  }

  function pollGamepad() {
    var pad = firstGamepad();
    hasGamepad = !!pad;
    if (pad) {
      if (gamepadIndex !== pad.index) {
        resetGamepad();
        gamepadIndex = pad.index;
      }
      applyGamepad(pad);
    } else if (gamepadIndex !== null) {
      resetGamepad();
      gamepadIndex = null;
    }
    refreshVisibility();
    window.setTimeout(function () { requestAnimationFrame(pollGamepad); }, 25);
  }

  // ================= TOUCH =================
  function makeButton(className, label, action, source) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = className;
    el.textContent = label;
    el.setAttribute('data-action', action);
    el.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (err) {}
      el.classList.add('active');
      setAction(action, source, true);
    });
    function release(e) {
      if (e) e.preventDefault();
      el.classList.remove('active');
      setAction(action, source, false);
    }
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    return el;
  }

  function buildControls() {
    root = document.createElement('div');
    root.id = 'wb-controls';
    root.className = 'wb-controls';

    var stick = document.createElement('div');
    stick.className = 'wb-stick';
    var knob = document.createElement('div');
    knob.className = 'wb-stick-knob';
    stick.appendChild(knob);

    var stickPointer = null;
    var maxRadius = 48;
    var stickDirs = { up: false, down: false, left: false, right: false };

    function updateStick(e) {
      var rect = stick.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = e.clientX - cx;
      var dy = e.clientY - cy;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len > maxRadius) {
        dx = dx / len * maxRadius;
        dy = dy / len * maxRadius;
      }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      var nx = dx / maxRadius;
      var ny = dy / maxRadius;
      var dead = 0.28;
      var next = {
        up: ny < -dead,
        down: ny > dead,
        left: nx < -dead,
        right: nx > dead
      };
      Object.keys(next).forEach(function (dir) {
        if (next[dir] !== stickDirs[dir]) {
          stickDirs[dir] = next[dir];
          setAction(dir, 'stick', next[dir]);
        }
      });
    }

    function endStick(e) {
      if (e && stickPointer !== null && e.pointerId !== undefined && e.pointerId !== stickPointer) return;
      stickPointer = null;
      stick.classList.remove('active');
      knob.style.transform = '';
      Object.keys(stickDirs).forEach(function (dir) {
        if (stickDirs[dir]) {
          stickDirs[dir] = false;
          setAction(dir, 'stick', false);
        }
      });
    }

    stick.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      stickPointer = e.pointerId;
      stick.classList.add('active');
      try { stick.setPointerCapture(e.pointerId); } catch (err) {}
      updateStick(e);
    });
    stick.addEventListener('pointermove', function (e) {
      if (stickPointer === null || e.pointerId !== stickPointer) return;
      e.preventDefault();
      updateStick(e);
    });
    stick.addEventListener('pointerup', function (e) { e.preventDefault(); endStick(e); });
    stick.addEventListener('pointercancel', function (e) { e.preventDefault(); endStick(e); });
    stick.addEventListener('lostpointercapture', function (e) { endStick(e); });
    stick.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    var face = document.createElement('div');
    face.className = 'wb-face';
    face.appendChild(makeButton('wb-btn wb-y', 'Y', 'y', 'touch:y'));
    face.appendChild(makeButton('wb-btn wb-x', 'X', 'x', 'touch:x'));
    face.appendChild(makeButton('wb-btn wb-b', 'B', 'b', 'touch:b'));
    face.appendChild(makeButton('wb-btn wb-a', 'A', 'a', 'touch:a'));

    var shoulders = document.createElement('div');
    shoulders.className = 'wb-shoulders';
    shoulders.appendChild(makeButton('wb-shoulder', 'L2', 'l2', 'touch:l2'));
    shoulders.appendChild(makeButton('wb-shoulder', 'L', 'l', 'touch:l'));
    shoulders.appendChild(makeButton('wb-shoulder', 'R', 'r', 'touch:r'));
    shoulders.appendChild(makeButton('wb-shoulder', 'R2', 'r2', 'touch:r2'));

    var center = document.createElement('div');
    center.className = 'wb-center';
    center.appendChild(makeButton('wb-small', 'SELECT', 'select', 'touch:select'));
    center.appendChild(makeButton('wb-small', 'START', 'start', 'touch:start'));

    root.appendChild(stick);
    root.appendChild(face);
    root.appendChild(shoulders);
    root.appendChild(center);
    document.body.appendChild(root);
  }

  function refreshVisibility() {
    var started = isGameStarted();
    document.body.classList.toggle('wb-playing', started);
    document.body.classList.toggle('wb-has-pad', hasGamepad);
    if (!root) return;
    var show = isTouch && !hasGamepad && started;
    root.classList.toggle('wb-show', show);
  }

  function init() {
    if (isTouch) buildControls();
    refreshVisibility();
    window.addEventListener('gamepadconnected', function () { setTimeout(refreshVisibility, 150); });
    window.addEventListener('gamepaddisconnected', function () { setTimeout(refreshVisibility, 250); });
    var timer = setInterval(refreshVisibility, 600);
    window.setTimeout(function () { clearInterval(timer); }, 60000);
    requestAnimationFrame(pollGamepad);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Pequeña API de diagnóstico (también útil para pruebas de integración).
  window.__wbControls = {
    press: function (action, down, source) { setAction(action, source || 'debug', !!down); },
    started: isGameStarted,
    hasGamepad: function () { return hasGamepad; },
    isTouch: function () { return isTouch; },
    refresh: refreshVisibility
  };
})();
