import React from 'react';
import { Plus, Calendar, Wrench } from 'lucide-react';

export default function QuickActions({ onAddVehicleClick, onViewBookingsClick, onAddMaintenanceClick }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div style={{ fontSize: '12px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Quick Actions</div>
      <div className="admin-quick-actions-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <button className="quick-act-btn" onClick={onAddVehicleClick} style={btnStyle}><Plus size={18} /> Add Vehicle</button>
        <button className="quick-act-btn" onClick={onViewBookingsClick} style={btnStyle}><Calendar size={18} /> View Bookings</button>
        <button className="quick-act-btn" onClick={onAddMaintenanceClick} style={btnStyle}><Wrench size={18} /> Add Maintenance</button>
      </div>
    </div>
  );
}

const btnStyle = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
  background: '#18181c', border: '1px solid rgba(255, 255, 255, 0.1)', color: '#ffffff',
  padding: '16px 20px', borderRadius: '14px', fontWeight: '700', fontSize: '13px', cursor: 'pointer'
};