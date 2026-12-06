import { formatPrice } from '../items';

function Summary({ items }) {
  const total = items.reduce((sum, i) => sum + (i.price || 0), 0);
  const spent = items.filter((i) => i.done).reduce((sum, i) => sum + (i.price || 0), 0);
  const doneCount = items.filter((i) => i.done).length;
  const percent = items.length ? Math.round((doneCount / items.length) * 100) : 0;

  return (
    <section className="summary" aria-label="요약">
      <div className="stat">
        <span className="stat-label">전체 예상 금액</span>
        <strong className="stat-value">{formatPrice(total)}</strong>
      </div>
      <div className="stat">
        <span className="stat-label">구매 완료</span>
        <strong className="stat-value">{formatPrice(spent)}</strong>
      </div>
      <div className="stat">
        <span className="stat-label">남은 금액</span>
        <strong className="stat-value accent">{formatPrice(total - spent)}</strong>
      </div>
      <div className="stat progress-stat">
        <span className="stat-label">
          진행률 {doneCount}/{items.length}개
        </span>
        <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <strong className="stat-value">{percent}%</strong>
      </div>
    </section>
  );
}

export default Summary;
