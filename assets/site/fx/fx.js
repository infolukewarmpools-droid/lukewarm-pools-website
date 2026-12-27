// Page effects. Each one is an extra on top of the finished page: if it can't run, the page still works.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hd = new URL('../../hd/', import.meta.url).href;
const root = document.getElementById('root');
const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

// Wait for React to take over the page before adding anything to it.
let tries = 0;
(function wait() {
  const el = root?.firstElementChild, last = root?.querySelector('main')?.lastElementChild;
  if ((last && Object.keys(last).some(k => k.startsWith('__reactFiber$'))) || tries++ > 100) { if (el) start(); }
  else setTimeout(wait, 50);
})();

function start() {
  const page = root.dataset.page;
  if (page === 'index') { water(); homeSlider(); }
  if (page === 'our-work') workSlider();
  if (page === 'pool-repairs') pump();
}

/* ---------- before and after ---------- */
function slider() {
  const el = make(`<figure class="fxBa">
    <img src="${hd}after-800.webp" srcset="${hd}after-800.webp 800w, ${hd}after-2000.webp 2000w" sizes="(max-width:900px) 100vw, 620px" alt="The same pool with a fresh blue interior" loading="lazy" draggable="false">
    <img class="b" src="${hd}before-800.webp" srcset="${hd}before-800.webp 800w, ${hd}before-2000.webp 2000w" sizes="(max-width:900px) 100vw, 620px" alt="Stained, faded pool interior before work" loading="lazy" draggable="false">
    <input type="range" min="0" max="100" value="50" aria-label="Slide between before and after">
    <i></i><span class="sb">Before</span><span class="sa">After</span></figure>`);
  const input = el.querySelector('input'), sb = el.querySelector('.sb'), sa = el.querySelector('.sa');
  let touched = false;
  const set = v => { v = Math.max(0, Math.min(100, v)); el.style.setProperty('--x', v + '%'); input.value = v; sb.style.opacity = v < 24 ? 0 : 1; sa.style.opacity = v > 78 ? 0 : 1; };
  const at = e => { const r = el.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  input.addEventListener('input', () => { touched = true; set(+input.value); });
  el.addEventListener('pointerdown', e => { touched = true; el.setPointerCapture(e.pointerId); at(e); });
  el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId)) at(e); });
  // One sweep the first time it is seen, so people know it moves.
  if (still) set(50);
  else {
    set(88);
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      seen.disconnect();
      const t0 = performance.now();
      (function step(t) {
        if (touched) return;
        const k = Math.max(0, Math.min(1, (t - t0) / 1500)), s = k * k * (3 - 2 * k);
        set(88 - 46 * s);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, { threshold: .55 });
    seen.observe(el);
  }
  return el;
}

function homeSlider() {
  const after = document.getElementById('shop-front');
  if (!after) return;
  const work = document.querySelector('.index_nav a[href*="our-work"]')?.getAttribute('href') || 'our-work.html';
  const s = make(`<section class="fxHomeBa" aria-label="Before and after"><div>
    <h2>Same pool. Drag to see it.</h2>
    <p>Stained and faded to fresh blue. A new interior, not a new pool. Photos are from different angles.</p>
    <a>See more of our work</a></div></section>`);
  s.querySelector('a').href = work;
  s.append(slider());
  after.before(s);
}

function workSlider() {
  const pair = document.querySelector('.SitePage_photos');
  if (!pair || !pair.querySelector('img[src*="before-"]')) return;
  const el = slider();
  el.classList.add('fxWorkBa');
  pair.before(el);
  pair.style.display = 'none';
}

