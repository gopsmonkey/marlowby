/* The kit every city skyline is drawn with.
 *
 * Pulled out of js/scene.js so the same drawing code can run in more than one
 * place: the box-opening scene on the home and city pages, and the city dial
 * on the makers page. The skylines in js/skylines.js call only this kit, so
 * they never need to know which scene they are in.
 *
 * makeSkylineKit({ THREE, parent, mat, geo, DEG }) -> K
 *   parent  group every piece is added to
 *   mat     (hex, roughness) -> material, so each scene can light its own way
 *   geo     (key, make) -> cached geometry, so repeated shapes are built once
 */
(function () {
  'use strict';

  window.makeSkylineKit = function makeSkylineKit(opts) {
    var THREE = opts.THREE;
    var city = opts.parent;
    var mat = opts.mat;
    var geo = opts.geo;
    var DEG = opts.DEG || Math.PI / 180;

    const K = {
      THREE, DEG,
      mat,
      M: {
        STONE: mat("#D9D0C2", 0.9), WHITE: mat("#F1EEE7", 0.86), BRICK: mat("#A96854", 0.92), DEEP: mat("#46566B", 0.78),
        GLASS: mat("#78919A", 0.28), NAVY: mat("#233454", 0.72), GOLD: mat("#C99A42", 0.48), INK: mat("#363B42", 0.82),
        LEAF: mat("#667A59", 0.96), TRUNK: mat("#725B45", 0.96), SKY: mat("#AFC6D9", 0.9), SNOW: mat("#F7F5EF", 0.78),
        ADOBE: mat("#C9A17C", 0.96), CLAY: mat("#A9684C", 0.94), BARN: mat("#A94843", 0.9), ROCK: mat("#85857F", 0.96),
      },
      add(mesh, x, y, z = 0) {
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        city.add(mesh);
        return mesh;
      },
      // Small bevels catch the studio light like painted architectural models.
      box(w, h, d, m) {
        const radius = Math.min(4, Math.min(w, h, d) * 0.055);
        return new THREE.Mesh(geo(`b${w}|${h}|${d}`, () => Math.min(w, h, d) < 8
          ? new THREE.BoxGeometry(w, h, d) : new THREE.RoundedBoxGeometry(w, h, d, 3, radius)), m);
      },
      cyl(rt, rb, h, m, seg = 24) {
        return new THREE.Mesh(geo(`c${rt}|${rb}|${h}|${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), m);
      },
      cone(r, h, m, seg = 4) { return new THREE.Mesh(geo(`k${r}|${h}|${seg}`, () => new THREE.ConeGeometry(r, h, seg)), m); },
      sphere(r, m, seg = 20) { return new THREE.Mesh(geo(`s${r}|${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * 0.7))), m); },
      dome(r, m) {
        return new THREE.Mesh(geo(`d${r}`, () => new THREE.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)), m);
      },
      // an extruded outline (x/y pairs, y up from 0), centred on its depth
      prism(pts, depth, m) {
        return new THREE.Mesh(geo(`p${pts.join()}|${depth}`, () => {
          const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
          const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
          g.translate(0, 0, -depth / 2);
          return g;
        }), m);
      },
      windows(x, w, h, z, { from = 14, step = 22, m = null } = {}) {
        const cols = Math.max(2, Math.min(7, Math.floor(w / 14)));
        const gap = Math.max(3, Math.min(6, w * 0.075));
        const winW = Math.min(7, (w - gap * (cols + 1)) / cols);
        const winH = Math.min(10, step * 0.48);
        const pitch = winW + gap;
        for (let y = from; y < h - 8; y += step) {
          for (let col = 0; col < cols; col++) {
            const wx = x + (col - (cols - 1) / 2) * pitch;
            K.add(K.box(winW, winH, 1.8, m || K.M.INK), wx, y, z);
          }
        }
      },
    };
    // a few pieces several cities share
    K.tree = (x, s = 1, z = 6) => {
      K.add(K.box(8 * s, 40 * s, 8 * s, K.M.TRUNK), x, 20 * s, z);
      K.add(K.sphere(Math.round(22 * s), K.M.LEAF), x, 52 * s, z).scale.y = 0.85;
    };
    K.pine = (x, s = 1, z = 0) => {
      K.add(K.box(6 * s, 18 * s, 6 * s, K.M.TRUNK), x, 9 * s, z);
      K.add(K.cone(Math.round(17 * s), Math.round(58 * s), K.M.LEAF, 7), x, 46 * s, z);
    };
    K.mountain = (x, w, h, z, m, seg = 5, snow = 0) => {
      const mt = K.add(K.cone(Math.round(w / 2), h, m, seg), x, h / 2, z);
      mt.rotation.y = 0.3;
      if (snow) K.add(K.cone(Math.round((w / 2) * snow), Math.round(h * snow), K.M.SNOW, seg), x, h - (h * snow) / 2 + 0.5, z).rotation.y = 0.3;
      return mt;
    };
    K.gable = (x, w, h, d, wall, roof, z = 0, pitch = 0.55) => {
      K.add(K.box(w, h, d, wall), x, h / 2, z);
      const r = (w / 2) * pitch * 2;
      K.add(K.prism([[-w / 2 - 2, 0], [w / 2 + 2, 0], [0, r]], d + 4, roof), x, h, z);
    };

    return K;
  };
})();
