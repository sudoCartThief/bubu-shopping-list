import { useState } from 'react';
import ComboBox from './ComboBox';

const EMPTY = { place: '', category: '', name: '', url: '', price: '', memo: '' };

// 새 항목 추가와 기존 항목 수정에 함께 쓰는 입력 폼
// 수정할 항목이 바뀌면 부모에서 key를 바꿔 폼을 새로 그림
function ItemForm({ initial, places, categories, onSubmit, onCancel }) {
  const [form, setForm] = useState(() =>
    initial ? { ...EMPTY, ...initial, price: initial.price ?? '' } : EMPTY
  );
  const isEdit = Boolean(initial);

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function update(field) {
    return (e) => setField(field, e.target.value);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
    if (!isEdit) setForm(EMPTY);
  }

  return (
    <form className={`item-form${isEdit ? ' editing' : ''}`} onSubmit={handleSubmit}>
      <h2>{isEdit ? '항목 수정' : '새 항목 추가'}</h2>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="field-place">장소</label>
          <ComboBox
            id="field-place"
            label="장소"
            value={form.place}
            onChange={(v) => setField('place', v)}
            options={places}
            placeholder="예) 거실"
          />
        </div>
        <div className="field">
          <label htmlFor="field-category">분류</label>
          <ComboBox
            id="field-category"
            label="분류"
            value={form.category}
            onChange={(v) => setField('category', v)}
            options={categories}
            placeholder="예) 가구"
          />
        </div>
        <div className="field wide">
          <label htmlFor="field-name">
            용품명<span className="required" aria-hidden="true">*</span>
          </label>
          <input
            id="field-name"
            value={form.name}
            onChange={update('name')}
            placeholder="예) 3인용 소파"
            required
          />
        </div>
        <div className="field wide">
          <label htmlFor="field-url">구매 사이트 링크</label>
          <input
            id="field-url"
            value={form.url}
            onChange={update('url')}
            placeholder="https://..."
            inputMode="url"
          />
        </div>
        <div className="field">
          <label htmlFor="field-price">금액 (원)</label>
          <input
            id="field-price"
            type="number"
            min="0"
            value={form.price}
            onChange={update('price')}
            placeholder="0"
          />
        </div>
        <div className="field">
          <label htmlFor="field-memo">메모</label>
          <input id="field-memo" value={form.memo} onChange={update('memo')} placeholder="색상, 사이즈 등" />
        </div>
      </div>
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
