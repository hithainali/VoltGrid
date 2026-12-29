
import {
  Activity,
  Truck,
  Package,
  Wrench,
  BatteryWarning,
  AlertTriangle,
  Clock3,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

import './OperationalActivity.css';

const ACTIVITIES = [
  {
    id: 1,
    icon: Truck,
    title: 'Vehicle assigned to delivery route',
    description: 'Vehicle VG-104 · Route: Kozhikode Central',
    time: '8 minutes ago',
    type: 'vehicle',
  },
  {
    id: 2,
    icon: Package,
    title: 'Inventory stock replenished',
    description: 'Lithium battery packs · 24 units added',
    time: '32 minutes ago',
    type: 'inventory',
  },
  {
    id: 3,
    icon: Wrench,
    title: 'Scheduled maintenance completed',
    description: 'Vehicle VG-087 · Battery inspection',
    time: '1 hour ago',
    type: 'maintenance',
  },
  {
    id: 4,
    icon: Truck,
    title: 'Vehicle returned to warehouse',
    description: 'Vehicle VG-116 · Charging initiated',
    time: '2 hours ago',
    type: 'vehicle',
  },
];

const ALERTS = [
  {
    id: 1,
    icon: BatteryWarning,
    title: 'Low battery level',
    description: 'Vehicle VG-092 · Battery at 12%',
    severity: 'critical',
    label: 'Critical',
    time: '5 min ago',
  },
  {
    id: 2,
    icon: AlertTriangle,
    title: 'Low inventory stock',
    description: 'Brake pad assemblies · 8 units remaining',
    severity: 'warning',
    label: 'Warning',
    time: '24 min ago',
  },
  {
    id: 3,
    icon: Clock3,
    title: 'Maintenance overdue',
    description: 'Vehicle VG-031 · Service pending',
    severity: 'warning',
    label: 'Warning',
    time: '1 hour ago',
  },
];

function OperationalActivity() {
  return (
    <section className="vg-operations-section">
      <div className="vg-operations-heading">
        <div>
          <span className="vg-section-eyebrow">LIVE OPERATIONS</span>
          <h2>Operational Activity</h2>
          <p>Recent events and items that need your attention.</p>
        </div>

        <div className="vg-live-status">
          <span className="vg-live-dot"></span>
          Live updates
        </div>
      </div>

      <div className="vg-operations-grid">
        <div className="vg-activity-panel">
          <div className="vg-panel-header">
            <div className="vg-panel-title">
              <Activity size={18} />
              <h3>Recent Activity</h3>
            </div>
            <button className="vg-view-all">
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="vg-activity-list">
            {ACTIVITIES.map((item) => {
              const Icon = item.icon;

              return (
                <div className="vg-activity-item" key={item.id}>
                  <div className={`vg-activity-icon ${item.type}`}>
                    <Icon size={17} />
                  </div>

                  <div className="vg-activity-content">
                    <h4>{item.title}</h4>
                    <p>{item.description}</p>
                    <span className="vg-activity-time">{item.time}</span>
                  </div>

                  <CheckCircle2
                    className="vg-activity-complete"
                    size={17}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="vg-alerts-panel">
          <div className="vg-panel-header">
            <div className="vg-panel-title">
              <AlertTriangle size={18} />
              <h3>Active Alerts</h3>
              <span className="vg-alert-count">{ALERTS.length}</span>
            </div>

            <button className="vg-view-all">
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="vg-alert-list">
            {ALERTS.map((alert) => {
              const Icon = alert.icon;

              return (
                <div
                  className={`vg-alert-item ${alert.severity}`}
                  key={alert.id}
                >
                  <div className={`vg-alert-icon ${alert.severity}`}>
                    <Icon size={18} />
                  </div>

                  <div className="vg-alert-content">
                    <div className="vg-alert-title-row">
                      <h4>{alert.title}</h4>
                      <span className={`vg-alert-badge ${alert.severity}`}>
                        {alert.label}
                      </span>
                    </div>

                    <p>{alert.description}</p>
                    <span className="vg-alert-time">{alert.time}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="vg-alert-footer">
            <span className="vg-alert-footer-dot"></span>
            <span>All alerts require review</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OperationalActivity;
