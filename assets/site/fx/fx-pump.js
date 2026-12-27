// A generic pool pump, modelled in code, that comes apart as the page scrolls.
import * as T from './three-lite.js';
const V = (x, y) => new T.Vector2(x, y);

export default function pump(stage, still) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  stage.append(r.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 200);
  const pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .75;
  const sun = new T.DirectionalLight(0xfff0d8, 2.6); sun.position.set(-5, 9, 8);
  const rim = new T.DirectionalLight(0x7fcfc9, 2.2); rim.position.set(6, 3, -8);
  scene.add(sun, rim);
  const all = new T.Group(); scene.add(all);

  // Each part is a group with its own pulled-apart offset.
  const parts = {};
  const part = (id, key, x, y = 0) => { const g = new T.Group(); g.userData = { x, y }; all.add(g); (parts[key] ||= []).push(g); return g; };
  const mat = (color, rough = .5, metal = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...more });
  const add = (g, geo, m, x = 0, y = 0, z = 0, turn) => { const o = new T.Mesh(geo, m.clone()); o.userData.c = o.material.color.clone(); o.position.set(x, y, z); if (turn) o.rotation.set(...turn); g.add(o); return o; };
  const X = [0, 0, -Math.PI / 2];                       // lathe and cylinder axis along +x
  const cyl = (a, h, b = a, n = 56) => new T.CylinderGeometry(b, a, h, n);
  const black = mat(0x2b3639, .42), dark = mat(0x161d1f, .55), steel = mat(0xc9d2d2, .24, 1), rubber = mat(0x0b0f10, .85);
  const cream = mat(0xe9dcc0, .5), gold = mat(0xd9be85, .36, .15), teal = mat(0x2aa39d, .4), paint = mat(0x46585b, .38, .35);

  // Housing: strainer pot, neck, volute and ports in one body
  const h = part('h', 'housing', -1.5);
  add(h, new T.LatheGeometry([V(0, -1), V(.86, -1), V(.95, -.9), V(1, .55), V(1.12, .6), V(1.12, .86), V(.98, .86), V(.93, .5), V(.86, -.84), V(0, -.86)], 64), mat(0x2b3639, .42, 0, { side: T.DoubleSide }), -2.3);
  add(h, cyl(.4, .7), black, -3.5, .1, 0, X); add(h, cyl(.54, .3, .54, 8), dark, -3.6, .1, 0, X);
  add(h, cyl(.55, 1), black, -1.45, 0, 0, X);
  add(h, new T.LatheGeometry([V(.3, -.55), V(.9, -.5), V(1.22, -.3), V(1.3, .1), V(1.3, .38), V(1.46, .4), V(1.46, .56), V(1.05, .56), V(1.0, -.2), V(.3, -.35)], 72), mat(0x2b3639, .42, 0, { side: T.DoubleSide }), -.65, 0, 0, X);
  add(h, cyl(.42, 1.5), black, -.65, 1.45, .5); add(h, cyl(.55, .3, .55, 8), dark, -.65, 2.1, .5);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .4; add(h, cyl(.07, .2, .07, 6), steel, -.05, Math.cos(a) * 1.38, Math.sin(a) * 1.38, X); }
  add(h, new T.BoxGeometry(2.6, .2, 1.7), dark, -1.6, -1.42); add(h, new T.BoxGeometry(.9, .5, 1), dark, -2.3, -1.15); add(h, new T.BoxGeometry(.6, .4, 1), dark, -.7, -1.25);

  // Basket
  const b = part('b', 'basket', -1.5, 1.75);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; add(b, new T.BoxGeometry(.035, 1.25, .07), cream, -2.3 + Math.cos(a) * .74, -.12, Math.sin(a) * .74, [0, -a, 0]); }
  for (const y of [-.74, -.4, -.08, .24]) add(b, new T.TorusGeometry(.74, .028, 8, 56), cream, -2.3, y, 0, [Math.PI / 2, 0, 0]);
  add(b, new T.TorusGeometry(.8, .06, 10, 64), cream, -2.3, .52, 0, [Math.PI / 2, 0, 0]);
  add(b, cyl(.74, .05), cream, -2.3, -.76); add(b, new T.TorusGeometry(.72, .03, 8, 40, Math.PI), cream, -2.3, .5, 0);

  // Lid, see-through, with its ring and O-ring
  const l = part('l', 'lid', -1.5, 3.35);
  add(l, new T.LatheGeometry([V(0, 1.2), V(.4, 1.18), V(.74, 1.08), V(.9, .9)], 64), mat(0xbfeee9, .08, .1, { transparent: true, opacity: .42, side: T.DoubleSide }), -2.3);
  add(l, new T.LatheGeometry([V(.88, .86), V(1.2, .86), V(1.22, 1.02), V(1.08, 1.12), V(.88, 1.06), V(.88, .86)], 64), teal, -2.3);
  for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .78; add(l, new T.BoxGeometry(.32, .22, .2), teal, -2.3 + Math.cos(a) * 1.25, .97, Math.sin(a) * 1.25, [0, -a, 0]); }
  const o = part('o', 'lid', -1.5, 2.75);
  add(o, new T.TorusGeometry(.98, .05, 12, 72), rubber, -2.3, .88, 0, [Math.PI / 2, 0, 0]);

  // Impeller
  const im = part('i', 'impeller', .55);
  add(im, cyl(.86, .06), gold, -.3, 0, 0, X); add(im, new T.TorusGeometry(.6, .26, 2, 56), gold, -.62, 0, 0, [0, Math.PI / 2, 0]).scale.z = .12;
  add(im, cyl(.2, .5), gold, -.42, 0, 0, X); add(im, new T.TorusGeometry(.35, .045, 10, 40), gold, -.68, 0, 0, [0, Math.PI / 2, 0]);
  class Vane extends T.Curve { getPoint(t, p = new T.Vector3()) { const a = t * 1.25, q = .24 + t * .6; return p.set(0, Math.cos(a) * q, Math.sin(a) * q); } }
  for (let i = 0; i < 7; i++) { const v = add(im, new T.TubeGeometry(new Vane(), 18, .03, 6), gold, -.46, 0, 0, [i / 7 * 6.283, 0, 0]); v.scale.x = 5; }

  // Shaft seal: ceramic face, spring, rubber cup
  const se = part('s', 'seal', 1.75);
  add(se, new T.TorusGeometry(.3, .09, 14, 48), mat(0xf6f1e6, .22), -.34, 0, 0, [0, Math.PI / 2, 0]);
  class Coil extends T.Curve { getPoint(t, p = new T.Vector3()) { const a = t * 6.283 * 4; return p.set(-.22 + t * .42, Math.cos(a) * .27, Math.sin(a) * .27); } }
  add(se, new T.TubeGeometry(new Coil(), 160, .032, 8), steel);
  add(se, new T.TorusGeometry(.31, .1, 14, 48), rubber, .28, 0, 0, [0, Math.PI / 2, 0]);

  // Motor with its mounting plate, fins, fan cover and capacitor box
  const m = part('m', 'motor', 3.1);
  add(m, cyl(1.44, .16), black, .05, 0, 0, X); add(m, cyl(.62, .5), black, .32, 0, 0, X); add(m, cyl(.11, .9), steel, -.3, 0, 0, X);
  add(m, cyl(1, .24), paint, .62, 0, 0, X); add(m, cyl(.9, 2.1), paint, 1.75, 0, 0, X);
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; add(m, new T.BoxGeometry(1.9, .16, .035), paint, 1.75, Math.cos(a) * .96, Math.sin(a) * .96, [a, 0, 0]); }
  add(m, new T.LatheGeometry([V(1.04, 0), V(1.06, .5), V(.92, .66), V(0, .7)], 56), dark, 2.75, 0, 0, X);
  for (const q of [.3, .5, .7]) add(m, new T.TorusGeometry(q, .025, 6, 48), paint, 3.45, 0, 0, [0, Math.PI / 2, 0]);
  add(m, new T.BoxGeometry(1.15, .5, .85), dark, 1.7, 1.18); add(m, new T.BoxGeometry(1.2, .08, .9), black, 1.7, 1.46);
  add(m, new T.BoxGeometry(1.6, .14, 1.5), dark, 1.75, -1.44); add(m, new T.BoxGeometry(1, .5, .7), dark, 1.75, -1.15);

  // Fit the whole pump in the frame, both together and apart
  const pose = (k, tall) => {
    for (const list of Object.values(parts)) for (const g of list) g.position.set(g.userData.x * k, g.userData.y * k, 0);
    all.rotation.set(tall ? .12 : .3, tall ? -.5 + .1 * k : -.55 + .2 * k, tall ? -1.02 * k : -.12 * k);
  };
  const p3 = new T.Vector3(), box = new T.Box3();
  const fit = (k, tall) => {
    pose(k, tall); all.updateMatrixWorld(true);
    let a = [1e9, 1e9, 1e9], z = [-1e9, -1e9, -1e9];
    for (const list of Object.values(parts)) for (const g of list) for (const o of g.children) {
      o.geometry.boundingBox || o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox);
      for (let i = 0; i < 8; i++) {
        p3.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).applyMatrix4(o.matrixWorld);
        p3.toArray().forEach((v, j) => { a[j] = Math.min(a[j], v); z[j] = Math.max(z[j], v); });
      }
    }
    const t = Math.tan(cam.fov * Math.PI / 360) * .93;
    return { x: (a[0] + z[0]) / 2, y: (a[1] + z[1]) / 2, d: Math.max((z[0] - a[0]) / 2 / (t * cam.aspect), (z[1] - a[1]) / 2 / t) + z[2] * .75 };
  };

  let k = still ? 1 : 0, goal = k, f0, f1, tall = false, spin = 0, spinTo = 0, chosen = '', raf = 0, glow = 0;
  const cool = new T.Color(0x2fb8ae);
  const draw = () => {
    raf = 0;
    k += (goal - k) * (still ? 1 : .14); spin += (spinTo - spin) * .18; glow += (1 - glow) * .14;
    pose(k, tall); all.rotation.y += spin;
    const s = i => f0[i] + (f1[i] - f0[i]) * k;
    cam.position.set(s('x'), s('y'), s('d')); cam.lookAt(s('x'), s('y'), 0);
    for (const [id, list] of Object.entries(parts)) for (const g of list) for (const o of g.children) {
      const lit = id === chosen ? glow * k : 0;
      o.material.emissive.copy(cool); o.material.emissiveIntensity = lit * .75;
      // Everything else steps back so the chosen part stands out
      o.material.color.copy(o.userData.c).multiplyScalar(id === chosen ? 1 : 1 - .5 * k);
    }
    r.render(scene, cam);
    if (Math.abs(goal - k) > .002 || Math.abs(spinTo - spin) > .002 || glow < .98) ask();
  };
  const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const scroll = () => {
    if (still) return;
    const q = stage.getBoundingClientRect(), H = innerHeight;
    if (q.bottom < -200 || q.top > H + 200) return;
    // Together as it comes into view, fully apart once it's centred
    const t = Math.max(0, Math.min(1, (H * .62 - q.top) / (H * .5)));
    goal = t * t * (3 - 2 * t); ask();
  };
  const size = () => {
    const w = stage.clientWidth, H = stage.clientHeight; if (!w || !H) return;
    r.setSize(w, H, false); cam.aspect = w / H; cam.updateProjectionMatrix();
    tall = w < H * 1.15; f0 = fit(0, tall); f1 = fit(1, tall); scroll(); ask();
  };
  let from = null;
  stage.addEventListener('pointerdown', e => { from = [e.clientX, spinTo]; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (from) { spinTo = Math.max(-1.1, Math.min(1.1, from[1] + (e.clientX - from[0]) * .008)); ask(); } });
  for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { from = null; });
  size(); new ResizeObserver(size).observe(stage);
  addEventListener('scroll', scroll, { passive: true });
  return { pick(id) { chosen = id; glow = 0; ask(); } };
}
