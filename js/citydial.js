/* The city dial: one month's skyline in the middle, that month's makers set
 * around it.
 *
 * One dial, twelve cities, rather than twelve dials. Twelve would mean twelve
 * WebGL contexts, and a browser keeps about sixteen alive before it starts
 * silently killing the oldest, so on a phone several skylines would simply go
 * blank. One context also lets the skyline be large enough to be worth looking
 * at.
 *
 * The highlight advances on its own, but it can be paused, it stops while a
 * maker is hovered or focused, and it never starts at all under
 * prefers-reduced-motion. Motion that cannot be stopped is a WCAG 2.2.2
 * failure and reads as decoration; this one is a slideshow with a control.
 *
 * The markup is rendered by the server: every city's makers are in the page as
 * plain lists. With no JavaScript, or no WebGL, those lists are the content and
 * nothing is lost.
 */
(function () {
  'use strict';

  var dial = document.querySelector('[data-dial]');
  if (!dial) return;

  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = dial.querySelector('[data-dial-canvas]');
  var cities = [].slice.call(dial.querySelectorAll('[data-dial-city]'));
  if (!cities.length) return;

  var ui = {
    name: dial.querySelector('[data-dial-name]'),
    meta: dial.querySelector('[data-dial-meta]'),
    maker: dial.querySelector('[data-dial-maker]'),
    trade: dial.querySelector('[data-dial-trade]'),
    prev: dial.querySelector('[data-dial-prev]'),
    next: dial.querySelector('[data-dial-next]'),
    toggle: dial.querySelector('[data-dial-toggle]'),
    live: dial.querySelector('[data-dial-live]'),
  };

  var ci = 0;            // which city
  var mi = 0;            // which maker inside it
  var playing = !reduced;
  var timer = null;
  var held = false;      // a pointer or focus is on a maker

  // ---- the skyline ---------------------------------------------------------
  var three = null;      // null until WebGL is confirmed working

  function initThree() {
    if (typeof THREE === 'undefined' || !window.makeSkylineKit || !window.MarlowbySkylines) return null;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    } catch (e) { return null; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 1, 4000);

    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xC8D6F0, 1.05));
    var key = new THREE.DirectionalLight(0xFFFFFF, 1.5);
    key.position.set(-170, 260, 240);
    scene.add(key);

    var group = new THREE.Group();
    scene.add(group);

    var geoCache = new Map();
    var matCache = new Map();
    function mat(hex, rough) {
      var k = hex + '|' + rough;
      if (!matCache.has(k)) {
        matCache.set(k, new THREE.MeshStandardMaterial({
          color: new THREE.Color(hex), roughness: rough === undefined ? 0.82 : rough, metalness: 0,
        }));
      }
      return matCache.get(k);
    }
    function geo(k, make) {
      if (!geoCache.has(k)) geoCache.set(k, make());
      return geoCache.get(k);
    }
    return { renderer: renderer, scene: scene, camera: camera, group: group, mat: mat, geo: geo };
  }

  function drawSkyline(key) {
    if (!three) return;
    // Dispose the previous city's meshes, not the cached geometry: the cache is
    // shared between cities and is the reason switching stays cheap.
    while (three.group.children.length) three.group.remove(three.group.children[0]);
    var build = window.MarlowbySkylines[key];
    if (!build) return;
    try {
      build(window.makeSkylineKit({
        THREE: THREE, parent: three.group, mat: three.mat, geo: three.geo,
      }));
    } catch (e) {
      dial.setAttribute('data-dial-failed', '');
      return;
    }
    if (!resize()) return;
    frame();
    render();
  }

  // Each city is a different size, and all of them were modelled to sit inside
  // the opening box, not inside a circle. Measure what was actually built and
  // fit the camera to it, so every city fills the disc the same amount.
  function frame() {
    var g = three.group, cam = three.camera;
    g.position.set(0, 0, 0);
    var box = new THREE.Box3().setFromObject(g);
    if (box.isEmpty()) return;
    var c = box.getCenter(new THREE.Vector3());
    var s = box.getSize(new THREE.Vector3());
    g.position.set(-c.x, -c.y, -c.z);          // centre of the city at the origin

    // Fit both axes. The canvas is a circle on wide screens and a wide
    // rectangle on a phone, so whichever axis runs out first sets the distance.
    var tan = Math.tan((cam.fov * Math.PI / 180) / 2);
    var dist = Math.max(s.y * 0.5 / tan, s.x * 0.5 / (tan * cam.aspect)) * 1.22;
    cam.position.set(0, s.y * 0.18, dist);
    // Aim above centre so the skyline sits low and the city name has clear sky.
    cam.lookAt(0, s.y * 0.32, 0);
    cam.updateProjectionMatrix();
  }

  function resize() {
    if (!three) return false;
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    three.renderer.setSize(w, h, false);
    three.camera.aspect = w / h;
    three.camera.updateProjectionMatrix();
    return true;
  }

  function render() {
    if (!three) return;
    three.renderer.render(three.scene, three.camera);
  }

  // ---- laying the makers around the rim -----------------------------------
  function place(cityEl) {
    var items = [].slice.call(cityEl.querySelectorAll('[data-dial-item]'));
    var n = items.length;
    items.forEach(function (li, i) {
      // Start at the top and go clockwise. The arc stops short of a full turn
      // when there are few makers, so three do not sit at 120 degrees apart
      // and look accidental.
      var span = n <= 4 ? 200 : 320;
      var a = (-90 - span / 2 + (span * (n === 1 ? 0.5 : i / (n - 1)))) * Math.PI / 180;
      // Unitless: the CSS multiplies these by the ring's --r, so the orbit
      // scales with the ring instead of with the label.
      li.style.setProperty('--x', Math.cos(a).toFixed(4));
      li.style.setProperty('--y', Math.sin(a).toFixed(4));
    });
    return items;
  }

  function showCity(next, announce) {
    ci = (next + cities.length) % cities.length;
    cities.forEach(function (c, i) { c.hidden = i !== ci; });
    var el = cities[ci];
    place(el);
    ui.name.textContent = el.dataset.name;
    ui.meta.textContent = el.dataset.meta;
    drawSkyline(el.dataset.dialCity);
    mi = 0;
    showMaker(0, announce);
  }

  function showMaker(next, announce) {
    var items = [].slice.call(cities[ci].querySelectorAll('[data-dial-item]'));
    if (!items.length) return;
    // Clear the highlight everywhere first: a hidden city keeps its class
    // otherwise, and two makers end up marked current at once.
    dial.querySelectorAll('[data-dial-item].is-on').forEach(function (el) {
      el.classList.remove('is-on');
      var t = el.querySelector('a,button,span');
      if (t) t.setAttribute('aria-current', 'false');
    });
    mi = (next + items.length) % items.length;
    items.forEach(function (li, i) {
      var on = i === mi;
      li.classList.toggle('is-on', on);
      li.querySelector('a,button,span').setAttribute('aria-current', on ? 'true' : 'false');
    });
    var active = items[mi];
    ui.maker.textContent = active.dataset.maker;
    ui.trade.textContent = active.dataset.trade || active.dataset.good || '';
    if (announce !== false && ui.live) {
      ui.live.textContent = cities[ci].dataset.name + ': ' + active.dataset.maker +
        (active.dataset.good ? ', ' + active.dataset.good : '');
    }
  }

  // ---- the clock -----------------------------------------------------------
  function tick() {
    if (!playing || held) return;
    var items = cities[ci].querySelectorAll('[data-dial-item]');
    // At the end of a city, move to the next one, so the dial walks the route.
    if (mi + 1 >= items.length) showCity(ci + 1);
    else showMaker(mi + 1);
  }

  function start() {
    stop();
    if (!playing || reduced) return;
    timer = setInterval(tick, 3600);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }

  function setPlaying(on) {
    playing = on;
    ui.toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    ui.toggle.querySelector('[data-dial-toggle-label]').textContent = on ? 'Pause' : 'Play';
    dial.classList.toggle('is-paused', !on);
    if (on) start(); else stop();
  }

  // ---- wiring --------------------------------------------------------------
  ui.prev.addEventListener('click', function () { showCity(ci - 1); start(); });
  ui.next.addEventListener('click', function () { showCity(ci + 1); start(); });
  ui.toggle.addEventListener('click', function () { setPlaying(!playing); });

  dial.addEventListener('pointerenter', function (e) {
    if (e.target.closest && e.target.closest('[data-dial-item]')) return;
  });

  // Hovering or focusing a maker holds the rotation there, which is what
  // someone reading it expects, and selects it.
  dial.addEventListener('pointerover', function (e) {
    var li = e.target.closest ? e.target.closest('[data-dial-item]') : null;
    if (!li) return;
    held = true;
    var items = [].slice.call(cities[ci].querySelectorAll('[data-dial-item]'));
    showMaker(items.indexOf(li), false);
  });
  dial.addEventListener('pointerout', function (e) {
    if (e.target.closest && e.target.closest('[data-dial-item]')) held = false;
  });
  dial.addEventListener('focusin', function (e) {
    var li = e.target.closest ? e.target.closest('[data-dial-item]') : null;
    if (!li) return;
    held = true;
    var items = [].slice.call(cities[ci].querySelectorAll('[data-dial-item]'));
    showMaker(items.indexOf(li));
  });
  dial.addEventListener('focusout', function () { held = false; });

  addEventListener('resize', function () { if (resize()) { frame(); render(); } });

  three = initThree();
  if (!three) dial.setAttribute('data-dial-failed', '');
  showCity(0, false);
  setPlaying(!reduced);

  // Only run the clock while the dial is actually on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { if (playing) start(); }
        else stop();
      });
    }, { threshold: 0.3 }).observe(dial);
  }
})();
