import React from 'react';
import { Clock } from 'lucide-react';

export default function TimeSlotPicker({ selectedTime, onSelect }) {
  const generateTimeSlots = () => {
    const slots = [];
    const now = new Date();
    let start = new Date();
    start.setMinutes(Math.ceil(start.getMinutes() / 15) * 15 + 30); // Start 30m from now, rounded to 15m

    for (let i = 0; i < 8; i++) { // Generate 8 slots (2 hours)
      const slotTime = new Date(start.getTime() + i * 15 * 60000);
      slots.push(slotTime);
    }
    return slots;
  };

  const slots = generateTimeSlots();

  return (
    <div style={{ marginBottom: '1.5rem' }}>
      <label className="label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Clock size={16} /> Select Pickup Time
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
        {slots.map((slot, idx) => {
          const isSelected = selectedTime && slot.getTime() === selectedTime.getTime();
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(slot)}
              style={{
                padding: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: '6px',
                border: '1px solid',
                borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-light)',
                background: isSelected ? 'var(--accent-primary)' : '#fff',
                color: isSelected ? '#fff' : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {slot.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </button>
          );
        })}
      </div>
    </div>
  );
}
