
import InventoryOverview from '../components/dashboard/InventoryOverview';

function InventoryPage() {
  return (
    <section className="vg-page">
      <div className="vg-page-heading">
        <div>
          <span className="vg-page-eyebrow">WORKSPACE</span>
          <h1>Inventory Management</h1>
          <p>Track stock levels, monitor availability and manage warehouse inventory.</p>
        </div>
      </div>

      <InventoryOverview />
    </section>
  );
}

export default InventoryPage;
