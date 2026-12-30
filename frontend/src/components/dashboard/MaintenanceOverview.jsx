import { useEffect, useMemo, useState } from 'react';
import {
  Wrench,
  CalendarDays,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  Search,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from 'lucide-react';

import { api } from '../../services/api';
import './MaintenanceOverview.css';

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getPriorityLabel = (priority) =>
  priority.charAt(0) + priority.slice(1).toLowerCase();

const getStatusLabel = (status) => {
  const labels = {
    SCHEDULED: 'Scheduled',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };

  return labels[status] || status;
};

const getStatusClass = (status) => {
  switch (status) {
    case 'In Progress':
      return 'in-progress';
    case 'Completed':
      return 'completed';
    default:
      return 'scheduled';
  }
};

function MaintenanceOverview() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const fetchMaintenance = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await api.getMaintenance();

        setRecords(data.map((record) => ({
          id: `MNT-${String(record.id).padStart(4, '0')}`,
          vehicle: record.vehicleCode || `Vehicle #${record.vehicleId}`,
          task: record.reason,
          date: formatDate(record.reportedAt),
          priority: getPriorityLabel(record.priority),
          status: getStatusLabel(record.status),
        })));
      } catch (err) {
        setError(err.message || 'Failed to load maintenance records.');
      } finally {
        setLoading(false);
      }
    };

    fetchMaintenance();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const searchMatch = [
        record.id,
        record.vehicle,
        record.task,
      ].some((value) =>
        value.toLowerCase().includes(searchTerm.toLowerCase())
      );

      const statusMatch =
        statusFilter === 'All' || record.status === statusFilter;

      const priorityMatch =
        priorityFilter === 'All' || record.priority === priorityFilter;

      return searchMatch && statusMatch && priorityMatch;
    });
  }, [records, searchTerm, statusFilter, priorityFilter]);

  const recordsPerPage = 5;
  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / recordsPerPage)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedRecords = filteredRecords.slice(
    (safePage - 1) * recordsPerPage,
    safePage * recordsPerPage
  );

  const summaryCards = [
    {
      label: 'Scheduled',
      value: records.filter((r) => r.status === 'Scheduled').length,
      detail: 'Upcoming maintenance',
      icon: CalendarDays,
      color: 'blue',
    },
    {
      label: 'In Progress',
      value: records.filter((r) => r.status === 'In Progress').length,
      detail: 'Currently being serviced',
      icon: Wrench,
      color: 'green',
    },
    {
      label: 'Overdue',
      value: '—',
      detail: 'Schedule dates unavailable',
      icon: AlertTriangle,
      color: 'red',
    },
    {
      label: 'Completed',
      value: records.filter((r) => r.status === 'Completed').length,
      detail: 'Completed maintenance',
      icon: CheckCircle2,
      color: 'purple',
    },
  ];

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handlePriorityFilter = (value) => {
    setPriorityFilter(value);
    setCurrentPage(1);
  };

  return (
    <section className="maintenance-section">
      <div className="maintenance-heading">
        <div>
          <span className="maintenance-eyebrow">VEHICLE MANAGEMENT</span>
          <h2>Maintenance Overview</h2>
          <p>Track service schedules, repairs and vehicle maintenance.</p>
        </div>

        <div className="maintenance-live">
          <span className="maintenance-live-dot"></span>
          Maintenance Tracking
        </div>
      </div>

      <div className="maintenance-stats-grid">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="maintenance-stat-card" key={card.label}>
              <div className="maintenance-stat-top">
                <div className={`maintenance-stat-icon ${card.color}`}>
                  <Icon size={19} strokeWidth={1.9} />
                </div>
                <button
                  className="maintenance-more-button"
                  type="button"
                  aria-label={`More options for ${card.label}`}
                >
                  <MoreHorizontal size={19} />
                </button>
              </div>

              <div className="maintenance-stat-value">{card.value}</div>
              <div className="maintenance-stat-label">{card.label}</div>
              <div className="maintenance-stat-detail">{card.detail}</div>
            </div>
          );
        })}
      </div>

      <div className="maintenance-table-panel">
        <div className="maintenance-table-heading">
          <div>
            <h3>Maintenance Records</h3>
            <p>Monitor and manage vehicle service activities.</p>
          </div>

          <div className="maintenance-record-count">
            {filteredRecords.length} records
          </div>
        </div>

        <div className="maintenance-toolbar">
          <div className="maintenance-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search vehicle, task or technician..."
              value={searchTerm}
              onChange={(event) => handleSearch(event.target.value)}
            />
          </div>

          <div className="maintenance-filters">
            <select
              value={statusFilter}
              onChange={(event) => handleStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="All">All Status</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Overdue">Overdue</option>
              <option value="Completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => handlePriorityFilter(event.target.value)}
              aria-label="Filter by priority"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
        </div>

        <div className="maintenance-table-wrapper">
          <table className="maintenance-table">
            <thead>
              <tr>
                <th>RECORD ID</th>
                <th>VEHICLE</th>
                <th>MAINTENANCE TASK</th>
                <th>REPORTED DATE</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>RECORD INFO</th>
              </tr>
            </thead>

            <tbody>
                {loading ? (
                    <tr>
                    <td colSpan="7" className="maintenance-empty">
                        Loading maintenance records...
                    </td>
                    </tr>
                ) : error ? (
                    <tr>
                    <td colSpan="7" className="maintenance-empty">
                        {error}
                    </td>
                    </tr>
                ) : (
                    <>
                    {paginatedRecords.map((record) => (
                        <tr key={record.id}>
                        <td>
                            <span className="maintenance-record-id">{record.id}</span>
                        </td>

                        <td>
                            <div className="maintenance-vehicle">
                            <span className="maintenance-vehicle-id">
                                {record.vehicle}
                            </span>
                            </div>
                        </td>

                        <td>
                            <span className="maintenance-task">{record.task}</span>
                        </td>

                        <td>
                            <span className="maintenance-date">
                            <CalendarDays size={14} />
                            {record.date}
                            </span>
                        </td>

                        <td>
                            <span className={`maintenance-priority ${record.priority.toLowerCase()}`}>
                            <span></span>
                            {record.priority}
                            </span>
                        </td>

                        <td>
                            <span className={`maintenance-status ${getStatusClass(record.status)}`}>
                            {record.status}
                            </span>
                        </td>

                        <td>
                            <span className="maintenance-technician">—</span>
                        </td>
                        </tr>
                    ))}

                    {paginatedRecords.length === 0 && (
                        <tr>
                        <td colSpan="7" className="maintenance-empty">
                            <Clock3 size={22} />
                            <span>No maintenance records found.</span>
                            <small>Try changing your search or filters.</small>
                        </td>
                        </tr>
                    )}
                    </>
                )}
            </tbody>
          </table>
        </div>

        <div className="maintenance-pagination">
          <span>
            Showing {filteredRecords.length === 0 ? 0 : (safePage - 1) * recordsPerPage + 1}
            {' - '}
            {Math.min(safePage * recordsPerPage, filteredRecords.length)} of{' '}
            {filteredRecords.length} records
          </span>

          <div className="maintenance-page-controls">
            <button
              type="button"
              aria-label="Previous page"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
            >
              <ChevronLeft size={17} />
            </button>

            <span>
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={safePage === totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MaintenanceOverview;
