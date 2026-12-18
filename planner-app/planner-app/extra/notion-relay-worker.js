// 선택 사항: 노션 API 중계 서버 (Cloudflare Workers).
// 앱에서 "노션에 연결하지 못했습니다"가 계속 나올 때만 쓰세요.
// Cloudflare 대시보드 > Workers > 새 Worker에 이 파일을 붙여 넣고 배포한 뒤,
// 앱의 노션 동기화 > 고급 > API 주소에 Worker 주소(https://이름.workers.dev)를 넣습니다.
const ALLOW_ORIGIN = '*'; // 본인 앱 주소로 좁히는 것을 권장합니다. 예: 'https://아이디.github.io'

export default {
  async fetch(request) {
    const cors = {
      'Access-Control-Allow-Origin': ALLOW_ORIGIN,
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization,Content-Type,Notion-Version',
      'Access-Control-Max-Age': '86400'
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    if (!/^\/v1\/(databases|pages|blocks)(\/|$)/.test(url.pathname)) return new Response('not found', { status: 404, headers: cors });
    const res = await fetch('https://api.notion.com' + url.pathname + url.search, {
      method: request.method,
      headers: {
        'Authorization': request.headers.get('Authorization') || '',
        'Notion-Version': request.headers.get('Notion-Version') || '2022-06-28',
        'Content-Type': 'application/json'
      },
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text()
    });
    const headers = new Headers(cors);
    headers.set('Content-Type', res.headers.get('Content-Type') || 'application/json');
    if (res.headers.get('Retry-After')) headers.set('Retry-After', res.headers.get('Retry-After'));
    return new Response(res.body, { status: res.status, headers });
  }
};
