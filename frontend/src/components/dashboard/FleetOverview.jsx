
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

import { useState } from 'react';
import './FleetOverview.css';

const VEHICLES = [
  {
    id: 'VG-104',
    model: 'Tata Ace EV',
    type: 'Light Commercial',
    status: 'Active',
    battery: 86,
    location: 'Kozhikode Central',
    updated: '2 min ago',
  },
  {
    id: 'VG-087',
    model: 'Mahindra Zor Grand',
    type: 'Electric 3-Wheeler',
    status: 'Charging',
    battery: 64,
    location: 'Warehouse North',
    updated: '8 min ago',
  },
  {
    id: 'VG-092',
    model: 'Tata Ace EV',
    type: 'Light Commercial',
    status: 'Low Battery',
    battery: 12,
    location: 'Kallai Road',
    updated: '5 min ago',
  },
  {
    id: 'VG-116',
    model: 'Piaggio Ape E-Xtra',
    type: 'Electric 3-Wheeler',
    status: 'Active',
    battery: 92,
    location: 'Feroke',
    updated: '14 min ago',
  },
  {
    id: 'VG-031',
    model: 'Euler HiLoad EV',
    type: 'Heavy Commercial',
    status: 'Maintenance',
    battery: 38,
    location: 'Service Bay 02',
    updated: '1 hour ago',
  },
];

function FleetOverview() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const filters = ['All', 'Active', 'Charging', 'Maintenance'];

  const filteredVehicles = VEHICLES.filter((vehicle) => {
    const matchesSearch =
      vehicle.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter =
      activeFilter === 'All' ||
      (activeFilter === 'Maintenance'
        ? vehicle.status === 'Maintenance'
        : vehicle.status === activeFilter);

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
                  <span className="vg-filter-count">{VEHICLES.length}</span>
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
              {displayedVehicles.map((vehicle) => {
                const batteryClass =
                  vehicle.battery <= 20
                    ? 'low'
                    : vehicle.battery <= 40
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
                          <strong>{vehicle.id}</strong>
                          <span>{vehicle.model}</span>
                          <small>{vehicle.type}</small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`vg-vehicle-status ${vehicle.status
                          .toLowerCase()
                          .replace(' ', '-')}`}
                      >
                        <span className="vg-status-dot"></span>
                        {vehicle.status}
                      </span>
                    </td>

                    <td>
                      <div className="vg-battery-cell">
                        <div className="vg-battery-label">
                          <Battery size={15} />
                          <strong>{vehicle.battery}%</strong>
                        </div>
                        <div className="vg-battery-track">
                          <div
                            className={`vg-battery-fill ${batteryClass}`}
                            style={{ width: `${vehicle.battery}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="vg-location-cell">
                        <MapPin size={14} />
                        {vehicle.location}
                      </div>
                    </td>

                    <td>
                      <span className="vg-updated-time">
                        {vehicle.updated}
                      </span>
                    </td>

                    <td>
                      <button
                        className="vg-vehicle-menu"
                        title={`Actions for ${vehicle.id}`}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {displayedVehicles.length === 0 && (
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
            Showing <strong>{filteredVehicles.length === 0 ? 0 : startIndex + 1}–{Math.min(startIndex + vehiclesPerPage, filteredVehicles.length)}</strong> of{' '}
            <strong>{filteredVehicles.length}</strong> vehicles
          </span>

          <div className="vg-pagination-controls">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              title="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            <span>{currentPage} / {Math.max(totalPages, 1)}</span>

            <button
              disabled={currentPage >= totalPages}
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
