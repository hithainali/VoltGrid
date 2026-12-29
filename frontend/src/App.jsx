
import { useState } from 'react';

import Header from './components/layout/Header';
import Sidebar from './components/layout/Sidebar';

import DashboardOverview from './components/dashboard/DashboardOverview';
import DashboardAnalytics from './components/dashboard/DashboardAnalytics';
import OperationalActivity from './components/dashboard/OperationalActivity';
import FleetOverview from './components/dashboard/FleetOverview';
import InventoryOverview from './components/dashboard/InventoryOverview';
import MaintenanceOverview from './components/dashboard/MaintenanceOverview';
import UpcomingMaintenance from './components/dashboard/UpcomingMaintenance';

import FleetPage from './pages/FleetPage';
import InventoryPage from './pages/InventoryPage';
import MaintenancePage from './pages/MaintenancePage';
import OrdersPage from './pages/OrdersPage';

import './App.css';

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activePage, setActivePage] = useState('overview');

  const handleMenuClick = () => {
    if (window.innerWidth <= 700) {
      setMobileOpen((current) => !current);
    } else {
      setSidebarCollapsed((current) => !current);
    }
  };

  const handleNavigation = (page) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  const renderPage = () => {
    switch (activePage) {
      case 'overview':
        return (
          <>
            <DashboardOverview />
            <DashboardAnalytics />
            <OperationalActivity />
            <FleetOverview />
            <InventoryOverview />
            <MaintenanceOverview />
            <UpcomingMaintenance />
          </>
        );

      case 'fleet':
        return <FleetPage />;

      case 'inventory':
        return <InventoryPage />;

      case 'maintenance':
        return <MaintenancePage />;

      case 'orders':
        return <OrdersPage />;

      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigation}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <div className="main-content">
        <Header onMenuClick={handleMenuClick} />

        <main className="vg-main-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
