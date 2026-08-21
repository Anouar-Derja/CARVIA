import { useState, useEffect, useRef } from 'react';
import { renderToString } from 'react-dom/server';
import { 
  CalendarDays, 
  CarFront, 
  User, 
  Clock3, 
  MapPin, 
  DollarSign 
} from 'lucide-react';
import Swal from 'sweetalert2';

import LoginView from './views/LoginView'; 
import SearchBar from './components/SearchBar'; 
import CarList from './components/CarList'; 
import ReservePage from './components/ReservePage';

// Separated premium custom components
import PrestigeHeader from './components/PrestigeHeader';
import PrestigeHero from './components/PrestigeHero';
import VehiclesSearchSection from './components/VehiclesSearchSection';
import MyBookings from './components/MyBookings';

import AdminDashboard from './components/admin/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';

import PremiumReviews from './components/PremiumReviews';
import PrestigeFooter from './components/PrestigeFooter';
import AccountProfile from './components/AccountProfile';
import NotificationListener, { showCustomerNotification } from './components/NotificationListener';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [role, setRole] = useState('Customer');
  const [userName, setUserName] = useState('Valued Client');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Selected car state for reservation checkout flow
  const [selectedCar, setSelectedCar] = useState(null);

  // Tracks if initial bookings API sync completed to prevent modal race condition
  const [bookingsLoaded, setBookingsLoaded] = useState(false);

  // Track active sub-section for Admin Dashboard (e.g., 'overview' | 'bookings' | 'vehicles')
  const [adminDashboardSection, setAdminDashboardSection] = useState('overview');

  // SQL Server Dynamic States
  const [cars, setCars] = useState([]);
  const [displayedCars, setDisplayedCars] = useState([]); 
  const [bookingsList, setBookingsList] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalBookingsCount: 0,
    totalVehiclesCount: 0,
    vehicleUtilizationRate: 0,
    mostPopularCar: 'No bookings yet',
    activeBookings: 0,
    totalSpent: 0,
    loyaltyPoints: 0
  });

  // Track whether initial welcome alert was shown for this session
  const hasAlertedRef = useRef(false);

  // Active Tabs: 'home' | 'vehicles' | 'bookings' | 'dashboard' | 'profile'
  const [activeTab, setActiveTab] = useState('home');

  const API_BASE = "http://localhost:65034/api";
  const HUB_URL = "http://localhost:65034/hubs/notifications";

  const getAuthHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const fetchUserBookings = async () => {
    try {
      const bookingsEndpoint = role === 'Admin' ? `${API_BASE}/bookings` : `${API_BASE}/bookings/my-bookings`;
      const bookingsRes = await fetch(bookingsEndpoint, { headers: getAuthHeaders() });
      if (bookingsRes.ok) {
        const fetchedBookings = await bookingsRes.json();
        setBookingsList(fetchedBookings);
      }
    } catch (err) {
      console.error("Failed to fetch updated bookings:", err);
    }
  };

  // 1. Check initial token on page load and decode user identity claims
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userRole = payload["role"] || payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
        const name = payload["unique_name"] || payload["sub"] || "Client";
        
        setRole(userRole === 'Admin' ? 'Admin' : 'Customer');
        setUserName(name);
        setIsAuthenticated(true);
      } catch (e) {
        console.error("Token context decode failure:", e);
        handleSignOut();
      }
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  // 2. Synchronize dynamic fleet records from SQL Server on login & tab change
 useEffect(() => {
  const syncDatabaseRows = async () => {
    setLoading(true);
    setError(null);
    setBookingsLoaded(false);

    try {
      // PUBLIC: guests can see available vehicles
      const carsRes = await fetch(`${API_BASE}/vehicles/available`);

      if (carsRes.ok) {
        const carsData = await carsRes.json();
        setCars(carsData);
        setDisplayedCars(carsData);
      }

      // PRIVATE: only authenticated users
      if (isAuthenticated) {
        if (role === 'Admin') {
          const adminStatsRes = await fetch(
            `${API_BASE}/admin/dashboard`,
            { headers: getAuthHeaders() }
          );

          if (adminStatsRes.ok) {
            setStats(await adminStatsRes.json());
          }
        } else {
          const customerStatsRes = await fetch(
            `${API_BASE}/dashboard/stats`,
            { headers: getAuthHeaders() }
          );

          if (customerStatsRes.ok) {
            setStats(await customerStatsRes.json());
          }
        }

        await fetchUserBookings();
      }
    } catch (err) {
      console.error("SQL Synchronization failure:", err);
      setError("Server offline.");
    } finally {
      setLoading(false);
      setBookingsLoaded(true);
    }
  };

  syncDatabaseRows();
}, [isAuthenticated, role, activeTab]);

 

  // 3. Trigger Home Page SweetAlert2 Summary Modal (Admin / Customer)
  useEffect(() => {
    if (
      !isAuthenticated ||
      loading ||
      !bookingsLoaded ||
      hasAlertedRef.current ||
      activeTab !== 'home'
    ) return;

    if (role === 'Admin') {
      const pendingBookings = bookingsList.filter(b => {
        const s = b.status ?? b.Status;
        return s === 'Pending' || s === 0 || s === '0';
      });

      const pendingCount = pendingBookings.length;
      const latestBooking = pendingBookings[0] || null;

      const approvedCount = bookingsList.filter(b => {
        const s = b.status ?? b.Status;
        return s === 'Approved' || s === 1 || s === '1';
      }).length;

      const completedCount = bookingsList.filter(b => {
        const s = b.status ?? b.Status;
        return s === 'Completed' || s === 2 || s === '2';
      }).length;

      const getCustomerFullName = (b) => {
        if (!b) return 'Guest Customer';
        if (b.customer) {
          return `${b.customer.firstName || b.customer.FirstName || ''} ${b.customer.lastName || b.customer.LastName || ''}`.trim();
        }
        if (b.Customer) {
          return `${b.Customer.firstName || b.Customer.FirstName || ''} ${b.Customer.lastName || b.Customer.LastName || ''}`.trim();
        }
        return b.customerName || b.userName || `Customer #${b.customerId || b.CustomerId || ''}`;
      };

      const getVehicleName = (b) => {
        if (!b) return 'Luxury Vehicle';
        if (b.vehicle) {
          return `${b.vehicle.make || b.vehicle.Make || ''} ${b.vehicle.model || b.vehicle.Model || ''}`.trim();
        }
        if (b.Vehicle) {
          return `${b.Vehicle.make || b.Vehicle.Make || ''} ${b.Vehicle.model || b.Vehicle.Model || ''}`.trim();
        }
        return b.carName || b.vehicleName || 'Luxury Vehicle';
      };

      const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      };

      const iconHeader = renderToString(<CalendarDays size={20} color="#ff5a00" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />);
      const iconCar = renderToString(<CarFront size={16} color="#ff5a00" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />);
      const iconUser = renderToString(<User size={16} color="#a1a1aa" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />);
      const iconClock = renderToString(<Clock3 size={16} color="#ff5a00" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />);
      const iconLocation = renderToString(<MapPin size={16} color="#3b82f6" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />);
      const iconDollar = renderToString(<DollarSign size={16} color="#22c55e" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />);

      const customerName = latestBooking ? getCustomerFullName(latestBooking) : '';
      const vehicleName = latestBooking ? getVehicleName(latestBooking) : '';
      const rawBookingId = latestBooking ? (latestBooking.id ?? latestBooking.Id) : '';
    const bookingId = latestBooking
  ? (latestBooking.id ?? latestBooking.Id)
  : '';
      const pickupLocation = latestBooking ? (latestBooking.pickupLocation || latestBooking.PickupLocation || 'Main Office') : '';
      const totalCost = latestBooking ? (latestBooking.totalCost || latestBooking.TotalCost) : null;

      const modalHtml = pendingCount > 0 
        ? `
          <div style="text-align: left; font-family: inherit; margin-top: 6px;">
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; margin-bottom: 14px; background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3);">
              <span style="height: 6px; width: 6px; border-radius: 50%; background-color: #3b82f6; display: inline-block;"></span>
              Pending Approval
            </div>

            <div style="font-size: 1.1rem; font-weight: 700; color: #ffffff; margin-bottom: 16px;">
              ${pendingCount} ${pendingCount === 1 ? 'Reservation Awaiting Approval' : 'Reservations Awaiting Approval'}
            </div>

            ${latestBooking ? `
              <div style="position: relative; background: #1c1c21; border-radius: 10px; padding: 14px 16px; margin-bottom: 18px; border: 1px solid #2a2a32;">
                <div style="position: absolute; top: 12px; right: 14px; font-size: 0.75rem; color: #71717a; font-weight: 600;">
                  Booking #${bookingId}
                </div>

                <div style="font-size: 0.75rem; color: #a1a1aa; text-transform: uppercase; letter-spacing: 0.5px; font-weight: 600; margin-bottom: 10px;">
                  Latest Request
                </div>

                <div style="font-size: 1rem; font-weight: 700; color: #ffffff; margin-bottom: 8px; display: flex; align-items: center;">
                  ${iconCar} ${vehicleName}
                </div>

                <div style="font-size: 0.875rem; color: #d4d4d8; margin-bottom: 6px; display: flex; align-items: center;">
                  ${iconUser} ${customerName}
                </div>

                <div style="font-size: 0.85rem; color: #ff5a00; font-weight: 600; margin-bottom: 6px; display: flex; align-items: center;">
                  ${iconClock} ${formatDate(latestBooking.startDate || latestBooking.StartDate)} → ${formatDate(latestBooking.endDate || latestBooking.EndDate)}
                </div>

                <div style="display: flex; gap: 16px; margin-top: 8px; font-size: 0.825rem; color: #a1a1aa;">
                  <div style="display: flex; align-items: center;">
                    ${iconLocation} Pickup: <span style="color: #ffffff; margin-left: 4px; font-weight: 500;">${pickupLocation}</span>
                  </div>
                  ${totalCost !== null ? `
                    <div style="display: flex; align-items: center;">
                      ${iconDollar} Total: <span style="color: #22c55e; margin-left: 2px; font-weight: 700;">$${totalCost}</span>
                    </div>
                  ` : ''}
                </div>
              </div>
            ` : ''}

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: #0a0a0c; padding: 12px; border-radius: 8px; text-align: center; border: 1px solid #1c1c21;">
              <div style="display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <div style="color: #ff5a00; font-weight: 800; font-size: 1.25rem;">${pendingCount}</div>
                <div style="color: #a1a1aa; font-size: 0.75rem; font-weight: 500; margin-top: 2px;">Pending</div>
              </div>
              <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px solid #2a2a32;">
                <div style="color: #22c55e; font-weight: 800; font-size: 1.25rem;">${approvedCount}</div>
                <div style="color: #a1a1aa; font-size: 0.75rem; font-weight: 500; margin-top: 2px;">Approved</div>
              </div>
              <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; border-left: 1px solid #2a2a32;">
                <div style="color: #3b82f6; font-weight: 800; font-size: 1.25rem;">${completedCount}</div>
                <div style="color: #a1a1aa; font-size: 0.75rem; font-weight: 500; margin-top: 2px;">Completed</div>
              </div>
            </div>
          </div>
        `
        : `
          <div style="text-align: center; padding: 12px 0;">
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; background: rgba(34, 197, 94, 0.15); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.3); margin-bottom: 12px;">
              <span style="height: 6px; width: 6px; border-radius: 50%; background-color: #22c55e; display: inline-block;"></span>
              All Caught Up
            </div>
            <p style="color: #e4e4e7; font-size: 0.95rem; margin-top: 6px;">All reservations have been reviewed.<br/><span style="color: #71717a; font-size: 0.85rem;">Your booking queue is empty.</span></p>
          </div>
        `;

      Swal.fire({
        title: `${iconHeader} Reservation Center`,
        html: modalHtml,
        showConfirmButton: true,
        confirmButtonText: pendingCount > 0 ? 'Review Requests' : 'Dismiss',
        confirmButtonColor: '#ff5a00',
        background: '#141417',
        color: '#ffffff',
        customClass: {
          popup: 'swal-executive-glow',
          title: 'text-left font-bold text-lg pt-2 flex items-center',
          icon: 'hidden'
        }
      }).then((result) => {
        if (result.isConfirmed && pendingCount > 0) {
          setAdminDashboardSection('bookings');
          setActiveTab('dashboard');
        }
      });

      hasAlertedRef.current = true;
    } else {
      const newestFirstBookings = [...bookingsList].sort((a, b) => {
        const idA = Number(a.id ?? a.Id ?? a.bookingId ?? a.BookingId ?? 0);
        const idB = Number(b.id ?? b.Id ?? b.bookingId ?? b.BookingId ?? 0);
        return idB - idA;
      });

      const latestBooking = newestFirstBookings.find(b => {
        const s = b.status ?? b.Status;
        return s === 'Pending' || s === 'Approved' || s === '0' || s === '1' || s === 0 || s === 1;
      }) || newestFirstBookings[0];

      if (latestBooking) {
        showCustomerNotification(latestBooking, (tab) => handleTabChange(tab));
      }

      hasAlertedRef.current = true;
    }
  }, [isAuthenticated, loading, bookingsLoaded, role, bookingsList, activeTab, userName]);

