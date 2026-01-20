import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";
import BookingModal from "./BookingModal";

function App() {
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const fetchSlots = useCallback(async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/bookings/slots?date=${date}`,
      );
      setSlots(res.data);
    } catch (err) {
      console.error("Failed to fetch slots", err);
    }
  }, [date]);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  // Helper to calculate End Time for the label (00:00 - 00:30)
  const getSlotLabel = (isoTime) => {
    if (!isoTime) return "";
    const start = new Date(isoTime);
    const end = new Date(start.getTime() + 30 * 60000); // Add 30 mins

    const format = (d) =>
      d.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      });

    return `${format(start)} – ${format(end)}`;
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Gate Schedule</h1>
        <label>Select Date: </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{
            padding: "8px",
            borderRadius: "4px",
            border: "1px solid #ccc",
          }}
        />
      </div>

      <div className="time-slot-list">
        {slots.map((slot) => (
          <div
            key={slot.time}
            className={`time-slot-row status-${slot.status}`}
          >
            {/* Left: Time Label */}
            <div className="slot-time">{getSlotLabel(slot.time)}</div>

            {/* Right: Status Bar (Clickable) */}
            <div
              className="slot-status"
              onClick={() =>
                slot.status === "AVAILABLE" && setSelectedSlot(slot)
              }
            >
              {slot.status === "AVAILABLE"
                ? "Available"
                : `Booked by ${slot.details?.supplier || "Unknown"}`}
            </div>
          </div>
        ))}
      </div>

      <BookingModal
        isOpen={!!selectedSlot}
        onClose={() => setSelectedSlot(null)}
        selectedSlot={selectedSlot}
        allSlots={slots}
        onSuccess={fetchSlots}
      />
    </div>
  );
}

export default App;
