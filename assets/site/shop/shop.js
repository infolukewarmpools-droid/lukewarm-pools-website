// The Pool Shop. The pages work without this; it adds search, the parts list and the question guide.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const text = body => 'sms:0411933189?&body=' + encodeURIComponent(body);

// Old links such as shop?dept=pumps go straight to the department's own page
const dept = new URLSearchParams(location.search).get('dept');
if (dept && $('#floor')) { const a = $(`.tile[href*="shop-${CSS.escape(dept)}"]`); if (a) location.replace(a.href); }

$('.aisle [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' });

/* parts list: kept on this phone only */
let list = [];
try { list = (JSON.parse(localStorage.getItem('lw-list')) || []).filter(x => typeof x?.n === 'string' && x.q > 0); } catch { }
const save = () => { try { localStorage.setItem('lw-list', JSON.stringify(list)); } catch { } show(); };
const change = (n, by) => {
  const i = list.find(x => x.n === n);
  if (i) i.q = Math.min(999, i.q + by); else if (by > 0) list.push({ n, q: by });
  list = list.filter(x => x.q > 0); save();
};
function show() {
  $$('[data-count]').forEach(c => { c.textContent = list.reduce((a, x) => a + x.q, 0); });
  $$('[data-add]').forEach(b => {
    const on = list.some(x => x.n === b.dataset.add);
    b.classList.toggle('on', on);
    if (b.closest('.gear')) b.textContent = on ? 'Added' : 'Add to list';
  });
  const ul = $('#lines'); if (!ul) return;
  ul.replaceChildren(...list.map(x => {
    const li = document.createElement('li'), s = document.createElement('span'), q = document.createElement('b');
    s.textContent = x.n; q.textContent = x.q;
    const btn = (t, by, say) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-label', say + ' ' + x.n); b.onclick = () => change(x.n, by); return b; };
    li.append(s, btn('−', -1, 'One less'), q, btn('+', 1, 'One more')); return li;
  }));
  $('#empty').hidden = list.length > 0; send();
}
function send() {
  const v = id => $('#' + id).value.trim(), who = [v('who'), v('biz')].filter(Boolean).join(', ');
  $('#send').href = text('Hi Luke, can you price this up for me?\n\n' + (list.map(x => `${x.q} x ${x.n}`).join('\n') || 'What I need: ')
    + (who ? '\n\nFrom: ' + who : '') + (v('sub') ? '\nSuburb: ' + v('sub') : '') + (v('when') ? '\nNeeded by: ' + v('when') : ''));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add]'); if (!b) return;
  const n = b.dataset.add, on = list.find(x => x.n === n);
  change(n, on ? -on.q : 1);
});
$('#own')?.addEventListener('submit', e => { e.preventDefault(); const i = $('#ownItem'), n = i.value.trim(); if (n) { change(n, 1); i.value = ''; } });
$$('.who input').forEach(i => i.addEventListener('input', send));
addEventListener('storage', e => { if (e.key === 'lw-list') { try { list = JSON.parse(e.newValue) || []; } catch { } show(); } });
show();

/* search */
$('#find')?.addEventListener('input', e => {
  const words = e.target.value.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/(es|s)$/, '') : w);
  const hits = $('#hits'); let n = 0;
  hits.hidden = !words.length; $('#floor').hidden = !!words.length;
  $$('li', hits).forEach(li => { li.hidden = !words.every(w => li.dataset.find.replace(/-/g, ' ').includes(w)); n += !li.hidden; });
  $('h2', hits).textContent = n ? `${n} ${n === 1 ? 'match' : 'matches'}` : 'Not listed, but Luke can still look. Text him a photo.';
});

