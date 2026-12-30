
import { useEffect, useState } from 'react';
import {
  Package,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Boxes,
  AlertTriangle,
  CircleDollarSign,
} from 'lucide-react';

import { api } from '../../services/api';
import './InventoryOverview.css';

function getStockStatus(item) {
  if (item.availableQuantity === 0) return 'Out of Stock';
  if (item.lowStock) return 'Low Stock';
  return 'In Stock';
}

function InventoryOverview() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeStatus, setActiveStatus] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const categories = ['All', 'Battery', 'Spare Parts', 'Electrical', 'Accessories'];
  const statuses = ['All', 'In Stock', 'Low Stock', 'Out of Stock'];

  useEffect(() => {
    let isMounted = true;

    async function fetchInventory() {
      try {
        setLoading(true);
        setError('');

        const data = await api.getInventory();

        if (!Array.isArray(data)) {
          throw new Error('Invalid inventory data received from the server.');
        }

        if (isMounted) {
          setItems(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Unable to load inventory.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchInventory();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = items.filter((item) => {
    const name = item.name || '';
    const sku = item.sku || '';
    const location = item.warehouseLocation || '';

    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      location.toLowerCase().includes(searchTerm.toLowerCase());

    // Category is not currently provided by the backend.
    const matchesCategory = activeCategory === 'All';

    const matchesStatus =
      activeStatus === 'All' ||
      getStockStatus(item) === activeStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const itemsPerPage = 5;
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const displayedItems = filteredItems.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const totalUnits = items.reduce(
    (total, item) => total + item.quantityOnHand,
    0
  );

  const lowStockCount = items.filter(
    (item) => item.lowStock
  ).length;

  const outOfStockCount = items.filter(
    (item) => item.availableQuantity === 0
  ).length;

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleCategory = (value) => {
    setActiveCategory(value);
    setCurrentPage(1);
  };

  const handleStatus = (value) => {
    setActiveStatus(value);
    setCurrentPage(1);
  };

  return (
    <section className="vg-inventory-section">
      <div className="vg-inventory-heading">
        <div>
          <span className="vg-section-eyebrow">INVENTORY MANAGEMENT</span>
          <h2>Inventory Overview</h2>
          <p>Track stock levels, item availability and warehouse inventory.</p>
        </div>

        <button className="vg-inventory-action">
          <Package size={16} />
          Manage Inventory
          <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="vg-inventory-stats">
        <div className="vg-inventory-stat">
          <div className="vg-inventory-stat-icon units">
            <Boxes size={18} />
          </div>
          <div>
            <span>Total Units</span>
            <strong>{totalUnits.toLocaleString('en-IN')}</strong>
            <small>Across all warehouses</small>
          </div>
        </div>

        <div className="vg-inventory-stat">
          <div className="vg-inventory-stat-icon value">
            <CircleDollarSign size={18} />
          </div>
          <div>
            <span>Stock Value</span>
            <strong>—</strong>
            <small>Unit prices not available</small>
          </div>
        </div>

        <div className="vg-inventory-stat">
          <div className="vg-inventory-stat-icon low">
            <AlertTriangle size={18} />
          </div>
          <div>
            <span>Low Stock Items</span>
            <strong>{lowStockCount}</strong>
            <small>Below reorder level</small>
          </div>
        </div>

        <div className="vg-inventory-stat">
          <div className="vg-inventory-stat-icon out">
            <Package size={18} />
          </div>
          <div>
            <span>Out of Stock</span>
            <strong>{outOfStockCount}</strong>
            <small>Items unavailable</small>
          </div>
        </div>
      </div>

      <div className="vg-inventory-panel">
        <div className="vg-inventory-toolbar">
          <div className="vg-inventory-toolbar-top">
            <div>
              <h3>Inventory Items</h3>
              <span>{loading ? 'Loading...' : `${filteredItems.length} items found`}</span>
            </div>

            <div className="vg-inventory-tools">
              <div className="vg-inventory-search">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search items or SKU..."
                  value={searchTerm}
                  onChange={(event) => handleSearch(event.target.value)}
                />
              </div>

              <button
                className="vg-inventory-icon-button"
                title="Filter options"
              >
                <SlidersHorizontal size={16} />
              </button>
            </div>
          </div>

          <div className="vg-inventory-filters">
            <div className="vg-inventory-filter-group">
              <span>Category</span>
              {categories.map((category) => (
                <button
                  key={category}
                  className={activeCategory === category ? 'active' : ''}
                  onClick={() => handleCategory(category)}
                  disabled={category !== 'All'}
                  title={
                    category !== 'All'
                      ? 'Category information is not available from the backend yet'
                      : ''
                  }
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="vg-inventory-filter-group">
              <span>Stock</span>
              {statuses.map((status) => (
                <button
                  key={status}
                  className={activeStatus === status ? 'active' : ''}
                  onClick={() => handleStatus(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="vg-inventory-table-wrapper">
          <table className="vg-inventory-table">
            <thead>
              <tr>
                <th>ITEM</th>
                <th>CATEGORY</th>
                <th>AVAILABLE STOCK</th>
                <th>STOCK STATUS</th>
                <th>UNIT VALUE</th>
                <th>LOCATION</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="7" className="vg-inventory-empty">
                    Loading inventory...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan="7" className="vg-inventory-empty">
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && displayedItems.map((item) => {
                const status = getStockStatus(item);

                return (
                  <tr key={item.id}>
                    <td>
                      <div className="vg-inventory-item-cell">
                        <div className="vg-inventory-item-icon">
                          <Package size={17} />
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.sku}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="vg-inventory-category">—</span>
                    </td>

                    <td>
                      <div className="vg-stock-quantity">
                        <strong>{item.availableQuantity}</strong>
                        <span>units</span>
                      </div>
                      <span className="vg-reorder-level">
                        Reorder at {item.reorderLevel}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`vg-stock-status ${status
                          .toLowerCase()
                          .replaceAll(' ', '-')}`}
                      >
                        <span className="vg-stock-status-dot"></span>
                        {status}
                      </span>
                    </td>

                    <td>
                      <strong className="vg-inventory-value">—</strong>
                    </td>

                    <td>
                      <span className="vg-inventory-location">
                        {item.warehouseLocation || '—'}
                      </span>
                    </td>

                    <td>
                      <button
                        className="vg-inventory-menu"
                        title={`Actions for ${item.name}`}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {!loading && !error && displayedItems.length === 0 && (
                <tr>
                  <td colSpan="7" className="vg-inventory-empty">
                    No inventory items found. Try changing your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="vg-inventory-pagination">
          <span>
            Showing{' '}
            <strong>
              {filteredItems.length === 0 ? 0 : startIndex + 1}–
              {Math.min(startIndex + itemsPerPage, filteredItems.length)}
            </strong>{' '}
            of <strong>{filteredItems.length}</strong> items
          </span>

          <div className="vg-inventory-pagination-controls">
            <button
              disabled={currentPage <= 1 || loading || !!error}
              onClick={() => setCurrentPage((page) => page - 1)}
              title="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            <span>
              {currentPage} / {Math.max(totalPages, 1)}
            </span>

            <button
              disabled={currentPage >= totalPages || loading || !!error}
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

export default InventoryOverview;
