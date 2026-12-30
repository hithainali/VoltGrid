
import {
  Truck,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  MapPin,
  Battery,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import './FleetOverview.css';

function FleetOverview() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const filters = ['All', 'Active', 'Charging', 'Maintenance'];

  useEffect(() => {
    let isMounted = true;

    async function fetchVehicles() {
      try {
        setLoading(true);
        setError('');

        const data = await api.getVehicles();

        if (!Array.isArray(data)) {
          throw new Error('Invalid vehicle data received from the server.');
        }

        if (isMounted) {
          setVehicles(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load vehicles.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchVehicles();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredVehicles = vehicles.filter((vehicle) => {
    const vehicleCode = vehicle.vehicleCode || '';
    const model = vehicle.model || '';
    const location = vehicle.location || '';

    const matchesSearch =
      vehicleCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      activeFilter === 'All' ||
      (activeFilter === 'Active'
        ? ['AVAILABLE', 'IN_USE'].includes(vehicle.status)
        : vehicle.status === activeFilter.toUpperCase());

    return matchesSearch && matchesFilter;
  });

  const vehiclesPerPage = 4;
  const totalPages = Math.ceil(filteredVehicles.length / vehiclesPerPage);
  const startIndex = (currentPage - 1) * vehiclesPerPage;

  const displayedVehicles = filteredVehicles.slice(
    startIndex,
    startIndex + vehiclesPerPage
  );

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleFilter = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const getStatusLabel = (status) => {
    const labels = {
      AVAILABLE: 'Active',
      IN_USE: 'In Use',
      CHARGING: 'Charging',
      MAINTENANCE: 'Maintenance',
      OFFLINE: 'Offline',
    };

    return labels[status] || status || 'Unknown';
  };

  const getStatusClass = (status) => {
    if (status === 'AVAILABLE' || status === 'IN_USE') {
      return 'active';
    }

    return (status || '').toLowerCase().replace('_', '-');
  };

  return (
    <section className="vg-fleet-section">
      <div className="vg-fleet-heading">
        <div>
          <span className="vg-section-eyebrow">FLEET MANAGEMENT</span>
          <h2>Fleet Overview</h2>
          <p>Monitor your vehicles and their current operational status.</p>
        </div>

        <button className="vg-fleet-action">
          <Truck size={16} />
          Manage Fleet
          <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="vg-fleet-panel">
        <div className="vg-fleet-toolbar">
          <div className="vg-fleet-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                className={`vg-fleet-filter ${
                  activeFilter === filter ? 'active' : ''
                }`}
                onClick={() => handleFilter(filter)}
              >
                {filter}
                {filter === 'All' && (
                  <span className="vg-filter-count">{vehicles.length}</span>
                )}
              </button>
            ))}
          </div>

          <div className="vg-fleet-tools">
            <div className="vg-fleet-search">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search vehicles..."
                value={searchTerm}
                onChange={(event) => handleSearch(event.target.value)}
              />
            </div>

            <button className="vg-fleet-icon-button" title="Filter options">
              <SlidersHorizontal size={16} />
            </button>
          </div>
        </div>

        <div className="vg-fleet-table-wrapper">
          <table className="vg-fleet-table">
            <thead>
              <tr>
                <th>VEHICLE</th>
                <th>STATUS</th>
                <th>BATTERY LEVEL</th>
                <th>LOCATION</th>
                <th>LAST UPDATED</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="vg-fleet-empty">
                    Loading vehicles...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan="6" className="vg-fleet-empty">
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && displayedVehicles.map((vehicle) => {
                const battery = vehicle.batteryLevel;
                const batteryClass =
                  battery <= 20
                    ? 'low'
                    : battery <= 40
                      ? 'medium'
                      : 'good';

                return (
                  <tr key={vehicle.id}>
                    <td>
                      <div className="vg-vehicle-cell">
                        <div className="vg-vehicle-icon">
                          <Truck size={18} />
                        </div>
                        <div>
                          <strong>{vehicle.vehicleCode}</strong>
                          <span>{vehicle.model || '—'}</span>
                          <small>—</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`vg-vehicle-status ${getStatusClass(
                          vehicle.status
                        )}`}
                      >
                        <span className="vg-status-dot"></span>
                        {getStatusLabel(vehicle.status)}
                      </span>
                    </td>

                    <td>
                      <div className="vg-battery-cell">
                        <div className="vg-battery-label">
                          <Battery size={15} />
                          <strong>{battery}%</strong>
                        </div>
                        <div className="vg-battery-track">
                          <div
                            className={`vg-battery-fill ${batteryClass}`}
                            style={{ width: `${battery}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="vg-location-cell">
                        <MapPin size={14} />
                        {vehicle.location || '—'}
                      </div>
                    </td>

                    <td>
                      <span className="vg-updated-time">—</span>
                    </td>

                    <td>
                      <button
                        className="vg-vehicle-menu"
                        title={`Actions for ${vehicle.vehicleCode}`}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {!loading && !error && displayedVehicles.length === 0 && (
                <tr>
                  <td colSpan="6" className="vg-fleet-empty">
                    No vehicles found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="vg-fleet-pagination">
          <span>
            Showing{' '}
            <strong>
              {filteredVehicles.length === 0 ? 0 : startIndex + 1}–{Math.min(
                startIndex + vehiclesPerPage,
                filteredVehicles.length
              )}
            </strong>{' '}
            of <strong>{filteredVehicles.length}</strong> vehicles
          </span>

          <div className="vg-pagination-controls">
            <button
              disabled={currentPage <= 1 || loading || !!error}
              onClick={() => setCurrentPage((page) => page - 1)}
              title="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            <span>{currentPage} / {Math.max(totalPages, 1)}</span>

            <button
              disabled={
                currentPage >= totalPages || loading || !!error
              }
              onClick={() => setCurrentPage((page) => page + 1)}
              title="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FleetOverview;