const handleTabChange = (tab) => {
  setSelectedCar(null);

  const protectedTabs = ['bookings', 'dashboard', 'profile'];

  if (protectedTabs.includes(tab) && !isAuthenticated) {
    setActiveTab('login');
    return;
  }

  setActiveTab(tab);
};
  const handleLoginSuccess = () => {
    hasAlertedRef.current = false;
    setBookingsLoaded(false);
    setSelectedCar(null);
    const token = localStorage.getItem('accessToken');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userRole = payload["role"] || payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
        const name = payload["unique_name"] || payload["sub"] || "Client";
        
        setRole(userRole === 'Admin' ? 'Admin' : 'Customer');
        setUserName(name);
      } catch (e) {
        console.error("Token parse error on login:", e);
      }
    }
    setIsAuthenticated(true);
    setActiveTab('home');
  };

  const handleSignOut = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    hasAlertedRef.current = false;
    setBookingsLoaded(false);
    setSelectedCar(null);
    setIsAuthenticated(false);
    setRole('Customer');
    setActiveTab('home');
  };

  const scrollToFleetSection = () => {
    document.getElementById('fleet-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleAddCar = async (carForm, onSuccessCallback) => {
    try {
      const res = await fetch(`${API_BASE}/vehicles`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(carForm)
      });
      if (res.ok) {
        const newCar = await res.json();
        setCars(prev => [...prev, newCar]);
        setDisplayedCars(prev => [...prev, newCar]);
        if (onSuccessCallback) onSuccessCallback();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAvailability = async (car) => {
    const updatedCar = { ...car, status: car.status === 0 ? 2 : 0 };
    try {
      const res = await fetch(`${API_BASE}/vehicles/${car.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updatedCar)
      });
      if (res.ok) {
        setCars(prev => prev.map(c => c.id === car.id ? updatedCar : c));
        setDisplayedCars(prev => prev.map(c => c.id === car.id ? updatedCar : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCar = async (carId) => {
    try {
      const res = await fetch(`${API_BASE}/vehicles/${carId}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (res.ok) {
        setCars(prev => prev.filter(c => c.id !== carId));
        setDisplayedCars(prev => prev.filter(c => c.id !== carId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        setBookingsList(prev =>
          prev.map(b => {
            const currentId = b.id ?? b.Id;
            if (currentId === bookingId) {
              return { ...b, status: newStatus, Status: newStatus };
            }
            return b;
          })
        );
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to update status in API:", err);
      return false;
    }
  };
  // Smooth scroll to ReservePage container when a car is selected
useEffect(() => {
  if (selectedCar) {
    const fleetElem = document.getElementById('fleet-section');
    if (fleetElem) {
      fleetElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}, [selectedCar]);

  const isDashboardView = activeTab === 'dashboard' && role === 'Admin';
const isLoginView = activeTab === 'login';

  return (
    <div style={{ 
      background: '#000000',
      width: '100%', 
      minHeight: '100vh', 
      color: '#ffffff', 
      overflowX: 'hidden', 
      fontFamily: '"Plus Jakarta Sans", "Manrope", sans-serif'
    }}>
      
      {/* Real-time Listener for incoming notifications */}
      <NotificationListener 
        isAuthenticated={isAuthenticated} 
        HUB_URL={HUB_URL} 
        onBookingUpdated={() => {
          fetchUserBookings(); 
        }}
        onNavigate={(tab) => handleTabChange(tab)}
      />

      {/* NAVIGATION HEADER */}
      {!isDashboardView &&  !isLoginView && (
        <PrestigeHeader 
          onSignOut={handleSignOut}  
    activeTab={activeTab} 
    setActiveTab={handleTabChange}  
    userName={userName}
    isAuthenticated={isAuthenticated}
    role={role}
        />
      )}

      {loading && activeTab === 'dashboard' ? (
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff5a00', fontWeight: 'bold' }}>
          Loading...
        </div>
      ) : (
        <>
          {/* ROUTE 1: HOME PAGE */}
          {activeTab === 'home' && (
            <>
              <PrestigeHero 
                onViewFleetClick={scrollToFleetSection} 
                setActiveTab={handleTabChange} 
                isAuthenticated={isAuthenticated}
              />
              
              {/* SEARCH BAR — HIDES WHEN A CAR IS SELECTED FOR RESERVATION */}
              {!selectedCar && (
                <div style={{
                  maxWidth: '1200px',
                  margin: '0 auto',
                  padding: '0 60px',
                  boxSizing: 'border-box',
                  position: 'relative',
                  zIndex: 40,
                  marginTop: '-32px'
                }}>
                  <SearchBar onSearch={(searchData) => {
                    if (searchData.filteredCars) {
                      setDisplayedCars(searchData.filteredCars); 
                    }
                  }} />
                </div>
              )}

              <main id="fleet-section" style={{ paddingBottom: '140px', width: '100%', position: 'relative', zIndex: 20, paddingTop: selectedCar ? '20px' : '60px' }}>
                {selectedCar ? ( 
  <ReservePage 
    car={selectedCar} 
    onBack={() => setSelectedCar(null)} 
    onConfirm={() => { 
      setSelectedCar(null); 
      fetchUserBookings(); 
    }} 
  /> 
) : ( 
  <CarList 
    cars={displayedCars} 
    loading={loading} 
    error={error} 
    onSelectCar={(car) => { 
      if (!isAuthenticated) { 
        setActiveTab('login'); 
        return; 
      }

      setSelectedCar(car); 
    }} 
  /> 
)}
              </main>
              
              {!selectedCar && <PremiumReviews />}
            </>
          )}

          {/* ROUTE 2: UPGRADED VEHICLES SHOWROOM */}
          {activeTab === 'vehicles' && (
            <VehiclesSearchSection carsList={cars}
            isAuthenticated={isAuthenticated}
            onRequireLogin={() => handleTabChange('login')}
            />
          )}
          {activeTab === 'login' && (
  <LoginView onLoginSuccess={handleLoginSuccess} />
)}

          {/* ROUTE 3: USER RESERVATIONS MATRIX */}
          {activeTab === 'bookings' && (
  isAuthenticated ? (
    <MyBookings
      bookings={bookingsList}
      onBrowseFleet={() => handleTabChange('vehicles')}
    />
  ) : (
    <LoginView onLoginSuccess={handleLoginSuccess} />
  )
)}

          {/* ROUTE 4: ANALYTICS PORTAL PANEL */}
          {activeTab === 'dashboard' && (
  isAuthenticated ? (
    role === 'Admin' ? (
      <AdminDashboard
        userName={userName}
        stats={stats}
        carsList={cars}
        bookingsList={bookingsList}
        initialSection={adminDashboardSection}
        onAddCar={handleAddCar}
        onToggleAvailability={handleToggleAvailability}
        onDeleteCar={handleDeleteCar}
        onUpdateBookingStatus={handleUpdateBookingStatus}
        onGoHome={() => handleTabChange('home')}
      />
    ) : (
      <CustomerDashboard
        userName={userName}
        stats={stats}
        bookingsList={bookingsList}
        onNavigate={(tab) => handleTabChange(tab)}
        setActiveTab={handleTabChange}
      />
    )
  ) : (
    <LoginView onLoginSuccess={handleLoginSuccess} />
  )
)}

          {/* ROUTE 5: ACCOUNT PROFILE & SETTINGS */}
          {activeTab === 'profile' && (
  isAuthenticated ? (
    <AccountProfile onSignOut={handleSignOut} />
  ) : (
    <LoginView onLoginSuccess={handleLoginSuccess} />
  )
)}
        </>
      )}

      {/* PRESTIGE FOOTER */}
      {!isDashboardView && !isLoginView && <PrestigeFooter />}
    </div>
  );
}