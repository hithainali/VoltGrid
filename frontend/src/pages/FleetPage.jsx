
import FleetOverview from '../components/dashboard/FleetOverview';

function FleetPage() {
  return (
    <section className="vg-page">
      <div className="vg-page-heading">
        <div>
          <span className="vg-page-eyebrow">WORKSPACE</span>
          <h1>Fleet Management</h1>
          <p>Monitor and manage your electric vehicle fleet.</p>
        </div>
      </div>

      <FleetOverview />
    </section>
  );
}

export default FleetPage;
