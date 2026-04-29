import { useEffect, useState } from "react";
import {
  createParkingSession,
  getDashboard,
  getRecommendation,
  getSlots,
} from "../lib/api";

const STORAGE_KEY = "parking-sys.latest-assignment";

function EntryPage() {
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [form, setForm] = useState({
    plate_number: "",
    vehicle_type: "",
    parking_slot_id: "",
  });
  const [derivedSize, setDerivedSize] = useState("");
  const [suggestedSlot, setSuggestedSlot] = useState(null);
  const [createdSession, setCreatedSession] = useState(() => {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);

    return rawValue ? JSON.parse(rawValue) : null;
  });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  useEffect(() => {
    async function loadVehicleTypes() {
      try {
        const response = await getDashboard();
        const types = response.meta.vehicle_types ?? [];
        setVehicleTypes(types);

        if (types.length > 0) {
          const defaultType = types[0];
          setForm((current) => ({
            ...current,
            vehicle_type: current.vehicle_type || defaultType.value,
          }));
        }
      } catch (requestError) {
        setError(requestError.message);
      }
    }

    loadVehicleTypes();
  }, []);

  useEffect(() => {
    if (!form.vehicle_type || vehicleTypes.length === 0) {
      setDerivedSize("");
      setSuggestedSlot(null);
      setForm((current) => ({
        ...current,
        parking_slot_id: "",
      }));
      return;
    }

    const selectedType = vehicleTypes.find(
      (vehicleType) => vehicleType.value === form.vehicle_type
    );

    if (!selectedType) {
      return;
    }

    setDerivedSize(selectedType.vehicle_size_label);

    async function loadSuggestedSlot() {
      try {
        const response = await getRecommendation(selectedType.vehicle_size);
        setSuggestedSlot(response.data);
        setForm((current) => ({
          ...current,
          parking_slot_id: String(response.data.id),
        }));
        setError("");
      } catch (requestError) {
        setSuggestedSlot(null);
        setForm((current) => ({
          ...current,
          parking_slot_id: "",
        }));
        setError(requestError.message);
      }
    }

    loadSuggestedSlot();
  }, [form.vehicle_type, vehicleTypes]);

  useEffect(() => {
    if (createdSession) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(createdSession));
      return;
    }

    window.localStorage.removeItem(STORAGE_KEY);
  }, [createdSession]);

  async function handlePreviewAvailableSlots() {
    if (!form.vehicle_type) {
      return;
    }

    const selectedType = vehicleTypes.find(
      (vehicleType) => vehicleType.value === form.vehicle_type
    );

    if (!selectedType) {
      return;
    }

    setIsLoadingSlots(true);

    try {
      const response = await getSlots({
        slot_type: selectedType.vehicle_size,
        status: "available",
      });
      setAvailableSlots(response.data);
      setIsModalOpen(true);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoadingSlots(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await createParkingSession({
        plate_number: form.plate_number,
        vehicle_type: form.vehicle_type,
        parking_slot_id: form.parking_slot_id
          ? Number(form.parking_slot_id)
          : undefined,
      });

      setCreatedSession(response.data);
      setSuggestedSlot(response.data.parking_slot);
      setError("");
      setForm((current) => ({
        plate_number: "",
        vehicle_type: current.vehicle_type,
        parking_slot_id: current.parking_slot_id,
      }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleSelectSlot(slot) {
    setSuggestedSlot(slot);
    setForm((current) => ({
      ...current,
      parking_slot_id: String(slot.id),
    }));
    setIsModalOpen(false);
  }

  return (
    <section className="page-section">
      <div className="section-header">
        <div>
          <p className="eyebrow">Attendant flow</p>
          <h2>Vehicle entry</h2>
        </div>
        <p className="muted">
          Vehicle type now determines the parking size automatically, while the
          operator can still replace the suggested slot before assignment.
        </p>
      </div>

      {error ? <p className="alert alert-error">{error}</p> : null}

      <div className="panel-grid">
        <form className="card form-card" onSubmit={handleSubmit}>
          <label className="field">
            <span>Plate Number</span>
            <input
              name="plate_number"
              value={form.plate_number}
              onChange={handleChange}
              placeholder="ABC-1234"
              maxLength="20"
              required
            />
          </label>

          <label className="field">
            <span>Vehicle Type</span>
            <select
              name="vehicle_type"
              value={form.vehicle_type}
              onChange={handleChange}
            >
              {vehicleTypes.map((vehicleType) => (
                <option key={vehicleType.value} value={vehicleType.value}>
                  {vehicleType.label}
                </option>
              ))}
            </select>
          </label>

          <div className="stack compact-stack">
            <p className="receipt-label">Automatically determined size</p>
            <p>{derivedSize || "Waiting for vehicle type"}</p>
          </div>

          <div className="button-row">
            <button
              type="button"
              className="button secondary"
              onClick={handlePreviewAvailableSlots}
              disabled={isLoadingSlots || !form.vehicle_type}
            >
              {isLoadingSlots ? "Loading Slots..." : "Preview Available Slots"}
            </button>
            <button
              type="submit"
              className="button"
              disabled={isSubmitting || !form.parking_slot_id}
            >
              {isSubmitting ? "Assigning..." : "Assign Slot"}
            </button>
          </div>
        </form>

        <article className="card">
          <div className="section-header compact">
            <div>
              <p className="eyebrow">Recommendation</p>
              <h3>Suggested space</h3>
            </div>
          </div>

          {suggestedSlot ? (
            <div className="stack">
              <p className="hero-number">{suggestedSlot.code}</p>
              <p className="muted">Slot type: {suggestedSlot.slot_type}</p>
              <p className="muted">
                Estimated area: {suggestedSlot.estimated_area_sqm} sqm
              </p>
            </div>
          ) : (
            <p className="muted">No slot is available for the selected vehicle type.</p>
          )}
        </article>
      </div>

      <article className="card">
        <div className="section-header compact">
          <div>
            <p className="eyebrow">Latest assignment</p>
            <h3>Entry result</h3>
          </div>
        </div>

        {createdSession ? (
          <div className="receipt-grid">
            <div>
              <p className="receipt-label">Plate Number</p>
              <p>{createdSession.vehicle.plate_number}</p>
            </div>
            <div>
              <p className="receipt-label">Vehicle Type</p>
              <p>{createdSession.vehicle.vehicle_type}</p>
            </div>
            <div>
              <p className="receipt-label">Vehicle Size</p>
              <p>{createdSession.vehicle_size}</p>
            </div>
            <div>
              <p className="receipt-label">Assigned Slot</p>
              <p>{createdSession.parking_slot.code}</p>
            </div>
            <div>
              <p className="receipt-label">Base Rate</p>
              <p>PHP {createdSession.base_rate}</p>
            </div>
          </div>
        ) : (
          <p className="muted">No vehicle has been assigned during this session yet.</p>
        )}
      </article>

      {isModalOpen ? (
        <div className="modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="section-header compact">
              <div>
                <p className="eyebrow">Available options</p>
                <h3>Select a replacement slot</h3>
              </div>
              <button
                type="button"
                className="button secondary"
                onClick={() => setIsModalOpen(false)}
              >
                Close
              </button>
            </div>

            <div className="slot-grid modal-slot-grid">
              {availableSlots.map((slot) => (
                <button
                  key={slot.id}
                  type="button"
                  className={`slot-card slot-button ${
                    Number(form.parking_slot_id) === slot.id ? "slot-selected" : ""
                  }`}
                  onClick={() => handleSelectSlot(slot)}
                >
                  <p className="slot-code">{slot.code}</p>
                  <p className="muted">Type: {slot.slot_type}</p>
                  <p className="muted">Area: {slot.estimated_area_sqm} sqm</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default EntryPage;