/* ---------- water ---------- */
function water() {
  const box = document.querySelector('.index_heroPhoto'), hero = box?.parentElement;
  if (!box || still || navigator.connection?.saveData) return;
  const cv = document.createElement('canvas');
  cv.className = 'fxWater'; cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const N = 12;
  const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;varying vec2 v;uniform sampler2D tex;uniform vec2 res,img;uniform float t,push;uniform vec3 d[${N}];
  void main(){
    vec2 px=v*res; vec2 g=vec2(0.);
    // rings spreading out from each touch
    for(int i=0;i<${N};i++){ float a=t-d[i].z; if(a<0.||a>3.2) continue;
      vec2 q=px-d[i].xy; float r=length(q)+.001, w=r-a*170.;
      g+=q/r*sin(w*.11)*exp(-w*w*.0011)*exp(-a*1.25)*smoothstep(0.,.12,a); }
    // slow swell, stronger while the page is scrolling
    float k=1.+push;
    g+=k*.16*vec2(sin(px.y*.017+t*1.1)+sin(px.x*.011-t*.8),cos(px.x*.019+t*.9)+sin(px.y*.012+t*.7));
    vec2 s=res/img; float m=max(s.x,s.y); vec2 uv=(v-.5)*s/m+.5;
    uv+=g*11./(img*m); uv.y=1.-uv.y;
    vec3 c=texture2D(tex,uv).rgb;
    c+=vec3(.75,.95,.9)*pow(max(0.,dot(g,vec2(-.55,.75))),2.)*.42;
    gl_FragColor=vec4(c,1.);
  }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p');
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(prog, n);
  const uT = u('t'), uD = u('d'), uP = u('push'), uR = u('res'), uI = u('img');
  const drops = new Float32Array(N * 3).fill(-99);
  let next = 0, W = 0, H = 0, on = false, raf = 0, push = 0, lastY = scrollY, lastDrop = 0, px = 0, py = 0;
  const now = () => performance.now() / 1000 - t0, t0 = performance.now() / 1000;
  const drop = (x, y) => { drops.set([x, H - y, now()], next * 3); next = (next + 1) % N; lastDrop = now(); };
  const size = () => {
    W = box.clientWidth; H = box.clientHeight;
    const q = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = W * q; cv.height = H * q; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uR, W, H);
  };
  const frame = () => {
    raf = on ? requestAnimationFrame(frame) : 0;
    push += (Math.min(3, Math.abs(scrollY - lastY) * .12) - push) * .08; lastY = scrollY;
    if (now() - lastDrop > 4.5) drop(W * (.55 + Math.random() * .35), H * (.2 + Math.random() * .5));
    gl.uniform1f(uT, now()); gl.uniform1f(uP, push); gl.uniform3fv(uD, drops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const go = v => { v = v && !document.hidden; if (v === on) return; on = v; if (on && !raf) raf = requestAnimationFrame(frame); };
  const touch = (e, always) => {
    const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!always && Math.hypot(x - px, y - py) < 46) return;
    px = x; py = y; drop(x, y);
  };
  const img = new Image();
  img.onload = () => {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    // Phones cap texture size, so draw the photo down to something every one of them takes.
    const k = Math.min(1, 2048 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
    for (const n of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, n, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform2f(uI, img.width, img.height);
    box.append(cv); size(); new ResizeObserver(size).observe(box);
    let vis = false;
    new IntersectionObserver(([e]) => go(vis = e.isIntersecting)).observe(box);
    document.addEventListener('visibilitychange', () => go(vis));
    hero.addEventListener('pointerdown', e => touch(e, true), { passive: true });
    hero.addEventListener('pointermove', e => touch(e), { passive: true });
    cv.addEventListener('webglcontextlost', () => { go(false); cv.remove(); });
    requestAnimationFrame(() => cv.classList.add('on'));
  };
  img.src = getComputedStyle(box).backgroundImage.replace(/^url\(["']?|["']?\)$/g, '');
}

/* ---------- pump ---------- */
function pump() {
  const first = document.querySelector('#rp > section');
  if (!first) return;
  const parts = [
    ['lid', 'Lid and O-ring', 'If the seal is dry or cracked, the pump sucks air instead of water. You’ll see bubbles, weak flow, or a pump that won’t prime.'],
    ['basket', 'Basket', 'Packed with leaves, it chokes the flow. This one you can do yourself: turn the pump off first, then lift it out and empty it.'],
    ['housing', 'Housing', 'Drips around the fittings or a crack in the body. Small leaks turn into lost water and sucked-in air.'],
    ['impeller', 'Impeller', 'It throws the water. Seeds, stones and hair jam it, so the motor hums or the water barely moves.'],
    ['seal', 'Shaft seal', 'It keeps water away from the motor. A drip between the housing and the motor usually starts here, and it wrecks bearings if it’s left.'],
    ['motor', 'Motor', 'Hums and won’t start, screams, or trips the power. Leave it switched off and call. It can be the capacitor, the bearings or the motor itself.'],
  ];
  const s = make(`<section class="SitePage_section fxPump"><h2>What’s inside your pump</h2>
    <p>Tap a part to see how it fails. Drag to turn it around.</p>
    <div class="fxStage" role="img" aria-label="A pool pump pulled apart: lid, basket, housing, impeller, shaft seal and motor"></div>
    <div class="fxParts">${parts.map(p => `<button type="button" aria-pressed="false" data-p="${p[0]}">${p[1]}</button>`).join('')}</div>
    <div class="fxSay" aria-live="polite"><h3></h3><p></p></div></section>`);
  let model = null, picked = '';
  const pick = id => {
    const p = parts.find(x => x[0] === id); picked = id;
    s.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id));
    s.querySelector('h3').textContent = p[1]; s.querySelector('.fxSay p').textContent = p[2];
    model?.pick(id);
  };
  s.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.p); });
  pick('impeller');
  first.after(s);
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    const stage = s.querySelector('.fxStage');
    try { model = (await import('./fx-pump.js')).default(stage, still); model.pick(picked); }
    catch (err) { stage.remove(); s.querySelector(':scope > p').textContent = 'Tap a part to see how it fails.'; }
  }, { rootMargin: '700px' });
  near.observe(s);
}
