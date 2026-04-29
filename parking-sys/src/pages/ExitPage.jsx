import { useEffect, useState } from "react";
import {
  completeParkingSession,
  getActiveSessions,
  getParkingSessions,
} from "../lib/api";

function ExitPage() {
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [completedSession, setCompletedSession] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [exitFilters, setExitFilters] = useState({
    vehicle_size: "",
  });
  const [historyFilters, setHistoryFilters] = useState({
    status: "",
    vehicle_size: "",
    search: "",
    sort_direction: "desc",
  });

  useEffect(() => {
    loadSessions();
    loadHistory();
  }, []);

  async function loadSessions(nextFilters) {
    const filters = nextFilters ?? exitFilters;

    try {
      const response = await getActiveSessions({
        ...filters,
        sort_by: "entry_time",
        sort_direction: "asc",
        limit: 100,
      });
      setSessions(response.data);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function loadHistory(nextFilters) {
    const filters = nextFilters ?? historyFilters;

    try {
      const response = await getParkingSessions({
        ...filters,
        sort_by: "entry_time",
        limit: 50,
      });
      setHistory(response.data);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!selectedSessionId) {
      setError("Select an active session first.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await completeParkingSession(selectedSessionId);
      setCompletedSession(response.data);
      setSelectedSessionId("");
      setError("");
      await loadSessions();
      await loadHistory();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleExitFilterChange(name, value) {
    const nextFilters = {
      ...exitFilters,
      [name]: value,
    };

    setExitFilters(nextFilters);
    loadSessions(nextFilters);
  }

  function resetExitFilters() {
    const nextFilters = {
      vehicle_size: "",
    };

    setExitFilters(nextFilters);
    setSelectedSessionId("");
    loadSessions(nextFilters);
  }

  function handleHistoryFilterChange(name, value) {
    const nextFilters = {
      ...historyFilters,
      [name]: value,
    };

    setHistoryFilters(nextFilters);
  }

  function resetHistoryFilters() {
    const nextFilters = {
      status: "",
      vehicle_size: "",
      search: "",
      sort_direction: "desc",
    };

    setHistoryFilters(nextFilters);
    loadHistory(nextFilters);
  }

  function applyHistoryFilters(event) {
    event.preventDefault();
    loadHistory();
  }

  function handlePrintReceipt() {
    if (!completedSession) {
      return;
    }

    const printWindow = window.open("", "_blank", "width=420,height=720");

    if (!printWindow) {
      setError("Receipt window was blocked. Please allow popups and try again.");
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Parking Receipt</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
            h1 { margin: 0 0 8px; font-size: 22px; }
            p { margin: 4px 0; }
            .section { margin-top: 16px; padding-top: 12px; border-top: 1px dashed #777; }
            .row { display: flex; justify-content: space-between; gap: 12px; margin: 6px 0; }
            .label { color: #555; }
            .value { font-weight: 700; }
          </style>
        </head>
        <body>
          <h1>Parking Receipt</h1>
          <p>Printed: ${new Date().toLocaleString()}</p>
          <div class="section">
            <div class="row"><span class="label">Plate Number</span><span class="value">${completedSession.vehicle.plate_number}</span></div>
            <div class="row"><span class="label">Slot</span><span class="value">${completedSession.parking_slot.code}</span></div>
            <div class="row"><span class="label">Vehicle Size</span><span class="value">${completedSession.vehicle_size}</span></div>
            <div class="row"><span class="label">Entry Time</span><span class="value">${new Date(completedSession.entry_time).toLocaleString()}</span></div>
            <div class="row"><span class="label">Exit Time</span><span class="value">${new Date(completedSession.exit_time).toLocaleString()}</span></div>
          </div>
          <div class="section">
            <div class="row"><span class="label">Base Rate</span><span class="value">PHP ${completedSession.base_rate}</span></div>
            <div class="row"><span class="label">Extra Hours</span><span class="value">${completedSession.extra_hours}</span></div>
            <div class="row"><span class="label">Extra Fee</span><span class="value">PHP ${completedSession.extra_fee}</span></div>
            <div class="row"><span class="label">Total Fee</span><span class="value">PHP ${completedSession.total_fee}</span></div>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Cashier flow</p>
          <h2>Vehicle exit and pricing</h2>
        </div>
        <p className="muted">
          Checkout computes total price from the Laravel pricing service and
          frees the assigned slot immediately.
        </p>
      </div>

      {error ? <p className="alert alert-error">{error}</p> : null}

      <div className="panel-grid">
        <form className="card form-card" onSubmit={handleSubmit}>
          <div className="filter-bar filter-bar-tight">
            <label className="field inline-field">
              <span>Vehicle Size</span>
              <select
                value={exitFilters.vehicle_size}
                onChange={(event) =>
                  handleExitFilterChange("vehicle_size", event.target.value)
                }
              >
                <option value="">All</option>
                <option value="motorcycle">Motorcycle</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
                <option value="xl">XL</option>
              </select>
            </label>
          </div>

          <label className="field">
            <span>Active Session</span>
            <select
              value={selectedSessionId}
              onChange={(event) => setSelectedSessionId(event.target.value)}
            >
              <option value="">Select a parked vehicle</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.vehicle?.plate_number} - {session.parking_slot?.code}
                </option>
              ))}
            </select>
          </label>

          <div className="button-row">
            <button
              type="button"
              className="button secondary"
              onClick={resetExitFilters}
            >
              Clear Exit Filters
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => loadSessions()}
            >
              Refresh List
            </button>
            <button type="submit" className="button" disabled={isSubmitting}>
              {isSubmitting ? "Completing..." : "Complete Exit"}
            </button>
          </div>
        </form>

        <article className="card">
          <div className="section-header compact">
            <div>
              <p className="eyebrow">Queue</p>
              <h3>Currently parked</h3>
            </div>
          </div>

          <div className="stack">
            <p className="hero-number">{sessions.length}</p>
            <p className="muted">
              Active vehicles matching the current exit filters
            </p>
          </div>
        </article>
      </div>

      <article className="card">
        <div className="section-header compact">
          <div>
            <p className="eyebrow">Checkout result</p>
            <h3>Receipt summary</h3>
          </div>
          {completedSession ? (
            <button
              type="button"
              className="button secondary"
              onClick={handlePrintReceipt}
            >
              Print Receipt
            </button>
          ) : null}
        </div>

        {completedSession ? (
          <div className="receipt-grid">
            <div>
              <p className="receipt-label">Plate Number</p>
              <p>{completedSession.vehicle.plate_number}</p>
            </div>
            <div>
              <p className="receipt-label">Slot</p>
              <p>{completedSession.parking_slot.code}</p>
            </div>
            <div>
              <p className="receipt-label">Base Rate</p>
              <p>PHP {completedSession.base_rate}</p>
            </div>
            <div>
              <p className="receipt-label">Extra Hours</p>
              <p>{completedSession.extra_hours}</p>
            </div>
            <div>
              <p className="receipt-label">Extra Fee</p>
              <p>PHP {completedSession.extra_fee}</p>
            </div>
            <div>
              <p className="receipt-label">Total Fee</p>
              <p>PHP {completedSession.total_fee}</p>
            </div>
          </div>
        ) : (
          <p className="muted">No completed checkout yet in this browser session.</p>
        )}
      </article>

      <article className="card">
        <div className="section-header compact">
          <div>
            <p className="eyebrow">Audit trail</p>
            <h3>Vehicle entry and exit history</h3>
          </div>
        </div>

        <form className="filter-bar filter-bar-tight" onSubmit={applyHistoryFilters}>
          <label className="field inline-field">
            <span>Status</span>
            <select
              value={historyFilters.status}
              onChange={(event) =>
                handleHistoryFilterChange("status", event.target.value)
              }
            >
              <option value="">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </label>

          <label className="field inline-field">
            <span>Vehicle Size</span>
            <select
              value={historyFilters.vehicle_size}
              onChange={(event) =>
                handleHistoryFilterChange("vehicle_size", event.target.value)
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
              value={historyFilters.search}
              onChange={(event) =>
                handleHistoryFilterChange("search", event.target.value)
              }
              placeholder="Plate number or slot"
            />
          </label>

          <label className="field inline-field">
            <span>Order</span>
            <select
              value={historyFilters.sort_direction}
              onChange={(event) =>
                handleHistoryFilterChange("sort_direction", event.target.value)
              }
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </label>

          <div className="button-row">
            <button type="submit" className="button">
              Apply
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={resetHistoryFilters}
            >
              Clear
            </button>
          </div>
        </form>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Plate Number</th>
                <th>Vehicle Size</th>
                <th>Slot</th>
                <th>Status</th>
                <th>Entry Time</th>
                <th>Exit Time</th>
                <th>Base Rate</th>
                <th>Extra Hours</th>
                <th>Extra Fee</th>
                <th>Total Fee</th>
              </tr>
            </thead>
            <tbody>
              {history.length ? (
                history.map((session) => (
                  <tr key={session.id}>
                    <td>{session.vehicle?.plate_number}</td>
                    <td>{session.vehicle_size}</td>
                    <td>{session.parking_slot?.code}</td>
                    <td>{session.status}</td>
                    <td>{new Date(session.entry_time).toLocaleString()}</td>
                    <td>
                      {session.exit_time
                        ? new Date(session.exit_time).toLocaleString()
                        : "Still parked"}
                    </td>
                    <td>PHP {session.base_rate}</td>
                    <td>{session.extra_hours}</td>
                    <td>PHP {session.extra_fee}</td>
                    <td>PHP {session.total_fee}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10">No history records match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

export default ExitPage;
