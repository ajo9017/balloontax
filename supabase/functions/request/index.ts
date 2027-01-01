// Supabase Edge Function "clever-handler"(대시보드가 붙인 이름): 게임 안 수정 요청을 GitHub 이슈로 만든다.
// Secret은 빅가이와 같은 것을 쓴다: GITHUB_TOKEN(balloontax 저장소의 Issues 쓰기 권한 추가 필요), OWNER_CODE
// 함수 설정에서 Verify JWT는 끈다.

const REPO = 'ajo9017/balloontax';
// 이 표시가 있는 이슈는 자동 반영 워크플로가 바로 작업하지 않는다 (주인이 '반영' 댓글을 달아야 함)
const PLAYER_MARK = '<!-- balloontax:player -->';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'apikey, authorization, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// @멘션으로 다른 GitHub 사용자를 호출하지 못하게 막는다
const clean = (v: unknown, max: number) => String(v ?? '').replace(/@/g, '@​').trim().slice(0, max);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json(405, { error: 'POST만 받아요' });

  let data: Record<string, unknown>;
  try {
    data = await req.json();
  } catch {
    return json(400, { error: '잘못된 요청 형식' });
  }

  const text = clean(data.text, 1000);
  if (text.length < 2) return json(400, { error: '요청 내용이 너무 짧아요' });
  const name = clean(data.name, 12) || '익명';
  const info = clean(data.info, 300);

  const ownerCode = Deno.env.get('OWNER_CODE');
  const isOwner = !!ownerCode && data.code === ownerCode;

  const title = '[요청] ' + text.replace(/\s+/g, ' ').slice(0, 60);
  const body = `${text}\n\n---\n보낸 사람: ${name}${isOwner ? ' (주인)' : ''}\n${info}` + (isOwner ? '' : `\n\n${PLAYER_MARK}`);

  const res = await fetch(`https://api.github.com/repos/${REPO}/issues`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Deno.env.get('GITHUB_TOKEN')}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'balloontax-request',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, body }),
  });
  if (!res.ok) return json(502, { error: 'GitHub 이슈를 만들지 못했어요', status: res.status });

  const issue = await res.json();
  return json(200, { number: issue.number, url: issue.html_url, owner: isOwner });
});
