import { useState } from 'react';

const EMPTY = { place: '', category: '', name: '', url: '', price: '', memo: '' };

// 새 항목 추가와 기존 항목 수정에 함께 쓰는 입력 폼
// 수정할 항목이 바뀌면 부모에서 key를 바꿔 폼을 새로 그림
function ItemForm({ initial, places, categories, onSubmit, onCancel }) {
  const [form, setForm] = useState(() =>
    initial ? { ...EMPTY, ...initial, price: initial.price ?? '' } : EMPTY
  );
  const isEdit = Boolean(initial);

  function update(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
    if (!isEdit) setForm((prev) => ({ ...EMPTY, place: prev.place, category: prev.category }));
  }

  return (
    <form className={`item-form${isEdit ? ' editing' : ''}`} onSubmit={handleSubmit}>
      <h2>{isEdit ? '항목 수정' : '새 항목 추가'}</h2>
      <div className="form-grid">
        <label>
          장소
          <input list="place-options" value={form.place} onChange={update('place')} placeholder="예) 거실" />
        </label>
        <label>
          분류
          <input list="category-options" value={form.category} onChange={update('category')} placeholder="예) 가구" />
        </label>
        <label className="wide">
          용품명 <span className="required">*</span>
          <input value={form.name} onChange={update('name')} placeholder="예) 3인용 소파" required />
        </label>
        <label className="wide">
          구매 사이트 링크
          <input value={form.url} onChange={update('url')} placeholder="https://..." inputMode="url" />
        </label>
        <label>
          금액 (원)
          <input type="number" min="0" value={form.price} onChange={update('price')} placeholder="0" />
        </label>
        <label>
          메모
          <input value={form.memo} onChange={update('memo')} placeholder="색상, 사이즈 등" />
        </label>
      </div>
      <datalist id="place-options">
        {places.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
      <datalist id="category-options">
        {categories.map((c) => (
          <option key={c} value={c} />
        ))}
      </datalist>
      <div className="form-actions">
        {isEdit && (
          <button type="button" className="btn ghost" onClick={onCancel}>
            취소
          </button>
        )}
        <button type="submit" className="btn primary">
          {isEdit ? '수정 저장' : '추가'}
        </button>
      </div>
    </form>
  );
}

export default ItemForm;
