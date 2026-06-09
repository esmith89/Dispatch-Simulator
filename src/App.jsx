import { useState } from "react";

export default function App() {
  // ---- Settings State ----
  const [selectedSlic, setSelectedSlic] = useState("INTER/4780");
  const [fspRoutes, setFspRoutes] = useState(12);
  const [ssdRoutes, setSsdRoutes] = useState(6);
  const [gigRoutes, setGigRoutes] = useState(8);
  const [totalStops, setTotalStops] = useState("");
  const [strategy, setStrategy] = useState("balanced");

  // ---- Plan Output State ----
  const [plan, setPlan] = useState(null);

  // ---- Generate Plan Logic ----
  const generatePlan = () => {
    let fsp = fspRoutes;
    let ssd = ssdRoutes;
    let gig = gigRoutes;

    let total = fsp + ssd + gig;

    // Strategy adjustments
    if (strategy === "minimize") {
      const reduction = Math.round(total * 0.15);
      total = total - reduction;
      const ratio = total / (fsp + ssd + gig);
      fsp = Math.round(fsp * ratio);
      ssd = Math.round(ssd * ratio);
      gig = total - fsp - ssd;
    } else if (strategy === "maximize") {
      const increase = Math.round(total * 0.1);
      gig = gig + increase;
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

        {/* ---- Settings Panel ---- */}
        <div className="panel">
          <div className="panel-title">Plan Settings</div>

          {/* Settings Grid */}
          <div className="settings-grid">
            <div className="form-group">
              <label>FSP Routes</label>
              <input
                type="number"
                min="0"
                value={fspRoutes}
                onChange={(e) => setFspRoutes(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label>SSD Routes</label>
              <input
                type="number"
                min="0"
                value={ssdRoutes}
                onChange={(e) => setSsdRoutes(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label>Gig Routes</label>
              <input
                type="number"
                min="0"
                value={gigRoutes}
                onChange={(e) => setGigRoutes(Number(e.target.value))}
              />
            </div>

            <div className="form-group">
              <label>Total Stops</label>
              <input
                type="text"
                value={totalStops}
                onChange={(e) => setTotalStops(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Plan Strategy</label>
              <select
                value={strategy}
                onChange={(e) => setStrategy(e.target.value)}
              >
                <option value="balanced">Balanced</option>
                <option value="minimize">Minimize Routes</option>
                <option value="maximize">Maximize Coverage</option>
              </select>
            </div>
          </div>

          <button className="btn-generate" onClick={generatePlan}>
            Generate Plan
          </button>
        </div>

        {/* ---- Plan Output Panel ---- */}
        {plan ? (
          <div className="panel">
            <div className="panel-title">Plan Output</div>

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
        ) : (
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