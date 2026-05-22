import { useLocation } from 'react-router-dom';
import DateRangePicker from '../Filters/DateRangePicker';

const PAGE_TITLES = {
  '/':          { title: 'Live Dashboard',   description: 'Real-time user activity and traffic overview' },
  '/analytics': { title: 'Analytics',        description: 'GA4 metrics, page views, and acquisition data' },
  '/ads':       { title: 'Ads Performance',  description: 'Campaign tracking and ROI visualisation' },
  '/logs':      { title: 'System Logs',      description: 'API sync status, user activity, and errors' },
};

export default function Header({ isConnected }) {
  const { pathname } = useLocation();
  const { title, description } = PAGE_TITLES[pathname] || PAGE_TITLES['/'];

  return (
    <header className="header">
      <div>
        <div className="header-title">{title}</div>
        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{description}</div>
      </div>

      <div className="header-right">
        <DateRangePicker />
        <div className="live-badge">
          <span className={`live-dot${isConnected ? '' : ' disconnected'}`} />
          {isConnected ? 'Live' : 'Offline'}
        </div>
      </div>
    </header>
  );
}
