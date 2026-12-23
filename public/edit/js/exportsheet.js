// MY ROSE BD Editing — export settings sheet, like CapCut: tap "1080p ▾" or EXPORT and it slides down from the top.
// Resolution · Frame rate · Bitrate as step sliders, Ending banner and Small mark switches, estimated size, EXPORT on top.
const $ = id => document.getElementById(id);
const RES = [[480, '480p', 'ছোট ফাইল — দ্রুত পাঠানোর জন্য'], [720, '720p', 'Standard — Facebook / TikTok-এর বেশির ভাগ ভিডিও'], [1080, '1080p', 'Full HD — পরিষ্কার, সবচেয়ে ভালো ভারসাম্য'], [1440, '2K', 'খুব পরিষ্কার — বড় স্ক্রিনের জন্য'], [2160, '4K', 'সবচেয়ে পরিষ্কার — ফাইল অনেক বড়']];
const FPS = [[24, 'সিনেমার মতো'], [25, 'টিভির মতো'], [30, 'সাধারণ — সবচেয়ে বেশি ব্যবহার'], [50, 'বেশি মসৃণ'], [60, 'সবচেয়ে মসৃণ — খেলা/অ্যাকশন']];
const BR = [5, 10, 20, 50, 100];
const recBr = (short, fps) => { const r = short * short * 1.78 * fps * 0.12 / 1e6; return BR.reduce((a, b) => Math.abs(b - r) <= Math.abs(a - r) ? b : a, BR[0]); };

function stepSlider(label, stops, idx, right, onChange) {
  const w = document.createElement('div'); w.className = 'xs-sec';
  const n = stops.length - 1;
  w.innerHTML = `<div class="xs-h"><b>${label}</b><span class="xs-r"></span></div>
    <div class="xs-track"><div class="xs-fill"></div>${stops.map((_, i) => `<i style="left:${i / n * 100}%"></i>`).join('')}<input type="range" min="0" max="${n}" step="1" value="${idx}"></div>
    <div class="xs-lab">${stops.map((s, i) => `<span style="left:${i / n * 100}%">${s}</span>`).join('')}</div>`;
  const inp = w.querySelector('input'), fill = w.querySelector('.xs-fill'), r = w.querySelector('.xs-r');
  const upd = () => { const i = +inp.value; fill.style.width = (i / n * 100) + '%'; w.querySelectorAll('.xs-lab span').forEach((s, k) => s.classList.toggle('a', k === i)); r.textContent = right(i); };
  inp.oninput = () => { upd(); onChange(+inp.value); };
  upd(); w._upd = upd;
  return w;
}

// o: { exp: {short,fps,bitrate}, P, photo, totalDur, fmt, onExport, onPhoto, onToggle(key), resBtn }
export function openExportSheet(o) {
  let sh = $('xsheet');
  if (!sh) { sh = document.createElement('div'); sh.id = 'xsheet'; document.body.appendChild(sh); }
  const { exp, P } = o;
  let tab = 'Video';
  const draw = () => {
    sh.innerHTML = `<div class="xs-dim"></div><div class="xs-box"><div class="xs-top">
      <div class="xs-tabs"><button class="${tab === 'Video' ? 'a' : ''}" data-t="Video">Video</button>${o.photo ? `<button class="${tab === 'Photo' ? 'a' : ''}" data-t="Photo">Photo</button>` : ''}</div>
      <button class="xs-res" id="xsRes">${RES.find(r => r[0] === exp.short)[1]} ▴</button><button class="xs-go" id="xsGo">EXPORT</button></div><div class="xs-body" id="xsBody"></div></div>`;
    const body = $('xsBody');
    sh.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); requestAnimationFrame(() => sh.classList.add('on')); });
    if (tab === 'Photo') {
      body.innerHTML = `<p class="xs-note">ছবি হিসেবে সেভ করুন।</p><div class="xs-pbtn"><button id="xsJpg">JPG</button><button id="xsPng">PNG</button></div>`;
      $('xsJpg').onclick = () => { close(); o.onPhoto('image/jpeg'); };
      $('xsPng').onclick = () => { close(); o.onPhoto('image/png'); };
      $('xsGo').onclick = () => { close(); o.onPhoto('image/jpeg'); };
    } else {
      if (!exp.bitrate) exp.bitrate = recBr(exp.short, exp.fps);
      const size = el => { const d = o.totalDur(P) + (P.endBanner ? 1.5 : 0); el.textContent = `দৈর্ঘ্য ${o.fmt(d)} · আনুমানিক ফাইল ${Math.max(1, Math.round(d * (exp.bitrate * 1e6 + 160000) / 8 / 1048576)).toLocaleString('bn-BD')} MB`; };
      const ri = RES.findIndex(r => r[0] === exp.short), fi = FPS.findIndex(f => f[0] === exp.fps), bi = Math.max(0, BR.indexOf(exp.bitrate));
      let brS;
      const resS = stepSlider('Resolution', RES.map(r => r[1]), ri, i => RES[i][2], i => { exp.short = RES[i][0]; exp.bitrate = recBr(exp.short, exp.fps); brS.querySelector('input').value = BR.indexOf(exp.bitrate); brS._upd(); $('xsRes').textContent = RES[i][1] + ' ▴'; if (o.resBtn) o.resBtn.textContent = RES[i][1] + ' ▾'; size(info); });
      const fpsS = stepSlider('Frame rate', FPS.map(f => f[0]), fi < 0 ? 2 : fi, i => FPS[i][1], i => { exp.fps = FPS[i][0]; exp.bitrate = recBr(exp.short, exp.fps); brS.querySelector('input').value = BR.indexOf(exp.bitrate); brS._upd(); size(info); });
      brS = stepSlider('Bitrate (Mbps)', BR, bi, i => BR[i] === recBr(exp.short, exp.fps) ? `এই ভিডিওর জন্য সেরা (${BR[i]})` : BR[i] > recBr(exp.short, exp.fps) ? 'বেশি পরিষ্কার · ফাইল বড়' : 'ছোট ফাইল · একটু কম পরিষ্কার', i => { exp.bitrate = BR[i]; size(info); });
      body.appendChild(resS); body.appendChild(fpsS); body.appendChild(brS);
      const sw = (k, t, s) => { const r = document.createElement('div'); r.className = 'xs-row'; r.innerHTML = `<div><b>${t}</b><small>${s}</small></div><button class="switch ${P[k] ? 'on' : ''}"><i></i></button>`; r.querySelector('button').onclick = e => { o.onToggle(k); e.currentTarget.classList.toggle('on', !!P[k]); size(info); }; body.appendChild(r); };
      sw('endBanner', 'Ending banner (1.5 s)', 'ভিডিওর শেষে MY ROSE BD ব্যানার · প্রতিবার আলাদা');
      sw('mark', 'Small mark', 'Made with MY ROSE BD Editing');
      const info = document.createElement('p'); info.className = 'xs-size'; body.appendChild(info); size(info);
      $('xsGo').onclick = () => { close(); o.onExport(); };
    }
    sh.querySelector('.xs-dim').onclick = close;
    $('xsRes').onclick = close;
  };
  const close = () => { sh.classList.remove('on'); history.state && history.state.xs && history.back(); };
  draw();
  sh.style.display = 'block';
  requestAnimationFrame(() => requestAnimationFrame(() => sh.classList.add('on')));
  history.pushState({ ...(history.state || {}), xs: true }, '');
  const pop = () => { sh.classList.remove('on'); window.removeEventListener('popstate', pop); };
  window.addEventListener('popstate', pop);
}
