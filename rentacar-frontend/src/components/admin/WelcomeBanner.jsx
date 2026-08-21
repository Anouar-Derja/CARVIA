import React from 'react';

export default function WelcomeBanner({ userName, totalBookings, totalVehicles, totalRev, pendingBookings, maintenanceVehicles }) {
  return (
    <div style={{ background: 'linear-gradient(135deg, #1c1917 0%, #0c0a09 100%)', border: '1px solid rgba(255,90,0,0.25)', borderRadius: '18px', padding: '28px 32px', marginBottom: '28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#ff5a00', textTransform: 'uppercase', letterSpacing: '1px' }}>Executive Portal</span>
        <h2 style={{ fontSize: '22px', fontWeight: '900', margin: '4px 0 12px 0', color: '#ffffff' }}>Welcome back, {userName}</h2>
        
        <div style={{ display: 'flex', gap: '18px', fontSize: '13px', color: '#a1a1aa', fontWeight: '600' }}>
          <span>• <strong style={{ color: '#fff' }}>{totalBookings}</strong> total bookings</span>
          <span>• <strong style={{ color: '#fff' }}>{totalVehicles}</strong> fleet vehicles</span>
          <span>• <strong style={{ color: '#ff5a00' }}>${totalRev.toLocaleString()}</strong> revenue</span>
        </div>
      </div>

      <div style={{ textAlign: 'right', background: 'rgba(255,90,0,0.08)', padding: '16px 24px', borderRadius: '16px', border: '1px solid rgba(255,90,0,0.2)' }}>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' }}>Database Pulse</span>
        <div style={{ fontSize: '13px', fontWeight: '700', color: '#22c55e', marginTop: '6px' }}>{pendingBookings} Pending Request(s)</div>
        <div style={{ fontSize: '12px', color: '#eab308', marginTop: '2px' }}>{maintenanceVehicles} In Maintenance</div>
      </div>
    </div>
  );
}