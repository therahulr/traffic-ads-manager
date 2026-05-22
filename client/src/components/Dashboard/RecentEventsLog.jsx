/**
 * Scrolling list of recent traffic events received from Socket.io.
 *
 * @param {{ events: Array<{type: string, page: string, source: string, timestamp: string}> }} props
 */
export default function RecentEventsLog({ events }) {
  if (!events || events.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-state-icon">⚡</span>
        <span>Awaiting events…</span>
      </div>
    );
  }

  return (
    <div className="event-list">
      {events.map((event, i) => (
        <div key={i} className={`event-item ${event.type}`}>
          <div>
            <div className="event-type">{event.type.replace('_', ' ')}</div>
            <div className="event-page">{event.page}</div>
            <div className="event-meta">
              {event.source} · {new Date(event.timestamp).toLocaleTimeString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
