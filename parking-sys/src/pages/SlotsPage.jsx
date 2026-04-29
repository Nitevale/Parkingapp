import { useEffect, useState } from "react";
import { getSlots } from "../lib/api";

function SlotsPage() {
  const [slotType, setSlotType] = useState("");
  const [status, setStatus] = useState("");
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSlots();
  }, []);

  async function loadSlots(nextFilters) {
    const filters = nextFilters ?? { slot_type: slotType, status };

    try {
      const response = await getSlots(filters);
      setSlots(response.data);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function handleApplyFilters(event) {
    event.preventDefault();
    loadSlots({ slot_type: slotType, status });
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Operations board</p>
          <h2>Parking slots</h2>
        </div>
        <p className="muted">
          Filter slots by size and status to inspect live capacity.
        </p>
      </div>

      {error ? <p className="alert alert-error">{error}</p> : null}

      <form className="card filter-bar" onSubmit={handleApplyFilters}>
        <label className="field inline-field">
          <span>Slot Type</span>
          <select value={slotType} onChange={(event) => setSlotType(event.target.value)}>
            <option value="">All</option>
            <option value="motorcycle">Motorcycle</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="xl">XL</option>
          </select>
        </label>

        <label className="field inline-field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All</option>
            <option value="available">Available</option>
            <option value="occupied">Occupied</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </label>

        <button type="submit" className="button">
          Apply Filters
        </button>
      </form>

      <div className="slot-grid">
        {slots.map((slot) => (
          <article key={slot.id} className={`slot-card slot-${slot.status}`}>
            <p className="slot-code">{slot.code}</p>
            <p className="muted">Type: {slot.slot_type}</p>
            <p className="muted">Area: {slot.estimated_area_sqm} sqm</p>
            <span className={`status-pill status-${slot.status}`}>{slot.status}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default SlotsPage;
