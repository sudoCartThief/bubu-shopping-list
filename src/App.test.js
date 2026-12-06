import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { __reset } from './store';

// 실제 Firebase 대신 메모리에서 동작하는 가짜 로그인/저장소로 테스트
jest.mock('./firebase', () => ({ isConfigured: true }));
jest.mock('./auth', () => ({
  useAuth: () => ({ user: { displayName: '테스트', email: 'test@example.com' }, loading: false }),
  login: jest.fn(),
  logout: jest.fn(),
}));
jest.mock('./store', () => {
  let items = [];
  const listeners = new Set();
  const emit = () => listeners.forEach((l) => l([...items]));
  const put = (item) => {
    items = [...items.filter((i) => i.id !== item.id), item];
  };
  return {
    __reset: () => {
      items = [];
    },
    subscribeItems: (onChange) => {
      listeners.add(onChange);
      onChange([...items]);
      return () => listeners.delete(onChange);
    },
    saveItem: async (item) => {
      put(item);
      emit();
    },
    saveMany: async (list) => {
      list.forEach(put);
      emit();
    },
    setDone: async (id, done) => {
      items = items.map((i) => (i.id === id ? { ...i, done } : i));
      emit();
    },
    removeItem: async (id) => {
      items = items.filter((i) => i.id !== id);
      emit();
    },
  };
});

beforeEach(() => {
  __reset();
  localStorage.clear();
});

test('빈 목록 안내가 보인다', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: '이사 구매리스트' })).toBeInTheDocument();
  expect(screen.getByText(/표시할 항목이 없어요/)).toBeInTheDocument();
});

test('항목을 추가하고 구매 완료로 표시할 수 있다', () => {
  render(<App />);
  userEvent.type(screen.getByLabelText('장소'), '거실');
  userEvent.type(screen.getByLabelText('분류'), '가구');
  userEvent.type(screen.getByLabelText(/용품명/), '소파');
  userEvent.type(screen.getByLabelText(/금액/), '300000');
  userEvent.click(screen.getByRole('button', { name: '추가' }));

  const group = screen.getByRole('region', { name: '거실' });
  expect(within(group).getByText('소파')).toBeInTheDocument();
  expect(within(group).getByText('0/1개 완료 · 300,000원')).toBeInTheDocument();

  userEvent.click(screen.getByLabelText('소파 구매 완료'));
  expect(within(group).getByText('1/1개 완료 · 300,000원')).toBeInTheDocument();
});

test('추가하고 나면 장소·분류는 남고 나머지 칸은 비워진다', () => {
  render(<App />);
  userEvent.type(screen.getByLabelText('장소'), '거실');
  userEvent.type(screen.getByLabelText('분류'), '가구');
  userEvent.type(screen.getByLabelText(/용품명/), '소파');
  userEvent.type(screen.getByLabelText('메모'), '회색');
  userEvent.click(screen.getByRole('button', { name: '추가' }));

  expect(screen.getByLabelText('장소')).toHaveValue('거실');
  expect(screen.getByLabelText('분류')).toHaveValue('가구');
  for (const label of [/용품명/, '구매 사이트 링크', '메모']) {
    expect(screen.getByLabelText(label)).toHaveValue('');
  }
  expect(screen.getByLabelText(/금액/)).toHaveValue(null); // 비어 있는 숫자 칸
});

test('복제하면 내용을 불러오고, 저장하면 ID만 다른 새 항목이 생긴다', () => {
  render(<App />);
  userEvent.type(screen.getByLabelText('장소'), '거실');
  userEvent.type(screen.getByLabelText('분류'), '가구');
  userEvent.type(screen.getByLabelText(/용품명/), '소파');
  userEvent.type(screen.getByLabelText(/금액/), '300000');
  userEvent.type(screen.getByLabelText('메모'), '회색');
  userEvent.click(screen.getByRole('button', { name: '추가' }));

  userEvent.click(screen.getByRole('button', { name: '소파 복제' }));
  expect(screen.getByRole('heading', { name: '항목 복제' })).toBeInTheDocument();
  expect(screen.getByLabelText(/용품명/)).toHaveValue('소파');
  expect(screen.getByLabelText('메모')).toHaveValue('회색');
  userEvent.click(screen.getByRole('button', { name: '복제 저장' }));

  const group = screen.getByRole('region', { name: '거실' });
  expect(within(group).getAllByText('소파')).toHaveLength(2);
  expect(within(group).getByText('0/2개 완료 · 600,000원')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: '새 항목 추가' })).toBeInTheDocument();

  // 두 항목은 서로 독립: 하나만 완료 처리됨
  userEvent.click(screen.getAllByLabelText('소파 구매 완료')[0]);
  expect(within(group).getByText('1/2개 완료 · 600,000원')).toBeInTheDocument();
});

test('값이 들어 있어도 ▾ 버튼으로 전체 목록을 열고 고를 수 있다', () => {
  render(<App />);
  const place = screen.getByLabelText('장소');
  userEvent.type(place, '거실');
  userEvent.click(screen.getByRole('button', { name: '장소 목록 열기' }));

  const list = screen.getByRole('listbox', { name: '장소 목록' });
  expect(within(list).getByRole('option', { name: '거실' })).toHaveAttribute('aria-selected', 'true');
  userEvent.click(within(list).getByRole('option', { name: '주방' }));

  expect(place).toHaveValue('주방');
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

  // 고른 뒤 다시 ▾를 누르면 다시 전체 목록이 열리고, 한 번 더 누르면 닫힘
  userEvent.click(screen.getByRole('button', { name: '장소 목록 열기' }));
  expect(within(screen.getByRole('listbox')).getAllByRole('option').length).toBeGreaterThan(1);
  userEvent.click(screen.getByRole('button', { name: '장소 목록 닫기' }));
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

test('입력하면 입력값이 들어간 항목만 보여준다', () => {
  render(<App />);
  userEvent.type(screen.getByLabelText('분류'), '용품');
  const options = within(screen.getByRole('listbox', { name: '분류 목록' })).getAllByRole('option');
  expect(options.map((o) => o.textContent)).toEqual(['주방용품', '욕실용품', '생활용품']);
});

test('예전 로컬 목록을 공유 목록으로 옮길 수 있다', async () => {
  localStorage.setItem(
    'moving-shopping-list:v1',
    JSON.stringify([{ id: 'a', place: '주방', category: '가전', name: '전자레인지', price: 100000 }])
  );
  render(<App />);
  userEvent.click(screen.getByRole('button', { name: '공유 목록에 올리기' }));
  expect(screen.getByText('전자레인지')).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.queryByRole('button', { name: '공유 목록에 올리기' })).not.toBeInTheDocument()
  );
  expect(localStorage.getItem('moving-shopping-list:v1')).toBeNull();
});
