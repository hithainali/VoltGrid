
import { useEffect, useState } from 'react';

import {
  CalendarDays,
  Clock3,
  Wrench,
  ArrowRight,
} from 'lucide-react';

import { api } from '../../services/api';

import './UpcomingMaintenance.css';

function formatSchedule(scheduledAt) {
  const date = new Date(scheduledAt);

  return {
    date: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    day: date.toLocaleDateString('en-IN', { weekday: 'long' }),
    time: date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }),
  };
}

function UpcomingMaintenance() {
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchMaintenance() {
      try {
        const data = await api.getMaintenance();
        setMaintenance(data);
      } catch{
        setError('Unable to load scheduled maintenance.');
      } finally {
        setLoading(false);
      }
    }

    fetchMaintenance();
  }, []);

  const now = new Date();
  const nextSevenDays = new Date(now);
  nextSevenDays.setDate(nextSevenDays.getDate() + 7);

  const upcomingTasks = maintenance
    .filter((item) => {
      if (item.status !== 'SCHEDULED' || !item.scheduledAt) {
        return false;
      }

      const scheduledDate = new Date(item.scheduledAt);

      return scheduledDate >= now && scheduledDate <= nextSevenDays;
    })
    .sort(
      (a, b) =>
        new Date(a.scheduledAt) - new Date(b.scheduledAt)
    )
    .map((item) => ({
      id: `MNT-${String(item.id).padStart(4, '0')}`,
      vehicle: item.vehicleCode || `Vehicle #${item.vehicleId}`,
      task: item.reason,
      priority: item.priority,
      ...formatSchedule(item.scheduledAt),
    }));

  return (
    <section className="upcoming-maintenance-section">
      <div className="upcoming-maintenance-heading">
        <div>
          <span className="upcoming-maintenance-eyebrow">
            SERVICE PLANNING
          </span>
          <h2>Upcoming Maintenance</h2>
          <p>Stay ahead of scheduled vehicle servicing.</p>
        </div>

        <div className="upcoming-maintenance-count">
          <CalendarDays size={15} />
          {upcomingTasks.length} Upcoming Tasks
        </div>
      </div>

      <div className="upcoming-maintenance-panel">
        <div className="upcoming-maintenance-panel-header">
          <div>
            <h3>Service Schedule</h3>
            <p>Planned maintenance activities</p>
          </div>

          <span className="upcoming-maintenance-period">
            Next 7 Days
          </span>
        </div>

        <div className="upcoming-maintenance-list">
          {loading ? (
            <div className="upcoming-maintenance-item">
              Loading scheduled maintenance...
            </div>
          ) : error ? (
            <div className="upcoming-maintenance-item">
              {error}
            </div>
          ) : upcomingTasks.length === 0 ? (
            <div className="upcoming-maintenance-item">
              No scheduled maintenance in the next 7 days.
            </div>
          ) : (
            upcomingTasks.map((item, index) => (
              <div className="upcoming-maintenance-item" key={item.id}>
                <div className="upcoming-date-column">
                  <div className="upcoming-date-box">
                    <span>{item.date}</span>
                    <small>{item.month}</small>
                  </div>

                  {index !== upcomingTasks.length - 1 && (
                    <div className="upcoming-timeline-line"></div>
                  )}
                </div>

                <div className="upcoming-task-content">
                  <div className="upcoming-task-main">
                    <div>
                      <div className="upcoming-task-title-row">
                        <h4>{item.task}</h4>
                        <span
                          className={`upcoming-priority ${item.priority.toLowerCase()}`}
                        >
                          {item.priority}
                        </span>
                      </div>

                      <div className="upcoming-vehicle-details">
                        <span>{item.vehicle}</span>
                      </div>
                    </div>

                    <span className="upcoming-task-id">{item.id}</span>
                  </div>

                  <div className="upcoming-task-meta">
                    <span>
                      <Clock3 size={13} />
                      {item.day}, {item.time}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="upcoming-maintenance-footer">
          <span>
            <Wrench size={14} />
            Keep your fleet operating efficiently
          </span>

          <button type="button">
            View all maintenance
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </section>
  );
}

export default UpcomingMaintenance;
