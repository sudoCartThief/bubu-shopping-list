import { detectInAppBrowser, externalBrowserUrl } from './inAppBrowser';

const URL_ = 'https://sudocartthief.github.io/bubu-shopping-list/';

const UA = {
  iosKakao:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 25.1.0',
  androidKakao:
    'Mozilla/5.0 (Linux; Android 15; SM-S921N Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36;KAKAOTALK 2511320',
  iosSafari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
  androidChrome:
    'Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  iosInstagram:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0',
  androidUnknownWebView:
    'Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36',
};

test('일반 Safari·Chrome은 내장 브라우저가 아니다', () => {
  expect(detectInAppBrowser(UA.iosSafari)).toBeNull();
  expect(detectInAppBrowser(UA.androidChrome)).toBeNull();
});

test('카카오톡은 아이폰·안드로이드 모두 카톡 전용 주소로 바깥 브라우저를 연다', () => {
  for (const ua of [UA.iosKakao, UA.androidKakao]) {
    const info = detectInAppBrowser(ua);
    expect(info.name).toBe('카카오톡');
    expect(externalBrowserUrl(info, URL_)).toBe(
      `kakaotalk://web/openExternal?url=${encodeURIComponent(URL_)}`
    );
  }
});

test('안드로이드의 다른 앱 내장 브라우저는 Chrome intent로 연다', () => {
  const info = detectInAppBrowser(UA.androidUnknownWebView);
  expect(info).not.toBeNull();
  expect(externalBrowserUrl(info, URL_)).toBe(
    'intent://sudocartthief.github.io/bubu-shopping-list/#Intent;scheme=https;package=com.android.chrome;end'
  );
});

test('아이폰 인스타그램처럼 방법이 없는 앱은 안내만 한다', () => {
  const info = detectInAppBrowser(UA.iosInstagram);
  expect(info.name).toBe('인스타그램');
  expect(externalBrowserUrl(info, URL_)).toBeNull();
});
