import React from 'react';
import WelcomeBanner from './WelcomeBanner';
import QuickActions from './QuickActions';

export default function OverviewTab({ 
  userName = 'Admin', 
  stats = {}, 
  carsList = [], 
  bookingsList = [], 
  customerList = [], 
  setActiveTab 
}) {
  const pendingBookings = bookingsList.filter(b => b.status === 0 || b.status === 'Pending').length;
  const approvedBookings = bookingsList.filter(b => b.status === 1 || b.status === 'Approved').length;
  const cancelledBookings = bookingsList.filter(b => b.status === 2 || b.status === 'Cancelled').length;
  const completedBookings = bookingsList.filter(b => b.status === 3 || b.status === 'Completed').length;

  const totalVehicles = carsList.length || stats.totalVehiclesCount || 0;
  const rentedVehicles = carsList.filter(c => c.status === 1 || c.isRented).length;
  const maintenanceVehicles = carsList.filter(c => c.status === 2 || c.isMaintenance).length;
  const availableVehicles = Math.max(0, totalVehicles - rentedVehicles - maintenanceVehicles);

  const totalRev = stats.totalRevenue ?? bookingsList.reduce((acc, b) => acc + (b.totalPrice || 0), 0);
  const totalBookings = bookingsList.length || stats.totalBookingsCount || 0;

  return (
    <>
      <WelcomeBanner 
        userName={userName} 
        totalBookings={totalBookings} 
        totalVehicles={totalVehicles} 
        totalRev={totalRev} 
        pendingBookings={pendingBookings} 
        maintenanceVehicles={maintenanceVehicles} 
      />

      {/* KPI CARDS */}
      <div className="admin-overview-kpi-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '28px' }}>
        <div style={kpiCardStyle}>
          <span style={kpiTitleStyle}>Revenue</span>
          <div style={kpiValStyle}>${totalRev.toLocaleString()}</div>
          <div style={{ fontSize: '12px', color: '#22c55e', fontWeight: '700', marginTop: '6px' }}>Database Total</div>
        </div>

        <div style={kpiCardStyle}>
          <span style={kpiTitleStyle}>Bookings</span>
          <div style={kpiValStyle}>{totalBookings} Total</div>
          <div style={{ fontSize: '11px', color: '#a1a1aa', fontWeight: '600', marginTop: '6px' }}>
            <span style={{ color: '#eab308' }}>{pendingBookings} Pending</span> • <span style={{ color: '#22c55e' }}>{approvedBookings + completedBookings} Active</span>
          </div>
        </div>

        <div style={kpiCardStyle}>
          <span style={kpiTitleStyle}>Fleet</span>
          <div style={kpiValStyle}>{totalVehicles} Vehicles</div>
          <div style={{ fontSize: '11px', color: '#a1a1aa', fontWeight: '600', marginTop: '6px' }}>
            <span style={{ color: '#22c55e' }}>{availableVehicles} Avail</span> • <span style={{ color: '#ff5a00' }}>{rentedVehicles} Rented</span> • <span style={{ color: '#eab308' }}>{maintenanceVehicles} Maint</span>
          </div>
        </div>

        <div style={kpiCardStyle}>
          <span style={kpiTitleStyle}>Customers</span>
          <div style={kpiValStyle}>{customerList.length} Registered</div>
          <div style={{ fontSize: '12px', color: '#ff5a00', fontWeight: '800', marginTop: '6px' }}>SQL User Accounts</div>
        </div>
      </div>

      <QuickActions 
        onAddVehicleClick={() => setActiveTab('fleet')}
        onViewBookingsClick={() => setActiveTab('bookings')}
        onAddMaintenanceClick={() => setActiveTab('maintenance')}
      />

      {/* BOOKING STATUS PROGRESS BARS */}
      <div style={{ background: '#121215', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px', marginBottom: '28px' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '15px', fontWeight: '800', textTransform: 'uppercase' }}>Booking Status Breakdown</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700' }}>
              <span style={{ color: '#eab308' }}>Pending</span> <span>{pendingBookings}</span>
            </div>
            <div className="progress-bar-bg" style={progressBgStyle}><div style={{ width: `${totalBookings ? (pendingBookings / totalBookings) * 100 : 0}%`, height: '100%', background: '#eab308' }} /></div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700' }}>
              <span style={{ color: '#22c55e' }}>Approved / Completed</span> <span>{approvedBookings + completedBookings}</span>
            </div>
            <div className="progress-bar-bg" style={progressBgStyle}><div style={{ width: `${totalBookings ? ((approvedBookings + completedBookings) / totalBookings) * 100 : 0}%`, height: '100%', background: '#22c55e' }} /></div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '700' }}>
              <span style={{ color: '#ef4444' }}>Cancelled</span> <span>{cancelledBookings}</span>
            </div>
            <div className="progress-bar-bg" style={progressBgStyle}><div style={{ width: `${totalBookings ? (cancelledBookings / totalBookings) * 100 : 0}%`, height: '100%', background: '#ef4444' }} /></div>
          </div>
        </div>
      </div>
    </>
  );
}

const kpiCardStyle = { background: '#121215', border: '1px solid rgba(255, 255, 255, 0.07)', borderRadius: '18px', padding: '24px' };
const kpiTitleStyle = { fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' };
const kpiValStyle = { fontSize: '28px', fontWeight: '900', color: '#ffffff', marginTop: '6px' };
const progressBgStyle = { height: '10px', width: '100%', background: '#1a1a1e', borderRadius: '100px', overflow: 'hidden', marginTop: '6px' };