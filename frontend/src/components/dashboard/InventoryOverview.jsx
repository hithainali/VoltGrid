
import { useState } from 'react';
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

import './InventoryOverview.css';

const INVENTORY_ITEMS = [
  {
    id: 1,
    sku: 'BAT-001',
    name: 'Lithium Battery Pack',
    category: 'Battery',
    quantity: 142,
    reorderLevel: 40,
    unit: 'units',
    value: 18500,
    location: 'Warehouse A',
  },
  {
    id: 2,
    sku: 'BRK-024',
    name: 'Brake Pad Assembly',
    category: 'Spare Parts',
    quantity: 8,
    reorderLevel: 20,
    unit: 'sets',
    value: 2400,
    location: 'Warehouse B',
  },
  {
    id: 3,
    sku: 'MTR-012',
    name: 'Electric Motor Controller',
    category: 'Electrical',
    quantity: 56,
    reorderLevel: 15,
    unit: 'units',
    value: 12800,
    location: 'Warehouse A',
  },
  {
    id: 4,
    sku: 'TYR-018',
    name: 'Commercial EV Tyre',
    category: 'Spare Parts',
    quantity: 0,
    reorderLevel: 12,
    unit: 'pieces',
    value: 3200,
    location: 'Warehouse C',
  },
  {
    id: 5,
    sku: 'CHG-006',
    name: 'Portable EV Charger',
    category: 'Electrical',
    quantity: 34,
    reorderLevel: 10,
    unit: 'units',
    value: 9500,
    location: 'Warehouse A',
  },
  {
    id: 6,
    sku: 'LGT-009',
    name: 'LED Headlight Assembly',
    category: 'Accessories',
    quantity: 18,
    reorderLevel: 25,
    unit: 'sets',
    value: 1800,
    location: 'Warehouse B',
  },
];

function getStockStatus(item) {
  if (item.quantity === 0) return 'Out of Stock';
  if (item.quantity <= item.reorderLevel) return 'Low Stock';
  return 'In Stock';
}

function InventoryOverview() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeStatus, setActiveStatus] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const categories = ['All', 'Battery', 'Spare Parts', 'Electrical', 'Accessories'];
  const statuses = ['All', 'In Stock', 'Low Stock', 'Out of Stock'];

  const filteredItems = INVENTORY_ITEMS.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      activeCategory === 'All' || item.category === activeCategory;

    const matchesStatus =
      activeStatus === 'All' || getStockStatus(item) === activeStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const itemsPerPage = 5;
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedItems = filteredItems.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  const totalUnits = INVENTORY_ITEMS.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const lowStockCount = INVENTORY_ITEMS.filter(
    (item) => getStockStatus(item) === 'Low Stock'
  ).length;

  const outOfStockCount = INVENTORY_ITEMS.filter(
    (item) => getStockStatus(item) === 'Out of Stock'
  ).length;

  const totalValue = INVENTORY_ITEMS.reduce(
    (total, item) => total + item.quantity * item.value,
    0
  );

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);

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
            <strong>{formatCurrency(totalValue)}</strong>
            <small>Estimated inventory value</small>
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
              <span>{filteredItems.length} items found</span>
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
              {displayedItems.map((item) => {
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
                      <span className="vg-inventory-category">
                        {item.category}
                      </span>
                    </td>

                    <td>
                      <div className="vg-stock-quantity">
                        <strong>{item.quantity}</strong>
                        <span>{item.unit}</span>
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
                      <strong className="vg-inventory-value">
                        {formatCurrency(item.value)}
                      </strong>
                    </td>

                    <td>
                      <span className="vg-inventory-location">
                        {item.location}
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

              {displayedItems.length === 0 && (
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
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              title="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            <span>
              {currentPage} / {Math.max(totalPages, 1)}
            </span>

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

export default InventoryOverview;
