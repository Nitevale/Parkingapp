import { useEffect, useState } from "react";
import StatCard from "../components/StatCard";
import { getDashboard } from "../lib/api";

function currency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(value);
}

function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");
  const [activityFilters, setActivityFilters] = useState({
    vehicleSize: "",
    search: "",
    sortDirection: "asc",
  });

  useEffect(() => {
    let intervalId;

    async function loadDashboard() {
      try {
        const response = await getDashboard();
        setDashboard(response);
        setError("");
      } catch (requestError) {
        setError(requestError.message);
      }
    }

    loadDashboard();
    intervalId = window.setInterval(loadDashboard, 10000);

    return () => window.clearInterval(intervalId);
  }, []);

  const filteredSessions = (dashboard?.active_sessions ?? [])
    .filter((session) => {
      if (
        activityFilters.vehicleSize &&
        session.vehicle_size !== activityFilters.vehicleSize
      ) {
        return false;
      }

      if (activityFilters.search) {
        const search = activityFilters.search.toLowerCase();
        const haystacks = [
          session.vehicle?.plate_number ?? "",
          session.parking_slot?.code ?? "",
        ];

        return haystacks.some((value) => value.toLowerCase().includes(search));
      }

      return true;
    })
    .sort((left, right) => {
      const leftTime = new Date(left.entry_time).getTime();
      const rightTime = new Date(right.entry_time).getTime();

      return activityFilters.sortDirection === "asc"
        ? leftTime - rightTime
        : rightTime - leftTime;
    });

  function updateActivityFilter(name, value) {
    setActivityFilters((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function resetActivityFilters() {
    setActivityFilters({
      vehicleSize: "",
      search: "",
      sortDirection: "asc",
    });
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Live snapshot</p>
        </div>
        <p className="muted">
          Auto-refreshes every 10 seconds to keep slot availability current.
        </p>
      </div>

      {error ? <p className="alert alert-error">{error}</p> : null}

      <div className="stats-grid">
        <StatCard
          label="Available Slots"
          value={dashboard?.summary.available_slots ?? "--"}
          helper="Total free spaces across all vehicle sizes"
        />
        <StatCard
          label="Occupied Slots"
          value={dashboard?.summary.occupied_slots ?? "--"}
          helper="Current slots in use by active vehicles"
        />

        <article className="card stat-card grouped-stat-card">
          <p className="card-label">Revenue</p>
          <div className="grouped-stat-row">
            <div>
              <p className="receipt-label">Today</p>
              <h3 className="grouped-stat-value">
                {dashboard ? currency(dashboard.summary.today_revenue) : "--"}
              </h3>
            </div>
            <div>
              <p className="receipt-label">Overall</p>
              <h3 className="grouped-stat-value">
                {dashboard ? currency(dashboard.summary.overall_revenue) : "--"}
              </h3>
            </div>
          </div>
        </article>

        <article className="card stat-card grouped-stat-card">
          <p className="card-label">Vehicle Movement</p>
          <div className="grouped-stat-row">
            <div>
              <p className="receipt-label">Total Entries</p>
              <h3 className="grouped-stat-value">
                {dashboard?.summary.total_vehicle_entries ?? "--"}
              </h3>
            </div>
            <div>
              <p className="receipt-label">Total Exits</p>
              <h3 className="grouped-stat-value">
                {dashboard?.summary.total_vehicle_exits ?? "--"}
              </h3>
            </div>
          </div>
        </article>
      </div>

      <div className="panel-grid">
        <article className="card">
          <div className="section-header compact">
            <div>
              <p className="eyebrow">Capacity by size</p>
              <h3>Slot summary</h3>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Vehicle Size</th>
                  <th>Total</th>
                  <th>Available</th>
                  <th>Occupied</th>
                </tr>
              </thead>
              <tbody>
                {dashboard
                  ? Object.values(dashboard.slot_summary).map((item) => (
                      <tr key={item.label}>
                        <td>{item.label}</td>
                        <td>{item.total}</td>
                        <td>{item.available}</td>
                        <td>{item.occupied}</td>
                      </tr>
                    ))
                  : null}
              </tbody>
            </table>
          </div>
        </article>

        <article className="card">
          <div className="section-header compact">
            <div>
              <p className="eyebrow">Operational notes</p>
              <h3>Parking profile</h3>
            </div>
          </div>

          <div className="stack">
            <p className="muted">
              Total parking area: {dashboard?.meta.parking_area_sqm ?? 950} sqm
            </p>
            <p className="muted">
              Cashier area: {dashboard?.meta.cashier_area_sqm ?? 6} sqm
            </p>
            <div className="rate-list">
              {dashboard?.meta.vehicle_sizes?.map((item) => (
                <div key={item.value} className="rate-chip">
                  <span>{item.label}</span>
                  <strong>{currency(item.base_rate)}</strong>
                </div>
              ))}
            </div>
            <p className="muted">
              Base rate covers the first 3 hours. Every succeeding hour is
              charged at PHP 20.
            </p>
          </div>
        </article>
      </div>

      <article className="card">
        <div className="section-header compact">
          <div>
            <p className="eyebrow">Current activity</p>
            <h3>Active vehicles</h3>
          </div>
        </div>

        <div className="filter-bar filter-bar-tight">
          <label className="field inline-field">
            <span>Vehicle Size</span>
            <select
              value={activityFilters.vehicleSize}
              onChange={(event) =>
                updateActivityFilter("vehicleSize", event.target.value)
              }
            >
              <option value="">All</option>
              <option value="motorcycle">Motorcycle</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
              <option value="xl">XL</option>
            </select>
          </label>

          <label className="field inline-field">
            <span>Search</span>
            <input
              value={activityFilters.search}
              onChange={(event) =>
                updateActivityFilter("search", event.target.value)
              }
              placeholder="Plate number or slot"
            />
          </label>

          <label className="field inline-field">
            <span>Entry Order</span>
            <select
              value={activityFilters.sortDirection}
              onChange={(event) =>
                updateActivityFilter("sortDirection", event.target.value)
              }
            >
              <option value="asc">Oldest First</option>
              <option value="desc">Newest First</option>
            </select>
          </label>

          <button
            type="button"
            className="button secondary"
            onClick={resetActivityFilters}
          >
            Clear Filters
          </button>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Plate Number</th>
                <th>Vehicle Size</th>
                <th>Assigned Slot</th>
                <th>Entry Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.length ? (
                filteredSessions.map((session) => (
                  <tr key={session.id}>
                    <td>{session.vehicle?.plate_number}</td>
                    <td>{session.vehicle_size}</td>
                    <td>{session.parking_slot?.code}</td>
                    <td>{new Date(session.entry_time).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No active vehicles match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

export default DashboardPage;
