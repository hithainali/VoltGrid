
import { useState, useRef, useEffect } from 'react';
import {
  Bell,
  ChevronDown,
  Search,
  User,
  Settings,
  LogOut,
  X,
  Menu,
} from 'lucide-react';

import './Header.css';

function Header({ onMenuClick }) {
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const toggleMenu = (menu) => {
    setActiveMenu((current) => current === menu ? null : menu);
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearch('');
  };

  return (
    <header className="vg-header">
      <div className="vg-header-left">
        <button
          type="button"
          className="vg-sidebar-toggle"
          aria-label="Toggle sidebar"
          onClick={onMenuClick}
        >
          <Menu size={22} strokeWidth={1.8} />
        </button>

        <div className="vg-brand">
          <span className="vg-brand-name">
            Volt<span>Grid</span>
          </span>
        </div>
      </div>

      <div className="vg-header-right">
        <div className={`vg-search-container ${searchOpen ? 'is-open' : ''}`}>
          <div className="vg-global-search">
            <Search size={18} />

            <input
              ref={searchInputRef}
              type="search"
              placeholder="Search fleets, orders, inventory..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Escape') closeSearch();
              }}
              aria-label="Search VoltGrid"
              tabIndex={searchOpen ? 0 : -1}
            />

            <span className="vg-search-shortcut">ESC</span>
          </div>

          <button
            type="button"
            className={`vg-header-icon vg-search-toggle ${searchOpen ? 'is-active' : ''}`}
            onClick={() => setSearchOpen((current) => !current)}
            aria-label={searchOpen ? 'Close search' : 'Open search'}
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>
        </div>

        <div className="vg-header-menu">
          <button
            type="button"
            className={`vg-header-icon ${activeMenu === 'notifications' ? 'is-active' : ''}`}
            onClick={() => toggleMenu('notifications')}
            aria-label="Notifications"
            aria-expanded={activeMenu === 'notifications'}
          >
            <Bell size={19} />
            <span className="vg-notification-dot" />
          </button>

          {activeMenu === 'notifications' && (
            <div className="vg-dropdown vg-notifications-dropdown">
              <div className="vg-dropdown-heading">
                <strong>Notifications</strong>
                <span>0 new</span>
              </div>

              <div className="vg-empty-notifications">
                <Bell size={22} />
                <strong>You're all caught up</strong>
                <span>No new notifications.</span>
              </div>
            </div>
          )}
        </div>

        <div className="vg-header-menu">
          <button
            type="button"
            className="vg-profile-trigger"
            onClick={() => toggleMenu('profile')}
            aria-expanded={activeMenu === 'profile'}
          >
            <div className="vg-header-avatar">VA</div>

            <div className="vg-header-user">
              <strong>VoltGrid Admin</strong>
              <span>Administrator</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {activeMenu === 'profile' && (
            <div className="vg-dropdown vg-profile-dropdown">
              <button type="button" className="vg-dropdown-item">
                <User size={17} />
                My Account
              </button>

              <button type="button" className="vg-dropdown-item">
                <Settings size={17} />
                Settings
              </button>

              <div className="vg-dropdown-divider" />

              <button type="button" className="vg-dropdown-item vg-logout-item">
                <LogOut size={17} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