/* help me choose */
const quiz = $('.quiz');
if (quiz) {
  const qs = JSON.parse($('.qdata').textContent), box = $('.q', quiz), got = [];
  const el = (tag, cls, t) => { const x = document.createElement(tag); if (cls) x.className = cls; if (t) x.textContent = t; return x; };
  const step = focus => {
    const k = got.length, out = [];
    const back = el('button', 'back', k === qs.length ? 'Change an answer' : 'Back'); back.type = 'button'; back.onclick = () => { got.pop(); step(true); };
    if (k < qs.length) {
      const ask = el('p', 'ask', qs[k].q); ask.tabIndex = -1;
      out.push(ask, el('p', 'why', qs[k].why), ...qs[k].opts.map(o => { const b = el('button', 'o', o[0]); b.type = 'button'; b.onclick = () => { got.push(o); step(true); }; return b; }));
      if (k) out.push(back);
    } else {
      const ask = el('p', 'ask', 'Here’s what to look for'), dl = el('dl'), go = el('a', 'btn go', 'Text this to Luke'); ask.tabIndex = -1;
      got.forEach(o => dl.append(el('dt', '', o[0]), el('dd', '', o[1])));
      go.href = text(`Hi Luke, I'm after help with: ${quiz.dataset.dept}\n\n` + qs.map((q, i) => `${q.q} ${got[i][0]}`).join('\n') + '\n\nMy suburb: ');
      out.push(ask, dl, go, el('br'), back);
    }
    box.replaceChildren(...out); if (focus) { $('.ask', box).focus({ preventScroll: true }); if (quiz.getBoundingClientRect().top < 60) quiz.scrollIntoView(); }
  };
  step();
}

/* Axo swims through now and then */
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const pond = document.createElement('div'); pond.className = 'pond'; pond.setAttribute('aria-hidden', 'true');
  const box = document.createElement('div'), a = new Image(), r = document.createElement('i');
  a.src = new URL('../axolotl-2.webp', import.meta.url); a.alt = ''; box.append(a); pond.append(box, r); document.body.append(pond);
  let stopped=!1,timer=0,between=(lo,hi)=>lo+Math.random()*(hi-lo),wait=ms=>new Promise(done=>{timer=window.setTimeout(done,ms)}),at=(x,y,turn=0)=>`translate(${x}px, ${y}px) rotate(${turn}deg)`,move=(frames,duration,easing)=>a.animate(frames,{duration,easing,fill:"forwards"}).finished,waterline=y=>{box.style.clipPath=`inset(0 0 ${Math.max(0,window.innerHeight-y)}px 0)`},splash=(x,y)=>{r.style.left=`${x}px`,r.style.top=`${y}px`,r.animate([{opacity:.9,transform:"translate(-50%, -50%) scale(.3)"},{opacity:0,transform:"translate(-50%, -50%) scale(1.7)"}],{duration:1e3,easing:"ease-out"})},headingOn=()=>{let q=document.querySelector(".hero h1,.front h1,.lead h1");return!!q&&q.getBoundingClientRect().bottom>0},onScroll=()=>{headingOn()&&(box.style.visibility="hidden")},busy=()=>document.hidden||headingOn()||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName??""),show2=async()=>{let w=window.innerWidth,h=window.innerHeight,size=a.offsetWidth,tall=a.offsetHeight,spot=()=>between(8,Math.max(9,w-size-8)),x1=spot(),y1=h*between(.32,.45),x2=Math.max(8,Math.min(w-size-8,x1+between(-.45,.45)*w)),y2=h*between(.75,.9),top=y1-tall-30,mid=(x1+x2)/2;if(waterline(y1),splash(x1+size/2,y1),await move([{transform:at(x1,y1+10)},{transform:at(mid,top,x2>x1?14:-14)}],650,"cubic-bezier(.2,.7,.4,1)"),stopped)return;waterline(y2);let turn=x2>x1?165:-165,dive=move([{transform:at(mid,top,x2>x1?14:-14)},{transform:at(x2,y2+20,turn)}],950,"cubic-bezier(.5,0,.8,.6)");if(await wait(700),stopped||(splash(x2+size/2,y2),await dive,await wait(between(900,1800)),stopped))return;let x3=spot(),y3=h*between(.45,.88),up=y3-tall*.72;waterline(y3),splash(x3+size/2,y3),await move([{transform:at(x3,y3+10)},{transform:at(x3,up-12)},{transform:at(x3,up)}],700,"ease-out"),await move([{transform:at(x3,up)},{transform:at(x3,up+7,-7)},{transform:at(x3,up,7)},{transform:at(x3,up+7)}],1700,"ease-in-out"),!stopped&&(splash(x3+size/2,y3),await move([{transform:at(x3,up+7)},{transform:at(x3,y3+10)}],550,"ease-in"))};window.addEventListener("scroll",onScroll,{passive:!0});
  (async () => { for (await wait(6000); ;) { busy() || (box.style.visibility = 'visible', await show2(), box.style.visibility = 'hidden'); await wait(between(9e3, 18e3)); } })().catch(() => { });
}
