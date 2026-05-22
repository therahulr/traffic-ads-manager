import Sidebar from './Sidebar';
import Header from './Header';
import { useSocket } from '../../hooks/useSocket';

export default function Layout({ children }) {
  const { isConnected } = useSocket();

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <Header isConnected={isConnected} />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
