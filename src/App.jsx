import { useState, useRef, useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export default function App() {
  // ---- Settings State ----
  const [selectedSlic, setSelectedSlic] = useState("INTER/4780");
  const [fspRoutes, setFspRoutes] = useState(12);
  const [ssdRoutes, setSsdRoutes] = useState(6);
  const [gigRoutes, setGigRoutes] = useState(8);
  const [totalStops, setTotalStops] = useState("");
  const [strategy, setStrategy] = useState("balanced");

  // ---- SSD Checkboxes ----
  const [ssdCommercial, setSsdCommercial] = useState(false);
  const [ssdNextDayAir, setSsdNextDayAir] = useState(false);
  const [ssdPickups, setSsdPickups] = useState(false);

  // ---- Gig Checkboxes ----
  const [gigCommercial, setGigCommercial] = useState(false);
  const [gigNextDayAir, setGigNextDayAir] = useState(false);
  const [gigPickups, setGigPickups] = useState(false);

  // ---- Plan Output State ----
  const [plan, setPlan] = useState(null);
  const [settingsCollapsed, setSettingsCollapsed] = useState(false);

  // ---- Map ----
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (plan && mapRef.current && !mapInstanceRef.current) {
      const map = L.map(mapRef.current).setView([39.4667, -87.4139], 12);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      mapInstanceRef.current = map;

      // Small delay to let the container render fully
      setTimeout(() => {
        map.invalidateSize();
      }, 300);
    }

    if (plan && mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current.invalidateSize();
      }, 400);
    }
  }, [plan]);

  // ---- Generate Plan Logic ----
  const generatePlan = () => {
    let fsp = fspRoutes;
    let ssd = ssdRoutes;
    let gig = gigRoutes;

    let total = fsp + ssd + gig;

    // Strategy adjustments
    if (strategy === "fsp-focused") {
      const increase = Math.round(fsp * 0.2);
      fsp = fsp + increase;
      total = fsp + ssd + gig;
    } else if (strategy === "non-fsp-focused") {
      const increase = Math.round((ssd + gig) * 0.15);
      ssd = ssd + Math.round(increase / 2);
      gig = gig + Math.round(increase / 2);
      total = fsp + ssd + gig;
    }

    const stops = parseFloat(totalStops) || 0;
    const avgStops = total > 0 ? Math.round(stops / total) : 0;

    const routes = [
      {
        type: "FSP",
        count: fsp,
        stops: fsp > 0 ? Math.round((stops * (fsp / total)) / fsp) : 0,
        pct: total > 0 ? Math.round((fsp / total) * 100) : 0,
      },
      {
        type: "SSD",
        count: ssd,
        stops: ssd > 0 ? Math.round((stops * (ssd / total)) / ssd) : 0,
        pct: total > 0 ? Math.round((ssd / total) * 100) : 0,
      },
      {
        type: "Gig",
        count: gig,
        stops: gig > 0 ? Math.round((stops * (gig / total)) / gig) : 0,
        pct: total > 0 ? Math.round((gig / total) * 100) : 0,
      },
    ];

    setPlan({
      totalRoutes: total,
      avgStops,
      building: selectedSlic,
      strategy,
      routes,
    });

    setSettingsCollapsed(true);
  };

  const toggleSettings = () => {
    setSettingsCollapsed(!settingsCollapsed);
  };

  const badgeClass = (type) => {
    if (type === "FSP") return "type-badge type-fsp";
    if (type === "SSD") return "type-badge type-ssd";
    return "type-badge type-gig";
  };

  return (
    <div className="app-layout">
      {/* ===== Sidebar ===== */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>Dispatch Simulator</h1>
          <p>Contingency Planning Tool</p>
        </div>

        <div className="sidebar-slic">
          <label>Building / SLIC</label>
          <select
            value={selectedSlic}
            onChange={(e) => setSelectedSlic(e.target.value)}
          >
            <option value="INTER/4780">INTER/4780</option>
            <option value="GASTA/3045">GASTA/3045</option>
            <option value="MDHUN/2110">MDHUN/2110</option>
            <option value="MDHUN/2124">MDHUN/2124</option>
            <option value="CABLT/9222">CABLT/9222</option>
          </select>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-item active">⚙️  Plan Builder</div>
          <div className="sidebar-nav-item">📁  Saved Plans</div>
        </nav>
        <div className="sidebar-footer">v0.1.0 · Dispatch Simulator</div>
      </aside>

      {/* ===== Main Content ===== */}
      <main className="main-content">
        <div className="page-header">
          <p>Configure route settings and generate a delivery plan for the day.</p>
        </div>

        {/* ---- Settings Panel (collapsible) ---- */}
        <div className={`panel settings-panel ${settingsCollapsed ? "collapsed" : ""}`}>
          <div className="panel-title panel-title-toggle" onClick={plan ? toggleSettings : undefined}>
            Plan Settings
            {plan && (
              <span className="collapse-icon">{settingsCollapsed ? "▼" : "▲"}</span>
            )}
          </div>

          <div className="collapsible-content">
            {/* Total Stops at top */}
            <div className="form-group form-group-full">
              <label>Total Stops</label>
              <input
                type="text"
                value={totalStops}
                onChange={(e) => setTotalStops(e.target.value)}
              />
            </div>

            {/* Route Types Row */}
            <div className="route-types-row">
              <div className="route-type-card">
                <div className="route-type-header type-fsp-header">FSP Routes</div>
                <div className="route-type-body">
                  <input
                    type="number"
                    min="0"
                    value={fspRoutes}
                    onChange={(e) => setFspRoutes(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="route-type-card">
                <div className="route-type-header type-ssd-header">SSD Routes</div>
                <div className="route-type-body">
                  <input
                    type="number"
                    min="0"
                    value={ssdRoutes}
                    onChange={(e) => setSsdRoutes(Number(e.target.value))}
                  />
                  <div className="options-box">
                    <label className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={ssdCommercial}
                        onChange={(e) => setSsdCommercial(e.target.checked)}
                      />
                      Include Commercial
                    </label>
                    <label className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={ssdNextDayAir}
                        onChange={(e) => setSsdNextDayAir(e.target.checked)}
                      />
                      Include Next Day Air
                    </label>
                    <label className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={ssdPickups}
                        onChange={(e) => setSsdPickups(e.target.checked)}
                      />
                      Include Pickups
                    </label>
                  </div>
                </div>
              </div>

              <div className="route-type-card">
                <div className="route-type-header type-gig-header">Gig Routes</div>
                <div className="route-type-body">
                  <input
                    type="number"
                    min="0"
                    value={gigRoutes}
                    onChange={(e) => setGigRoutes(Number(e.target.value))}
                  />
                  <div className="options-box">
                    <label className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={gigCommercial}
                        onChange={(e) => setGigCommercial(e.target.checked)}
                      />
                      Include Commercial
                    </label>
                    <label className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={gigNextDayAir}
                        onChange={(e) => setGigNextDayAir(e.target.checked)}
                      />
                      Include Next Day Air
                    </label>
                    <label className="checkbox-option">
                      <input
                        type="checkbox"
                        checked={gigPickups}
                        onChange={(e) => setGigPickups(e.target.checked)}
                      />
                      Include Pickups
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Plan Strategy at bottom */}
            <div className="form-group form-group-full">
              <label>Plan Strategy</label>
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
              >
                <option value="balanced">Balanced</option>
                <option value="fsp-focused">FSP Focused</option>
                <option value="non-fsp-focused">Non-FSP Focused</option>
              </select>
            </div>

            <button className="btn-generate" onClick={generatePlan}>
              Generate Plan
            </button>
          </div>
        </div>

        {/* ---- Plan Output + Map ---- */}
        {plan && (
          <div className="plan-output-area">
            {/* Summary Cards */}
            <div className="summary-cards">
              <div className="summary-card highlight">
                <div className="card-value">{plan.totalRoutes}</div>
                <div className="card-label">Total Routes</div>
              </div>
              <div className="summary-card">
                <div className="card-value">{plan.avgStops}</div>
                <div className="card-label">Avg Stops / Route</div>
              </div>
              <div className="summary-card">
                <div className="card-value">{plan.building}</div>
                <div className="card-label">Building / SLIC</div>
              </div>
            </div>

            {/* Route Breakdown Table */}
            <div className="route-table-wrapper">
              <table className="route-table">
                <thead>
                  <tr>
                    <th>Route Type</th>
                    <th>Count</th>
                    <th>Est. Stops / Route</th>
                    <th>% of Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {plan.routes.map((r) => (
                    <tr key={r.type}>
                      <td>
                        <span className={badgeClass(r.type)}>{r.type}</span>
                      </td>
                      <td>{r.count}</td>
                      <td>{r.stops}</td>
                      <td>{r.pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Interactive Map */}
            <div className="map-container" ref={mapRef}></div>
          </div>
        )}

        {/* ---- Empty State ---- */}
        {!plan && (
          <div className="panel">
            <div className="empty-state">
              <h3>No Plan Generated Yet</h3>
              <p>Configure your settings above and click Generate Plan.</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}