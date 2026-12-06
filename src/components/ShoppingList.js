import { useEffect, useMemo, useRef, useState } from 'react';
import ItemForm from './ItemForm';
import ItemList from './ItemList';
import Summary from './Summary';
import { logout } from '../auth';
import { removeItem, saveItem, saveMany, setDone, subscribeItems } from '../store';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_PLACES,
  clearLocalItems,
  loadLocalItems,
  newId,
  normalizeItem,
  uniqueList,
} from '../items';

const NO_FILTER = { place: '', category: '', status: 'all', query: '' };

// 로그인한 사용자에게 보이는 공유 구매리스트 화면
function ShoppingList({ user }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  // 폼에 불러온 항목. mode: 'edit'(수정) | 'copy'(복제해서 새로 저장)
  const [draft, setDraft] = useState(null);
  const [filters, setFilters] = useState(NO_FILTER);
  const [localItems, setLocalItems] = useState(loadLocalItems);
  const fileInput = useRef(null);

  // 데이터베이스 목록을 실시간으로 받아옴
  useEffect(
    () =>
      subscribeItems(
        (list) => {
          setItems(list);
          setLoaded(true);
          setError('');
        },
        (err) => {
          setLoaded(true);
          setError(
            err?.code === 'permission-denied'
              ? '이 계정은 목록을 볼 권한이 없어요. 허용된 Google 계정으로 로그인했는지 확인해 주세요.'
              : '목록을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.'
          );
        }
      ),
    []
  );

  function showWriteError(err) {
    setError(
      err?.code === 'permission-denied'
        ? '저장할 권한이 없어요. 허용된 Google 계정으로 로그인했는지 확인해 주세요.'
        : '저장하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.'
    );
  }

  const places = useMemo(() => uniqueList([...DEFAULT_PLACES, ...items.map((i) => i.place)]), [items]);
  const categories = useMemo(
    () => uniqueList([...DEFAULT_CATEGORIES, ...items.map((i) => i.category)]),
    [items]
  );
  const usedPlaces = uniqueList(items.map((i) => i.place));
  const usedCategories = uniqueList(items.map((i) => i.category));

  const visible = items.filter((i) => {
    if (filters.place && i.place !== filters.place) return false;
    if (filters.category && i.category !== filters.category) return false;
    if (filters.status === 'todo' && i.done) return false;
    if (filters.status === 'done' && !i.done) return false;
    const q = filters.query.trim().toLowerCase();
    if (q && !`${i.name} ${i.memo}`.toLowerCase().includes(q)) return false;
    return true;
  });

  function handleSubmit(form) {
    let item;
    if (draft?.mode === 'edit') {
      item = normalizeItem({ ...draft.item, ...form });
    } else if (draft?.mode === 'copy') {
      // 원본 내용(구매 완료 여부 포함) 그대로, ID만 새로. createdAt은 원본 바로 뒤에 보이도록 새로 기록
      item = normalizeItem({ ...draft.item, ...form, id: newId(), createdAt: Date.now() });
    } else {
      item = normalizeItem({ ...form, id: newId(), done: false, createdAt: Date.now() });
    }
    saveItem(item).catch(showWriteError);
    setDraft(null);
  }

  function toggleDone(id) {
    const item = items.find((i) => i.id === id);
    if (item) setDone(id, !item.done).catch(showWriteError);
  }

  function deleteItem(item) {
    if (!window.confirm(`'${item.name}' 항목을 삭제할까요? 다른 사람 화면에서도 사라져요.`)) return;
    removeItem(item.id).catch(showWriteError);
    if (draft?.item.id === item.id) setDraft(null);
  }

  function openDraft(mode, item) {
    setDraft({ mode, item });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setFilter(field) {
    return (e) => setFilters((prev) => ({ ...prev, [field]: e.target.value }));
  }

  // 백업용 JSON 파일로 내보내기
  function exportItems() {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `이사-구매리스트-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function importItems(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let imported;
    try {
      const parsed = JSON.parse(await file.text());
      imported = Array.isArray(parsed) ? parsed.map(normalizeItem).filter(Boolean) : [];
    } catch {
      window.alert('파일을 읽지 못했어요. JSON 파일인지 확인해 주세요.');
      return;
    }
    if (imported.length === 0) {
      window.alert('가져올 항목을 찾지 못했어요. 이 페이지에서 내보낸 파일인지 확인해 주세요.');
      return;
    }
    if (window.confirm(`${imported.length}개 항목을 공유 목록에 추가할까요? 같은 항목이 있으면 파일 내용으로 덮어써요.`)) {
      saveMany(imported).catch(showWriteError);
    }
  }

  // 예전 로컬 버전에서 입력해 둔 항목을 공유 목록으로 옮기기
  function uploadLocalItems() {
    saveMany(localItems)
      .then(() => {
        clearLocalItems();
        setLocalItems([]);
      })
      .catch(showWriteError);
  }

  function discardLocalItems() {
    if (!window.confirm('이 브라우저에만 남아 있는 항목을 지울까요? 공유 목록에는 영향이 없어요.')) return;
    clearLocalItems();
    setLocalItems([]);
  }

  const hasFilter = JSON.stringify(filters) !== JSON.stringify(NO_FILTER);

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>이사 구매리스트</h1>
          <p className="subtitle">새 집에 필요한 물건을 장소별로 함께 정리해요.</p>
        </div>
        <div className="header-actions">
          <span className="user-name">{user.displayName || user.email}</span>
          <button type="button" className="btn ghost" onClick={exportItems} disabled={items.length === 0}>
            내보내기
          </button>
          <button type="button" className="btn ghost" onClick={() => fileInput.current?.click()}>
            가져오기
          </button>
          <button type="button" className="btn ghost" onClick={logout}>
            로그아웃
          </button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={importItems} />
        </div>
      </header>

      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      {localItems.length > 0 && (
        <div className="notice">
          <span>이 브라우저에만 저장해 둔 항목이 {localItems.length}개 있어요. 공유 목록으로 옮길까요?</span>
          <span className="notice-actions">
            <button type="button" className="btn small primary" onClick={uploadLocalItems}>
              공유 목록에 올리기
            </button>
            <button type="button" className="btn small ghost" onClick={discardLocalItems}>
              지우기
            </button>
          </span>
        </div>
      )}

      <Summary items={items} />

      <ItemForm
        key={draft ? `${draft.mode}-${draft.item.id}` : 'new'}
        mode={draft?.mode ?? 'new'}
        initial={draft?.item}
        places={places}
        categories={categories}
        onSubmit={handleSubmit}
        onCancel={() => setDraft(null)}
      />

      <section className="filters" aria-label="필터">
        <input
          type="search"
          value={filters.query}
          onChange={setFilter('query')}
          placeholder="용품명, 메모 검색"
          aria-label="검색"
        />
        <select value={filters.place} onChange={setFilter('place')} aria-label="장소 필터">
          <option value="">모든 장소</option>
          {usedPlaces.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select value={filters.category} onChange={setFilter('category')} aria-label="분류 필터">
          <option value="">모든 분류</option>
          {usedCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={filters.status} onChange={setFilter('status')} aria-label="구매 상태 필터">
          <option value="all">전체</option>
          <option value="todo">구매 전</option>
          <option value="done">구매 완료</option>
        </select>
        {hasFilter && (
          <button type="button" className="btn small ghost" onClick={() => setFilters(NO_FILTER)}>
            필터 초기화
          </button>
        )}
      </section>

      {loaded ? (
        <ItemList
          items={visible}
          placeOrder={places}
          onToggle={toggleDone}
          onEdit={(item) => openDraft('edit', item)}
          onCopy={(item) => openDraft('copy', item)}
          onDelete={deleteItem}
          editingId={draft?.item.id}
        />
      ) : (
        <p className="empty">목록을 불러오는 중…</p>
      )}
    </div>
  );
}

export default ShoppingList;
