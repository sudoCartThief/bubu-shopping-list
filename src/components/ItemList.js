import { formatPrice } from '../items';

// 장소별로 묶어서 보여주는 목록
function ItemList({ items, placeOrder, onToggle, onEdit, onCopy, onDelete, editingId }) {
  if (items.length === 0) {
    return <p className="empty">표시할 항목이 없어요. 위에서 새 항목을 추가해 보세요.</p>;
  }

  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.place)) groups.set(item.place, []);
    groups.get(item.place).push(item);
  }
  const orderedPlaces = [...groups.keys()].sort((a, b) => rank(placeOrder, a) - rank(placeOrder, b));

  return (
    <div className="groups">
      {orderedPlaces.map((place) => {
        const list = groups.get(place).slice().sort((a, b) => a.done - b.done || a.createdAt - b.createdAt);
        const subtotal = list.reduce((sum, i) => sum + (i.price || 0), 0);
        const done = list.filter((i) => i.done).length;
        return (
          <section key={place} className="group" aria-label={place}>
            <header className="group-header">
              <h3>{place}</h3>
              <span className="group-meta">
                {done}/{list.length}개 완료 · {formatPrice(subtotal)}
              </span>
            </header>
            <ul className="rows">
              {list.map((item) => (
                <li key={item.id} className={`row${item.done ? ' done' : ''}${item.id === editingId ? ' is-editing' : ''}`}>
                  <input
                    type="checkbox"
                    className="check"
                    checked={item.done}
                    onChange={() => onToggle(item.id)}
                    aria-label={`${item.name} 구매 완료`}
                  />
                  <div className="row-main">
                    <div className="row-title">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="name">
                          {item.name} <span aria-hidden="true">↗</span>
                        </a>
                      ) : (
                        <span className="name">{item.name}</span>
                      )}
                      <span className="badge">{item.category}</span>
                    </div>
                    {item.memo && <p className="memo">{item.memo}</p>}
                  </div>
                  <span className="price">{formatPrice(item.price)}</span>
                  <div className="row-actions">
                    <button type="button" className="btn small ghost" onClick={() => onEdit(item)}>
                      수정
                    </button>
                    <button
                      type="button"
                      className="btn small ghost"
                      onClick={() => onCopy(item)}
                      aria-label={`${item.name} 복제`}
                    >
                      복제
                    </button>
                    <button type="button" className="btn small danger" onClick={() => onDelete(item)}>
                      삭제
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function rank(order, value) {
  const i = order.indexOf(value);
  return i === -1 ? order.length : i;
}

export default ItemList;
