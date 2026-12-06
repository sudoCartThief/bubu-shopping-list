import { useEffect, useId, useRef, useState } from 'react';

// 직접 입력도 되고 목록에서 고를 수도 있는 입력칸
// 브라우저 기본 datalist는 값이 들어 있으면 목록이 걸러지거나 안 열려서 직접 구현
// - 입력하면: 입력값이 들어간 항목만 보여줌
// - ▾ 버튼: 입력값과 상관없이 전체 목록을 열고 닫음
function ComboBox({ id, label, value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);
  const listId = useId();

  const query = value.trim().toLowerCase();
  const shown = showAll || !query ? options : options.filter((o) => o.toLowerCase().includes(query));

  // 바깥을 누르면 닫기
  useEffect(() => {
    if (!open) return undefined;
    function handlePointerDown(e) {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [open]);

  function choose(option) {
    onChange(option);
    setOpen(false);
    setActive(-1);
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(0);
        return;
      }
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (shown.length ? (i + step + shown.length) % shown.length : -1));
    } else if (e.key === 'Enter' && open && active >= 0 && shown[active]) {
      e.preventDefault();
      choose(shown[active]);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    }
  }

  const isOpen = open && shown.length > 0;

  return (
    <div className="combo" ref={rootRef}>
      <input
        id={id}
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={isOpen && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value);
          setShowAll(false);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className="combo-toggle"
        aria-label={`${label} 목록 ${isOpen && showAll ? '닫기' : '열기'}`}
        tabIndex={-1}
        onClick={() => {
          // 걸러진 목록이 열려 있으면 전체 목록으로 바꾸고, 전체 목록이 열려 있을 때만 닫음
          if (isOpen && showAll) {
            setOpen(false);
          } else {
            setShowAll(true);
            setOpen(true);
          }
          setActive(-1);
        }}
      >
        <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
          <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {isOpen && (
        <ul id={listId} role="listbox" aria-label={`${label} 목록`} className="combo-list">
          {shown.map((option, i) => (
            <li
              key={option}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={option === value}
              className={i === active ? 'active' : undefined}
              // 입력칸 포커스를 뺏지 않도록
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(option)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ComboBox;
