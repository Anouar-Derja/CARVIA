import React, { useState, useEffect } from 'react';
import * as signalR from '@microsoft/signalr'; // 👈 SignalR Client Import
import SyncBookingsButton from './SyncBookingsButton';
import { 
  LayoutDashboard, Car, Calendar, Users, Wrench, Star, Bell, Activity, Home 
} from 'lucide-react';

import WelcomeBanner from './WelcomeBanner';
import OverviewTab from './OverviewTab';
import FleetTab from './FleetTab';
import BookingsTab from './BookingsTab';
import CustomersTab from './CustomersTab';
import MaintenanceTab from './MaintenanceTab';
import ReviewsTab from './ReviewsTab';
import { updateBookingStatus } from "../../services/bookingService";

export default function AdminDashboard({ 
  userName = "Admin", 
  stats = {}, 
  carsList = [], 
  bookingsList = [], 
  onAddCar, 
  onToggleAvailability, 
  onDeleteCar, 
  onUpdateBookingStatus,
  onGoHome 
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showNotifications, setShowNotifications] = useState(false);

  // SQL Server States
  const [bookings, setBookings] = useState(bookingsList);
  const [globalMaintenance, setGlobalMaintenance] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [customerList, setCustomerList] = useState([]);

  const API_BASE = "http://localhost:65034/api";
  const token = localStorage.getItem('accessToken');

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  });

  // Sync state if parent prop updates
  useEffect(() => {
    if (bookingsList && bookingsList.length > 0) {
      setBookings(bookingsList);
    }
  }, [bookingsList]);

  // Initial Data Fetching
  useEffect(() => {
    fetchBookings();
    fetchMaintenanceLogs();
    fetchGlobalReviews();
    fetchCustomerList();
  }, []);

  // 🔴 REAL-TIME SIGNALR NOTIFICATION HUB CONNECTION
  useEffect(() => {
    if (!token) return;

    // Connects to http://localhost:65034/hubs/notification
    const hubUrl = API_BASE.replace('/api', '') + '/hubs/notification';

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log('🟢 SignalR connected to NotificationHub'))
      .catch((err) => console.error('🔴 SignalR Connection Error:', err));

    // Listen for events emitted by CreateBooking in ASP.NET Core
    connection.on('ReceiveBookingNotification', (notification) => {
      console.log('⚡ Live booking notification received:', notification);
      
      // Live reload bookings list from SQL Server (updates badge & tables automatically)
      fetchBookings();
    });

    return () => {
      connection.stop();
    };
  }, [token]);

  const fetchBookings = async () => {
    try {
      const res = await fetch(`${API_BASE}/bookings`, { headers: getAuthHeaders() });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      } else {
        console.error("Failed to fetch bookings:", res.status);
      }
    } catch (err) {
      console.warn("Could not load bookings:", err);
    }
  };

  const fetchMaintenanceLogs = async () => {
    try {
      const res = await fetch(`${API_BASE}/maintenance`, { headers: getAuthHeaders() });
      if (res.ok) setGlobalMaintenance(await res.json());
    } catch (err) {
      console.warn("Could not load maintenance logs:", err);
    }
  };

  const fetchGlobalReviews = async () => {
    try {
      const res = await fetch(`${API_BASE}/reviews`, { headers: getAuthHeaders() });
      if (res.ok) setAllReviews(await res.json());
    } catch (err) {
      console.warn("Could not load reviews:", err);
    }
  };

  const fetchCustomerList = async () => {
    try {
      const res = await fetch(`${API_BASE}/customers`, { headers: getAuthHeaders() });
      if (res.ok) setCustomerList(await res.json());
    } catch (err) {
      console.warn("Could not load customer records:", err);
    }
  };

  const handleEditBooking = async (booking) => {
    try {
      console.log("Booking:", booking);
      const bookingId = booking.Id ?? booking.id;

      const response = await fetch(
        `${API_BASE}/bookings/${bookingId}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify(booking),
        }
      );

      if (!response.ok) {
        console.error(await response.text());
        return false;
      }

      fetchBookings(); // Refresh bookings state after successful edit
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleSyncComplete = (result) => {
    // Refresh background state dependencies after sync execution
    fetchBookings();
    fetchMaintenanceLogs();
    fetchGlobalReviews();
    fetchCustomerList();
  };
const handleUpdateBookingStatus = async (bookingId, status) => {
  try {
    await updateBookingStatus(bookingId, status);
    return true;
  } catch (error) {
    console.error("Update booking status error:", error);
    return false;
  }
};
  // Safely check status regardless of casing/type coming from ASP.NET
  const pendingBookings = (bookings || []).filter(
    (b) => String(b.status || b.Status).toLowerCase() === 'pending'
  ).length;

  return (
    <div className="admin-dashboard-shell" style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#09090b', color: '#ffffff', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* 🟢 SIDEBAR */}
      <aside className="admin-sidebar" style={{ width: '260px', backgroundColor: '#0e0e11', borderRight: '1px solid rgba(255,255,255,0.06)', padding: '28px 16px', display: 'flex', flexDirection: 'column', gap: '28px', flexShrink: 0 }}>
        <div>
          <div style={{ fontSize: '20px', fontWeight: '900', letterSpacing: '-0.5px', color: '#fff' }}>CARVIA</div>
          <span style={{ fontSize: '11px', color: '#ff5a00', fontWeight: '800', letterSpacing: '0.5px' }}>Executive Portal</span>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {[
            { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'fleet', label: 'Vehicles', icon: Car },
            { id: 'bookings', label: 'Bookings', icon: Calendar, badge: pendingBookings },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'maintenance', label: 'Maintenance', icon: Wrench },
            { id: 'reviews', label: 'Reviews', icon: Star },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)} 
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 16px', borderRadius: '12px',
                  color: isActive ? '#ff5a00' : '#a1a1aa',
                  background: isActive ? '#18181b' : 'transparent',
                  fontWeight: '600', fontSize: '13.5px', cursor: 'pointer', border: 'none', width: '100%'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Icon size={18} /> {tab.label}
                </div>
                
                {/* SIDEBAR BADGE FOR PENDING BOOKINGS */}
                {tab.id === 'bookings' && pendingBookings > 0 ? (
                  <span style={{
                    background: '#ff5a00',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: '900',
                    padding: '2px 7px',
                    borderRadius: '10px'
                  }}>
                    {pendingBookings}
                  </span>
                ) : (
                  <span style={{ fontSize: '11px', fontWeight: '900', color: isActive ? '#ff5a00' : '#52525b' }}>
                    {isActive ? '◉' : '○'}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* SYSTEM STATUS */}
        <div style={{ marginTop: 'auto', background: '#121215', padding: '16px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={14} color="#ff5a00" /> SYSTEM
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '12px', fontWeight: '600' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#71717a' }}>SQL Server</span>
              <span style={{ color: '#22c55e' }}>🟢 Connected</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#71717a' }}>REST API</span>
              <span style={{ color: '#22c55e' }}>🟢 Online</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#71717a' }}>SignalR</span>
              <span style={{ color: '#22c55e' }}>🟢 Live</span>
            </div>
          </div>
        </div>
      </aside>

      {/* 🟢 MAIN WORKSPACE */}
      <main className="admin-dashboard-main" style={{ flex: 1, padding: '36px 40px', overflowY: 'auto' }}>
        
        {/* TOP BAR */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: '900', margin: 0, letterSpacing: '-0.5px' }}>Executive Console</h1>
            <p style={{ margin: '4px 0 0 0', color: '#71717a', fontSize: '13px' }}>Monitoring Carvia Drive operational pipeline.</p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={onGoHome} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: '#18181c', border: '1px solid rgba(255,255,255,0.1)', color: '#a1a1aa', padding: '10px 16px', borderRadius: '12px', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}>
              <Home size={18} />
              <span>Back to Store</span>
            </button>

            <div style={{ position: 'relative' }}>
              <button onClick={() => setShowNotifications(!showNotifications)} style={{ background: '#18181c', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '12px', cursor: 'pointer', position: 'relative' }}>
                <Bell size={20} />
                {pendingBookings > 0 && (
                  <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#ff5a00', color: '#fff', fontSize: '10px', fontWeight: '900', width: '18px', height: '18px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #09090b' }}>
                    {pendingBookings}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div style={{ position: 'absolute', top: '50px', right: 0, width: '280px', background: '#121215', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '16px', boxShadow: '0 20px 50px rgba(0,0,0,0.85)', zIndex: 100 }}>
                  <div style={{ fontWeight: '800', fontSize: '12px', marginBottom: '12px', color: '#ff5a00', textTransform: 'uppercase' }}>System Alert Feed</div>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px', color: '#d4d4d8' }}>
                    <li>• {pendingBookings} booking(s) pending review</li>
                    <li>• {customerList.length} customer account(s) registered</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ⚡ FLEET SYNCHRONIZATION GLASS CARD */}
        <SyncBookingsButton onSyncSuccess={handleSyncComplete} />

        {/* TAB RENDERING */}
        {activeTab === 'overview' && (
          <OverviewTab 
            userName={userName} 
            stats={stats} 
            carsList={carsList} 
            bookingsList={bookings}  
            globalMaintenance={globalMaintenance} 
            allReviews={allReviews} 
            customerList={customerList}
            setActiveTab={setActiveTab} 
            onAddCar={onAddCar}
          />
        )}
        {activeTab === 'fleet' && (
          <FleetTab 
            carsList={carsList} 
            onAddCar={onAddCar} 
            onToggleAvailability={onToggleAvailability} 
            onDeleteCar={onDeleteCar} 
          />
        )}
        {activeTab === 'bookings' && (
         <BookingsTab 
    bookingsList={bookings}
    onUpdateBookingStatus={handleUpdateBookingStatus}
    onEdit={handleEditBooking}
  />
        )}
        {activeTab === 'customers' && (
          <CustomersTab 
            customerList={customerList} 
            setCustomerList={setCustomerList} 
            apiBase={API_BASE} 
            token={token} 
          />
        )}
        {activeTab === 'maintenance' && (
          <MaintenanceTab 
            carsList={carsList} 
            globalMaintenance={globalMaintenance} 
            fetchMaintenanceLogs={fetchMaintenanceLogs} 
            apiBase={API_BASE} 
            token={token} 
          />
        )}
        {activeTab === 'reviews' && (
          <ReviewsTab 
            allReviews={allReviews} 
          />
        )}

      </main>
    </div>
  );
}