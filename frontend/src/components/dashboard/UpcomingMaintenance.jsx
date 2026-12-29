
import {
  CalendarDays,
  Clock3,
  Wrench,
  ArrowRight,
  MapPin,
} from 'lucide-react';

import './UpcomingMaintenance.css';

const UPCOMING_TASKS = [
  {
    id: 'MNT-2042',
    vehicle: 'VG-087',
    model: 'Mahindra Zor Grand',
    task: 'Battery Health Check',
    date: '30',
    month: 'DEC',
    day: 'Wednesday',
    time: '09:00 AM',
    location: 'Warehouse North',
    priority: 'Medium',
  },
  {
    id: 'MNT-2043',
    vehicle: 'VG-104',
    model: 'Tata Ace EV',
    task: 'Tyre Replacement',
    date: '30',
    month: 'DEC',
    day: 'Wednesday',
    time: '11:30 AM',
    location: 'Kozhikode Central',
    priority: 'High',
  },
  {
    id: 'MNT-2044',
    vehicle: 'VG-116',
    model: 'Piaggio Ape E-Xtra',
    task: 'Routine Maintenance',
    date: '31',
    month: 'DEC',
    day: 'Thursday',
    time: '10:00 AM',
    location: 'Service Bay 02',
    priority: 'Low',
  },
  {
    id: 'MNT-2046',
    vehicle: 'VG-087',
    model: 'Mahindra Zor Grand',
    task: 'Charging Port Inspection',
    date: '02',
    month: 'JAN',
    day: 'Saturday',
    time: '02:00 PM',
    location: 'Warehouse North',
    priority: 'Low',
  },
];

function UpcomingMaintenance() {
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
          {UPCOMING_TASKS.length} Upcoming Tasks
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
          {UPCOMING_TASKS.map((item, index) => (
            <div className="upcoming-maintenance-item" key={item.id}>
              <div className="upcoming-date-column">
                <div className="upcoming-date-box">
                  <span>{item.date}</span>
                  <small>{item.month}</small>
                </div>
                {index !== UPCOMING_TASKS.length - 1 && (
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
                      <span className="upcoming-vehicle-model">
                        {item.model}
                      </span>
                    </div>
                  </div>

                  <span className="upcoming-task-id">{item.id}</span>
                </div>

                <div className="upcoming-task-meta">
                  <span>
                    <Clock3 size={13} />
                    {item.day}, {item.time}
                  </span>

                  <span>
                    <MapPin size={13} />
                    {item.location}
                  </span>
                </div>
              </div>
            </div>
          ))}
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
