const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");

// --- HELPER FUNCTION: Generate 30-min slots for a specific day ---
const generateTimeSlots = (dateString) => {
  const slots = [];
  // Set start time to 00:00:00 of the given date (UTC)
  const start = new Date(`${dateString}T00:00:00Z`);
  // Set end time to 23:30:00 (the last slot of the day)
  const end = new Date(`${dateString}T23:30:00Z`);

  let current = new Date(start);
  while (current <= end) {
    slots.push(new Date(current));
    // Add 30 minutes
    current.setUTCMinutes(current.getUTCMinutes() + 30);
  }
  return slots;
};

// --- GET /api/bookings/slots?date=YYYY-MM-DD ---
router.get("/slots", async (req, res) => {
  try {
    const { date } = req.query;
    if (!date)
      return res.status(400).json({ msg: "Date required (YYYY-MM-DD)" });

    // 1. Find all bookings for this day
    const dayStart = new Date(`${date}T00:00:00Z`);
    const dayEnd = new Date(`${date}T23:59:59Z`);

    const bookings = await Booking.find({
      startTime: { $lt: dayEnd },
      endTime: { $gt: dayStart },
    });

    // 2. Generate the empty 00:00 - 23:30 grid
    const rawSlots = generateTimeSlots(date);

    // 3. Merge: Mark slots as "BOOKED" if they overlap with a booking
    const schedule = rawSlots.map((slotTime) => {
      // Find a booking that covers this specific 30-min slot
      const activeBooking = bookings.find(
        (b) =>
          slotTime.getTime() >= b.startTime.getTime() &&
          slotTime.getTime() < b.endTime.getTime(),
      );

      return {
        time: slotTime.toISOString(),
        status: activeBooking ? "BOOKED" : "AVAILABLE",
        // If booked, send details (optional, good for UI debugging)
        details: activeBooking
          ? {
              supplier: activeBooking.supplier,
              vehicleRef: activeBooking.vehicleRef,
            }
          : null,
      };
    });

    res.json(schedule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- POST /api/bookings/book ---
router.post("/book", async (req, res) => {
  try {
    const { supplier, vehicleRef, startTime, endTime, isBlock } = req.body;

    const start = new Date(startTime);
    const end = new Date(endTime);

    // [Validation 1] Check start/end order
    if (end <= start) {
      return res
        .status(400)
        .json({ msg: "End time must be after start time." });
    }

    // [Validation 2] CONFLICT CHECK
    // Check if any existing booking overlaps with requested range
    const conflict = await Booking.findOne({
      $and: [
        { startTime: { $lt: end } }, // Existing starts before new ends
        { endTime: { $gt: start } }, // Existing ends after new starts
      ],
    });

    if (conflict) {
      return res.status(409).json({ msg: "Slot(s) already booked." });
    }

    // Create Booking
    const newBooking = new Booking({
      supplier,
      vehicleRef,
      startTime: start,
      endTime: end,
      isBlock,
    });

    await newBooking.save();
    res.json({ success: true, booking: newBooking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
