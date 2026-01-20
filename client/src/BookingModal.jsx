import { useState, useEffect } from 'react';
import axios from 'axios';

// Helper to format time nicely (09:00, 09:30)
const formatTime = (isoString) => {
  if (!isoString) return '';
  return new Date(isoString).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false, 
    timeZone: 'UTC' 
  });
};

export default function BookingModal({ isOpen, onClose, selectedSlot, allSlots, onSuccess }) {
  
  // 1. ALWAYS CALL HOOKS FIRST (Before any return statements)
  const [formData, setFormData] = useState({
    supplier: '',
    vehicleRef: '',
    isBlock: false,
    endTime: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 2. Reset form when the modal opens or slot changes
  useEffect(() => {
    if (isOpen && selectedSlot) {
      // Reset logic
      const startIndex = allSlots.findIndex(s => s.time === selectedSlot.time);
      const nextSlot = allSlots[startIndex + 1];
      
      setFormData({
        supplier: '',
        vehicleRef: '',
        isBlock: false,
        endTime: nextSlot ? nextSlot.time : ''
      });
      setError('');
    }
  }, [isOpen, selectedSlot, allSlots]);

  // 3. NOW check if open. If not, return null (Hooks have already run, so React is happy)
  if (!isOpen) return null;

  // --- LOGIC: Calculate Valid End Options ---
  const getEndOptions = () => {
    const options = [];
    const startIndex = allSlots.findIndex(s => s.time === selectedSlot.time);
    
    for (let i = startIndex + 1; i < allSlots.length; i++) {
      const slot = allSlots[i];
      if (slot.status === 'BOOKED') break;
      options.push(slot);
    }
    return options;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let finalEndTime = formData.endTime;
      
      if (!formData.isBlock) {
         const startIndex = allSlots.findIndex(s => s.time === selectedSlot.time);
         const nextSlot = allSlots[startIndex + 1];
         // Fallback if it's the very last slot of the day
         finalEndTime = nextSlot ? nextSlot.time : new Date(new Date(selectedSlot.time).getTime() + 30*60000).toISOString(); 
      }

      await axios.post('http://localhost:5000/api/bookings/book', {
        startTime: selectedSlot.time,
        endTime: finalEndTime, 
        supplier: formData.supplier,
        vehicleRef: formData.vehicleRef,
        isBlock: formData.isBlock
      });

      onSuccess(); 
      onClose();   
    } catch (err) {
      setError(err.response?.data?.msg || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h3>Book Slot: {formatTime(selectedSlot?.time)}</h3>
        
        {error && <div style={{color: 'red', marginBottom: 10}}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Supplier Name</label>
            <input 
              required
              type="text" 
              value={formData.supplier}
              onChange={e => setFormData({...formData, supplier: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>Vehicle Reference</label>
            <input 
              required
              type="text" 
              value={formData.vehicleRef}
              onChange={e => setFormData({...formData, vehicleRef: e.target.value})}
            />
          </div>

          <div className="form-group">
            <label>
              <input 
                type="checkbox" 
                checked={formData.isBlock}
                onChange={e => setFormData({...formData, isBlock: e.target.checked})}
              />
              &nbsp; Block Booking (Multiple Slots)
            </label>
          </div>

          {formData.isBlock && (
            <div className="form-group">
              <label>End Time (Exclusive)</label>
              <select 
                value={formData.endTime}
                onChange={e => setFormData({...formData, endTime: e.target.value})}
              >
                {getEndOptions().map(slot => (
                  <option key={slot.time} value={slot.time}>
                    {formatTime(slot.time)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div style={{display: 'flex', gap: '10px'}}>
            <button type="button" onClick={onClose} style={{flex:1}}>Cancel</button>
            <button 
              type="submit" 
              className="btn-primary" 
              disabled={loading}
              style={{flex:1}}
            >
              {loading ? 'Confirming...' : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}