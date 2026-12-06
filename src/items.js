// 구매리스트 데이터 관련 상수와 도우미 함수
const STORAGE_KEY = 'moving-shopping-list:v1';

export const DEFAULT_PLACES = ['거실', '주방', '침실', '욕실', '현관', '베란다', '공용'];
export const DEFAULT_CATEGORIES = ['가구', '가전', '주방용품', '욕실용품', '침구', '수납', '청소', '인테리어', '생활용품'];

export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// 예전(로컬 전용) 버전이 브라우저에 저장해 둔 목록. 공유 목록으로 옮길 때만 사용
export function loadLocalItems() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.map(normalizeItem).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function clearLocalItems() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 저장소를 못 쓰는 환경이면 무시
  }
}

// 가져온 파일이나 저장소의 항목을 안전한 형태로 정리
export function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object' || !String(raw.name || '').trim()) return null;
  const price = Number(raw.price);
  return {
    id: raw.id ? String(raw.id) : newId(),
    place: String(raw.place || '').trim() || '기타',
    category: String(raw.category || '').trim() || '기타',
    name: String(raw.name).trim(),
    url: normalizeUrl(raw.url),
    price: raw.price === '' || raw.price == null || Number.isNaN(price) ? null : Math.max(0, price),
    done: Boolean(raw.done),
    memo: String(raw.memo || '').trim(),
    createdAt: Number(raw.createdAt) || Date.now(),
  };
}

export function normalizeUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

const won = new Intl.NumberFormat('ko-KR');
export function formatPrice(price) {
  return price == null ? '-' : `${won.format(price)}원`;
}

export function uniqueList(values) {
  return [...new Set(values.filter(Boolean))];
}
