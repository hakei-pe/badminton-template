// 배드민턴 리그전 (템플릿) 서비스워커
// 방식: 인터넷 우선 — 인터넷이 되면 항상 깃허브의 최신 화면을 가져오고,
//        인터넷이 끊겼을 때만 마지막으로 저장해 둔 화면을 보여 줍니다.
// 경기 기록·순위(구글 시트와 주고받는 데이터)는 저장하지 않고 항상 실시간으로 가져옵니다.
// 큰 수정 후 예전 저장본을 싹 지우고 싶으면 아래 번호만 올리세요. (v1 → v2)
const CACHE = 'bmtpl-v1';

const CORE = [
  './',
  './index.html',
  './config.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// 설치: 기본 파일을 미리 저장
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)));
  self.skipWaiting();
});

// 활성화: 이 앱의 예전 버전 저장본만 삭제 (같은 주소의 다른 앱 저장본은 건드리지 않음)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('bmtpl-') && k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 요청 처리: 이 사이트의 화면 파일만 인터넷 우선 + 저장본 대체
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // 구글 시트(Apps Script) 등 다른 주소로 가는 요청은 건드리지 않음
  if (new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return Response.error();
        })
      )
  );
});
