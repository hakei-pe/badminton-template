// 배드민턴 리그전 (템플릿) — 연결 설정
// 선생님마다 자기 사본 시트의 Apps Script 웹앱 주소(…/exec)를 처음 한 번 입력하면
// 이 기기(브라우저)에 저장해 두고 계속 씁니다.
// 주소를 바꾸려면 화면 주소 끝에 #설정 (또는 #setup) 을 붙여서 여세요.
(function () {
  var KEY = 'badmintonTemplateApiUrl';
  var RE = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;

  var saved = '';
  try { saved = localStorage.getItem(KEY) || ''; } catch (e) {}

  var hash = decodeURIComponent(location.hash || '');
  var wantSetup = hash === '#setup' || hash === '#설정';

  if (RE.test(saved) && !wantSetup) {
    window.API_URL = saved;
    return;
  }

  function show() {
    var wrap = document.createElement('div');
    wrap.setAttribute('style',
      'position:fixed;inset:0;z-index:99999;background:#F3F6FA;display:flex;' +
      'align-items:center;justify-content:center;padding:20px;font-family:inherit;');
    wrap.innerHTML =
      '<div style="background:#fff;max-width:520px;width:100%;border-radius:16px;' +
      'box-shadow:0 6px 24px rgba(31,78,121,.15);padding:28px;color:#1A2433;line-height:1.6">' +
        '<div style="font-size:22px;font-weight:800;color:#1F4E79;margin-bottom:6px">🏸 배드민턴 리그전 연결하기</div>' +
        '<div style="font-size:14px;color:#5B6878;margin-bottom:18px">' +
          '선생님 사본 시트의 <b>웹앱 주소</b>를 한 번만 넣으면 이 기기에 저장돼요.' +
        '</div>' +
        '<ol style="font-size:14px;padding-left:20px;margin:0 0 16px">' +
          '<li>사본 시트 메뉴 <b>🏸 리그전 → 웹앱 주소 보기</b>를 눌러요.</li>' +
          '<li>나온 주소(…/exec로 끝남)를 복사해 아래에 붙여 넣어요.</li>' +
        '</ol>' +
        '<input id="bmtpl-url" type="url" placeholder="https://script.google.com/macros/s/…/exec" ' +
          'style="width:100%;box-sizing:border-box;font-size:15px;padding:12px;border:1.5px solid #C9CED6;border-radius:10px">' +
        '<div id="bmtpl-msg" style="min-height:22px;font-size:13px;margin:8px 0 4px"></div>' +
        '<button id="bmtpl-save" style="width:100%;font-size:16px;font-weight:700;padding:12px;border:0;' +
          'border-radius:10px;background:#1F4E79;color:#fff;cursor:pointer">연결하고 시작하기</button>' +
        (saved ? '<button id="bmtpl-cancel" style="width:100%;margin-top:8px;font-size:14px;padding:10px;' +
          'border:1px solid #C9CED6;border-radius:10px;background:#fff;color:#1A2433;cursor:pointer">' +
          '지금 연결 그대로 쓰기</button>' : '') +
      '</div>';
    document.body.appendChild(wrap);

    var input = document.getElementById('bmtpl-url');
    var msg = document.getElementById('bmtpl-msg');
    var btn = document.getElementById('bmtpl-save');
    if (saved) input.value = saved;

    function say(text, ok) {
      msg.textContent = text;
      msg.style.color = ok ? '#1E7B3C' : '#B42318';
    }

    btn.onclick = function () {
      var url = (input.value || '').trim();
      if (!RE.test(url)) {
        say('주소 모양이 달라요. https://script.google.com/macros/s/…/exec 형태인지 확인해 주세요.');
        return;
      }
      btn.disabled = true;
      say('연결 확인 중…', true);
      fetch(url + '?ping=1')
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !d.ok) throw new Error('bad');
          try { localStorage.setItem(KEY, url); } catch (e) {}
          say('연결됐어요!', true);
          location.replace(location.pathname);
        })
        .catch(function () {
          btn.disabled = false;
          say('연결하지 못했어요. 웹앱 배포에서 액세스 권한이 "모든 사용자"인지, 주소가 맞는지 확인해 주세요.');
        });
    };

    var cancel = document.getElementById('bmtpl-cancel');
    if (cancel) cancel.onclick = function () { location.replace(location.pathname); };
  }

  if (document.body) show();
  else document.addEventListener('DOMContentLoaded', show);
})();
