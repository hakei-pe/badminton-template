// 배드민턴 리그전 (템플릿) — 연결 설정
// 선생님마다 자기 사본 시트의 Apps Script 웹앱 주소(…/exec)를 처음 한 번 입력하면
// 이 기기(브라우저)에 저장해 두고 계속 씁니다.
// - 학생용 링크(주소 끝 #api=…)로 열면 입력 없이 바로 연결돼요.
// - 연결을 바꾸거나 학생용 링크를 다시 보려면 주소 끝에 #설정 (또는 #setup) 을 붙여서 여세요.
(function () {
  var KEY = 'badmintonTemplateApiUrl';
  var RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  var ID_RE = /^[\w-]{20,}$/;
  var BASE = location.origin + location.pathname;

  function toUrl(v) {
    v = (v || '').trim();
    // 학생용 링크(…#api=아이디)를 붙여 넣어도 알아듣게
    try { v = decodeURIComponent(v); } catch (e) {}
    var lm = v.match(/#(?:api|연결)=([\w-]+)/);
    if (lm) v = lm[1];
    if (RE.test(v)) return v;
    if (ID_RE.test(v)) return 'https://script.google.com/macros/s/' + v + '/exec';
    return '';
  }
  function idOf(url) { return url.split('/s/')[1].replace('/exec', ''); }
  function studentLink(url) { return BASE + '#api=' + idOf(url); }
  function store(url) { try { localStorage.setItem(KEY, url); } catch (e) {} }

  var saved = '';
  try { saved = localStorage.getItem(KEY) || ''; } catch (e) {}

  var hash = '';
  try { hash = decodeURIComponent(location.hash || ''); } catch (e) { hash = location.hash || ''; }

  // 1) 학생용 링크로 열었을 때: 주소를 저장하고 주소창의 꼬리를 지움
  var m = hash.match(/^#(?:api|연결)=(.+)$/);
  if (m) {
    var fromLink = toUrl(m[1]);
    if (fromLink) {
      store(fromLink);
      saved = fromLink;
      try { history.replaceState(null, '', BASE); } catch (e) {}
      window.API_URL = fromLink;
      return;
    }
  }

  var wantSetup = hash === '#setup' || hash === '#설정';

  // 2) 이미 연결된 기기: 그대로 사용
  if (RE.test(saved) && !wantSetup) {
    window.API_URL = saved;
    return;
  }

  // 3) 연결 화면 (처음이거나 #설정으로 열었을 때)
  var BTN = 'width:100%;font-size:16px;font-weight:700;padding:12px;border:0;border-radius:10px;cursor:pointer;';
  var BTN2 = 'width:100%;margin-top:8px;font-size:14px;padding:10px;border:1px solid #C9CED6;' +
             'border-radius:10px;background:#fff;color:#1A2433;cursor:pointer;';

  function show() {
    var wrap = document.createElement('div');
    wrap.setAttribute('style',
      'position:fixed;inset:0;z-index:99999;background:#F3F6FA;display:flex;overflow:auto;' +
      'align-items:center;justify-content:center;padding:20px;font-family:inherit;');
    var card = document.createElement('div');
    card.setAttribute('style',
      'background:#fff;max-width:520px;width:100%;border-radius:16px;' +
      'box-shadow:0 6px 24px rgba(31,78,121,.15);padding:28px;color:#1A2433;line-height:1.6');
    wrap.appendChild(card);
    document.body.appendChild(wrap);

    function done() { location.replace(BASE); }

    // 연결 입력 화면
    function askView() {
      card.innerHTML =
        '<div style="font-size:22px;font-weight:800;color:#1F4E79;margin-bottom:6px">🏸 배드민턴 리그전 연결하기</div>' +
        '<div style="font-size:14px;color:#5B6878;margin-bottom:18px">' +
          '선생님 사본 시트의 <b>웹앱 주소</b>를 한 번만 넣으면 이 기기에 저장돼요.' +
        '</div>' +
        '<ol style="font-size:14px;padding-left:20px;margin:0 0 16px">' +
          '<li>사본 시트 메뉴 <b>🏸 리그전 → 웹앱 주소 보기</b>를 눌러요.</li>' +
          '<li>나온 주소(…/exec로 끝남)나 학생용 링크를 아래에 붙여 넣어요.</li>' +
        '</ol>' +
        '<input id="bmtpl-url" type="url" placeholder="https://script.google.com/macros/s/…/exec" ' +
          'style="width:100%;box-sizing:border-box;font-size:15px;padding:12px;border:1.5px solid #C9CED6;border-radius:10px">' +
        '<div id="bmtpl-msg" style="min-height:22px;font-size:13px;margin:8px 0 4px"></div>' +
        '<button id="bmtpl-save" style="' + BTN + 'background:#1F4E79;color:#fff">연결하기</button>' +
        (RE.test(saved)
          ? '<button id="bmtpl-link" style="' + BTN2 + '">📋 지금 연결의 학생용 링크 보기</button>' +
            '<button id="bmtpl-cancel" style="' + BTN2 + '">지금 연결 그대로 쓰기</button>'
          : '');

      var input = document.getElementById('bmtpl-url');
      var msg = document.getElementById('bmtpl-msg');
      var btn = document.getElementById('bmtpl-save');
      if (saved) input.value = saved;

      function say(text, ok) {
        msg.textContent = text;
        msg.style.color = ok ? '#1E7B3C' : '#B42318';
      }

      btn.onclick = function () {
        var url = toUrl(input.value);
        if (!url) {
          say('주소 모양이 달라요. 웹앱 주소(…/exec) 또는 학생용 링크(…#api=…)를 넣어 주세요.');
          return;
        }
        btn.disabled = true;
        say('연결 확인 중…', true);
        fetch(url + '?ping=1')
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (!d || !d.ok) throw new Error('bad');
            store(url);
            saved = url;
            linkView(true);
          })
          .catch(function () {
            btn.disabled = false;
            say('연결하지 못했어요. 웹앱 배포에서 액세스 권한이 "모든 사용자"인지, 주소가 맞는지 확인해 주세요.');
          });
      };

      var l = document.getElementById('bmtpl-link');
      if (l) l.onclick = function () { linkView(false); };
      var c = document.getElementById('bmtpl-cancel');
      if (c) c.onclick = done;
    }

    // 학생용 링크 화면
    function linkView(justConnected) {
      var link = studentLink(saved);
      card.innerHTML =
        '<div style="font-size:22px;font-weight:800;color:#1F4E79;margin-bottom:6px">' +
          (justConnected ? '✅ 연결됐어요!' : '📋 학생용 링크') + '</div>' +
        '<div style="font-size:14px;color:#5B6878;margin-bottom:14px">' +
          '다른 태블릿·PC에서는 아래 <b>학생용 링크</b>를 한 번 열기만 하면 바로 연결돼요. ' +
          '메신저로 보내거나 QR코드로 만들어 붙여 두세요.' +
        '</div>' +
        '<textarea id="bmtpl-linkbox" readonly rows="3" ' +
          'style="width:100%;box-sizing:border-box;font-size:13px;padding:10px;border:1.5px solid #C9CED6;' +
          'border-radius:10px;resize:none;color:#1A2433;background:#F3F6FA"></textarea>' +
        '<div id="bmtpl-msg" style="min-height:22px;font-size:13px;margin:6px 0 4px"></div>' +
        '<button id="bmtpl-copy" style="' + BTN + 'background:#1F4E79;color:#fff">학생용 링크 복사</button>' +
        '<button id="bmtpl-start" style="' + BTN2 + '">시작하기</button>' +
        '<div style="font-size:12px;color:#5B6878;margin-top:14px;line-height:1.5">' +
          '※ 아이패드·아이폰은 사파리와 홈 화면 앱의 저장 공간이 달라요. 홈 화면에 추가한 앱에서 연결 화면이 나오면 이 링크나 웹앱 주소를 한 번 더 넣어 주세요.<br>' +
          '※ 이 화면은 주소 끝에 <b>#설정</b>을 붙여 열면 언제든 다시 볼 수 있어요.' +
        '</div>';

      var box = document.getElementById('bmtpl-linkbox');
      var msg = document.getElementById('bmtpl-msg');
      box.value = link;

      document.getElementById('bmtpl-copy').onclick = function () {
        function ok() { msg.textContent = '복사했어요! 메신저 등에 붙여 넣으세요.'; msg.style.color = '#1E7B3C'; }
        function fallback() {
          box.focus(); box.select();
          try { document.execCommand('copy'); ok(); }
          catch (e) { msg.textContent = '복사가 안 되면 위 링크를 길게 눌러 복사해 주세요.'; msg.style.color = '#B42318'; }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(link).then(ok, fallback);
        } else { fallback(); }
      };
      document.getElementById('bmtpl-start').onclick = done;
    }

    askView();
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
