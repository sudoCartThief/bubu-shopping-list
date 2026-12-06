// 카카오톡 등 앱 안의 내장 브라우저 감지와 바깥 브라우저로 여는 주소 만들기
// Google은 앱 내장 브라우저에서 로그인을 막고, 카톡은 로그인 창만 Safari로 넘겨서
// 로그인이 깨지므로(missing initial state), 처음부터 바깥 브라우저에서 열게 한다.

const APPS = [
  { name: '카카오톡', pattern: /KAKAOTALK/i, id: 'kakao' },
  { name: '라인', pattern: /\bLine\//i, id: 'line' },
  { name: '인스타그램', pattern: /Instagram/i },
  { name: '페이스북', pattern: /FBAN|FBAV|FB_IAB/i },
  { name: '네이버', pattern: /NAVER\(inapp/i },
  { name: '다음', pattern: /DaumApps/i },
  { name: '밴드', pattern: /BAND\//i },
  { name: '에브리타임', pattern: /everytimeApp/i },
];

// 앱 내장 브라우저면 { name, id, isIOS, isAndroid }, 일반 브라우저면 null
export function detectInAppBrowser(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent) {
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const app = APPS.find((a) => a.pattern.test(ua));
  if (app) return { name: app.name, id: app.id || null, isIOS, isAndroid };
  // 이름을 모르는 안드로이드 앱의 WebView (UA에 "; wv)" 포함)
  if (isAndroid && /;\s*wv\)/.test(ua)) return { name: '앱', id: null, isIOS, isAndroid };
  return null;
}

// 바깥 브라우저로 여는 주소. 아이폰에서 방법이 없는 앱이면 null
export function externalBrowserUrl(info, url) {
  if (!info) return null;
  if (info.id === 'kakao') return `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
  if (info.id === 'line') return `${url}${url.includes('?') ? '&' : '?'}openExternalBrowser=1`;
  if (info.isAndroid) {
    const { host, pathname, search, hash } = new URL(url);
    return `intent://${host}${pathname}${search}${hash}#Intent;scheme=https;package=com.android.chrome;end`;
  }
  return null;
}
