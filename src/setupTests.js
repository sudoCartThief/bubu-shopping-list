// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom에는 스크롤이 없어서, 수정·복제 시 폼으로 스크롤하는 코드가 경고를 내지 않도록 대체
window.scrollTo = () => {};
