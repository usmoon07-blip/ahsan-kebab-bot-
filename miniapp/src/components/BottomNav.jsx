import { Home, Search, ShoppingBag, User } from 'lucide-react';
import { useApp } from '../AppContext';
import { haptic } from '../telegram';

export default function BottomNav() {
  const { t, tab, setTab, cartCount } = useApp();
  const items = [
    { id: 'home', icon: Home, label: t.nav.home },
    { id: 'catalog', icon: Search, label: t.nav.catalog },
    { id: 'cart', icon: ShoppingBag, label: t.nav.cart, badge: cartCount },
    { id: 'profile', icon: User, label: t.nav.profile },
  ];
  return (
    <nav className="bottom-nav">
      {items.map(({ id, icon: Icon, label, badge }) => (
        <button
          type="button"
          key={id}
          className={tab === id ? 'nav-item active' : 'nav-item'}
          onClick={() => {
            haptic.tap();
            setTab(id);
            window.scrollTo(0, 0);
          }}
        >
          <span className="nav-icon">
            <Icon size={22} strokeWidth={tab === id ? 2.2 : 1.8} />
            {badge > 0 && <span className="nav-badge">{badge}</span>}
          </span>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
