/* ────────────────────────────────────────────────────────────────
   「20년 후, 꿈을 이룬 우리」 앱
   국공립 여성의광장어린이집 · dream/app.js
   ──────────────────────────────────────────────────────────────── */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const CLASSES = ['씨앗반', '새싹반', '나무반', '꽃잎반', '꽃잎2반', '열매반', '열매2반', '장애통합반'];
  const DREAM_CHIPS = ['소방관', '의사', '피아니스트', '선생님', '축구선수', '제빵사', '동화작가', '과학자', '우주비행사', '요리사', '간호사', '경찰관'];

  const DEMO = [
    {
      id: 'demo-1', name: '김하늘', cls: '열매반', dream: '피아니스트',
      message: '네가 연주하는 첫 음을, 우리는 오래도록 기억할 거야.',
      photo: 'assets/sample-pianist.jpg'
    },
    {
      id: 'demo-2', name: '이도윤', cls: '열매반', dream: '소방관',
      message: '겁 없이 뛰어들던 너, 이제 누군가를 지켜 주겠구나.',
      photo: 'assets/sample-firefighter.jpg'
    },
    {
      id: 'demo-3', name: '박서윤', cls: '열매반', dream: '동화작가',
      message: '네가 지어 낸 이야기가 누군가의 밤을 밝혀 주길.',
      photo: 'assets/sample-author.jpg'
    }
  ];

  const DEFAULT_SETTINGS = {
    daycare: '국공립 여성의광장어린이집',
    yearLabel: '2027 수료 · 졸업',
    date: '2027. 2.',
    footer: '원장 배희정'
  };

  let settings = { ...DEFAULT_SETTINGS };
  let kids = [];
  let draft = blankDraft();
  let fmt = 'card';
  let saveTimer = null;

  function blankDraft() {
    return { id: null, name: '', cls: '열매반', dream: '', message: '', photo: null };
  }

  /* ── 저장(IndexedDB, 안 되면 localStorage) ───────────────── */
  const Store = (() => {
    const NAME = 'yeogwang-dream', STORE = 'kv';
    let dbp = null;
    function open() {
      if (dbp) return dbp;
      dbp = new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('no idb'));
        const req = indexedDB.open(NAME, 1);
        req.onupgradeneeded = () => { req.result.createObjectStore(STORE); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      return dbp;
    }
    async function get(key) {
      try {
        const db = await open();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE, 'readonly');
          const rq = tx.objectStore(STORE).get(key);
          rq.onsuccess = () => resolve(rq.result);
          rq.onerror = () => reject(rq.error);
        });
      } catch (e) {
        const raw = localStorage.getItem('dream:' + key);
        return raw ? JSON.parse(raw) : undefined;
      }
    }
    async function set(key, value) {
      try {
        const db = await open();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(value, key);
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
        });
      } catch (e) {
        try { localStorage.setItem('dream:' + key, JSON.stringify(value)); } catch (_) {}
      }
    }
    return { get, set };
  })();

  async function loadAll() {
    try {
      const s = await Store.get('settings');
      if (s) settings = { ...DEFAULT_SETTINGS, ...s };
      const k = await Store.get('kids');
      if (Array.isArray(k)) kids = k;
    } catch (e) { /* 첫 방문 */ }
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      Store.set('settings', settings);
      Store.set('kids', kids);
    }, 250);
  }

  /* ── 화면 전환 ───────────────────────────────────────────── */
  const views = { make: '#view-make', class: '#view-class', show: '#view-show' };
  function go(view) {
    Object.entries(views).forEach(([k, sel]) => $(sel).classList.toggle('on', k === view));
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.view === view));
    $('#mobileBar').classList.toggle('hidden', view !== 'make');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view === 'class') renderRoster();
    if (view === 'make') requestPreview();
  }

  /* ── 미리보기 ────────────────────────────────────────────── */
  const pv = $('#pv');
  let previewRaf = 0;

  function canvasRatio() { return fmt === 'card' ? Poster.CARD.h / Poster.CARD.w : Poster.SLIDE.h / Poster.SLIDE.w; }

  function sizePreviewCanvas() {
    const wrap = $('#stageWrap');
    const cw = wrap.clientWidth || 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cap = fmt === 'card' ? 1000 : 1400;
    const w = Math.round(Math.min(cap, Math.max(360, cw * dpr)));
    if (pv.width === w && Math.abs(pv.height - Math.round(w * canvasRatio())) < 2) return;
    pv.width = w;
    pv.height = Math.round(w * canvasRatio());
  }

  function requestPreview() {
    cancelAnimationFrame(previewRaf);
    previewRaf = requestAnimationFrame(drawPreview);
  }

  async function drawPreview() {
    try {
      sizePreviewCanvas();
      $('#stageWrap').style.aspectRatio = fmt === 'card' ? '1 / 1.414' : '16 / 9';
      if (fmt === 'card') await Poster.renderCard(pv, draftView(), { settings });
      else await Poster.renderSlide(pv, draftView(), { settings, stage: 'future' });
    } catch (e) { console.error(e); }
  }

  function draftView() {
    return {
      name: draft.name || '아이 이름',
      cls: draft.cls,
      dream: draft.dream || '나의 꿈',
      message: draft.message,
      photo: draft.photo
    };
  }

  /* ── 폼 ──────────────────────────────────────────────────── */
  function bindForm() {
    $('#fCls').addEventListener('input', e => { draft.cls = e.target.value; requestPreview(); });
    $('#fName').addEventListener('input', e => { draft.name = e.target.value; requestPreview(); });
    $('#fDream').addEventListener('input', e => { draft.dream = e.target.value; requestPreview(); });
    $('#fMsg').addEventListener('input', e => { draft.message = e.target.value; requestPreview(); });

    $$('#chips .chip').forEach(c => c.addEventListener('click', () => {
      $('#fDream').value = c.dataset.dream;
      draft.dream = c.dataset.dream;
      $$('#chips .chip').forEach(x => x.classList.toggle('on', x === c));
      requestPreview();
    }));

    $('#btnPhoto').addEventListener('click', () => $('#fPhoto').click());
    $('#fPhoto').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const data = await shrinkImage(f);
      draft.photo = data;
      $('#photoName').textContent = f.name.length > 22 ? f.name.slice(0, 20) + '…' : f.name;
      requestPreview();
    });
    $('#btnClearPhoto').addEventListener('click', () => {
      draft.photo = null;
      $('#fPhoto').value = '';
      $('#photoName').textContent = '';
      requestPreview();
    });

    $('#btnAdd').addEventListener('click', addDraft);
    $('#btnReset').addEventListener('click', () => {
      draft = blankDraft();
      syncFormFromDraft();
      $('#btnAdd').textContent = '우리 반에 담기';
      requestPreview();
      toast('새 카드로 시작합니다');
    });

    $('#segFmt').addEventListener('click', e => {
      const b = e.target.closest('button[data-fmt]');
      if (!b) return;
      fmt = b.dataset.fmt;
      $$('#segFmt button').forEach(x => x.classList.toggle('on', x === b));
      requestPreview();
    });

    $('#mbPreview').addEventListener('click', () => {
      const el = $('.preview');
      window.scrollTo({ top: el.offsetTop - 72, behavior: 'smooth' });
    });
    $('#mbAdd').addEventListener('click', addDraft);

    $('#btnFillDemo').addEventListener('click', () => {
      draft = { ...DEMO[0], id: null };
      syncFormFromDraft();
      requestPreview();
      toast('예시로 채워 봤어요. 이름과 사진만 바꾸면 됩니다.');
    });

    $('#btnPng').addEventListener('click', savePng);
    $('#btnPrint').addEventListener('click', printCurrent);
    $('#btnFull').addEventListener('click', () => openSolo(draftView()));

    /* 카드 설정 */
    $('#fYear').addEventListener('input', e => { settings.yearLabel = e.target.value; requestPreview(); save(); });
    $('#fDate').addEventListener('input', e => { settings.date = e.target.value; requestPreview(); save(); });
    $('#fFooter').addEventListener('input', e => { settings.footer = e.target.value; requestPreview(); save(); });
  }

  function syncFormFromDraft() {
    $('#fCls').value = draft.cls || '';
    $('#fName').value = draft.name || '';
    $('#fDream').value = draft.dream || '';
    $('#fMsg').value = draft.message || '';
    $('#photoName').textContent = draft.photo ? (draft.photo.startsWith('data:') ? '올린 사진' : '예시 사진') : '';
    $$('#chips .chip').forEach(x => x.classList.toggle('on', x.dataset.dream === draft.dream));
  }

  function shrinkImage(file) {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        const max = 1400;
        const s = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement('canvas');
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.88));
      };
      im.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      im.src = url;
    });
  }

  function addDraft() {
    const name = $('#fName').value.trim();
    if (!name) {
      $('#fName').focus();
      toast('아이 이름을 먼저 적어 주세요');
      return;
    }
    draft.name = name;
    draft.cls = $('#fCls').value.trim();
    draft.dream = $('#fDream').value.trim();
    draft.message = $('#fMsg').value.trim();

    if (draft.id) {
      const i = kids.findIndex(k => k.id === draft.id);
      if (i >= 0) kids[i] = { ...draft };
      toast(`${name} 카드를 고쳤어요`);
    } else {
      kids.push({ ...draft, id: 'k' + Date.now().toString(36) });
      toast(`${name} 카드를 우리 반에 담았어요`);
    }
    save();
    updateCounts();
    draft = blankDraft();
    syncFormFromDraft();
    $('#btnAdd').textContent = '우리 반에 담기';
    requestPreview();
  }

  /* ── PNG · 인쇄 ──────────────────────────────────────────── */
  async function renderOffscreen(kid, which, width) {
    const c = document.createElement('canvas');
    if (which === 'card') {
      c.width = width;
      c.height = Math.round(width * Poster.CARD.h / Poster.CARD.w);
      await Poster.renderCard(c, kid, { settings });
    } else {
      c.width = width;
      c.height = Math.round(width * 9 / 16);
      await Poster.renderSlide(c, kid, { settings, stage: 'future' });
    }
    return c;
  }

  function canvasBlob(c, type = 'image/png', q) {
    return new Promise(res => c.toBlob(res, type, q));
  }

  function downloadBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }

  function safeName(s) { return (s || '카드').replace(/[\\/:*?"<>|]/g, '').trim(); }

  async function savePng() {
    const kid = draftView();
    if (!kid.name || kid.name === '아이 이름') { toast('이름을 적으면 카드가 완성됩니다'); $('#fName').focus(); return; }
    toast('카드를 만들고 있어요…');
    const c = await renderOffscreen(kid, fmt, fmt === 'card' ? 2400 : 1920);
    const blob = await canvasBlob(c, 'image/png');
    downloadBlob(blob, `여광_20년후_${safeName(kid.name)}_${fmt === 'card' ? '카드' : '상영'}.png`);
    toast('PNG로 저장했어요');
  }

  async function printCurrent() {
    toast('인쇄 화면을 준비하고 있어요…');
    const c = await renderOffscreen(draftView(), 'card', 2000);
    const img = $('#printImg');
    img.src = c.toDataURL('image/jpeg', 0.95);
    await new Promise(r => { if (img.complete) r(); else img.onload = r; });
    window.print();
  }

  /* ── 우리 반 ─────────────────────────────────────────────── */
  function updateCounts() {
    $('#tabCount').textContent = kids.length;
    $('#showCount').textContent = kids.length;
    $('#classCount').textContent = kids.length ? `${kids.length}명` : '';
    $('#rosterEmpty').hidden = kids.length > 0;
  }

  async function renderRoster() {
    const box = $('#roster');
    updateCounts();
    box.innerHTML = '';
    for (const kid of kids) {
      const el = document.createElement('article');
      el.className = 'card-item';
      el.innerHTML = `
        <div class="thumb"><canvas width="300" height="424"></canvas></div>
        <div class="meta">
          <b>${escapeHtml(kid.name || '이름 없음')}</b>
          <span>${escapeHtml(kid.cls || '')}</span>
          <em>${escapeHtml(kid.dream || '꿈을 적어 주세요')}</em>
        </div>
        <div class="item-actions">
          <button class="mini" data-act="view">크게 보기</button>
          <button class="mini" data-act="edit">수정</button>
          <button class="mini ghost" data-act="del">빼기</button>
        </div>`;
      box.appendChild(el);
      const cv = el.querySelector('canvas');
      Poster.renderCard(cv, kid, { settings });
      el.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.act === 'view') openShow(kids.indexOf(kid));
        if (b.dataset.act === 'edit') editKid(kid);
        if (b.dataset.act === 'del') removeKid(kid);
      });
    }
  }

  function editKid(kid) {
    draft = { ...kid };
    syncFormFromDraft();
    $('#btnAdd').textContent = '수정 저장';
    go('make');
    requestPreview();
  }

  function removeKid(kid) {
    if (!confirm(`${kid.name} 카드를 우리 반에서 뺄까요?`)) return;
    kids = kids.filter(k => k.id !== kid.id);
    if (draft.id === kid.id) { draft = blankDraft(); syncFormFromDraft(); }
    save();
    renderRoster();
    requestPreview();
    toast('뺐어요');
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function bindClassTools() {
    $('#btnDemo').addEventListener('click', () => {
      const ids = new Set(kids.map(k => k.id));
      DEMO.forEach(d => { if (!ids.has(d.id)) kids.push({ ...d }); });
      save(); renderRoster(); toast('예시 3명을 불러왔어요');
    });

    $('#btnEmptyDemo').addEventListener('click', () => {
      const ids = new Set(kids.map(k => k.id));
      DEMO.forEach(d => { if (!ids.has(d.id)) kids.push({ ...d }); });
      save(); renderRoster(); toast('예시 3명을 불러왔어요');
    });

    $('#btnBulk').addEventListener('click', () => { $('#bulkText').value = ''; $('#bulkDlg').showModal(); });

    $('#bulkOk').addEventListener('click', () => {
      const cls = $('#bulkCls').value.trim() || '열매반';
      const lines = $('#bulkText').value.split('\n').map(l => l.trim()).filter(Boolean);
      let added = 0;
      for (const line of lines) {
        const parts = line.split(/[,·|:]+|\t+|\s{2,}/).map(s => s.trim()).filter(Boolean);
        const name = parts[0];
        if (!name) continue;
        kids.push({ id: 'k' + Date.now().toString(36) + added, name, cls, dream: parts[1] || '', message: '', photo: null });
        added++;
      }
      save(); renderRoster(); 
      if (added) toast(`${added}명을 담았어요. 사진을 넣어 주세요.`);
      $('#bulkDlg').close();
    });

    $('#btnAllPng').addEventListener('click', async () => {
      if (!kids.length) return toast('담긴 아이가 없어요');
      toast(`${kids.length}장을 만드는 중이에요…`);
      for (const kid of kids) {
        const c = await renderOffscreen(kid, 'card', 2400);
        const blob = await canvasBlob(c, 'image/png');
        downloadBlob(blob, `여광_20년후_${safeName(kid.name)}_${safeName(kid.cls)}.png`);
        await new Promise(r => setTimeout(r, 450));
      }
      toast('모두 저장했어요');
    });

    $('#btnExport').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({ v: 1, settings, kids }, null, 1)], { type: 'application/json' });
      downloadBlob(blob, `여광_우리반_명단_${new Date().toISOString().slice(0, 10)}.json`);
    });

    $('#fileImport').addEventListener('change', async e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!Array.isArray(data.kids)) throw new Error('bad');
        if (!confirm(`${data.kids.length}명의 명단을 불러옵니다. 지금 명단은 덮어씁니다.`)) return;
        kids = data.kids;
        if (data.settings) settings = { ...DEFAULT_SETTINGS, ...data.settings };
        save(); renderRoster(); syncSettingsForm(); requestPreview();
        toast('명단을 불러왔어요');
      } catch (err) {
        toast('파일을 읽지 못했어요');
      }
      e.target.value = '';
    });

    $('#btnClearAll').addEventListener('click', () => {
      if (!kids.length) return;
      if (!confirm('우리 반 명단을 모두 지울까요? 되돌릴 수 없어요.')) return;
      kids = []; save(); renderRoster();
      toast('명단을 비웠어요');
    });

    $('#btnStartShow').addEventListener('click', () => openShow(0));
  }

  function syncSettingsForm() {
    $('#fYear').value = settings.yearLabel;
    $('#fDate').value = settings.date;
    $('#fFooter').value = settings.footer;
  }

  /* ── 상영 ────────────────────────────────────────────────── */
  const show = {
    kids: [], i: 0, playing: false, timer: null, layer: 'A', frames: new Map(), solo: null
  };
  const HOLD_NOW = 2600;
  const HOLD_FUTURE = 5200;
  const HOLD_FINALE = 7000;

  async function slideUrl(kid, stage, w = 1600) {
    const key = `${kid.id || kid.name}|${stage}|${w}`;
    if (show.frames.has(key)) return show.frames.get(key);
    const c = document.createElement('canvas');
    c.width = w; c.height = Math.round(w * 9 / 16);
    if (stage === 'finale') await Poster.renderFinale(c, show.kids, { settings });
    else await Poster.renderSlide(c, kid, { settings, stage });
    const url = c.toDataURL('image/jpeg', 0.92);
    show.frames.set(key, url);
    return url;
  }

  async function openShow(startIndex = 0) {
    if (!kids.length) { toast('먼저 우리 반에 아이를 담아 주세요'); return; }
    show.kids = kids.slice();
    show.solo = null;
    $('#show').hidden = false;
    $('#showHud').hidden = false;
    show.frames.clear();
    show.i = Math.max(0, Math.min(startIndex, show.kids.length - 1));
    show.playing = true;
    $('#btnPlay').textContent = '❚❚';
    $('#showCounter').textContent = `${show.i + 1} / ${show.kids.length}`;
    await setLayer(await slideUrl(show.kids[show.i], 'now'), false);
    runMusic();
    schedule();
    document.documentElement.classList.add('showing');
    requestFullscreen();
  }

  async function openSolo(kid) {
    show.kids = [];
    show.solo = await slideUrl({ ...kid, id: 'solo' + Date.now() }, fmt);
    $('#show').hidden = false;
    $('#showHud').hidden = true;
    $('#showCounter').textContent = '';
    await setLayer(show.solo, false);
    document.documentElement.classList.add('showing');
    requestFullscreen();
  }

  function requestFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    }
  }

  async function setLayer(url, animate = true) {
    const A = $('#layerA'), B = $('#layerB');
    const next = show.layer === 'A' ? B : A;
    const prev = show.layer === 'A' ? A : B;
    next.src = url;
    if (animate) {
      await new Promise(r => { if (next.complete) r(); else next.onload = r; setTimeout(r, 600); });
      next.classList.add('on');
      prev.classList.remove('on');
    } else {
      next.classList.add('on');
      prev.classList.remove('on');
      next.style.transition = 'none';
      requestAnimationFrame(() => { next.style.transition = ''; });
    }
    show.layer = show.layer === 'A' ? 'B' : 'A';
  }

  function schedule() {
    clearTimeout(show.timer);
    if (!show.playing || show.solo) return;
    const i = show.i;
    // 지금의 모습을 잠시 보여 준 뒤, 20년 후가 겹쳐집니다.
    show.timer = setTimeout(async () => {
      if (show.i !== i || !show.playing) return;
      await setLayer(await slideUrl(show.kids[i], 'future'), true);
      if (show.i !== i || !show.playing) return;
      show.timer = setTimeout(() => advance(1), HOLD_FUTURE);
    }, HOLD_NOW);
  }

  async function advance(dir) {
    if (show.solo) return;
    const next = show.i + dir;
    if (next >= show.kids.length) {
      // 마지막: 우리 모두
      await setLayer(await slideUrl(show.kids[0], 'finale'), true);
      $('#showCounter').textContent = '모두';
      show.timer = setTimeout(() => {
        show.i = 0;
        jump(0);
      }, HOLD_FINALE);
      return;
    }
    show.i = Math.max(0, next);
    await jump(show.i);
  }

  async function jump(i) {
    show.i = i;
    $('#showCounter').textContent = `${i + 1} / ${show.kids.length}`;
    await setLayer(await slideUrl(show.kids[i], 'now'), true);
    schedule();
  }

  function togglePlay() {
    show.playing = !show.playing;
    $('#btnPlay').textContent = show.playing ? '❚❚' : '▶';
    if (show.playing) schedule();
    else clearTimeout(show.timer);
  }

  function closeShow() {
    clearTimeout(show.timer);
    $('#show').hidden = true;
    document.documentElement.classList.remove('showing');
    stopMusic();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  /* 음악 */
  let audio = null;
  function runMusic() {
    if (!$('#optMusic').checked) return;
    if (!audio) {
      audio = new Audio('assets/song.mp3');
      audio.loop = true;
      audio.volume = 0.42;
    }
    audio.play().catch(() => {});
  }
  function stopMusic() { if (audio) { audio.pause(); } }

  function bindShow() {
    $('#btnExit').addEventListener('click', closeShow);
    $('#btnPlay').addEventListener('click', togglePlay);
    $('#btnPrev').addEventListener('click', () => { if (!show.solo) { show.i = Math.max(0, show.i - 1); jump(show.i); } });
    $('#btnNext').addEventListener('click', () => { if (!show.solo) advance(1); });
    $('#show').addEventListener('click', e => {
      if (e.target.closest('.hud')) return;
      if (show.solo) closeShow();
    });
    document.addEventListener('keydown', e => {
      if ($('#show').hidden) return;
      if (e.key === 'Escape') closeShow();
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); if (show.solo) return; advance(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (!show.solo) jump(Math.max(0, show.i - 1)); }
      else if (e.key.toLowerCase() === 'p') togglePlay();
    });
  }

  /* ── 완성 예시 ───────────────────────────────────────────── */
  async function renderSamples() {
    const list = $$('#samples canvas');
    for (let i = 0; i < list.length; i++) {
      const cv = list[i];
      cv.width = 420;
      cv.height = Math.round(420 * Poster.CARD.h / Poster.CARD.w);
      await Poster.renderCard(cv, DEMO[i], { settings });
      cv.parentElement.addEventListener('click', () => openSolo(DEMO[i]));
    }
  }

  /* ── 토스트 ──────────────────────────────────────────────── */
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2400);
  }

  /* ── 시작 ────────────────────────────────────────────────── */
  async function init() {
    $('#chips').innerHTML = DREAM_CHIPS.map(d => `<button type="button" class="chip" data-dream="${d}">${d}</button>`).join('');
    $('#clsList').innerHTML = CLASSES.map(c => `<option value="${c}">`).join('');
    bindForm();
    bindClassTools();
    bindShow();
    await loadAll();
    syncSettingsForm();
    syncFormFromDraft();
    updateCounts();
    await Poster.fontsReady();
    requestPreview();
    renderSamples();
    renderRoster();
    $$('.tab').forEach(t => t.addEventListener('click', () => go(t.dataset.view)));
    $('#logo').addEventListener('click', e => { e.preventDefault(); go('make'); });

    let rz = 0;
    window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(requestPreview, 200); });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
