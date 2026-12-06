import { useEffect, useState } from 'react';
import { externalBrowserUrl } from '../inAppBrowser';

// 카카오톡 등 앱 내장 브라우저에서 열었을 때 로그인 대신 보여주는 안내 화면
// 열리자마자 한 번 자동으로 바깥 브라우저로 넘기고, 안 되면 버튼·주소 복사로 안내
function InAppNotice({ info }) {
  const pageUrl = window.location.href;
  const openUrl = externalBrowserUrl(info, pageUrl);
  const browser = info.isIOS ? 'Safari' : 'Chrome';
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (openUrl) window.location.href = openUrl;
  }, [openUrl]);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
    } catch {
      // 복사가 막힌 앱도 있어서, 그때는 아래 주소 칸을 길게 눌러 복사하도록 안내
      setCopied(false);
      document.getElementById('page-url')?.select();
    }
  }

  return (
    <div className="centered in-app">
      <h1>{browser}에서 열어 주세요</h1>
      <p>
        {info.name} 안에서는 Google 로그인이 되지 않아요.
        <br />
        {browser}에서 열면 바로 로그인할 수 있어요.
      </p>
      {openUrl && (
        <a className="btn primary" href={openUrl}>
          {browser}로 열기
        </a>
      )}
      <div className="copy-box">
        <input id="page-url" readOnly value={pageUrl} aria-label="페이지 주소" onFocus={(e) => e.target.select()} />
        <button type="button" className="btn" onClick={copyUrl}>
          {copied ? '복사됨' : '주소 복사'}
        </button>
      </div>
      <p className="hint">
        버튼이 안 되면 화면의 <strong>⋯ 또는 ⋮ 메뉴</strong>에서 <strong>‘다른 브라우저로 열기’</strong>를 누르거나,
        주소를 복사해 {browser}에 붙여넣어 주세요.
      </p>
    </div>
  );
}

export default InAppNotice;
