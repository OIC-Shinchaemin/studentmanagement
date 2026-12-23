const callback = new URL('./', location.href).href;
const notice = document.querySelector('#notice');
const enter = document.querySelector('#enter');
const preview = document.querySelector('#preview');
const welcome = document.querySelector('#welcome');
const frame = document.querySelector('iframe');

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
    frame.src = '../';
    document.querySelector('#leave').onclick = () => {
      frame.removeAttribute('src');
      preview.hidden = true;
      welcome.hidden = false;
      notice.textContent = 'ログアウトしています…';
      client.logout({ logoutParams: { returnTo: callback } }).catch(failed);
    };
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
