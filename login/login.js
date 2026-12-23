const callback = new URL('./', location.href).href;
const notice = document.querySelector('#notice');
const enter = document.querySelector('#enter');
const preview = document.querySelector('#preview');
const welcome = document.querySelector('#welcome');
const frame = document.querySelector('iframe');
const summary = document.querySelector('#summary');
const endpoint = 'https://harylqjcyvxyglwykfbl.supabase.co/rest/v1/demo_students';
const publishableKey = 'sb_publishable_CDx5qpPTio5121kw_UzSRQ_ZcN-MQGV';

async function loadStudent(client) {
  const claims = await client.getIdTokenClaims();
  if (!claims?.__raw) throw Error();
  // RLS selects the signed-in student's row. No student ID is accepted from the page.
  const response = await fetch(endpoint + '?select=display_name,level,attendance,points,course', {
    headers: { apikey: publishableKey, Authorization: 'Bearer ' + claims.__raw },
    cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000)
  });
  if (!response.ok) throw Error();
  const rows = await response.json();
  if (!Array.isArray(rows) || rows.length !== 1) throw Error();
  return rows[0];
}

function renderStudent(student) {
  if (preview.hidden) return;
  frame.onload = () => {
    const doc = frame.contentDocument;
    if (!doc?.getElementById('student') || preview.hidden) return;
    doc.getElementById('student').textContent = student.display_name;
    doc.getElementById('level').textContent = 'Lv. ' + student.level;
    const track = doc.getElementById('track');
    track.value = student.course;
    track.dispatchEvent(new Event('change'));
    track.disabled = true;
    const attendance = '出席率 ' + student.attendance + '%';
    doc.querySelector('nav').addEventListener('click', () => {
      if (doc.querySelector('nav button:nth-child(2)').getAttribute('aria-pressed') === 'true') {
        doc.getElementById('list').textContent = '今学期の' + attendance + '（体験版）';
      }
    });
    const points = student.points.toLocaleString('ja-JP') + ' pt';
    summary.replaceChildren(...[student.course, attendance, points].map(value => {
      const item = document.createElement('span');
      item.textContent = value;
      return item;
    }));
    frame.hidden = false;
  };
  frame.src = '../';
}

function failed() {
  notice.textContent = 'ログインできませんでした。ページを再読み込みしてお試しください。';
}

async function initLogin() {
  if (!authConfig.domain || !authConfig.clientId) {
    notice.textContent = 'テスト用のログインは準備中です。';
    return;
  }
  const client = await auth0.createAuth0Client({
    ...authConfig, authorizationParams: {
      redirect_uri: callback, ui_locales: 'ja', connection: 'StudentManagement-1H-Test'
    }
  });
  const query = new URLSearchParams(location.search);
  if (query.has('code') || query.has('error')) {
    try {
      await client.handleRedirectCallback();
    } finally {
      history.replaceState(null, '', callback);
    }
  }
  if (await client.isAuthenticated()) {
    welcome.hidden = true;
    preview.hidden = false;
    summary.textContent = '学生情報を読み込んでいます…';
    document.querySelector('#leave').onclick = () => {
      frame.onload = null;
      frame.hidden = true;
      summary.replaceChildren();
      frame.removeAttribute('src');
      preview.hidden = true;
      welcome.hidden = false;
      notice.textContent = 'ログアウトしています…';
      client.logout({ logoutParams: { returnTo: callback } }).catch(failed);
    };
    try {
      renderStudent(await loadStudent(client));
    } catch {
      summary.textContent = '学生情報を取得できません。ログアウトして再度お試しください。';
    }
    return;
  }
  notice.textContent = 'Auth0 のログイン画面に移動します。';
  enter.disabled = false;
  enter.onclick = () => {
    enter.disabled = true;
    client.loginWithRedirect().catch(failed);
  };
}
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
initLogin().catch(failed);
