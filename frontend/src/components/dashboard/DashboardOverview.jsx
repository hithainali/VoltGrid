
import { useEffect, useState } from 'react';
import {
  Truck,
  BatteryCharging,
  Package,
  Wrench,
  Plus,
  CalendarDays,
} from 'lucide-react';

import { api } from '../../services/api';
import './DashboardOverview.css';

const KPI_CONFIG = [
  {
    id: 'fleet',
    title: 'Total Vehicles',
    icon: Truck,
    iconClass: 'fleet',
  },
  {
    id: 'active',
    title: 'Active Vehicles',
    icon: BatteryCharging,
    iconClass: 'active',
  },
  {
    id: 'inventory',
    title: 'Inventory Items',
    icon: Package,
    iconClass: 'inventory',
  },
  {
    id: 'maintenance',
    title: 'Pending Maintenance',
    icon: Wrench,
    iconClass: 'maintenance',
  },
];

const QUICK_ACTIONS = [
  {
    label: 'Add Vehicle',
    icon: Truck,
  },
  {
    label: 'Add Inventory',
    icon: Package,
  },
  {
    label: 'Schedule Maintenance',
    icon: CalendarDays,
  },
];

function DashboardOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    Promise.all([
      api.getVehicles(),
      api.getInventory(),
      api.getMaintenance(),
    ])
      .then(([vehicles, inventory, maintenance]) => {
        if (!isMounted) return;

        setStats({
          fleet: vehicles.length,
          active: vehicles.filter(
            (vehicle) =>
              vehicle.status === 'AVAILABLE' ||
              vehicle.status === 'IN_USE'
          ).length,
          inventory: inventory.length,
          maintenance: maintenance.filter(
            (record) =>
              record.status === 'SCHEDULED' ||
              record.status === 'IN_PROGRESS'
          ).length,
        });
      })
      .catch(() => {
        if (isMounted) {
          setError('Unable to load dashboard statistics.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const currentDate = new Date();

  const formattedDate = currentDate.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <section className="vg-overview">
      <div className="vg-overview-heading">
        <div>
          <p className="vg-overview-eyebrow">OVERVIEW</p>
          <h2>Good morning, Admin</h2>
          <p className="vg-overview-subtitle">
            Here's what's happening with your operations today.
          </p>

          <div className="vg-current-date">
            <CalendarDays size={14} />
            <span>{formattedDate}</span>
          </div>
        </div>

        <div className="vg-overview-date">
          <span className="vg-status-indicator" />
          <span>Live overview</span>
        </div>
      </div>

      <div className="vg-kpi-grid">
        {KPI_CONFIG.map((item) => {
          const Icon = item.icon;

          return (
            <article className="vg-kpi-card" key={item.id}>
              <div className="vg-kpi-card-top">
                <div className={`vg-kpi-icon ${item.iconClass}`}>
                  <Icon size={20} strokeWidth={1.8} />
                </div>

                <span className="vg-kpi-menu">•••</span>
              </div>

              <div className="vg-kpi-details">
                <p className="vg-kpi-title">{item.title}</p>
                <h3>
                  {loading ? '—' : error ? '—' : stats[item.id]}
                </h3>
              </div>

              <div className="vg-kpi-footer">
                <span className="vg-kpi-description">
                  {error ? 'Data unavailable' : 'Live backend data'}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {error && (
        <p role="alert">{error}</p>
      )}

      <div className="vg-quick-actions">
        <div className="vg-quick-actions-heading">
          <div>
            <h3>Quick Actions</h3>
            <p>Frequently used operations</p>
          </div>
        </div>

        <div className="vg-quick-actions-list">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;

            return (
              <button
                className="vg-quick-action-button"
                type="button"
                key={action.label}
              >
                <span className="vg-quick-action-icon">
                  <Icon size={17} />
                </span>

                <span>{action.label}</span>
                <Plus size={15} className="vg-quick-action-plus" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default DashboardOverview;
