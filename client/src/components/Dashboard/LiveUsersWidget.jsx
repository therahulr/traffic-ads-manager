/**
 * Displays the current active user count streamed via Socket.io.
 *
 * @param {{ activeUsers: number, isConnected: boolean }} props
 */
export default function LiveUsersWidget({ activeUsers, isConnected }) {
  return (
    <div>
      <div className="live-users-widget">
        <div>
          <div className="live-count">{activeUsers.toLocaleString()}</div>
          <div className="live-label">active users right now</div>
        </div>
        <div className="live-badge" style={{ fontSize: '13px' }}>
          <span className="live-dot" style={{ opacity: isConnected ? 1 : 0.3 }} />
          {isConnected ? 'Streaming' : 'Connecting…'}
        </div>
      </div>

      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
        Updated every 5 seconds via Socket.io
      </p>
    </div>
  );
}
