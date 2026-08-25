import React, { useState, useEffect } from 'react';
import { secureRequest } from '../services/api';
import { getCarImage, formatTransmission } from '../utils/carHelpers';
import Swal from 'sweetalert2';

// ⚙ TRANSMISSION ICON
const TransmissionIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

// FUEL / PETROL ICON
const FuelIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="22" x2="15" y2="22"></line>
    <path d="M4 9h10"></path>
    <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path>
    <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"></path>
  </svg>
);

// CALENDAR ICON
const CalendarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#88888b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

// TRASH ICON FOR PERMANENT DELETE
const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>
);

export default function MyBookings({ onBrowseFleet }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchUserBookings = async () => {
      try {
        setLoading(true);
        const response = await secureRequest('http://localhost:65034/api/bookings/my-bookings');
        
        if (response.ok) {
          const data = await response.json();
          const list = Array.isArray(data) ? data : [];
          
          const statusWeight = {
            'pending': 1,
            'approved': 2,
            'confirmed': 2,
            'completed': 3,
            'cancelled': 4
          };

          list.sort((a, b) => {
            const statusA = (a.status || a.Status || '').toLowerCase();
            const statusB = (b.status || b.Status || '').toLowerCase();

            const rankA = statusWeight[statusA] || 99;
            const rankB = statusWeight[statusB] || 99;

            if (rankA !== rankB) {
              return rankA - rankB;
            }

            const idA = Number(a.bookingId || a.BookingId || a.id || a.Id || 0);
            const idB = Number(b.bookingId || b.BookingId || b.id || b.Id || 0);

            return idB - idA;
          });

          setBookings(list);
        } else {
          setError(`Database pipeline rejected transaction stream (Status: ${response.status})`);
        }
      } catch (err) {
        setError('Communication error: Failed to reach backend data controllers.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserBookings();
  }, []);

  const handleDeleteBookingClick = async (bookingId, carName) => {
    Swal.fire({
      title: 'Cancel Reservation?',
      text: `Are you sure you want to cancel your reservation for the ${carName}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff5a00',
      cancelButtonColor: '#242428',
      confirmButtonText: '✕ Yes, Cancel Reservation',
      cancelButtonText: 'Keep Booking',
      background: '#141417',
      color: '#ffffff',
      customClass: {
        popup: 'swal2-premium-dark-round',
        title: 'swal2-premium-dark-title'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await secureRequest(`http://localhost:65034/api/bookings/${bookingId}/cancel`, {
            method: 'PUT'
          });

          if (response.ok) {
            setBookings(prev => prev.map(b => {
              const currentId = b.bookingId || b.BookingId || b.id || b.Id;
              if (currentId === bookingId) {
                return { ...b, status: 'Cancelled' };
              }
              return b;
            }));

            Swal.fire({
              title: 'Cancelled!',
              text: 'Your reservation has been cancelled.',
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

  const handlePermanentDeleteClick = async (bookingId, carName) => {
    Swal.fire({
      title: 'Delete History Record?',
      text: `Are you sure you want to permanently remove ${carName} from your history?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#242428',
      confirmButtonText: 'Delete Record',
      cancelButtonText: 'Keep',
      background: '#141417',
      color: '#ffffff',
      customClass: {
        popup: 'swal2-premium-dark-round',
        title: 'swal2-premium-dark-title'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await secureRequest(`http://localhost:65034/api/bookings/${bookingId}`, {
            method: 'DELETE'
          });

          if (response.ok || response.status === 204) {
            setBookings(prev => prev.filter(b => (b.bookingId || b.BookingId || b.id || b.Id) !== bookingId));

            Swal.fire({
              title: 'Deleted!',
              text: 'The booking record has been removed.',
              icon: 'success',
              confirmButtonColor: '#ff5a00',
              background: '#141417',
              color: '#ffffff'
            });
          } else {
            const errData = await response.json().catch(() => null);
            Swal.fire({
              title: 'Error!',
              text: errData?.message || 'Failed to delete the booking record from the server.',
              icon: 'error',
              confirmButtonColor: '#ff5a00',
              background: '#141417',
              color: '#ffffff'
            });
          }
        } catch (err) {
          console.error(err);
          Swal.fire({
            title: 'Error!',
            text: 'Communication error: Could not complete deletion.',
            icon: 'error',
            confirmButtonColor: '#ff5a00',
            background: '#141417',
            color: '#ffffff'
          });
        }
      }
    });
  };

  const formatDateString = (dateStr) => {
    if (!dateStr) return "N/A";
    return dateStr.split('T')[0];
  };

  const formatLocation = (loc) => {
    if (!loc) return "Main Location";
    return loc
      .toString()
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val || 0);
  };

  return (
    <div className="my-bookings-shell" style={{ maxWidth: '1200px', margin: '0 auto', padding: '140px 20px 80px 20px', color: '#ffffff' }}>
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .premium-bookings-header-group { margin-bottom: 40px; }
        .premium-bookings-title { font-size: 42px; font-weight: 900; text-transform: uppercase; margin: 0 0 10px 0; letter-spacing: -1px; }
        .premium-bookings-title span { color: #ff5a00; }
        .premium-bookings-subtitle { color: #88888b; font-size: 14px; margin: 0; font-weight: 500; }
        
        .booking-row-premium-card { 
          display: grid; 
          grid-template-columns: 1.2fr 1fr 140px 180px; 
          align-items: center; 
          gap: 20px;
          background: #0f0f12; 
          border: 1px solid rgba(255, 255, 255, 0.06); 
          border-radius: 20px; 
          padding: 24px 28px; 
          margin-bottom: 20px; 
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4); 
          transition: all 0.3s ease;
          animation: fadeInUp 0.35s ease forwards;
        }
        .booking-row-premium-card:hover { 
          transform: translateY(-4px); 
          border-color: rgba(255, 90, 0, 0.25);
          box-shadow: 0 20px 50px rgba(255, 90, 0, 0.12);
        }
        
        .booking-card-left-section { display: flex; align-items: center; gap: 20px; }
        .booking-card-image-box { 
          width: 150px; 
          height: 95px; 
          border-radius: 12px; 
          overflow: hidden; 
          background: #161619; 
          border: 1px solid rgba(255,255,255,0.04); 
          flex-shrink: 0;
        }
        .booking-card-image-box img { width: 100%; height: 100%; object-fit: cover; }
        
        .booking-car-meta-details h3 { font-size: 20px; font-weight: 900; text-transform: uppercase; margin: 0 0 6px 0; letter-spacing: -0.5px; white-space: nowrap; }
        .booking-car-meta-details h3 span { color: #ff5a00; font-weight: 800; }
        @media (min-width: 901px) {
  .booking-car-meta-details h3.long-car-name {
    font-size: 18px;
    letter-spacing: -0.4px;
  }
}
        .booking-car-specs-row { 
          display: flex; 
          align-items: center; 
          gap: 8px; 
          font-size: 11px; 
          color: #a0a0aa; 
          font-weight: 700; 
          margin-top: 8px; 
          flex-wrap: wrap;
        }

        .booking-spec-chip { 
          background: rgba(255, 255, 255, 0.03); 
          padding: 4px 8px; 
          border-radius: 6px; 
          border: 1px solid rgba(255, 255, 255, 0.06); 
          display: inline-flex;
          align-items: center;
          gap: 5px;
          line-height: 1;
        }

        .booking-card-center-section { display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: #aaaaaa; }
        .booking-badge-row { display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
        
        .booking-premium-status-badge { 
          font-size: 11px; 
          font-weight: 800; 
          padding: 5px 12px; 
          border-radius: 20px; 
          display: inline-flex;
          align-items: center;
          gap: 6px;
          line-height: 1;
        }
        .booking-premium-status-badge.pending { background: rgba(255, 140, 0, 0.12); color: #ff8c00; border: 1px solid rgba(255, 140, 0, 0.25); }
        .booking-premium-status-badge.approved, .booking-premium-status-badge.confirmed { background: rgba(34, 197, 94, 0.12); color: #22c55e; border: 1px solid rgba(34, 197, 94, 0.25); }
        .booking-premium-status-badge.cancelled { background: rgba(239, 68, 68, 0.12); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.25); }
        .booking-premium-status-badge.completed { background: rgba(34, 197, 94, 0.12); color: #22c55e; border: 1px solid rgba(34, 197, 94, 0.25); }
        
        .booking-res-id-text { font-size: 12px; color: #66666a; font-weight: 700; }
        
        .booking-price-container {
          text-align: right;
          width: 100%;
        }

        .booking-price-header-label { font-size: 10px; color: #66666a; font-weight: 800; text-transform: uppercase; letter-spacing: 0.8px; display: block; margin-bottom: 2px; }
        .booking-price-output-text { font-size: 28px; font-weight: 900; color: #ff5a00; line-height: 1; letter-spacing: -1px; }
        
        .booking-card-right-section { 
          display: flex; 
          align-items: center; 
          justify-content: flex-end; 
          width: 100%;
        }

        .booking-action-group { display: flex; align-items: center; gap: 8px; justify-content: flex-end; }

        .booking-book-again-btn {
          background: #ff5a00;
          color: #ffffff;
          border: none;
          border-radius: 8px;
          padding: 8px 14px;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          transition: all 0.2s ease;
          text-transform: uppercase;
        }
        .booking-book-again-btn:hover { background: #e04f00; }

        .booking-trash-delete-btn { 
          background: rgba(239, 68, 68, 0.08); 
          border: 1px solid rgba(239, 68, 68, 0.25); 
          color: #ef4444; 
          border-radius: 8px; 
          padding: 8px 14px;
          font-size: 12px;
          font-weight: 700; 
          cursor: pointer; 
          display: inline-flex; 
          align-items: center; 
          justify-content: center;
          gap: 6px; 
          transition: all 0.2s ease; 
          white-space: nowrap;
          width: auto;
        }
        .booking-trash-delete-btn:hover { 
          background: #ef4444; 
          color: #ffffff; 
          border-color: #ef4444; 
        }

        .booking-permanent-remove-btn {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #88888b;
          border-radius: 8px;
          padding: 8px 14px;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s ease;
        }
        .booking-permanent-remove-btn:hover { background: rgba(239, 68, 68, 0.15); color: #ef4444; border-color: rgba(239, 68, 68, 0.3); }

        @media (max-width: 900px) {
          .booking-row-premium-card {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .booking-price-container {
            text-align: left;
          }
          .booking-card-right-section {
            justify-content: flex-start;
            border-top: 1px solid rgba(255,255,255,0.06);
            padding-top: 16px;
          }
        }
        
        .swal2-premium-dark-round { border-radius: 24px !important; background: #141417 !important; border: 1px solid rgba(255,255,255,0.08) !important; font-family: inherit; }
        .swal2-premium-dark-title { font-weight: 900 !important; text-transform: uppercase !important; }
      `}</style>

      <div className="premium-bookings-header-group">
        <h1 className="premium-bookings-title">My <span>Bookings</span></h1>
        <p className="premium-bookings-subtitle">View, track, and manage your current luxury vehicle reservation logs and rental history.</p>
      </div>

      {error && (
        <div style={{ padding: '16px 20px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '14px', fontSize: '14px', fontWeight: '700', marginBottom: '24px' }}>
          ✕ {error}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#88888b', fontSize: '15px', fontWeight: '600' }}>
          Loading ...
        </div>
      ) : bookings.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', background: '#0f0f12', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#88888b', fontSize: '16px', fontWeight: '600', marginBottom: '20px' }}>You don't have any active reservations yet.</p>
          {onBrowseFleet && (
            <button 
              onClick={onBrowseFleet}
              style={{ background: '#ff5a00', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '10px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase', fontSize: '13px' }}
            >
              Browse Fleet
            </button>
          )}
        </div>
      ) : (
        <div>
          {bookings.map((booking, idx) => {
            if (!booking) return null;
            const bId = booking.bookingId || booking.BookingId || booking.id || booking.Id || 0;
            const statusStr = (booking.status || booking.Status || "Pending").toLowerCase();
            const grossPrice = booking.totalCost || booking.TotalCost || booking.totalPrice || booking.TotalPrice || 0;
            
            const carMake = booking.vehicle?.make || booking.Vehicle?.Make || booking.car?.make || "Luxury";
            const carModel = booking.vehicle?.model || booking.Vehicle?.Model || booking.car?.model || "Asset";
            const carYear = booking.vehicle?.year || booking.Vehicle?.Year || booking.car?.year || "2025";
            const carTransmission = formatTransmission(booking);
            const carFuel = booking.vehicle?.fuelType || booking.Vehicle?.FuelType || "Petrol";
            const rawLocation = booking.pickupLocation || booking.PickupLocation;
            const carFullName = `${carMake} ${carModel}`;
            const isLongCarName = carFullName.length > 18;

            let badgeContent = <>● Pending</>;
            if (statusStr === 'approved' || statusStr === 'confirmed') {
              badgeContent = <>✓ Approved</>;
            } else if (statusStr === 'completed') {
              badgeContent = <>✓ Completed</>;
            } else if (statusStr === 'cancelled') {
              badgeContent = <>✕ Cancelled</>;
            }

            return (
              <div key={bId} className="booking-row-premium-card" style={{ animationDelay: `${idx * 0.05}s` }}>
                {/* 1. VEHICLE DETAILS */}
                <div className="booking-card-left-section">
                  <div className="booking-card-image-box">
                    <img 
                      src={getCarImage(booking)} 
                      alt={`${carMake} ${carModel}`}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/default-car.png';
                      }}
                    />
                  </div>
                  <div className="booking-car-meta-details">
                    <h3 className={isLongCarName ? 'long-car-name' : ''}>
  {carMake} <span>{carModel}</span>
</h3>
                    <div className="booking-car-specs-row">
                      <span className="booking-spec-chip"><CalendarIcon /> {carYear}</span>
                      <span className="booking-spec-chip"><TransmissionIcon /> {carTransmission}</span>
                      <span className="booking-spec-chip"><FuelIcon /> {carFuel}</span>
                    </div>
                  </div>
                </div>

                {/* 2. DATES & LOCATION */}
                <div className="booking-card-center-section">
                  <div className="booking-badge-row">
                    <span className={`booking-premium-status-badge ${statusStr}`}>{badgeContent}</span>
                    <span className="booking-res-id-text">Reservation #{bId}</span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cccccc' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    <span>{formatDateString(booking.startDate || booking.StartDate)} to {formatDateString(booking.endDate || booking.EndDate)}</span>
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#88888b' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    <span>{formatLocation(rawLocation)}</span>
                  </div>
                </div>

                {/* 3. PRICE COLUMN (ALIGNED IN FIXED COLUMN) */}
                <div className="booking-price-container">
                  <span className="booking-price-header-label">Rental Total</span>
                  <div className="booking-price-output-text">{formatCurrency(grossPrice)}</div>
                </div>

                {/* 4. ACTIONS COLUMN */}
                <div className="booking-card-right-section">
                  {statusStr !== 'cancelled' && statusStr !== 'completed' ? (
                    <button className="booking-trash-delete-btn" onClick={() => handleDeleteBookingClick(bId, `${carMake} ${carModel}`)}>
                      ✕ Cancel Reservation
                    </button>
                  ) : (
                    <div className="booking-action-group">
                      {statusStr === 'completed' && onBrowseFleet && (
                        <button className="booking-book-again-btn" onClick={onBrowseFleet}>
                          Book Again
                        </button>
                      )}
                      <button className="booking-permanent-remove-btn" onClick={() => handlePermanentDeleteClick(bId, `${carMake} ${carModel}`)} title="Delete Record">
                        <TrashIcon /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}