const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  supplier: {
    type: String,
    required: true,
  },
  vehicleRef: {
    type: String,
    required: true,
  },
  // We store dates in standard ISO format (UTC)
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  isBlock: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create an index to make searching by date faster
bookingSchema.index({ startTime: 1, endTime: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
