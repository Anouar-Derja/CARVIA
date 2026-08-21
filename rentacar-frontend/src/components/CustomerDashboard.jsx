import React, { useState, useEffect, useMemo } from 'react';
import { secureRequest } from '../services/api';
import Swal from 'sweetalert2';
import { 
  Calendar, 
  ArrowRight, 
  CheckCircle2, 
  UserCheck, 
  Key,
  ArrowRightLeft,
  XCircle,
  Crown,
  ChevronRight
} from 'lucide-react';

// Account Avatar Generator Helper
export const getAccountAvatar = (user) => {
  if (!user) {
    return 'https://ui-avatars.com/api/?name=User&background=121215&color=ffffff&bold=true';
  }

  const userKey = `profile_avatar_${user.id || user.email}`;
  const localImage = localStorage.getItem(userKey);
  if (localImage) {
    return localImage;
  }

  if (user.profilePictureUrl || user.avatarUrl) {
    return user.profilePictureUrl || user.avatarUrl;
  }

  const name = user.fullName 
    || `${user.firstName || ''} ${user.lastName || ''}`.trim() 
    || user.email 
    || 'User';

  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF5A00&color=ffffff&bold=true&length=2`;
};

export default function CustomerDashboard({ userName, stats: initialStats, bookingsList, onNavigate, setActiveTab: setParentActiveTab }) {
  const [loading, setLoading] = useState(true);
  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);

  // Dashboard Tab state: 'overview' | 'rentals'
  const [activeTab, setActiveTab] = useState('overview');
  
  // My Rentals Sub-Filter state: 'all' | 'upcoming' | 'active' | 'completed' | 'cancelled'
  const [rentalsFilter, setRentalsFilter] = useState('all');

  // Fetch customer profile and bookings
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const profileRes = await secureRequest('http://localhost:65034/api/customers/me');
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setCustomer(profileData);
        }

        const bookingsRes = await secureRequest('http://localhost:65034/api/bookings/my-bookings');
        if (bookingsRes.ok) {
          const bookingsData = await bookingsRes.json();
          setBookings(bookingsData || []);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // Sort bookings descending (newest ID / newest start date first)
  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const idA = a.id ?? a.Id ?? 0;
      const idB = b.id ?? b.Id ?? 0;
      if (idB !== idA) return idB - idA;
      return new Date(b.startDate || 0) - new Date(a.startDate || 0);
    });
  }, [bookings]);

  // Grouped Bookings
  const upcomingBookings = useMemo(() => {
    return sortedBookings.filter(b => {
      const s = (b.status || 'Pending').toLowerCase();
      return s === 'pending' || s === 'approved' || s === 'active';
    });
  }, [sortedBookings]);

  const completedBookings = useMemo(() => {
    return sortedBookings.filter(b => (b.status || '').toLowerCase() === 'completed');
  }, [sortedBookings]);

  const cancelledBookings = useMemo(() => {
    return sortedBookings.filter(b => (b.status || '').toLowerCase() === 'cancelled');
  }, [sortedBookings]);

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Safe Vehicle Details Extractors
  const getVehicleName = (booking) => {
    if (booking.vehicle && (booking.vehicle.make || booking.vehicle.model)) {
      return `${booking.vehicle.make || ''} ${booking.vehicle.model || ''}`.trim();
    }
    if (booking.vehicleMake || booking.vehicleModel) {
      return `${booking.vehicleMake || ''} ${booking.vehicleModel || ''}`.trim();
    }
    return booking.carName || booking.vehicleName || `Vehicle #${booking.vehicleId || booking.id}`;
  };

  const getVehicleImage = (booking) => {
    if (booking.vehicle?.imageUrl) return booking.vehicle.imageUrl;
    if (booking.vehicle?.image) return booking.vehicle.image;
    if (booking.vehicleImageUrl) return booking.vehicleImageUrl;
    if (booking.imageUrl) return booking.imageUrl;
    return 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=600&q=80';
  };

  const getBookingId = (booking) => {
    const rawId = booking.id ?? booking.Id ?? 0;
    return rawId > 8000 ? rawId : rawId + 8900;
  };

  // Status Styling & Badges
  const getStatusBadge = (statusStr) => {
    const s = (statusStr || 'Pending').toLowerCase();
    switch (s) {
      case 'active':
        return { label: 'Active', icon: '🟢', bg: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', border: 'rgba(34, 197, 94, 0.3)' };
      case 'approved':
        return { label: 'Approved', icon: '🔵', bg: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', border: 'rgba(59, 130, 246, 0.3)' };
      case 'completed':
        return { label: 'Completed', icon: '⚪', bg: 'rgba(212, 212, 216, 0.15)', color: '#d4d4d8', border: 'rgba(212, 212, 216, 0.3)' };
      case 'cancelled':
        return { label: 'Cancelled', icon: '🔴', bg: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.3)' };
      case 'pending':
      default:
        return { label: 'Pending', icon: '🟡', bg: 'rgba(234, 179, 8, 0.15)', color: '#eab308', border: 'rgba(234, 179, 8, 0.3)' };
    }
  };

  // Live Rental Progress Tracker
  const calculateRentalProgress = (startDateStr, endDateStr) => {
    if (!startDateStr || !endDateStr) return { percent: 0, daysRemaining: 0 };
    const start = new Date(startDateStr).getTime();
    const end = new Date(endDateStr).getTime();
    const now = new Date().getTime();

    if (now < start) {
      const daysUntil = Math.ceil((start - now) / (1000 * 60 * 60 * 24));
      return { percent: 0, daysRemaining: daysUntil, statusText: `Starts in ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'}` };
    }
    if (now >= end) {
      return { percent: 100, daysRemaining: 0, statusText: 'Rental Period Completed' };
    }

    const totalDuration = end - start;
    const elapsed = now - start;
    const percent = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
    const daysRemaining = Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)));

    return { percent, daysRemaining, statusText: `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} remaining` };
  };

  // Automatic Membership Tier Calculation
  const totalSpent = sortedBookings
    .filter(b => {
      const s = (b.status || '').toLowerCase();
      return s === 'approved' || s === 'completed' || s === 'active';
    })
    .reduce((sum, b) => sum + (b.totalCost || b.TotalCost || 0), 0);

  const getMembershipTier = (spent) => {
    if (spent >= 10000) {
      return { 
        title: 'VIP Platinum', 
        badgeBg: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)', 
        textColor: '#f8fafc', 
        cardBg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', 
        borderColor: 'rgba(226, 232, 240, 0.3)',
        perks: ['Complimentary Chauffeur', 'Zero Security Deposit', 'Priority Fleet Access']
      };
    }
    if (spent >= 5000) {
      return { 
        title: 'VIP Gold', 
        badgeBg: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', 
        textColor: '#fbbf24', 
        cardBg: 'linear-gradient(135deg, #1c150c 0%, #2e200d 100%)', 
        borderColor: 'rgba(245, 158, 11, 0.3)',
        perks: ['Free Airport Delivery', 'Flexible Cancellation', '15% Discount on Upgrades']
      };
    }
    return { 
      title: 'Standard VIP', 
      badgeBg: 'linear-gradient(135deg, #ff5a00 0%, #ff8c00 100%)', 
      textColor: '#ff5a00', 
      cardBg: 'linear-gradient(135deg, #121217 0%, #1a1614 100%)', 
      borderColor: 'rgba(255, 90, 0, 0.25)',
      perks: ['Airport Pick-up Included', '24/7 Priority Concierge', '10% Loyalty Credits']
    };
  };

  const membershipTier = getMembershipTier(totalSpent);

  // Statistics Calculations
  const activeRentalsCount = sortedBookings.filter(b => {
    const s = (b.status || '').toLowerCase();
    return s === 'approved' || s === 'active';
  }).length;

  const totalReservations = sortedBookings.length;
  const completedCount = completedBookings.length;
  const cancelledCount = cancelledBookings.length;

  const validPaidBookings = sortedBookings.filter(b => {
    const s = (b.status || '').toLowerCase();
    return s === 'approved' || s === 'completed' || s === 'active';
  });

  const avgRentalCost = validPaidBookings.length > 0 ? totalSpent / validPaidBookings.length : 0;

  // Favorite Brand Calculation
  const favoriteBrand = useMemo(() => {
    const brandCounts = {};
    sortedBookings.forEach(b => {
      const make = b.vehicle?.make || b.vehicleMake || (getVehicleName(b).split(' ')[0]);
      if (make) {
        brandCounts[make] = (brandCounts[make] || 0) + 1;
      }
    });
    let topBrand = 'N/A';
    let maxCount = 0;
    Object.entries(brandCounts).forEach(([brand, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topBrand = brand;
      }
    });
    return topBrand;
  }, [sortedBookings]);

  // Filtered rentals logic
  const filteredBookings = useMemo(() => {
    return sortedBookings.filter(b => {
      const status = (b.status || 'Pending').toLowerCase();
      if (rentalsFilter === 'upcoming') return status === 'pending';
      if (rentalsFilter === 'active') return status === 'approved' || status === 'active';
      if (rentalsFilter === 'completed') return status === 'completed';
      if (rentalsFilter === 'cancelled') return status === 'cancelled';
      return true;
    });
  }, [sortedBookings, rentalsFilter]);

  const handleCancelBooking = async (bookingId) => {
    Swal.fire({
      title: 'Cancel Reservation?',
      text: 'Are you sure you want to cancel this booking request?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#242428',
      confirmButtonText: 'Yes, Cancel Booking',
      background: '#141417',
      color: '#ffffff'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await secureRequest(`http://localhost:65034/api/bookings/${bookingId}/cancel`, {
            method: 'PUT'
          });
          if (res.ok) {
            setBookings(prev => prev.map(b => (b.id === bookingId || b.Id === bookingId) ? { ...b, status: 'Cancelled' } : b));
            Swal.fire({
              title: 'Cancelled',
              text: 'Booking status updated to Cancelled.',
              icon: 'success',
              confirmButtonColor: '#ff5a00',
              background: '#141417',
              color: '#ffffff'
            });
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  if (loading) {
    return (
      <div style={{ padding: '160px 0', textAlign: 'center', color: '#ff5a00', fontWeight: 'bold' }}>
        Synchronizing client dashboard...
      </div>
    );
  }

  const avatarUrl = getAccountAvatar(customer);
  const firstName = customer?.firstName || userName || 'Valued';
  const lastName = customer?.lastName || 'Client';

  return (
    <div className="customer-dashboard-shell" style={{ maxWidth: '1320px', margin: '0 auto', padding: '110px 20px 80px 20px', color: '#ffffff' }}>
      <style>{`
        .dashboard-sidebar-card {
          background: #0f0f12;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 24px 18px;
          box-shadow: 0 15px 35px rgba(0,0,0,0.4);
        }

        .navbar-avatar-box {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
        }
        .navbar-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid #ff5a00;
        }

        .sidebar-menu-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-radius: 12px;
          background: transparent;
          border: 1px solid transparent;
          color: #a1a1aa;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }
        .sidebar-menu-btn:hover {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.05);
        }
        .sidebar-menu-btn.active {
          background: rgba(255, 90, 0, 0.12);
          color: #ff5a00;
          border-color: rgba(255, 90, 0, 0.3);
          box-shadow: 0 4px 12px rgba(255, 90, 0, 0.15);
        }

        .stats-grid-container {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 28px;
        }
        .stat-card-mini {
          background: #0f0f12;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 18px 20px;
          position: relative;
          overflow: hidden;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .stat-card-mini:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 90, 0, 0.3);
        }

        .booking-premium-card {
          background: #141418;
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 16px;
          padding: 18px;
          margin-bottom: 14px;
          transition: all 0.2s ease;
        }
        .booking-premium-card:hover {
          border-color: rgba(255, 90, 0, 0.35);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
        }

        .car-thumb-frame {
          width: 100px;
          height: 68px;
          border-radius: 10px;
          overflow: hidden;
          background: #000000;
          border: 1px solid rgba(255, 255, 255, 0.1);
          flex-shrink: 0;
        }
        .car-thumb-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .progress-track {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 999px;
          overflow: hidden;
          margin: 8px 0;
        }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff5a00 0%, #22c55e 100%);
          border-radius: 999px;
          transition: width 0.4s ease;
        }

        .cta-orange-btn {
          background: #ff5a00;
          color: #ffffff;
          border: none;
          padding: 11px 22px;
          border-radius: 10px;
          font-weight: 800;
          font-size: 13px;
          cursor: pointer;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }
        .cta-orange-btn:hover {
          background: #ff7722;
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(255, 90, 0, 0.35);
        }

        .rentals-filter-bar {
          display: flex;
          gap: 10px;
          margin-bottom: 24px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 12px;
          overflow-x: auto;
        }
        .filter-tab-btn {
          background: #16161a;
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #a1a1aa;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 12.5px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }
        .filter-tab-btn:hover {
          color: #ffffff;
          border-color: #ff5a00;
        }
        .filter-tab-btn.active {
          background: #ff5a00;
          color: #ffffff;
          border-color: #ff5a00;
          box-shadow: 0 4px 12px rgba(255, 90, 0, 0.35);
        }
      `}</style>

      {/* DASHBOARD LAYOUT GRID */}
      <div className="customer-dashboard-layout" style={{ display: 'grid', gridTemplateColumns: '290px 1fr', gap: '28px' }}>
        
        {/* LEFT COLUMN: SIDEBAR */}
        <div>
          <div className="dashboard-sidebar-card">
            
            {/* USER PROFILE HEADER */}
            <div className="navbar-avatar-box">
              <img src={avatarUrl} alt="User Avatar" className="navbar-avatar" />
              <div>
                <div style={{ fontSize: '15px', fontWeight: '900', color: '#ffffff' }}>
                  {firstName} {lastName}
                </div>
                <div style={{ fontSize: '11px', fontWeight: '800', color: membershipTier.textColor, textTransform: 'uppercase' }}>
                  {membershipTier.title}
                </div>
              </div>
            </div>

            {/* SIDEBAR NAVIGATION */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '20px' }}>
              <button 
                className={`sidebar-menu-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <UserCheck size={17} /> Overview
                </span>
                <ChevronRight size={14} opacity={0.6} />
              </button>
              
              <button 
                className={`sidebar-menu-btn ${activeTab === 'rentals' ? 'active' : ''}`}
                onClick={() => setActiveTab('rentals')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Key size={17} /> My Rentals
                </span>
                <span style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 8px', borderRadius: '10px', fontSize: '11px' }}>
                  {bookings.length}
                </span>
              </button>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: MAIN DASHBOARD CONTENT */}
        <div>
          
          {/* HEADER GREETING */}
          <div style={{ marginBottom: '24px' }}>
            <h1 style={{ fontSize: '30px', fontWeight: '900', margin: '0 0 4px 0', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '10px' }}>
              {getGreeting()}, <span style={{ color: '#ff5a00' }}>{firstName}</span>
            </h1>
            <p style={{ color: '#a1a1aa', fontSize: '13.5px', margin: 0 }}>
              Welcome back to your luxury fleet portal.
            </p>
          </div>

          {/* STATISTICS GRID */}
          <div className="stats-grid-container">
            <div className="stat-card-mini">
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' }}>Active Rentals</span>
              <div style={{ fontSize: '26px', fontWeight: '900', margin: '4px 0', color: '#22c55e' }}>{activeRentalsCount}</div>
              <span style={{ fontSize: '11px', color: '#71717a' }}>Currently on road</span>
            </div>

            <div className="stat-card-mini">
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' }}>Total Spent</span>
              <div style={{ fontSize: '26px', fontWeight: '900', margin: '4px 0', color: '#ff5a00' }}>${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              <span style={{ fontSize: '11px', color: '#71717a' }}>Lifetime total</span>
            </div>

            <div className="stat-card-mini">
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' }}>Reservations</span>
              <div style={{ fontSize: '26px', fontWeight: '900', margin: '4px 0', color: '#ffffff' }}>{totalReservations}</div>
              <span style={{ fontSize: '11px', color: '#a1a1aa' }}>
                <span style={{ color: '#22c55e' }}>{completedCount} Done</span> • <span style={{ color: '#ef4444' }}>{cancelledCount} Canc.</span>
              </span>
            </div>

            <div className="stat-card-mini">
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' }}>Fav. Brand / Avg</span>
              <div style={{ fontSize: '20px', fontWeight: '900', margin: '6px 0', color: '#3b82f6', textTransform: 'uppercase', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {favoriteBrand}
              </div>
              <span style={{ fontSize: '11px', color: '#71717a' }}>
                Avg: ${avgRentalCost.toFixed(0)} / rental
              </span>
            </div>
          </div>

          {/* TAB 1: DASHBOARD OVERVIEW VIEW */}
          {activeTab === 'overview' && (
            <>
              {/* MEMBERSHIP CARD */}
              <div style={{ 
                background: membershipTier.cardBg, 
                border: `1px solid ${membershipTier.borderColor}`, 
                borderRadius: '20px', 
                padding: '24px 28px', 
                marginBottom: '28px',
                position: 'relative',
                boxShadow: '0 12px 30px rgba(0,0,0,0.35)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ 
                      fontSize: '11px', 
                      fontWeight: '800', 
                      background: membershipTier.badgeBg, 
                      color: '#000000', 
                      padding: '4px 10px', 
                      borderRadius: '20px', 
                      textTransform: 'uppercase', 
                      letterSpacing: '1px' 
                    }}>
                      AUTOMATIC TIER CALCULATED
                    </span>
                    <h2 style={{ fontSize: '24px', fontWeight: '900', margin: '10px 0 6px 0', display: 'flex', alignItems: 'center', gap: '10px', color: membershipTier.textColor }}>
                      <Crown size={24} /> {membershipTier.title}
                    </h2>
                    <p style={{ fontSize: '13px', color: '#a1a1aa', margin: '0 0 16px 0' }}>
                      Based on your spending of <strong style={{ color: '#fff' }}>${totalSpent.toFixed(2)}</strong> across luxury reservations.
                    </p>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: '#a1a1aa', fontWeight: '700', textTransform: 'uppercase' }}>Loyalty Points</div>
                    <div style={{ fontSize: '26px', fontWeight: '900', color: '#22c55e' }}>{Math.floor(totalSpent / 10)} pts</div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.08)', color: '#d4d4d8', fontSize: '12.5px', fontWeight: '600' }}>
                  {membershipTier.perks.map((perk, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={16} color="#22c55e" /> {perk}
                    </div>
                  ))}
                </div>
              </div>

              {/* UPCOMING RESERVATIONS */}
              <div style={{ background: '#0f0f12', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '26px', marginBottom: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: '900', margin: 0, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={18} color="#ff5a00" /> Upcoming & Active Reservations
                  </h3>
                  
                  <button 
                    onClick={() => setActiveTab('rentals')}
                    style={{ background: 'none', border: 'none', color: '#ff5a00', fontWeight: '800', fontSize: '12.5px', cursor: 'pointer', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    View All ({sortedBookings.length}) <ArrowRight size={14} />
                  </button>
                </div>

                {upcomingBookings.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '36px 0', background: '#141417', borderRadius: '14px', border: '1px dashed rgba(255, 255, 255, 0.08)' }}>
                    <p style={{ color: '#a1a1aa', fontSize: '14px', fontWeight: '600', margin: 0 }}>
                      No active or upcoming reservations found in your account.
                    </p>
                  </div>
                ) : (
                  <div>
                    {upcomingBookings.slice(0, 3).map((booking, idx) => {
                      const statusInfo = getStatusBadge(booking.status);
                      const bookingId = getBookingId(booking);
                      const progress = calculateRentalProgress(booking.startDate, booking.endDate);
                      const isActive = (booking.status || '').toLowerCase() === 'approved' || (booking.status || '').toLowerCase() === 'active';
                      const canCancel = (booking.status || '').toLowerCase() !== 'completed' && (booking.status || '').toLowerCase() !== 'cancelled';

                      return (
                        <div key={booking.id || idx} className="booking-premium-card">
                          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                            <div className="car-thumb-frame">
                              <img src={getVehicleImage(booking)} alt="Vehicle" className="car-thumb-img" />
                            </div>

                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '11px', color: '#a1a1aa', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                Reservation #{bookingId}
                              </div>

                              <div style={{ fontWeight: '900', fontSize: '17px', color: '#ffffff', margin: '2px 0 6px 0' }}>
                                {getVehicleName(booking)}
                              </div>
                              
                              <div style={{ fontSize: '12.5px', color: '#a1a1aa', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Calendar size={13} color="#ff5a00" />
                                <span style={{ fontWeight: '600', color: '#e4e4e7' }}>{new Date(booking.startDate).toLocaleDateString()}</span>
                                <ArrowRightLeft size={11} color="#ff5a00" />
                                <span style={{ fontWeight: '600', color: '#e4e4e7' }}>{new Date(booking.endDate).toLocaleDateString()}</span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ 
                                padding: '6px 14px', 
                                borderRadius: '20px', 
                                fontSize: '11px', 
                                fontWeight: '800', 
                                textTransform: 'uppercase',
                                background: statusInfo.bg,
                                color: statusInfo.color,
                                border: `1px solid ${statusInfo.border}`,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                              }}>
                                <span>{statusInfo.icon}</span> {statusInfo.label}
                              </span>

                              {canCancel && (
                                <button
                                  onClick={() => handleCancelBooking(booking.id || booking.Id)}
                                  style={{
                                    background: 'rgba(239, 68, 68, 0.12)',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    color: '#ef4444',
                                    padding: '8px 14px',
                                    borderRadius: '8px',
                                    fontWeight: '800',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                  }}
                                >
                                  <XCircle size={14} /> Cancel Booking
                                </button>
                              )}
                            </div>
                          </div>

                          {isActive && (
                            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#a1a1aa', fontWeight: '700' }}>
                                <span>Pickup</span>
                                <span style={{ color: '#22c55e' }}>{progress.statusText}</span>
                                <span>Return</span>
                              </div>
                              <div className="progress-track">
                                <div className="progress-fill" style={{ width: `${progress.percent}%` }} />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* COMPLETED RENTALS QUICK SECTION */}
              {completedBookings.length > 0 && (
                <div style={{ background: '#0f0f12', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '26px' }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '900', margin: '0 0 16px 0', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px', color: '#a1a1aa' }}>
                    <CheckCircle2 size={18} color="#22c55e" /> Recent Completed Drives
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
                    {completedBookings.slice(0, 2).map((b, idx) => (
                      <div key={b.id || idx} style={{ background: '#141418', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '14px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <img src={getVehicleImage(b)} alt="Car" style={{ width: '60px', height: '42px', borderRadius: '6px', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontSize: '11px', color: '#71717a' }}>Reservation #{getBookingId(b)}</div>
                          <div style={{ fontSize: '14px', fontWeight: '800', color: '#fff' }}>{getVehicleName(b)}</div>
                          <div style={{ fontSize: '11px', color: '#22c55e', fontWeight: '700' }}>Completed</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: MY RENTALS VIEW */}
          {activeTab === 'rentals' && (
            <div style={{ background: '#0f0f12', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '20px', padding: '28px' }}>
              <div style={{ marginBottom: '20px' }}>
                <h2 style={{ fontSize: '20px', fontWeight: '900', margin: 0, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Key size={22} color="#ff5a00" /> My Rentals History
                </h2>
              </div>

              {/* STATUS SUB-FILTER TABS */}
              <div className="rentals-filter-bar">
                <button 
                  className={`filter-tab-btn ${rentalsFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setRentalsFilter('all')}
                >
                  All ({sortedBookings.length})
                </button>
                <button 
                  className={`filter-tab-btn ${rentalsFilter === 'upcoming' ? 'active' : ''}`}
                  onClick={() => setRentalsFilter('upcoming')}
                >
                  Pending ({sortedBookings.filter(b => (b.status || 'Pending').toLowerCase() === 'pending').length})
                </button>
                <button 
                  className={`filter-tab-btn ${rentalsFilter === 'active' ? 'active' : ''}`}
                  onClick={() => setRentalsFilter('active')}
                >
                  Active ({sortedBookings.filter(b => (b.status || '').toLowerCase() === 'approved' || (b.status || '').toLowerCase() === 'active').length})
                </button>
                <button 
                  className={`filter-tab-btn ${rentalsFilter === 'completed' ? 'active' : ''}`}
                  onClick={() => setRentalsFilter('completed')}
                >
                  Completed ({completedBookings.length})
                </button>
                <button 
                  className={`filter-tab-btn ${rentalsFilter === 'cancelled' ? 'active' : ''}`}
                  onClick={() => setRentalsFilter('cancelled')}
                >
                  Cancelled ({cancelledBookings.length})
                </button>
              </div>

              {/* RENTALS LISTING */}
              {filteredBookings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '48px 0', background: '#141417', borderRadius: '16px' }}>
                  <p style={{ color: '#a1a1aa', fontSize: '15px', fontWeight: '600', marginBottom: '18px' }}>
                    No bookings found under "{rentalsFilter.toUpperCase()}".
                  </p>
                  <button className="cta-orange-btn" onClick={() => setRentalsFilter('all')}>
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {filteredBookings.map((booking, idx) => {
                    const statusStr = (booking.status || 'Pending').toLowerCase();
                    const statusInfo = getStatusBadge(booking.status);
                    const bookingId = getBookingId(booking);
                    const canCancel = statusStr !== 'completed' && statusStr !== 'cancelled';

                    return (
                      <div key={booking.id || idx} className="booking-premium-card">
                        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                          <div className="car-thumb-frame">
                            <img src={getVehicleImage(booking)} alt="Car" className="car-thumb-img" />
                          </div>

                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '11px', color: '#ff5a00', fontWeight: '800', textTransform: 'uppercase' }}>
                              Reservation #{bookingId}
                            </div>

                            <div style={{ fontWeight: '900', fontSize: '18px', color: '#ffffff', margin: '2px 0 6px 0' }}>
                              {getVehicleName(booking)}
                            </div>
                            
                            <div style={{ fontSize: '13px', color: '#a1a1aa', display: 'flex', gap: '12px', alignItems: 'center' }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: '#1c1c22', padding: '4px 10px', borderRadius: '6px' }}>
                                <Calendar size={13} color="#ff5a00" />
                                <span style={{ fontWeight: '600', color: '#e4e4e7' }}>{new Date(booking.startDate).toLocaleDateString()}</span>
                                <ArrowRightLeft size={11} color="#ff5a00" />
                                <span style={{ fontWeight: '600', color: '#e4e4e7' }}>{new Date(booking.endDate).toLocaleDateString()}</span>
                              </div>

                              {booking.totalCost && (
                                <div style={{ fontWeight: '900', color: '#22c55e', fontSize: '14px' }}>
                                  ${booking.totalCost.toFixed(2)}
                                </div>
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ 
                              padding: '6px 14px', 
                              borderRadius: '20px', 
                              fontSize: '11px', 
                              fontWeight: '800', 
                              textTransform: 'uppercase',
                              background: statusInfo.bg,
                              color: statusInfo.color,
                              border: `1px solid ${statusInfo.border}`,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px'
                            }}>
                              <span>{statusInfo.icon}</span> {statusInfo.label}
                            </span>

                            {canCancel && (
                              <button
                                onClick={() => handleCancelBooking(booking.id || booking.Id)}
                                style={{
                                  background: 'rgba(239, 68, 68, 0.12)',
                                  border: '1px solid rgba(239, 68, 68, 0.3)',
                                  color: '#ef4444',
                                  padding: '8px 14px',
                                  borderRadius: '8px',
                                  fontWeight: '800',
                                  fontSize: '12px',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px'
                                }}
                              >
                                <XCircle size={14} /> Cancel Booking
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}