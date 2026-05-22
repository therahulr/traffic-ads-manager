/**
 * Renders a horizontal bar chart of the most-active pages in real time.
 *
 * @param {{ pages: Array<{page: string, activeUsers: number}> }} props
 */
export default function ActivePagesTable({ pages }) {
  if (!pages || pages.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">📄</span>
        <span>No active pages yet</span>
      </div>
    );
  }

  const max = Math.max(...pages.map((p) => p.activeUsers), 1);

  return (
    <div>
      {pages.slice(0, 8).map((p) => (
        <div key={p.page} className="page-bar-row">
          <span className="page-bar-path">{p.page}</span>
          <div className="page-bar-track">
            <div
              className="page-bar-fill"
              style={{ width: `${(p.activeUsers / max) * 100}%` }}
            />
          </div>
          <span className="page-bar-users">{p.activeUsers}</span>
        </div>
      ))}
    </div>
  );
}
