
import MaintenanceOverview from '../components/dashboard/MaintenanceOverview';
import UpcomingMaintenance from '../components/dashboard/UpcomingMaintenance';

function MaintenancePage() {
  return (
    <section className="vg-page">
      <div className="vg-page-heading">
        <div>
          <span className="vg-page-eyebrow">WORKSPACE</span>
          <h1>Maintenance Management</h1>
          <p>Schedule, monitor and manage vehicle maintenance operations.</p>
        </div>
      </div>

      <MaintenanceOverview />
      <UpcomingMaintenance />
    </section>
  );
}

export default MaintenancePage;
