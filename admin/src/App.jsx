import { useEffect, useState } from 'react';
import { BarChart3, ClipboardList, UtensilsCrossed, Users, Settings as SettingsIcon, LogOut } from 'lucide-react';
import { auth } from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Settings from './pages/Settings';

const PAGES = [
  { id: 'dashboard', label: 'Statistika', icon: BarChart3, component: Dashboard },
  { id: 'orders', label: 'Buyurtmalar', icon: ClipboardList, component: Orders },
  { id: 'products', label: 'Mahsulotlar', icon: UtensilsCrossed, component: Products },
  { id: 'customers', label: 'Mijozlar', icon: Users, component: Customers },
  { id: 'settings', label: 'Sozlamalar', icon: SettingsIcon, component: Settings },
];

const currentPage = () => {
  const id = window.location.hash.replace('#/', '');
  return PAGES.some((p) => p.id === id) ? id : 'dashboard';
};

export default function App() {
  const [loggedIn, setLoggedIn] = useState(Boolean(auth.get()));
  const [page, setPage] = useState(currentPage);

  useEffect(() => {
    const onHash = () => setPage(currentPage());
    const onLogout = () => setLoggedIn(false);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('admin-logout', onLogout);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('admin-logout', onLogout);
    };
  }, []);

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  const active = PAGES.find((p) => p.id === page);
  const Page = active.component;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="side-brand">
          <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="40" height="40" />
          <div>
            <div className="brand-name">AHSAN <span>KEBAB</span></div>
            <div className="brand-tag">ADMIN PANEL</div>
          </div>
        </div>
        <nav>
          {PAGES.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#/${id}`} className={page === id ? 'side-link active' : 'side-link'}>
              <Icon size={19} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="side-link logout"
          onClick={() => {
            auth.clear();
            setLoggedIn(false);
          }}
        >
          <LogOut size={19} />
          <span>Chiqish</span>
        </button>
      </aside>
      <main className="content">
        <Page />
      </main>
    </div>
  );
}
