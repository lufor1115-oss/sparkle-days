/* =============================================================
   예고편 영상 만들기 (v2.0.0)
   앱에 저장된 사진으로 영화 예고편 같은 영상 파일을 만듭니다.
   누를 때마다 사진을 새로 골라서 조금씩 다른 영상이 됩니다.
   사진은 이 기기 안에서만 쓰이고 밖으로 보내지 않습니다.
   ============================================================= */
(() => {
  const TW = 1280, TH = 720, FPS = 30, XF = 0.5;   // 영상 크기, 사진 사이 겹침(초)

  const loadImage = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const stills = k => typeof k === 'string' && !isVideo(k);

  /* ---------- 사진 고르기: 매번 무작위, 장 순서는 유지 ---------- */
  function choose() {
    const used = new Set(), take = (list, n) => { const out = shuffle(list.filter(k => stills(k) && !used.has(k))).slice(0, n); out.forEach(k => used.add(k)); return out; };
    const chs = S.lib.chapters.filter(c => c.photos.some(stills));
    const per = chs.length <= 1 ? 6 : chs.length === 2 ? 4 : 3;
    const grow = chs.map(c => ({ title: c.title || '', photos: take(c.photos, per).sort((a, b) => c.photos.indexOf(a) - c.photos.indexOf(b)) }));
    const all = p => p.albums.flatMap(a => a.photos);
    const places = S.lib.places.filter(p => all(p).some(stills));
    const dom = shuffle(places.filter(p => p.region !== '해외')).slice(0, 6).map(p => ({ name: p.name, photos: take(all(p), 1) }));
    const abroad = shuffle(places.filter(p => p.region === '해외')).slice(0, 2).map(p => ({ name: p.name, photos: take(all(p), 2) }));
    const every = [...S.lib.chapters.flatMap(c => c.photos), ...places.flatMap(all)];
    const sparkle = take(every, 8);
    return { grow, dom, abroad, sparkle };
  }

  /* ---------- 시간표 만들기 ---------- */
  function buildPlan(sel) {
    const sc = [], vo = [], titles = [];
    let t = 0;
    sc.push({ kind: 'opening', t0: 0, t1: 6 }); t = 6;
    sc.push({ kind: 'fairy', t0: t, t1: t + 7 }); vo.push([t + 1.8, 'p01']); t += 7;
    const say = (at, id) => { if (S.lib.voices[id]) vo.push([at, id]); };
    // 자라는 모습
    if (sel.grow.length) {
      titles.push({ text: fillText('{이름}이가 자라는 동안'), t0: t, t1: t + 3.2 });
      const n = sel.grow.length;
      sel.grow.forEach((g, gi) => {
        const id = gi === n - 1 ? 'c3' : gi === 0 ? 'c1' : gi === 1 ? 'c2' : null;
        if (id) say(t + 0.6, id);
        g.photos.forEach(k => { sc.push({ kind: 'photo', k, cap: g.title, t0: t, t1: t + 2.4 }); t += 2.4; });
      });
    }
    // 여행
    if (sel.dom.length || sel.abroad.length) {
      titles.push({ text: '함께 떠난 여행', t0: t, t1: t + 3 }); say(t + 0.4, 'go0');
      const withVoice = sel.dom.findIndex((p, i) => i > 0 && S.lib.voices['place_' + p.name]);
      // 목소리가 나오는 곳은 사진을 더 오래 보여 줘서 말과 자막이 다음 곳 사진에 걸치지 않게 함
      sel.dom.forEach((p, i) => { const d = i === withVoice ? 3.8 : 2.0; if (i === withVoice) say(t + 0.3, 'place_' + p.name); p.photos.forEach(k => { sc.push({ kind: 'photo', k, cap: p.name, t0: t, t1: t + d }); t += d; }); });
      if (sel.abroad.length) {
        titles.push({ text: '바다 건너 ' + sel.abroad[0].name, t0: t, t1: t + 3 }); say(t + 0.3, 't03');
        sel.abroad.forEach(p => p.photos.forEach(k => { sc.push({ kind: 'photo', k, cap: p.name, t0: t, t1: t + 2.2 }); t += 2.2; }));
      }
    }
    // 반짝이는 순간들(빠르게)
    if (sel.sparkle.length) {
      titles.push({ text: '반짝반짝 우리의 순간들', t0: t, t1: t + 2.8 }); say(t + 0.4, 'x02a');
      sel.sparkle.forEach(k => { sc.push({ kind: 'photo', k, cap: '', t0: t, t1: t + 1.0, fast: true }); t += 1.0; });
    }
    sc.push({ kind: 'ending', t0: t, t1: t + 10 }); say(t + 0.6, 'e06');
    return { sc, vo, titles, total: t + 10 };
  }

  /* ---------- 오르골 음악 (앱 캐럴과 같은 소리, 예고편 전용 출력) ---------- */
  function musicBox(ac, out) {
    const bus = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800;
    bus.connect(lp); lp.connect(out);
    [[.23, .32], [.37, .24]].forEach(([d, f]) => { const dl = ac.createDelay(), g = ac.createGain(); dl.delayTime.value = d; g.gain.value = f; bus.connect(dl); dl.connect(g); g.connect(dl); g.connect(out); });
    const note = (m, t, len, vel) => {
      const f = 440 * Math.pow(2, (m + 12 - 69) / 12);
      [[1, .16, 1.9], [2.01, .05, .7], [3.98, .02, .35]].forEach(([mul, v, dec]) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * mul;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * vel, t + .006); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dec, len * .9));
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + Math.max(dec, len) + .1);
      });
    };
    // 구간별 곡: [시작, 끝, 곡 번호, 빠르기]
    let parts = [], timer = null;
    return {
      start(t0, plan) { parts = plan.map(([a, b, s, bpm]) => ({ a: t0 + a, b: t0 + b, s, bpm: bpm || SONGS[s].bpm, i: 0, next: t0 + a + .2 }));
        timer = setInterval(() => { const now = ac.currentTime; for (const p of parts) {
          const sg = SONGS[p.s].notes, beat = 60 / p.bpm;
          while (p.next < now + 1.0 && p.next < p.b - .1) { if (p.i >= sg.length) { p.i = 0; p.next += 2 * beat; continue; } const [m, bt] = sg[p.i++]; if (p.next >= now - .05) note(m, p.next, bt * beat, .9); p.next += bt * beat; }
        } }, 150); },
      // 오프라인용: 모든 음을 한 번에 배치
      scheduleAll(t0, plan) { for (const [a, b, si, bpm0] of plan) { const sg = SONGS[si].notes, beat = 60 / (bpm0 || SONGS[si].bpm); let i = 0, nx = t0 + a + .2;
          while (nx < t0 + b - .1) { if (i >= sg.length) { i = 0; nx += 2 * beat; continue; } const [m, bt] = sg[i++]; note(m, nx, bt * beat, .9); nx += bt * beat; } } },
      stop() { clearInterval(timer); }
    };
  }

  /* ---------- 그리기 도구 ---------- */
  function caption(ctx, text, x, y, size, color = '#fff', align = 'center') {
    ctx.save(); ctx.font = `${size}px Jua, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(20,20,60,.85)'; ctx.shadowBlur = size * .35; ctx.fillStyle = color; ctx.fillText(text, x, y);
    ctx.shadowBlur = 0; ctx.fillText(text, x, y); ctx.restore();
  }
  function cover(ctx, im, z = 1, cx = .5, cy = .5) {
    const s = Math.max(TW / im.width, TH / im.height) * z, w = im.width * s, h = im.height * s;
    ctx.drawImage(im, (TW - w) * cx, (TH - h) * cy, w, h);
  }
  function sparkle(ctx, x, y, s, a) {
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.fillStyle = '#fff6c8'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .25 : s, an = i * Math.PI / 4 - Math.PI / 2; ctx.lineTo(x + r * Math.cos(an), y + r * Math.sin(an)); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  const SNOW = Array.from({ length: 160 }, () => ({ x: Math.random() * TW, y: Math.random() * TH, r: 1 + Math.random() * 3, v: 20 + Math.random() * 50, p: Math.random() * 6.3 }));
  function snow(ctx, t, a = 1) {
    ctx.save(); ctx.fillStyle = '#fff';
    for (const f of SNOW) { const y = (f.y + f.v * t) % (TH + 20) - 10, x = f.x + 14 * Math.sin(t * .8 + f.p); ctx.globalAlpha = a * (.45 + f.r * .15); ctx.beginPath(); ctx.arc(x, y, f.r, 0, 6.29); ctx.fill(); }
    ctx.restore();
  }

  /* 사진 한 장을 흐린 배경 + 가운데 사진으로 미리 합쳐 둠(세로 사진도 잘리지 않게) */
  async function compose(k) {
    const b = await DB.get('blobs', k); if (!b) return null;
    let bm;
    try { bm = await createImageBitmap(b); } catch (e) { return null; }
    if (Math.max(bm.width, bm.height) > 1600) {   // 큰 원본(수천 화소)은 먼저 줄여서 다룸 — 태블릿에서 그리기가 멈추지 않게
      const s0 = 1600 / Math.max(bm.width, bm.height), w0 = Math.round(bm.width * s0), h0 = Math.round(bm.height * s0);
      let small = null; try { small = await createImageBitmap(b, { resizeWidth: w0, resizeHeight: h0, resizeQuality: 'medium' }); } catch (e) {}
      if (small) { bm.close && bm.close(); bm = small; }
    }
    const c = document.createElement('canvas'); c.width = TW; c.height = TH; const x = c.getContext('2d');
    // 흐린 배경: 아주 작게 줄였다가 키워서 흐리게(필터보다 훨씬 가벼움)
    const t = document.createElement('canvas'); t.width = 48; t.height = 27; const tx = t.getContext('2d');
    const sc0 = Math.max(48 / bm.width, 27 / bm.height); tx.drawImage(bm, (48 - bm.width * sc0) / 2, (27 - bm.height * sc0) / 2, bm.width * sc0, bm.height * sc0);
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(t, -TW * .05, -TH * .05, TW * 1.1, TH * 1.1);
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, TW, TH);
    const s = Math.min(TW / bm.width, TH / bm.height), w = bm.width * s, h = bm.height * s;
    x.drawImage(bm, (TW - w) / 2, (TH - h) / 2, w, h); bm.close && bm.close();
    return c;
  }

  /* mp4 파일 맨 앞 정보에 전체 길이를 적어 넣음(크롬 녹화 파일은 0으로 남아 일부 플레이어가 못 엶) */
  function fixMp4Duration(buf, seconds) {
    const d = new DataView(buf), u8 = new Uint8Array(buf);
    const type = o => String.fromCharCode(u8[o + 4], u8[o + 5], u8[o + 6], u8[o + 7]);
    const kids = (s, e) => { const out = []; for (let o = s; o + 8 <= e;) { let z = d.getUint32(o); if (z === 1) z = Number(d.getBigUint64(o + 8)); if (z === 0) z = e - o; if (z < 8) break; out.push([o, z, type(o)]); o += z; } return out; };
    const top = kids(0, buf.byteLength), moov = top.find(b => b[2] === 'moov'); if (!moov) return buf;
    let mvTs = 1000;
    const inMoov = kids(moov[0] + 8, moov[0] + moov[1]);
    for (const [o, , t] of inMoov) if (t === 'mvhd') { const v = u8[o + 8]; mvTs = d.getUint32(o + (v ? 28 : 20)); if (v) d.setBigUint64(o + 32, BigInt(Math.round(seconds * mvTs))); else d.setUint32(o + 24, Math.round(seconds * mvTs)); }
    for (const [o, z, t] of inMoov) if (t === 'trak') {
      for (const [o2, z2, t2] of kids(o + 8, o + z)) {
        if (t2 === 'tkhd') { const v = u8[o2 + 8]; if (v) d.setBigUint64(o2 + 36, BigInt(Math.round(seconds * mvTs))); else d.setUint32(o2 + 28, Math.round(seconds * mvTs)); }
        if (t2 === 'mdia') for (const [o3, , t3] of kids(o2 + 8, o2 + z2)) if (t3 === 'mdhd') { const v = u8[o3 + 8], ts = d.getUint32(o3 + (v ? 28 : 20)); if (v) d.setBigUint64(o3 + 32, BigInt(Math.round(seconds * ts))); else d.setUint32(o3 + 24, Math.round(seconds * ts)); }
      }
    }
    // mvex 안에 mehd(조각 파일 전체 길이)가 없으면 넣음 — moov와 mvex 크기를 늘림(뒤의 조각들은 자기 위치 기준이라 영향 없음)
    const mvex = inMoov.find(b => b[2] === 'mvex');
    if (mvex && !kids(mvex[0] + 8, mvex[0] + mvex[1]).some(b => b[2] === 'mehd')) {
      const mehd = new Uint8Array(16), md = new DataView(mehd.buffer);
      md.setUint32(0, 16); mehd.set([109, 101, 104, 100], 4); md.setUint32(8, 0); md.setUint32(12, Math.round(seconds * mvTs));
      d.setUint32(moov[0], d.getUint32(moov[0]) + 16); d.setUint32(mvex[0], d.getUint32(mvex[0]) + 16);
      const at = mvex[0] + 8, out = new Uint8Array(buf.byteLength + 16);
      out.set(u8.subarray(0, at), 0); out.set(mehd, at); out.set(u8.subarray(at), at + 16);
      return out.buffer;
    }
    return buf;
  }

  /* ---------- 만들기 ---------- */
  // v2.0: 화면 녹화가 아니라 한 장면씩 계산해 표준 mp4(H.264/AAC, 30fps 고정, 길이 정보 포함)로 직접 씁니다.
  //       화면이 꺼지거나 태블릿이 느려도 결과는 같습니다. 이 방식이 안 되는 브라우저에서는 만들지 않고 안내만 합니다(실시간 녹화 방식은 쓰지 않음).
  const VCODECS = ['avc1.4d401f', 'avc1.42001f', 'avc1.640028'];
  async function encoderSupport() {
    if (!window.VideoEncoder || !window.AudioEncoder || !window.VideoFrame || !window.AudioData || !window.Mp4Muxer || !window.OfflineAudioContext) return null;
    let vc = null;
    for (const c of VCODECS) { try { if ((await VideoEncoder.isConfigSupported({ codec: c, width: TW, height: TH, bitrate: 5000000, framerate: FPS, avc: { format: 'avc' } })).supported) { vc = c; break; } } catch (e) {} }
    if (!vc) return null;
    let ac = null;
    try { if ((await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: 48000, numberOfChannels: 2, bitrate: 160000 })).supported) ac = 'aac'; } catch (e) {}
    if (!ac && window.__trailerAllowOpus) ac = 'opus';   // 시험용(카카오톡·아이폰 호환을 위해 실제로는 AAC만 씀)
    return ac ? { vc, ac } : null;
  }

  function songPlanOf(plan) {
    // 음악 구간: 오프닝 고요한 밤 → 자라는 모습 Deck the Halls → 여행 징글벨 → 반짝이는 순간 We Wish You → 엔딩 고요한 밤
    const firstOf = f => (plan.sc.find(f) || {}).t0;
    const tG = plan.titles[0] ? plan.titles[0].t0 : 13, tT = (plan.titles.find(x => x.text === '함께 떠난 여행') || {}).t0, tS = (plan.titles.find(x => x.text === '반짝반짝 우리의 순간들') || {}).t0, tE = firstOf(s => s.kind === 'ending');
    const marks = [[0, 1, 76], [tG, 2, 100], [tT, 0, 0], [tS, 3, 0], [tE, 1, 76]].filter(m => m[0] !== undefined).sort((a, b) => a[0] - b[0]);
    return marks.map((m, i) => [m[0], i + 1 < marks.length ? marks[i + 1][0] : plan.total, m[1], m[2]]);
  }

  // 소리 배치(음악 음량 조절 + 목소리). 실시간·오프라인 모두 같은 규칙.
  function placeSound(ac, music, voiceBus, t0, plan, songPlan, bufs) {
    const g = music.gain; g.setValueAtTime(0, t0); g.linearRampToValueAtTime(.5, t0 + 2.5);
    songPlan.slice(1).forEach(([a]) => { g.setValueAtTime(.5, t0 + a - .7); g.linearRampToValueAtTime(.18, t0 + a); g.linearRampToValueAtTime(.5, t0 + a + .6); });
    for (const [at, id] of plan.vo) { const b = bufs[id]; if (!b) continue; const s = ac.createBufferSource(); s.buffer = b; s.connect(voiceBus); s.start(t0 + at);
      g.setValueAtTime(.5, t0 + at - .3); g.linearRampToValueAtTime(.2, t0 + at); g.setValueAtTime(.2, t0 + at + b.duration); g.linearRampToValueAtTime(.5, t0 + at + b.duration + .4); }
    g.setValueAtTime(.5, t0 + plan.total - 3.5); g.linearRampToValueAtTime(0, t0 + plan.total - .2);
  }

  // 한 장면(시각 t)의 그림
  function drawFrame(ctx, t, plan, art, days, bufs, vline) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, TW, TH);
    const sc = plan.sc.find(s => t >= s.t0 && t < s.t1) || plan.sc[plan.sc.length - 1], u = (t - sc.t0) / (sc.t1 - sc.t0);
    drawScene(ctx, sc, t, u, art, days);
    const nx = plan.sc[plan.sc.indexOf(sc) + 1];
    if (sc.kind === 'photo' && nx && nx.kind === 'photo' && t > sc.t1 - XF) { ctx.save(); ctx.globalAlpha = ease((t - (sc.t1 - XF)) / XF); drawScene(ctx, nx, t, 0, art, days); ctx.restore(); }
    const edge = (sc.kind !== 'photo') ? 0 : (() => { const a = plan.sc.indexOf(sc), pv = plan.sc[a - 1]; let k = 0;
      if (pv && pv.kind !== 'photo') k = Math.max(k, 1 - ease((t - sc.t0) / .5));
      if (!nx || nx.kind !== 'photo') k = Math.max(k, ease((t - (sc.t1 - .5)) / .5)); return k; })();
    if (edge > 0) { ctx.fillStyle = `rgba(0,0,0,${edge})`; ctx.fillRect(0, 0, TW, TH); }
    for (const ti of plan.titles) if (t >= ti.t0 && t < ti.t1) { const a = Math.min(ease((t - ti.t0) / .4), 1 - ease((t - ti.t1 + .4) / .4)); ctx.save(); ctx.globalAlpha = a; caption(ctx, ti.text, TW / 2, TH * .11, 52, '#fff3d6'); ctx.restore(); }
    for (const [at, id] of plan.vo) { const b = bufs[id]; if (!b || id === 'e06') continue; const e = at + b.duration + .3;
      if (t >= at && t < e) { ctx.save(); ctx.globalAlpha = Math.min(ease((t - at) / .25), 1 - ease((t - e + .25) / .25)); caption(ctx, vline(id), TW / 2, TH * .88, 38); ctx.restore(); } }
  }

  const stampName = ext => { const d = new Date(); return `반짝이_예고편_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.${ext}`; };
  function save(blob, fname) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 300000);
  }
  const yieldUI = () => new Promise(r => setTimeout(r, 0));

  async function make(view, msg) {
    const sel = choose(), plan = buildPlan(sel);
    const photos = plan.sc.filter(s => s.kind === 'photo');
    if (!photos.length) { msg('<span class="warn">사진이 없어 예고편을 만들 수 없습니다. 먼저 사진을 넣어 주세요.</span>'); return; }
    msg('준비하는 중…');
    try { await document.fonts.load('40px Jua'); } catch (e) {}
    const art = {}; for (const n of ['bg/night.jpg', 'bg/xmas.jpg', 'elf/fly.webp', 'elf/wave.webp', 'elf/bye.webp']) art[n] = await loadImage('assets/' + n);
    for (let i = 0; i < photos.length; i++) { msg(`사진 준비 중… ${i + 1} / ${photos.length}`); photos[i].c = await compose(photos[i].k); }
    const days = S.daysTotal !== undefined ? S.daysTotal : (() => { const [y, m, d] = S.settings.birth.split('-').map(Number); return Math.round((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d)) / 86400000); })();
    const vline = id => (VOICE_TEXT[id] ? fillText(VOICE_TEXT[id]) : '');
    const songPlan = songPlanOf(plan);
    const sup = window.__trailerForceLegacy ? null : await encoderSupport();
    const prevVol = S.sound; try { MusicBox.setVol(0, .3); Sound.stopVoice(); } catch (e) {}
    let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (e) {}
    try {
      if (sup) await makeEncoded(view, msg, plan, art, days, vline, songPlan, sup, photos.length);
      else if (window.__trailerForceLegacy) await makeRecorded(view, msg, plan, art, days, vline, songPlan, photos.length);   // 시험용
      else { msg('<span class="warn">이 브라우저에서는 확실한 mp4 영상을 만들 수 없어 만들지 않았습니다.<br>갤럭시탭의 크롬(최신판)으로 이 앱을 열어 다시 눌러 주세요.</span>'); window.__trailerLast = { failed: true, way: 'unsupported' }; }
    } finally {
      try { lock && lock.release(); } catch (e) {}
      try { MusicBox.setVol(prevVol ? .32 : 0, 1); } catch (e) {}
    }
  }

  async function voiceBuffers(ac, plan) {
    const bufs = {};
    for (const [, id] of plan.vo) if (!(id in bufs)) { try { const b = await DB.get('blobs', S.lib.voices[id]); bufs[id] = await ac.decodeAudioData(await b.arrayBuffer()); } catch (e) { bufs[id] = null; } }
    return bufs;
  }

  /* --- v2.0 방식: 프레임 단위 인코딩 → 표준 mp4 --- */
  async function makeEncoded(view, msg, plan, art, days, vline, songPlan, sup, nPhotos) {
    const SR = 48000, total = plan.total, N = Math.ceil(total * FPS);
    // 1) 소리를 먼저 통째로 만듦(오프라인, 실시간 아님)
    msg('음악과 목소리 만드는 중…');
    const oc = new OfflineAudioContext(2, Math.ceil(total * SR), SR);
    const master = oc.createGain(); master.connect(oc.destination);
    const music = oc.createGain(); music.gain.value = 0; music.connect(master);
    const voiceBus = oc.createGain(); voiceBus.connect(master);
    const bufs = await voiceBuffers(oc, plan);
    musicBox(oc, music).scheduleAll(0, songPlan);
    placeSound(oc, music, voiceBus, 0, plan, songPlan, bufs);
    const audio = await oc.startRendering();

    // 2) 기록기 준비
    const M = window.Mp4Muxer;
    const muxer = new M.Muxer({ target: new M.ArrayBufferTarget(), fastStart: 'in-memory', firstTimestampBehavior: 'offset',
      video: { codec: 'avc', width: TW, height: TH, frameRate: FPS }, audio: { codec: sup.ac, numberOfChannels: 2, sampleRate: SR } });
    let err = null;
    const venc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => { err = e; } });
    venc.configure({ codec: sup.vc, width: TW, height: TH, bitrate: 4000000, framerate: FPS, latencyMode: 'quality', avc: { format: 'avc' } });
    const aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => { err = e; } });
    aenc.configure({ codec: sup.ac === 'aac' ? 'mp4a.40.2' : 'opus', sampleRate: SR, numberOfChannels: 2, bitrate: 160000 });

    // 3) 소리 넣기
    const L0 = audio.getChannelData(0), R0 = audio.getChannelData(1), STEP = 4800;
    for (let off = 0; off < audio.length; off += STEP) {
      const n = Math.min(STEP, audio.length - off), d = new Float32Array(n * 2); d.set(L0.subarray(off, off + n), 0); d.set(R0.subarray(off, off + n), n);
      const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(off * 1e6 / SR), data: d });
      aenc.encode(ad); ad.close();
      if (aenc.encodeQueueSize > 20) await yieldUI();
    }

    // 4) 그림을 한 장면씩 그려서 넣기
    const cv = view, ctx = cv.getContext('2d'); cv.width = TW; cv.height = TH;
    const started = performance.now();
    for (let i = 0; i < N; i++) {
      if (err) throw err;
      drawFrame(ctx, i / FPS, plan, art, days, bufs, vline);
      const vf = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS), colorSpace: { primaries: 'bt709', transfer: 'bt709', matrix: 'bt709', fullRange: false } });
      venc.encode(vf, { keyFrame: i % (FPS * 2) === 0 }); vf.close();
      while (venc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 4));
      if (i % 15 === 0) { msg(`만드는 중… ${Math.floor(i * 100 / N)}% (${Math.floor(i / FPS)}초 / ${Math.round(total)}초)`); await yieldUI(); }
    }
    msg('마무리하는 중…');
    await venc.flush(); await aenc.flush(); if (err) throw err;
    venc.close(); aenc.close();
    muxer.finalize();
    const blob = new Blob([muxer.target.buffer], { type: 'video/mp4' }), fname = stampName('mp4');
    save(blob, fname);
    const secs = ((performance.now() - started) / 1000).toFixed(0);
    msg(`✔ 예고편을 만들었습니다: ${fname} (${(blob.size / 1048576).toFixed(1)}MB, ${Math.round(total)}초)<br>다운로드 폴더에 저장됩니다. 카카오톡 등으로 바로 보낼 수 있습니다.`);
    window.__trailerLast = { fname, way: 'encoded', vcodec: sup.vc, acodec: sup.ac, frames: N, size: blob.size, mime: blob.type, total, photos: nPhotos, voices: plan.vo.map(v => v[1]), encodeSec: +secs };
  }

  /* --- 예전 방식(이 브라우저가 v2.0 방식을 못 쓸 때만): 실시간 녹화 --- */
  async function makeRecorded(view, msg, plan, art, days, vline, songPlan, nPhotos) {
    const ac = new (window.AudioContext || window.webkitAudioContext)(); await ac.resume();
    const dest = ac.createMediaStreamDestination(), master = ac.createGain(); master.gain.value = 1; master.connect(dest); master.connect(ac.destination);
    const music = ac.createGain(); music.gain.value = 0; music.connect(master);
    const voiceBus = ac.createGain(); voiceBus.gain.value = 1; voiceBus.connect(master);
    const bufs = await voiceBuffers(ac, plan);
    const cv = view, ctx = cv.getContext('2d'); cv.width = TW; cv.height = TH;
    const stream = cv.captureStream(FPS); dest.stream.getAudioTracks().forEach(tr => stream.addTrack(tr));
    const types = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
    const mime = types.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6000000, audioBitsPerSecond: 160000 }), chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const box = musicBox(ac, music), t0 = ac.currentTime + 0.4;
    placeSound(ac, music, voiceBus, t0, plan, songPlan, bufs);
    box.start(t0, songPlan);
    rec.start(1000);
    let lastWall = performance.now(), stall = 0, hidden = false;
    const onVis = () => { if (document.hidden) hidden = true; }; document.addEventListener('visibilitychange', onVis);
    await new Promise(done => {
      const frame = () => {
        const t = ac.currentTime - t0, nowW = performance.now(); stall = Math.max(stall, nowW - lastWall); lastWall = nowW;
        if (t >= plan.total) { done(); return; }
        drawFrame(ctx, t, plan, art, days, bufs, vline);
        msg(`만드는 중… ${Math.floor(t)}초 / ${Math.round(plan.total)}초 · 화면을 켜 둔 채로 기다려 주세요`);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    document.removeEventListener('visibilitychange', onVis);
    rec.stop(); box.stop();
    await new Promise(r => { rec.onstop = r; });
    try { await ac.close(); } catch (e) {}
    if (hidden || stall > 1500) {
      msg(`<span class="warn">만드는 도중 화면이 ${(stall / 1000).toFixed(1)}초 멈춰서 저장하지 않았습니다.${hidden ? ' (화면이 꺼졌거나 다른 앱으로 넘어갔습니다)' : ''}<br>화면을 켜 둔 채 이 화면에서 기다리시며 다시 [만들기]를 눌러 주세요.</span>`);
      window.__trailerLast = { failed: true, way: 'recorded', stall, hidden }; return;
    }
    const ext = /mp4/.test(rec.mimeType || mime) ? 'mp4' : 'webm';
    let blob = new Blob(chunks, { type: (rec.mimeType || mime || 'video/webm').split(';')[0] });
    if (ext === 'mp4') { try { blob = new Blob([fixMp4Duration(await blob.arrayBuffer(), plan.total)], { type: 'video/mp4' }); } catch (e) { console.error(e); } }
    const fname = stampName(ext); save(blob, fname);
    msg(`✔ 예고편을 만들었습니다: ${fname} (${(blob.size / 1048576).toFixed(1)}MB, ${Math.round(plan.total)}초)` +
        (ext === 'mp4' ? '<br>다운로드 폴더에 저장됩니다. 카카오톡 등으로 바로 보낼 수 있습니다.' : '<br><span class="warn">이 브라우저는 mp4로 저장하지 못해 webm으로 저장했습니다. 카카오톡·아이폰에서는 재생되지 않을 수 있습니다.</span>'));
    window.__trailerLast = { fname, way: 'recorded', stall, size: blob.size, mime: blob.type, total: plan.total, photos: nPhotos, voices: plan.vo.map(v => v[1]) };
  }

  const VOICE_TEXT = { p01: '안녕 {이름}아! 반가워~', c1: '이때 {이름}이는 정말 꼬마였지!', c2: '조금 더 자랐네? 키도 쑥쑥!', c3: '그리고 지금의 {이름}이!',
    go0: '{이름}아, 같이 가~!', t03: '이번엔 바다 건너 더 멀리 가 볼까?', x02a: '와아~ 올해 {이름}이의 반짝이는 순간들이야!' };
  ['경주', '롯데월드', '부산', '안동', '월성리', '이월드', '전주', '캠핑장', '나트랑'].forEach(p => { VOICE_TEXT['place_' + p] = p + '! 여기도 갔었지?'; });
  // 앱에 들어 있는 대사 글이 있으면 그것을 씀
  try { for (const k of Object.keys(VOICE_TEXT)) { if (L[k]) VOICE_TEXT[k] = L[k]; else if (k.startsWith('place_') && L.place) VOICE_TEXT[k] = L.place.replace('{장소}', k.slice(6)); } } catch (e) {}

  function drawScene(ctx, sc, t, u, art, days) {
    const lt = t - sc.t0;
    if (sc.kind === 'opening') {
      cover(ctx, art['bg/night.jpg'], 1 + .08 * u, .5, .35); snow(ctx, t);
      const a = Math.min(ease((lt - 1.8) / 1), 1 - ease((lt - 5.0) / .8));
      if (a > 0) { ctx.save(); ctx.globalAlpha = a; caption(ctx, fillText('어느 겨울밤, {이름}이에게 작은 요정이 찾아왔어요'), TW / 2, TH * .74, 44); ctx.restore(); }
      ctx.fillStyle = `rgba(0,0,0,${1 - ease(lt / 2)})`; ctx.fillRect(0, 0, TW, TH);
      if (lt > 5.4) { ctx.fillStyle = `rgba(0,0,0,${ease((lt - 5.4) / .6)})`; ctx.fillRect(0, 0, TW, TH); }
    } else if (sc.kind === 'fairy') {
      cover(ctx, art['bg/xmas.jpg'], 1.04 + .08 * u, .45, .5); snow(ctx, t, .6);
      const fl = art['elf/fly.webp'], wv = art['elf/wave.webp'];
      if (lt < 2.2) { const p = ease(lt / 2), x = TW * (1.15 - .62 * p), y = TH * (.12 + .33 * p) - 90 * Math.sin(p * Math.PI), h = 280, w = fl.width * h / fl.height;
        for (let k = 0; k < 14; k++) { const q = Math.max(0, p - k * .03); sparkle(ctx, TW * (1.15 - .62 * q) + 40, TH * (.12 + .33 * q) - 90 * Math.sin(q * Math.PI) + h * .55, 8 - k * .4, .9 - k * .06); }
        ctx.drawImage(fl, x - w / 2, y, w, h); }
      else { const h = 360, w = wv.width * h / wv.height, bob = 8 * Math.sin((lt - 2.2) * 2.4); ctx.drawImage(wv, TW * .53 - w / 2, TH * .36 + bob, w, h);
        if (lt < 2.6) { ctx.fillStyle = `rgba(255,255,240,${.8 * (1 - (lt - 2.2) / .4)})`; ctx.fillRect(0, 0, TW, TH); }
        for (let k = 0; k < 6; k++) { const an = t * 1.5 + k; sparkle(ctx, TW * .53 + 220 * Math.cos(an), TH * .62 + 130 * Math.sin(an), 10, .5 + .5 * Math.sin(t * 4 + k)); } }
      ctx.fillStyle = `rgba(0,0,0,${Math.max(1 - ease(lt / .5), ease((lt - 6.5) / .5))})`; ctx.fillRect(0, 0, TW, TH);
    } else if (sc.kind === 'photo') {
      const c = sc.c; if (!c) { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, TW, TH); return; }
      const dur = sc.t1 - sc.t0 + XF, p = Math.min(1, lt / dur), odd = (Math.round(sc.t0 * 10) % 2);
      const z = odd ? 1.08 - .08 * p : 1 + .08 * p, w = TW * z, h = TH * z;
      ctx.drawImage(c, (TW - w) / 2, (TH - h) / 2, w, h);
      if (sc.cap && !sc.fast) caption(ctx, sc.cap, 40, TH - 44, 30, '#fff', 'left');
    } else if (sc.kind === 'ending') {
      cover(ctx, art['bg/night.jpg'], 1.1 - .1 * u, .5, .4); snow(ctx, t, 1);
      const by = art['elf/bye.webp'], h = 330, w = by.width * h / by.height, up = ease((lt - 3.2) / 1.8);
      ctx.save(); ctx.globalAlpha = 1 - up; ctx.drawImage(by, TW / 2 - w / 2, TH * .3 - 320 * up, w, h); ctx.restore();
      const a1 = Math.min(ease((lt - .4) / .5), 1 - ease((lt - 3.2) / .5));
      if (a1 > 0) { ctx.save(); ctx.globalAlpha = a1; caption(ctx, fillText('메리 크리스마스, {이름}아!'), TW / 2, TH * .88, 40); ctx.restore(); }
      const wl = Math.min(ease((lt - 3.6) / .7), 1 - ease((lt - 4.6) / .8)); if (wl > 0) { ctx.fillStyle = `rgba(255,255,250,${wl * .85})`; ctx.fillRect(0, 0, TW, TH); }
      const a2 = ease((lt - 4.6) / .7);
      if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2;
        const n = Math.round(days * ease((lt - 4.8) / 2.0));
        caption(ctx, fillText('{이름}이와 만난 지'), TW / 2, TH * .30, 40, '#fff3d6');
        caption(ctx, n.toLocaleString() + '일', TW / 2, TH * .45, 110, '#ffd86b');
        caption(ctx, '반짝이의 크리스마스 선물', TW / 2, TH * .66, 58, '#fff');
        for (let k = 0; k < 8; k++) sparkle(ctx, TW * (.2 + .085 * k), TH * .57 + 18 * Math.sin(t * 2 + k), 9, a2 * (.5 + .5 * Math.sin(t * 5 + k)));
        ctx.restore(); }
      if (lt > 8.8) { ctx.fillStyle = `rgba(0,0,0,${ease((lt - 8.8) / 1.1)})`; ctx.fillRect(0, 0, TW, TH); }
    }
  }

  /* ---------- 화면 연결 ---------- */
  let busy = false;
  const btn = document.getElementById('pmTrailer'); if (!btn) return;
  btn.onclick = () => {
    if (!S.lib || !S.settings) return;
    document.getElementById('parentLayer').classList.add('hidden');   // 부모 메뉴를 닫고 예고편 창만 보이게
    document.getElementById('trailerLayer').classList.remove('hidden');
    document.getElementById('trMsg').innerHTML = '누르실 때마다 사진을 새로 골라 조금씩 다른 영상이 만들어집니다. 기기에 따라 1~3분쯤 걸립니다. 사진은 이 기기 밖으로 나가지 않습니다.';
  };
  document.getElementById('trClose').onclick = () => { if (busy) return; document.getElementById('trailerLayer').classList.add('hidden'); document.getElementById('parentLayer').classList.remove('hidden'); };
  document.getElementById('trGo').onclick = async () => {
    if (busy) return; busy = true; const go = document.getElementById('trGo'); go.disabled = true;
    const m = h => { document.getElementById('trMsg').innerHTML = h; };
    try { await make(document.getElementById('trCanvas'), m); }
    catch (e) { console.error(e); m(`<span class="warn">만들지 못했습니다: ${e.message || e}</span>`); }
    finally { busy = false; go.disabled = false; }
  };
  window.__trailer = { choose, buildPlan, make, fixMp4Duration };
})();
