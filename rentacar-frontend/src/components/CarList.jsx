import React, { useState, useEffect } from 'react';
import { getCarImage } from '../utils/carHelpers';
import ReservePage from './ReservePage'; 

export default function CarList({ cars = [], loading = false, error = '', onBookingSuccess, onSelectCar }) {
  const [carToReserve, setCarToReserve] = useState(null); 

  const safeCarsList = cars || [];

  const processedFleetDisplay = safeCarsList.length < 5 
    ? safeCarsList 
    : safeCarsList.filter(car => {
        const make = (car.make || car.Make || "").toLowerCase();
        const model = (car.model || car.Model || "").toLowerCase();
        return (
          make.includes('bugatti') || 
          model.includes('challenger') || 
          model.includes('supra')
        );
      }).slice(0, 3);

  // Auto-scroll down to the reservation section when a vehicle is selected locally
  useEffect(() => {
    if (carToReserve) {
      const container = document.getElementById('fleet-section') || document.getElementById('reserve-container');
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [carToReserve]);

  const handleBookClick = (car) => {
    if (onSelectCar) {
      onSelectCar(car);
    } else {
      setCarToReserve(car);
    }

    // Trigger smooth scroll to the active reservation area
    setTimeout(() => {
      const targetElement = document.getElementById('fleet-section') || document.getElementById('reserve-container');
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleFinalizeReservation = (completedPayload) => {
    if (onBookingSuccess) onBookingSuccess(completedPayload);
    setCarToReserve(null);
  };

  // Render ReservePage directly inside CarList if managed locally
  if (carToReserve) {
    return (
      <div id="reserve-container" style={{ width: '100%', scrollMarginTop: '80px' }}>
        <ReservePage 
          car={carToReserve} 
          onBack={() => {
            setCarToReserve(null);
            setTimeout(() => {
              document.getElementById('fleet-section')?.scrollIntoView({ behavior: 'smooth' });
            }, 50);
          }} 
          onConfirm={handleFinalizeReservation} 
        />
      </div>
    );
  }

  return (
    <div className="car-list-shell" style={{ width: '100%', padding: '40px 60px 0 60px', boxSizing: 'border-box' }}>
      {loading ? (
        <p style={{ textAlign: 'center', padding: '80px', color: '#ff5a00', fontFamily: 'sans-serif', fontWeight: 'bold', letterSpacing: '1px' }}>
          LOADING FLEET GALLERY...
        </p>
      ) : error ? (
        <p style={{ color: '#FF5A00', fontWeight: 'bold', textAlign: 'center', padding: '40px' }}>⚠️ {error}</p>
      ) : processedFleetDisplay.length === 0 ? (
        <p style={{ color: '#666666', textAlign: 'center', padding: '80px', fontSize: '18px', fontWeight: 'bold' }}>
          NO VEHICLES ALIGN WITH YOUR SEARCH CRITERIA.
        </p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '35px', width: '100%' }}>
          {processedFleetDisplay.map((car) => {
            const isAvailable = car.status === 0;
            
            const displayMake = car.make || car.Make || "Unknown";
            const displayModel = car.model || car.Model || "Edition";
            const displayRate = car.dailyRate || car.DailyRate || 0;
            const displayYear = car.year || car.Year || "2009";
            const displayPlate = car.plateNumber || car.PlateNumber || "N/A";

            const displayType = car.type || car.Type || "Sports Coupe";
            const displayTrans = car.transmission || car.Transmission || "Manual";
            const displaySeats = car.seats || car.Seats || 4;

            return (
              <div 
                key={car.id || car.Id} 
                style={{
                  background: '#111113',
                  borderRadius: '24px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255, 255, 255, 0.02)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  flexDirection: 'column',
                  width: '100%',
                  transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.borderColor = 'rgba(255, 90, 0, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.02)';
                }}
              >
                
                {/* IMAGE ZONE */}
                <div style={{ position: 'relative', width: '100%', height: '210px', overflow: 'hidden', background: '#18181b' }}>
                  <img 
                    src={getCarImage(car)} 
                    alt={`${displayMake} ${displayModel}`} 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/images/default-car.png';
                    }}
                    style={{ 
                      width: '100%', 
                      height: '100%', 
                      objectFit: 'cover'
                    }} 
                  />
                  
                  {/* Floating Availability Badge */}
                  <span style={{
                    position: 'absolute',
                    top: '16px',
                    left: '16px',
                    backgroundColor: isAvailable ? '#ff5a00' : '#2d2d30',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: '700',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase'
                  }}>
                    {isAvailable ? 'Available Now' : 'Rented'}
                  </span>

                  {/* Price Badge */}
                  <div style={{
                    position: 'absolute',
                    bottom: '16px',
                    right: '16px',
                    backgroundColor: 'rgba(0, 0, 0, 0.85)',
                    backdropFilter: 'blur(10px)',
                    WebkitBackdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '2px'
                  }}>
                    <span style={{ fontSize: '18px', fontWeight: '900', color: '#ff5a00' }}>${displayRate}</span>
                    <span style={{ fontSize: '12px', color: '#aaaaaa' }}>/ day</span>
                  </div>
                </div>

                {/* INFO & SPECIFICATIONS AREA */}
                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  
                  <div style={{ marginBottom: '14px' }}>
                    <h3 style={{ 
                      margin: '0 0 4px 0', 
                      fontSize: '22px', 
                      fontWeight: '900', 
                      color: '#ffffff',
                      letterSpacing: '-0.5px',
                      textTransform: 'uppercase'
                    }}>
                      {displayMake} <span style={{ color: '#ff5a00' }}>{displayModel}</span>
                    </h3>
                    <p style={{ margin: 0, fontSize: '12px', color: '#88888b', fontWeight: '600' }}>
                      {displayType} • Guaranteed Model
                    </p>
                  </div>

                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '10px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                    paddingTop: '16px',
                    marginBottom: '16px'
                  }}>
                    <div style={badgeItemStyle}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                      Year: {displayYear}
                    </div>

                    <div style={badgeItemStyle}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
                      Plate: {displayPlate}
                    </div>

                    <div style={badgeItemStyle}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4l3 3"/></svg>
                      Type: {displayType}
                    </div>

                    <div style={badgeItemStyle}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                      Trans: {displayTrans}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingLeft: '4px', marginBottom: '16px' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"/></svg>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff' }}>Configuration: {displaySeats} Seats</span>
                  </div>

                  {/* Trigger reservation and smooth scroll */}
                  <button 
                    disabled={!isAvailable}
                    onClick={() => isAvailable && handleBookClick(car)}
                    style={{
                      width: '100%',
                      backgroundColor: isAvailable ? '#ff5a00' : '#1e1e21',
                      color: isAvailable ? '#ffffff' : '#555558',
                      border: 'none',
                      padding: '15px 0',
                      fontWeight: '800',
                      fontSize: '14px',
                      borderRadius: '12px',
                      cursor: isAvailable ? 'pointer' : 'not-allowed',
                      transition: 'background 0.2s ease',
                      letterSpacing: '0.5px'
                    }}
                  >
                    {isAvailable ? 'Book Premium Rental' : 'Currently Rented'}
                  </button>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const badgeItemStyle = {
  backgroundColor: '#1c1c1e',
  color: '#d5d5d7',
  fontSize: '11px',
  fontWeight: '700',
  padding: '10px 14px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.03)',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px'
};