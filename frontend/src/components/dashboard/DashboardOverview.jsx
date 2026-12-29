
import {
  Truck,
  BatteryCharging,
  Package,
  Wrench,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  CalendarDays,
} from 'lucide-react';

import './DashboardOverview.css';

const KPI_DATA = [
  {
    id: 'fleet',
    title: 'Total Vehicles',
    value: '248',
    change: '+12.5%',
    description: 'Compared to last month',
    trend: 'up',
    icon: Truck,
    iconClass: 'fleet',
  },
  {
    id: 'battery',
    title: 'Active Vehicles',
    value: '186',
    change: '+8.2%',
    description: 'Compared to last month',
    trend: 'up',
    icon: BatteryCharging,
    iconClass: 'active',
  },
  {
    id: 'inventory',
    title: 'Inventory Items',
    value: '1,429',
    change: '-2.4%',
    description: 'Compared to last month',
    trend: 'down',
    icon: Package,
    iconClass: 'inventory',
  },
  {
    id: 'maintenance',
    title: 'Pending Maintenance',
    value: '14',
    change: '-5.1%',
    description: 'Compared to last month',
    trend: 'up',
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
        {KPI_DATA.map((item) => {
          const Icon = item.icon;
          const TrendIcon =
            item.trend === 'up' ? ArrowUpRight : ArrowDownRight;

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
                <h3>{item.value}</h3>
              </div>

              <div className="vg-kpi-footer">
                <span className={`vg-kpi-change ${item.trend}`}>
                  <TrendIcon size={14} />
                  {item.change}
                </span>

                <span className="vg-kpi-description">
                  {item.description}
                </span>
              </div>
            </article>
          );
        })}
      </div>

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
