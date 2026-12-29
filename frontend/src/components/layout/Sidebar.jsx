
import {
  Boxes,
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  Truck,
  Wrench,
  X,
  Zap,
} from "lucide-react";

import "./Sidebar.css";

const NAVIGATION = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "fleet", label: "Fleet", icon: Truck },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "maintenance", label: "Maintenance", icon: Wrench },
];

function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  mobileOpen,
  onClose,
}) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="vg-sidebar-overlay"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}

      <aside
        className={[
          "vg-sidebar",
          collapsed
            ? "vg-sidebar--collapsed"
            : "vg-sidebar--expanded",
          mobileOpen ? "vg-sidebar--open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {/* Brand */}
        <div className="vg-sidebar-brand">
          <div className="vg-brand-mark">
            <Zap size={21} strokeWidth={2.3} />
          </div>

          <div className="vg-brand-copy">
            <strong>VoltGrid</strong>
            <span>OPERATIONS PLATFORM</span>
          </div>

          <button
            type="button"
            className="vg-sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="vg-sidebar-section-label">
          WORKSPACE
        </div>

        <nav
          className="vg-sidebar-nav"
          aria-label="Main navigation"
        >
          {NAVIGATION.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;

            return (
              <button
                key={id}
                type="button"
                className={`vg-nav-item ${
                  isActive ? "is-active" : ""
                }`}
                onClick={() => {
                  onNavigate(id);
                  onClose();
                }}
                title={collapsed ? label : undefined}
                aria-label={label}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon size={20} strokeWidth={1.9} />

                <span>{label}</span>

                {isActive && (
                  <span className="vg-nav-indicator" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="vg-sidebar-bottom">
          <div className="vg-system-status">
            <span className="vg-system-dot" />
            <span>All systems operational</span>
          </div>

          <div className="vg-sidebar-profile">
            <div className="vg-profile-avatar">
              VG
            </div>

            <div className="vg-profile-copy">
              <strong>VoltGrid Admin</strong>
              <span>Operations</span>
            </div>

            {!collapsed && (
              <ChevronDown
                size={16}
                className="vg-profile-chevron"
              />
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
