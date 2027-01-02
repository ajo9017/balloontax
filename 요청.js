// 게임 안 '수정 요청' 창. 요청은 서버(Supabase)를 거쳐 GitHub 이슈가 되고, Claude가 고쳐서 다시 올린다
(() => {
  const REPO = 'ajo9017/balloontax', FN = 'https://dpogvzcepzgjixfitcjm.supabase.co/functions/v1/clever-handler', KEY = 'sb_publishable_A83NtpfCdZGCbVG8Q5DOHQ_Et4zovtQ';
  const $ = i => document.getElementById(i), CODE = 'balloontax.ownerCode';
  const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  const put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { } };
  const Ask = window.Ask = { open: false, show, hide };
  const msg = (t, ok) => { $('rqMsg').textContent = t; $('rqMsg').style.color = ok === false ? '#ff9c86' : ok ? '#8fe0b0' : ''; };
  function show() { clearInterval(timer); timer = setInterval(() => list(true), 15000); Ask.open = true; document.exitPointerLock?.(); $('rq').classList.add('show'); msg(''); $('rqText').focus({ preventScroll: true }); list(); }
  function hide() { clearInterval(timer); Ask.open = false; $('rq').classList.remove('show'); document.activeElement?.blur(); }
  function status(i) {
    const l = i.labels.map(x => x.name);
    if (i.state === 'closed') return i.state_reason === 'not_planned' ? '반영 안 함' : Date.now() - new Date(i.closed_at) < 3e5 ? '곧 적용' : '적용 완료';
    return l.includes('작업중') ? '작업 중' : l.includes('반영대기') ? '반영 예정' : l.includes('일부 반영') ? '일부 반영' : '확인 대기';
  }
  const line = (a, b, url) => { const e = document.createElement(url ? 'a' : 'div'); if (url) { e.href = url; e.target = '_blank'; e.rel = 'noopener'; } const x = document.createElement('b'), y = document.createElement('span'); x.textContent = a; y.textContent = b; e.append(x, y); return e; };
  let mine = null, timer = 0;
  async function list(quiet) {
    if (!quiet) $('rqList').replaceChildren(line('', '불러오는 중...'));
    try {
      const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=30`); if (!r.ok) throw 0;
      const a = (await r.json()).filter(i => !i.pull_request && i.title.startsWith('[요청]'));
      // 방금 보낸 요청이 GitHub 목록에 아직 안 보이면 바로 맨 위에 보여 준다
      if (mine && !a.some(i => i.number === mine.number)) a.unshift({ number: mine.number, labels: [{ name: mine.owner ? '작업중' : '' }], state: 'open', title: '[요청] ' + mine.text, html_url: `https://github.com/${REPO}/issues/${mine.number}` });
      $('rqList').replaceChildren(...(a.length ? a.map(i => line(status(i), i.title.replace(/^\[요청\]\s*/, ''), i.html_url)) : [line('', '아직 요청이 없습니다.')]));
    } catch { $('rqList').replaceChildren(line('', '요청 현황을 불러오지 못했습니다.')); }
  }
  let busy = false;
  async function send() {
    const text = $('rqText').value.trim(); if (text.length < 2) return msg('요청 내용을 적어 주세요.', false); if (busy) return;
    busy = true; $('rqSend').disabled = true; msg('보내는 중...');
    const info = `${window.gameInfo?.() || ''}\n화면: ${innerWidth}x${innerHeight}`;
    try {
      const r = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY }, body: JSON.stringify({ text, info, code: get(CODE) }) });
      const o = await r.json().catch(() => ({})); if (!r.ok) throw new Error(o.error || r.status);
      $('rqText').value = ''; mine = { number: o.number, owner: o.owner, text: text.replace(/\s+/g, ' ').slice(0, 60) }; msg(o.owner ? `접수됐습니다 (#${o.number}). 지금부터 고치기 시작합니다. 보통 몇 분 걸립니다.` : `접수됐습니다 (#${o.number}). 주인이 확인한 뒤 반영됩니다.`, true); list();
    } catch {
      // 서버가 없거나 꺼졌을 때: GitHub에서 직접 보내는 길
      msg('바로 보내지 못했습니다. ', false); const a = document.createElement('a');
      a.href = `https://github.com/${REPO}/issues/new?title=${encodeURIComponent('[요청] ' + text.replace(/\s+/g, ' ').slice(0, 60))}&body=${encodeURIComponent(text + '\n\n---\n' + info)}`;
      a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'GitHub에서 보내기'; $('rqMsg').append(a);
    } finally { busy = false; $('rqSend').disabled = false; }
  }
  const owner = () => $('rqOwner').textContent = get(CODE) ? '주인 코드 등록됨 (바꾸기)' : '주인이신가요?';
  $('rqChips').append(...['난이도', '풍선', '유물', '그림', '대사', '오류'].map(t => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { const x = $('rqText'); x.value = `[${t}] ` + x.value.replace(/^\[[^\]]*\]\s*/, ''); x.focus(); }; return b; }));
  $('rqOpen').onclick = show; $('rqClose').onclick = hide; $('rqSend').onclick = send;
  $('rqOwner').onclick = () => { $('rqRow').hidden = !$('rqRow').hidden; if (!$('rqRow').hidden) $('rqCode').focus(); };
  $('rqSave').onclick = () => { put(CODE, $('rqCode').value.trim()); $('rqCode').value = ''; $('rqRow').hidden = true; owner(); msg(get(CODE) ? '주인 코드를 저장했습니다.' : '주인 코드를 지웠습니다.', true); };
  owner();
  // 창 안의 클릭과 키가 게임으로 넘어가지 않게 한다
  for (const t of ['pointerdown', 'pointerup', 'pointermove', 'wheel', 'keydown', 'keyup']) for (const id of ['rq', 'rqOpen']) $(id).addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && e.key === 'Escape') hide(); });
  $('rq').addEventListener('click', e => { if (e.target === $('rq')) hide(); });
})();
