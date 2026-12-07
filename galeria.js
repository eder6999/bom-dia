/* Galeria: imagens prontas por categoria, com escolha de foto, frase e estilo */
(() => {
  const $ = (s) => document.querySelector(s);
  const W = 1080, H = 1350;
  const DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const F = window.BD_FRASES, FOT = window.BD_FOTOS;
  const today = () => new Date().getDay();
  const CATS = [
    { k: 'bomdia', n: 'Bom dia', fotos: ['rosas', 'flores', 'girassois', 'amanhecer', 'paisagens'], tit: ['Bom dia!', 'Bom dia!', 'Bom dia!', 'Lindo dia!'] },
    { k: 'semana', n: 'Dia da semana', fotos: ['rosas', 'flores', 'girassois', 'amanhecer', 'paisagens'], tit: null },
    { k: 'religiosa', n: 'Religiosas', fotos: ['amanhecer', 'paisagens', 'flores', 'rosas', 'girassois'], tit: ['Bom dia!', 'Deus te abençoe!', 'A paz do Senhor!', 'Fé em Deus!', 'Confie!'] },
    { k: 'boatarde', n: 'Boa tarde', fotos: ['paisagens', 'girassois', 'flores', 'rosas'], tit: ['Boa tarde!'] },
    { k: 'boanoite', n: 'Boa noite', fotos: ['noite'], tit: ['Boa noite!'] },
    { k: 'amizade', n: 'Amizade', fotos: ['flores', 'rosas', 'girassois'], tit: ['Bom dia, amigo!', 'Para você, amigo!', 'Amizade'] },
    { k: 'gratidao', n: 'Gratidão', fotos: ['flores', 'amanhecer', 'girassois', 'rosas'], tit: ['Gratidão!', 'Agradeça!', 'Obrigado, Senhor!'] },
    { k: 'motivacao', n: 'Motivação', fotos: ['paisagens', 'amanhecer', 'girassois'], tit: ['Bom dia!', 'Acredite!', 'Força e fé!', 'Vai dar certo!'] },
    { k: 'natal', n: 'Natal', fotos: ['natal'], tit: ['Feliz Natal!', 'Boas Festas!'] }
  ];
  const STYLES = ['classico', 'faixa', 'cartao', 'moldura', 'grande', 'balao'];
  const cat = (k) => CATS.find((c) => c.k === k) || CATS[0];
  const phrasesOf = (c) => c.k === 'semana' ? (F.semana[today()] || []).concat(F.bomdia) : (F[c.k] || F.bomdia);
  const titlesOf = (c) => c.k === 'semana' ? ['Feliz ' + DIAS[today()] + '!'] : c.tit;
  const photosOf = (c) => c.fotos.flatMap((k) => (FOT[k] || []).map((id) => id));

  /* ---------- aleatório com semente (a mesma imagem sai igual em qualquer tamanho) ---------- */
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pickR = (r, a) => a[Math.floor(r() * a.length)];
  function newSpec(ck) {
    const c = cat(ck), seed = Math.floor(Math.random() * 1e9), r = rng(seed);
    const ph = phrasesOf(c), fotos = photosOf(c);
    return { ck, seed, photo: pickR(r, fotos), text: pickR(r, ph), title: pickR(r, titlesOf(c)), style: pickR(r, STYLES), own: null };
  }

  /* ---------- fotos ---------- */
  const cache = new Map();
  function loadPhoto(spec, big) {
    if (spec.own) return Promise.resolve(spec.own);
    const url = 'https://images.unsplash.com/' + spec.photo + (big ? '?w=1080&h=1350' : '?w=540&h=675') + '&fit=crop&q=' + (big ? 82 : 65);
    if (!cache.has(url)) cache.set(url, fetch(url, { mode: 'cors' }).then((r) => { if (!r.ok) throw new Error('foto'); return r.blob(); }).then((b) => createImageBitmap(b)).catch((e) => { cache.delete(url); throw e; }));
    return cache.get(url);
  }

  /* ---------- desenho ---------- */
  const PAL = {
    ouro: { f: ['#FFF4BE', '#F0BE46', '#C4801E', '#FAD678'], s: '#4A2608' },
    verde: { f: ['#9BDB9B', '#1E783C', '#0C4623'], s: '#FFFFFF' },
    rosa: { f: ['#FFE0EA', '#E0507A', '#A0204A'], s: '#FFFFFF' },
    branco: { f: ['#FFFFFF', '#F4ECDF'], s: '#5A1420' },
    vinho: { f: ['#E86A7E', '#A3182F', '#6E0E1E'], s: '#FFFFFF' },
    azul: { f: ['#9CC8F0', '#1F5FA8', '#123E73'], s: '#FFFFFF' }
  };
  function cover(c, img, x, y, w, h) { const iw = img.width, ih = img.height, sc = Math.max(w / iw, h / ih); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(img, x + (w - iw * sc) / 2, y + (h - ih * sc) / 2, iw * sc, ih * sc); c.restore(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(c, text, maxW) { const ws = String(text).split(/\s+/), out = []; let ln = ''; for (const w of ws) { const t = ln ? ln + ' ' + w : w; if (c.measureText(t).width > maxW && ln) { out.push(ln); ln = w; } else ln = t; } if (ln) out.push(ln); return out; }
  function fitLines(c, text, tpl, size, maxW, maxLines, min) { let s = size, lines; do { c.font = tpl.replace('$', s); lines = wrap(c, text, maxW); s -= 3; } while ((lines.length > maxLines || lines.some((l) => c.measureText(l).width > maxW)) && s > min); return { size: s + 3, lines }; }
  function fancy(c, text, tpl, size, cx, cy, pal, maxW) {
    let s = size; do { c.font = tpl.replace('$', s); s -= 4; } while (c.measureText(text).width > maxW && s > 30); s += 4;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16; c.shadowOffsetX = 5; c.shadowOffsetY = 8; c.lineJoin = 'round'; c.lineWidth = Math.max(4, s * 0.08); c.strokeStyle = pal.s; c.strokeText(text, cx, cy); c.restore();
    const g = c.createLinearGradient(0, cy - s * 0.45, 0, cy + s * 0.45); pal.f.forEach((col, i) => g.addColorStop(i / Math.max(1, pal.f.length - 1), col));
    c.fillStyle = g; c.fillText(text, cx, cy); return s;
  }
  function para(c, lines, tpl, size, cx, y, color, halo, lh) { c.save(); c.font = tpl.replace('$', size); c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = color; if (halo) { c.shadowColor = halo; c.shadowBlur = 16; } for (const l of lines) { c.fillText(l, cx, y); if (halo) c.fillText(l, cx, y); y += size * (lh || 1.22); } c.restore(); return y; }
  function lum(c, x, y, w, h) { try { const d = c.getImageData(x, y, w, h).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 80) { s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++; } return s / n; } catch (e) { return 128; } }
  const SCRIPT = ['$px "Great Vibes", cursive', '700 $px "Dancing Script", cursive'];
  const sig = () => { try { return (JSON.parse(localStorage.getItem('bd_s')) || {}).sig || ''; } catch (e) { return ''; } };

  const DRAW = {
    classico(c, img, sp, r) {
      cover(c, img, 0, 0, W, H);
      const dark = lum(c, 100, 60, 880, 700) < 125;
      const v = c.createLinearGradient(0, 0, 0, 860); v.addColorStop(0, dark ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, W, 860);
      const pal = PAL[pickR(r, dark ? ['ouro', 'branco', 'ouro'] : ['ouro', 'verde', 'rosa', 'vinho'])];
      const s = fancy(c, sp.title, pickR(r, SCRIPT), 190, W / 2, 170, pal, 980);
      const t = fitLines(c, sp.text, '700 $px Lora, serif', 64, 900, 5, 40);
      para(c, t.lines, '700 $px Lora, serif', t.size, W / 2, 170 + s * 0.62 + 20, dark ? '#FFF8EC' : '#2A170C', dark ? 'rgba(0,0,0,.8)' : 'rgba(255,250,240,.95)');
    },
    faixa(c, img, sp, r) {
      cover(c, img, 0, 0, W, H);
      const t0 = c.createLinearGradient(0, 0, 0, 380); t0.addColorStop(0, 'rgba(0,0,0,.5)'); t0.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = t0; c.fillRect(0, 0, W, 380);
      c.save(); c.font = '600 $px Oswald, sans-serif'.replace('$', 150); let s = 150; while (c.measureText(sp.title).width > 960 && s > 60) { s -= 6; c.font = '600 ' + s + 'px Oswald, sans-serif'; }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 18; c.shadowOffsetY = 6; c.fillStyle = '#FFFFFF'; c.fillText(sp.title, W / 2, 170); c.restore();
      const t = fitLines(c, sp.text, '500 $px Oswald, sans-serif', 62, 920, 6, 36);
      const bh = t.lines.length * t.size * 1.25 + 90, by = H - bh - 70;
      c.fillStyle = 'rgba(10,10,10,.58)'; c.fillRect(0, by, W, bh);
      c.fillStyle = pickR(r, ['#F2C14E', '#FFFFFF', '#7FD1A8']); c.fillRect(0, by, W, 8);
      para(c, t.lines, '500 $px Oswald, sans-serif', t.size, W / 2, by + 45, '#FFFFFF', null, 1.25);
    },
    cartao(c, img, sp, r) {
      const bgc = pickR(r, ['#FFFDF6', '#FFF8F0', '#F7FBF4', '#FDF6F8']); c.fillStyle = bgc; c.fillRect(0, 0, W, H);
      const acc = pickR(r, ['#C9765A', '#7A9A5E', '#C25B7A', '#B8913A']);
      c.strokeStyle = acc; c.lineWidth = 6; rr(c, 28, 28, W - 56, H - 56, 30); c.stroke(); c.lineWidth = 2; rr(c, 44, 44, W - 88, H - 88, 24); c.stroke();
      c.save(); rr(c, 80, 80, W - 160, 640, 28); c.clip(); cover(c, img, 80, 80, W - 160, 640); c.restore();
      const pal = PAL[pickR(r, ['ouro', 'vinho', 'verde', 'rosa'])];
      const s = fancy(c, sp.title, pickR(r, SCRIPT), 150, W / 2, 820, pal, 900);
      const t = fitLines(c, sp.text, '700 $px Caveat, cursive', 70, 860, 5, 40);
      para(c, t.lines, '700 $px Caveat, cursive', t.size, W / 2, 820 + s * 0.55 + 18, '#3A2A20', null, 1.15);
    },
    moldura(c, img, sp, r) {
      cover(c, img, 0, 0, W, H);
      c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 18; c.strokeRect(40, 40, W - 80, H - 80); c.lineWidth = 3; c.strokeRect(70, 70, W - 140, H - 140);
      const dark = lum(c, 100, 90, 880, 260) < 125;
      const pal = PAL[pickR(r, dark ? ['ouro', 'branco'] : ['vinho', 'verde', 'azul', 'ouro'])];
      fancy(c, sp.title, pickR(r, SCRIPT), 170, W / 2, 200, pal, 900);
      const t = fitLines(c, sp.text, 'italic 700 $px Lora, serif', 56, 760, 6, 34);
      const bh = t.lines.length * t.size * 1.25 + 80, by = H - bh - 130;
      c.fillStyle = 'rgba(255,255,255,.84)'; rr(c, 130, by, W - 260, bh, 30); c.fill();
      para(c, t.lines, 'italic 700 $px Lora, serif', t.size, W / 2, by + 40, '#3A2412', null, 1.25);
    },
    grande(c, img, sp, r) {
      cover(c, img, 0, 0, W, H);
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(0.35, 'rgba(0,0,0,0)'); g.addColorStop(0.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      const pal = PAL[pickR(r, ['ouro', 'verde', 'branco', 'rosa'])];
      const words = sp.title.toUpperCase().split(' ');
      const lines = words.length > 1 && sp.title.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')];
      let y = lines.length > 1 ? 150 : 200;
      for (const l of lines) { const s = fancy(c, l, '$px Anton, sans-serif', 230, W / 2, y, pal, 980); y += s * 1.02; }
      const t = fitLines(c, sp.text, '700 $px Lora, serif', 58, 900, 5, 36);
      const ty = H - 90 - t.lines.length * t.size * 1.22;
      para(c, t.lines, '700 $px Lora, serif', t.size, W / 2, ty, '#FFFFFF', 'rgba(0,0,0,.9)');
    },
    balao(c, img, sp, r) {
      c.fillStyle = pickR(r, ['#EAF6F0', '#FFF4E6', '#F3ECFA', '#E8F3FB', '#FFF0F3']); c.fillRect(0, 0, W, H);
      c.save(); c.beginPath(); c.arc(W / 2, 1010, 300, 0, Math.PI * 2); c.clip(); cover(c, img, W / 2 - 300, 710, 600, 600); c.restore();
      c.lineWidth = 10; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.arc(W / 2, 1010, 300, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#FFFFFF'; c.strokeStyle = '#2F2A26'; c.lineWidth = 7; rr(c, 110, 70, W - 220, 200, 100); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(300, 262); c.lineTo(250, 340); c.lineTo(370, 266); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.fillRect(296, 256, 80, 14);
      c.save(); let s = 120; c.font = '700 ' + s + 'px "Dancing Script", cursive'; while (c.measureText(sp.title).width > 780 && s > 50) { s -= 5; c.font = '700 ' + s + 'px "Dancing Script", cursive'; }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2F2A26'; c.fillText(sp.title, W / 2, 172); c.restore();
      const t = fitLines(c, sp.text, '700 $px Caveat, cursive', 72, 900, 5, 40);
      const ty = 360 + Math.max(0, (330 - t.lines.length * t.size * 1.12) / 2);
      para(c, t.lines, '700 $px Caveat, cursive', t.size, W / 2, ty, '#2F2A26', null, 1.12);
    }
  };
  async function fontsReady() { try { await Promise.all(['40px "Great Vibes"', '700 40px "Dancing Script"', '700 40px Lora', 'italic 700 40px Lora', '600 40px Oswald', '500 40px Oswald', '700 40px Caveat', '40px Anton'].map((f) => document.fonts.load(f, 'Bom dia ç ã é'))); } catch (e) {} }
  async function render(spec, big) {
    await fontsReady();
    let img; try { img = await loadPhoto(spec, big); } catch (e) { img = null; }
    const sc = big ? 1 : 0.5, cv = document.createElement('canvas'); cv.width = W * sc; cv.height = H * sc;
    const c = cv.getContext('2d'); c.scale(sc, sc);
    if (!img) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F6D7A7'); g.addColorStop(1, '#E8772E'); c.fillStyle = g; c.fillRect(0, 0, W, H); img = cv; }
    DRAW[spec.style](c, img === cv ? blankOf(cv) : img, spec, rng(spec.seed + 7));
    const sg = sig(); if (sg) { c.save(); c.font = '700 38px "Dancing Script", cursive'; c.textAlign = 'right'; c.textBaseline = 'bottom'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 8; c.fillStyle = '#FFFFFF'; c.fillText(sg, W - 56, H - 50); c.restore(); }
    return new Promise((res) => cv.toBlob(res, 'image/jpeg', big ? 0.9 : 0.8));
  }
  function blankOf(cv) { const b = document.createElement('canvas'); b.width = 10; b.height = 12; const c = b.getContext('2d'); const g = c.createLinearGradient(0, 0, 0, 12); g.addColorStop(0, '#F6D7A7'); g.addColorStop(1, '#E8772E'); c.fillStyle = g; c.fillRect(0, 0, 10, 12); return b; }

  /* ---------- estilo da tela ---------- */
  const css = document.createElement('style');
  css.textContent = '#gcat{display:flex;gap:8px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px;scrollbar-width:none}#gcat::-webkit-scrollbar{display:none}#gcat .chip{flex:none}'
    + '#ggrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}'
    + '.gi{position:relative;aspect-ratio:4/5;border-radius:12px;overflow:hidden;background:#F5E8D6;border:0;padding:0;cursor:pointer}.gi img{width:100%;height:100%;object-fit:cover;display:block}.gi span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#6B5A4A;font:700 13px Nunito,sans-serif}'
    + '#gmore{height:60px;display:flex;align-items:center;justify-content:center;color:#6B5A4A;font-weight:700}'
    + '#gv{position:fixed;inset:0;background:#1A1410;z-index:20;display:none;flex-direction:column}#gv.on{display:flex}'
    + '#gv .top{display:flex;justify-content:space-between;align-items:center;padding:calc(10px + env(safe-area-inset-top)) 12px 6px;color:#fff;font-weight:800}'
    + '#gv .gvpic{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:0 12px}#gv .gvpic img{max-width:100%;max-height:100%;border-radius:12px;object-fit:contain}'
    + '#gv .bar{padding:10px 12px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;background:#1A1410}'
    + '#gv .tools{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}#gv .tools button{flex:none;min-height:44px;padding:0 14px;border-radius:22px;border:1px solid #5A4636;background:#2A2018;color:#FFE9CF;font:700 14px Nunito,sans-serif}'
    + '#gpick{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:21;display:none;align-items:flex-end}#gpick.on{display:flex}#gpick .sheet{max-height:80vh}'
    + '#gpg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}#gpg button{aspect-ratio:4/5;border:0;padding:0;border-radius:10px;overflow:hidden;background:#F5E8D6}#gpg img{width:100%;height:100%;object-fit:cover;display:block}'
    + '.gph{display:block;width:100%;text-align:left;background:#fff;border:1px solid #F0E2CF;border-radius:12px;padding:12px;margin-bottom:8px;font:600 15px Nunito,sans-serif;color:#2B2118;min-height:44px}';
  document.head.appendChild(css);

  /* ---------- galeria ---------- */
  let cur = 'bomdia', items = [], loading = false, started = false;
  const queue = []; let running = 0;
  const pump = () => { while (running < 2 && queue.length) { const job = queue.shift(); running++; job().finally(() => { running--; pump(); }); } };
  function addItems(n) {
    const grid = $('#ggrid');
    for (let i = 0; i < n; i++) {
      const sp = newSpec(cur), b = document.createElement('button'); b.className = 'gi'; b.setAttribute('aria-label', 'Abrir imagem'); b.innerHTML = '<span>Criando…</span>';
      const it = { sp, el: b, url: null }; items.push(it); grid.appendChild(b);
      b.onclick = () => openViewer(it);
      const myCat = cur;
      queue.push(async () => { if (myCat !== cur) return; const blob = await render(sp, false); it.url = URL.createObjectURL(blob); b.innerHTML = '<img alt="' + sp.title.replace(/"/g, '') + '" src="' + it.url + '">'; });
    }
    pump();
  }
  function setCat(k) {
    cur = k; queue.length = 0; items.forEach((it) => it.url && URL.revokeObjectURL(it.url)); items = [];
    $('#ggrid').innerHTML = '';
    $('#gcat').innerHTML = CATS.map((c) => '<button class="chip' + (c.k === k ? ' on' : '') + '" data-c="' + c.k + '">' + c.n + '</button>').join('');
    addItems(8);
  }
  function start() {
    if (started) return; started = true;
    const h = new Date().getHours(), m = new Date().getMonth(), d = new Date().getDate();
    setCat(m === 11 && d >= 20 && d <= 26 ? 'natal' : h >= 18 ? 'boanoite' : h >= 12 ? 'boatarde' : 'bomdia');
    $('#gcat').onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) setCat(b.dataset.c); };
    new IntersectionObserver((es) => { if (es[0].isIntersecting && queue.length < 4) addItems(6); }, { rootMargin: '600px' }).observe($('#gmore'));
  }

  /* ---------- visualizador ---------- */
  let vit = null, vblob = null, vurl = null;
  async function showBig() {
    $('#gvImg').style.opacity = '.5';
    vblob = await render(vit.sp, true);
    if (vurl) URL.revokeObjectURL(vurl); vurl = URL.createObjectURL(vblob);
    $('#gvImg').src = vurl; $('#gvImg').style.opacity = '1';
    render(vit.sp, false).then((b) => { if (vit.url) URL.revokeObjectURL(vit.url); vit.url = URL.createObjectURL(b); vit.el.innerHTML = '<img alt="" src="' + vit.url + '">'; });
  }
  function openViewer(it) { vit = it; $('#gvImg').src = it.url || ''; $('#gv').classList.add('on'); history.pushState({ gv: 1 }, ''); showBig(); }
  function closeViewer() { $('#gv').classList.remove('on'); }
  window.addEventListener('popstate', () => { if ($('#gpick').classList.contains('on')) $('#gpick').classList.remove('on'); else closeViewer(); });
  const toast = (m, ms) => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(() => t.style.display = 'none', ms || 2600); };
  function saveBlob(b) { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'bom-dia-' + Date.now().toString(36) + '.jpg'; document.body.appendChild(a); a.click(); a.remove(); }
  function openWhatsApp() { setTimeout(() => { location.href = 'intent://#Intent;action=android.intent.action.MAIN;category=android.intent.category.LAUNCHER;package=com.whatsapp;end'; }, 900); }
  window.bdOpenWhatsApp = openWhatsApp;
  async function share() {
    if (!vblob) return; const f = new File([vblob], 'bom-dia.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') toast('Não abriu o compartilhar: ' + e.message, 4000); } }
    else { saveBlob(vblob); toast('Imagem salva. Abrindo o WhatsApp…', 4000); openWhatsApp(); }
  }
  function tool(a) {
    const sp = vit.sp, c = cat(sp.ck), r = Math.random;
    if (a === 'foto') { sp.own = null; const fs = photosOf(c).filter((x) => x !== sp.photo); sp.photo = fs[Math.floor(r() * fs.length)]; showBig(); }
    if (a === 'frase') { const ph = phrasesOf(c).filter((x) => x !== sp.text); sp.text = ph[Math.floor(r() * ph.length)]; showBig(); }
    if (a === 'estilo') { sp.style = STYLES[(STYLES.indexOf(sp.style) + 1) % STYLES.length]; sp.seed = Math.floor(r() * 1e9); showBig(); }
    if (a === 'titulo') { const ts = titlesOf(c); sp.title = ts[(ts.indexOf(sp.title) + 1) % ts.length]; showBig(); }
    if (a === 'escFoto') pickPhoto();
    if (a === 'escFrase') pickPhrase();
  }
  function openPick(title, html) { $('#gpT').textContent = title; $('#gpB').innerHTML = html; $('#gpick').classList.add('on'); history.pushState({ gp: 1 }, ''); }
  function closePick() { $('#gpick').classList.remove('on'); history.back(); }
  function pickPhoto() {
    const ids = photosOf(cat(vit.sp.ck));
    openPick('Escolha a foto', '<label class="btn alt big" style="display:flex;align-items:center;justify-content:center;margin-bottom:10px">Usar uma foto do meu celular<input type="file" accept="image/*" id="gpFile" style="display:none"></label><div id="gpg">' + ids.map((id) => '<button data-id="' + id + '" aria-label="Escolher foto"><img loading="lazy" alt="" src="https://images.unsplash.com/' + id + '?w=240&h=300&fit=crop&q=60"></button>').join('') + '</div>');
    $('#gpg').onclick = (e) => { const b = e.target.closest('[data-id]'); if (!b) return; vit.sp.own = null; vit.sp.photo = b.dataset.id; closePick(); showBig(); };
    $('#gpFile').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; vit.sp.own = await createImageBitmap(f); closePick(); showBig(); };
  }
  function pickPhrase() {
    const ph = phrasesOf(cat(vit.sp.ck)), esc = (s) => s.replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
    openPick('Escolha a frase', '<label for="gpTx">Ou escreva a sua</label><textarea id="gpTx" rows="3" style="width:100%;border:1px solid #E3C9A8;border-radius:12px;padding:12px;font:16px Nunito,sans-serif;background:#FFF8EE;margin-bottom:8px">' + esc(vit.sp.text) + '</textarea><button class="btn go big" id="gpUse" style="margin-bottom:14px">Usar esta frase</button>' + ph.map((p, i) => '<button class="gph" data-i="' + i + '">' + esc(p) + '</button>').join(''));
    $('#gpB').onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { vit.sp.text = ph[+b.dataset.i]; closePick(); showBig(); } };
    $('#gpUse').onclick = () => { const t = $('#gpTx').value.trim(); if (t) { vit.sp.text = t; closePick(); showBig(); } };
  }

  /* ---------- montar a tela ---------- */
  const sec = document.createElement('section'); sec.id = 'galeria';
  sec.innerHTML = '<div id="gcat"></div><div id="ggrid"></div><div id="gmore">Carregando mais…</div>';
  document.querySelector('#hoje').before(sec);
  const v = document.createElement('div'); v.id = 'gv';
  v.innerHTML = '<div class="top"><span>Toque nas opções para mudar</span><button class="btn ghost" id="gvX" style="color:#FFE9CF" aria-label="Fechar">Fechar</button></div><div class="gvpic"><img id="gvImg" alt="Imagem escolhida"></div>'
    + '<div class="bar"><div class="tools"><button data-t="escFoto">Escolher foto</button><button data-t="escFrase">Escolher frase</button><button data-t="foto">Outra foto</button><button data-t="frase">Outra frase</button><button data-t="estilo">Outro estilo</button><button data-t="titulo">Outro título</button></div>'
    + '<div class="row"><button class="btn go" style="flex:1" id="gvSend">Enviar</button><button class="btn alt" style="flex:1" id="gvSave">Salvar e abrir WhatsApp</button></div></div>';
  document.body.appendChild(v);
  const p = document.createElement('div'); p.id = 'gpick';
  p.innerHTML = '<div class="sheet"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h1 style="font-size:20px" id="gpT"></h1><button class="btn ghost" id="gpX">Fechar</button></div><div id="gpB"></div></div>';
  document.body.appendChild(p);
  $('#gvX').onclick = () => history.back();
  $('#gpX').onclick = () => closePick();
  $('#gv .tools').onclick = (e) => { const b = e.target.closest('[data-t]'); if (b && vit) tool(b.dataset.t); };
  $('#gvSend').onclick = share;
  $('#gvSave').onclick = () => { if (!vblob) return; saveBlob(vblob); toast('Imagem salva! No WhatsApp: abra a transmissão, toque no clipe e escolha Galeria.', 6000); openWhatsApp(); };

  const nav = document.querySelector('nav');
  const gb = document.createElement('button'); gb.dataset.t = 'galeria';
  gb.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>Galeria';
  nav.prepend(gb);
  gb.onclick = () => {
    document.querySelectorAll('nav button').forEach((x) => x.classList.toggle('on', x === gb));
    document.querySelectorAll('section').forEach((s) => s.classList.toggle('on', s.id === 'galeria'));
    start(); scrollTo(0, 0);
  };
  gb.click();
})();
