
import { useMemo, useState } from 'react';
import {
  ShoppingCart,
  Clock3,
  Truck,
  CheckCircle2,
  Search,
  Package,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import './OrdersPage.css';

const ORDERS = [
  {
    id: 'ORD-2026-001',
    customer: 'Malabar Traders',
    date: '24 Dec 2026',
    delivery: '30 Dec 2026',
    items: 4,
    amount: 48500,
    vehicle: 'VG-104',
    status: 'In Transit',
  },
  {
    id: 'ORD-2026-002',
    customer: 'Calicut Distributors',
    date: '25 Dec 2026',
    delivery: '31 Dec 2026',
    items: 2,
    amount: 27200,
    vehicle: 'VG-116',
    status: 'Pending',
  },
  {
    id: 'ORD-2026-003',
    customer: 'Kerala Auto Parts',
    date: '23 Dec 2026',
    delivery: '27 Dec 2026',
    items: 6,
    amount: 63400,
    vehicle: 'VG-087',
    status: 'Delivered',
  },
  {
    id: 'ORD-2026-004',
    customer: 'North Kerala Supplies',
    date: '26 Dec 2026',
    delivery: '01 Jan 2027',
    items: 3,
    amount: 35600,
    vehicle: 'Not Assigned',
    status: 'Pending',
  },
  {
    id: 'ORD-2026-005',
    customer: 'Green Mobility Store',
    date: '22 Dec 2026',
    delivery: '28 Dec 2026',
    items: 5,
    amount: 71800,
    vehicle: 'VG-031',
    status: 'Delivered',
  },
  {
    id: 'ORD-2026-006',
    customer: 'City Motors Kozhikode',
    date: '27 Dec 2026',
    delivery: '02 Jan 2027',
    items: 2,
    amount: 19800,
    vehicle: 'VG-092',
    status: 'In Transit',
  },
];

const ORDER_STATS = [
  { label: 'Total Orders', value: '1,284', icon: ShoppingCart },
  { label: 'Pending', value: '42', icon: Clock3 },
  { label: 'In Transit', value: '86', icon: Truck },
  { label: 'Delivered', value: '1,156', icon: CheckCircle2 },
];

const STATUS_FILTERS = [
  'All Orders',
  'Pending',
  'In Transit',
  'Delivered',
];

function OrdersPage() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Orders');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const filteredOrders = useMemo(() => {
    const query = search.toLowerCase().trim();

    return ORDERS.filter((order) => {
      const matchesSearch = [
        order.id,
        order.customer,
        order.vehicle,
        order.status,
      ].some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        activeFilter === 'All Orders' ||
        order.status === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [search, activeFilter]);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleFilter = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleItemsPerPage = (value) => {
    setItemsPerPage(Number(value));
    setCurrentPage(1);
  };

  const startItem =
    filteredOrders.length === 0
      ? 0
      : (currentPage - 1) * itemsPerPage + 1;

  const endItem = Math.min(
    currentPage * itemsPerPage,
    filteredOrders.length
  );

  return (
    <section className="vg-page">
      <div className="vg-page-heading">
        <div>
          <span className="vg-page-eyebrow">WORKSPACE</span>
          <h1>Orders Management</h1>
          <p>
            Track customer orders, delivery progress and vehicle assignments.
          </p>
        </div>
      </div>

      <div className="vg-order-stats">
        {ORDER_STATS.map(({ label, value, icon: Icon }) => (
          <div className="vg-order-stat-card" key={label}>
            <div className="vg-order-stat-icon">
              <Icon size={19} strokeWidth={1.8} />
            </div>
            <div>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>

      <div className="vg-orders-panel">
        <div className="vg-orders-panel-header">
          <div>
            <h2>All Orders</h2>
            <p>Monitor and manage customer orders.</p>
          </div>

          <div className="vg-orders-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search orders..."
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="vg-order-filters">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`vg-order-filter ${
                activeFilter === filter ? 'is-active' : ''
              }`}
              onClick={() => handleFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="vg-orders-table-wrapper">
          <table className="vg-orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Delivery Date</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Vehicle</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {paginatedOrders.length > 0 ? (
                paginatedOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong className="vg-order-id">
                        {order.id}
                      </strong>
                    </td>

                    <td>{order.customer}</td>

                    <td>
                      <span className="vg-order-date">
                        <CalendarDays size={14} />
                        {order.date}
                      </span>
                    </td>

                    <td>{order.delivery}</td>
                    <td>{order.items} items</td>

                    <td className="vg-order-amount">
                      {formatCurrency(order.amount)}
                    </td>

                    <td>
                      <span className="vg-order-vehicle">
                        {order.vehicle === 'Not Assigned' ? (
                          <>
                            <Package size={14} />
                            Not Assigned
                          </>
                        ) : (
                          <>
                            <Truck size={14} />
                            {order.vehicle}
                          </>
                        )}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`vg-order-status vg-order-status--${order.status
                          .toLowerCase()
                          .replace(' ', '-')}`}
                      >
                        <span className="vg-order-status-dot" />
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="vg-orders-no-results">
                    No orders found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="vg-orders-pagination">
          <div className="vg-pagination-info">
            Showing <strong>{startItem}-{endItem}</strong> of{' '}
            <strong>{filteredOrders.length}</strong> orders
          </div>

          <div className="vg-pagination-controls">
            <label htmlFor="vg-items-per-page">Rows:</label>
            <select
              id="vg-items-per-page"
              value={itemsPerPage}
              onChange={(event) => handleItemsPerPage(event.target.value)}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
            </select>

            <button
              type="button"
              className="vg-pagination-button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={17} />
            </button>

            <span className="vg-pagination-page">
              {currentPage} / {Math.max(totalPages, 1)}
            </span>

            <button
              type="button"
              className="vg-pagination-button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrdersPage;
