import { useState } from 'react';
import './App.css';
import InAppNotice from './components/InAppNotice';
import ShoppingList from './components/ShoppingList';
import { login, useAuth } from './auth';
import { isConfigured } from './firebase';
import { detectInAppBrowser } from './inAppBrowser';

const inAppBrowser = detectInAppBrowser();

// 설정 확인 → 로그인 확인 → 구매리스트 순서로 화면을 고름
function App() {
  const { user, loading } = useAuth();
  const [loginError, setLoginError] = useState('');

  function handleLogin() {
    setLoginError('');
    login().catch((err) => {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return;
      const reasons = {
        'auth/operation-not-allowed': 'Firebase에서 Google 로그인이 아직 사용 설정되지 않았어요.',
        'auth/configuration-not-found': 'Firebase에서 Google 로그인이 아직 사용 설정되지 않았어요.',
        'auth/unauthorized-domain': `이 주소(${window.location.hostname})는 Firebase 승인된 도메인에 없어요.`,
        'auth/popup-blocked': '브라우저가 로그인 팝업을 막았어요. 팝업을 허용해 주세요.',
      };
      setLoginError(`${reasons[code] || '로그인하지 못했어요. 잠시 후 다시 시도해 주세요.'} (${code || '알 수 없는 오류'})`);
    });
  }

  if (!isConfigured) {
    return (
      <Centered title="Firebase 설정이 필요해요">
        <p>
          <code>src/firebaseConfig.js</code>에 Firebase 웹 앱 설정 값을 넣어 주세요.
        </p>
      </Centered>
    );
  }

  if (loading) {
    return <Centered title="이사 구매리스트">불러오는 중…</Centered>;
  }

  if (!user) {
    if (inAppBrowser) return <InAppNotice info={inAppBrowser} />;
    return (
      <Centered title="이사 구매리스트">
        <p>함께 쓰는 구매리스트예요. 허용된 Google 계정으로 로그인해 주세요.</p>
        <button type="button" className="btn primary" onClick={handleLogin}>
          Google로 로그인
        </button>
        {loginError && <p className="notice error">{loginError}</p>}
      </Centered>
    );
  }

  return <ShoppingList user={user} />;
}

function Centered({ title, children }) {
  return (
    <div className="centered">
      <h1>{title}</h1>
      {children}
    </div>
  );
}

export default App;
