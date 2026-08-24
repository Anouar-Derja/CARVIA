import React, { useState, useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

const locations = [
  { name: "Marrakech - Menara Airport", code: "RAK" },
  { name: "Casablanca - Mohammed V Airport", code: "CMN" },
  { name: "Rabat - Rabat-Salé Airport", code: "RBA" },
  { name: "Tangier - Ibn Battouta Airport", code: "TNG" },
  { name: "Agadir - Al Massira Airport", code: "AGA" },
  { name: "Fes - Saïss Airport", code: "FEZ" }
];

export default function SearchBar({ onSearch }) {
  const currentDate = new Date();
  const today = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());

  const [pickup, setPickup] = useState(locations[0]);
  const [returnPt, setReturnPt] = useState(locations[0]);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  const [pickupOpen, setPickupOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [pickupCalOpen, setPickupCalOpen] = useState(false);
  const [returnCalOpen, setReturnCalOpen] = useState(false);

  const [isMobile, setIsMobile] = useState(false);

  const [pMonth, setPMonth] = useState(currentDate.getMonth());
  const [pYear, setPYear] = useState(currentDate.getFullYear());
  const [rMonth, setRMonth] = useState(currentDate.getMonth());
  const [rYear, setRYear] = useState(currentDate.getFullYear());

  const pickupRef = useRef(null);
  const returnRef = useRef(null);
  const pickupCalRef = useRef(null);
  const returnCalRef = useRef(null);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 850);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMobile) return;
      if (pickupRef.current && !pickupRef.current.contains(e.target)) setPickupOpen(false);
      if (returnRef.current && !returnRef.current.contains(e.target)) setReturnOpen(false);
      if (pickupCalRef.current && !pickupCalRef.current.contains(e.target)) setPickupCalOpen(false);
      if (returnCalRef.current && !returnCalRef.current.contains(e.target)) setReturnCalOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile]);

  const handleSearchSubmit = async () => {
    if (!pickupDate || !returnDate) {
      Swal.fire({
        title: 'Dates Required',
        text: 'Please choose both Pick-Up and Return dates.',
        icon: 'warning',
        iconColor: '#ff5a00',
        background: '#16171a',
        color: '#ffffff',
        confirmButtonText: 'Got It',
        buttonsStyling: false,
        customClass: {
          popup: 'custom-swal-popup',
          title: 'custom-swal-title',
          confirmButton: 'custom-swal-button'
        }
      });
      return;
    }

    const queryParams = new URLSearchParams({
      pickupLocation: `${pickup.name} (${pickup.code})`,
      returnLocation: `${returnPt.name} (${returnPt.code})`,
      startDate: pickupDate,
      endDate: returnDate
    }).toString();

    try {
      const response = await fetch(`http://localhost:65034/api/vehicles/search?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      
      if (response.ok) {
        const matchingCars = await response.json();
        if (onSearch) {
          onSearch({
            pickupLocation: pickup.name,
            returnLocation: returnPt.name,
            startDate: pickupDate,
            endDate: returnDate,
            filteredCars: matchingCars
          });
        }
      }
    } catch (error) {
      console.error("Error communicating with SQL Server:", error);
    }
  };

  const closeAll = () => {
    setPickupOpen(false);
    setReturnOpen(false);
    setPickupCalOpen(false);
    setReturnCalOpen(false);
  };

 const renderLocationModal = (title, currentLoc, onSelect, onClose) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.78)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      animation: 'fadeIn 0.2s ease-out',
    }}
    onClick={onClose}
  >
    <div
      style={{
        backgroundColor: '#111215',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '24px',

        // Better mobile width
        width: '100%',
        maxWidth: '430px',

        // Prevent the modal from becoming too tall
        maxHeight: 'min(78vh, 560px)',

        padding: '18px 16px 16px',
        boxShadow: '0 30px 60px rgba(0,0,0,0.95)',
        boxSizing: 'border-box',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        animation: 'fadeIn 0.25s ease-out',
      }}
      onClick={(e) => e.stopPropagation()}
    >

      {/* Drag handle */}
      <div
        style={{
          width: '36px',
          height: '4px',
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '2px',
          margin: '0 auto 14px',
          flexShrink: 0,
        }}
      />

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
          flexShrink: 0,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <span
            style={{
              fontSize: '9px',
              color: '#ff5a00',
              fontWeight: '800',
              letterSpacing: '1.2px',
              textTransform: 'uppercase',
            }}
          >
            Carvia Locations
          </span>

          <h3
            style={{
              fontSize: '19px',
              fontWeight: '800',
              color: '#ffffff',
              margin: '3px 0 0',
              lineHeight: 1.2,
            }}
          >
            {title}
          </h3>
        </div>

        <button
          onClick={onClose}
          aria-label="Close location selector"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '50%',
            width: '32px',
            height: '32px',
            minWidth: '32px',
            color: '#aaa',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '13px',
            flexShrink: 0,
          }}
        >
          ✕
        </button>
      </div>

      {/* Locations */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '7px',

          // Scroll only the list
          overflowY: 'auto',
          minHeight: 0,

          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          paddingRight: '2px',
        }}
        className="hide-scrollbar"
      >
        {locations.map((loc) => {
          const isSelected = currentLoc.code === loc.code;

          const cityName = loc.name.split(' - ')[0];
          const airportName = loc.name.split(' - ')[1] || '';

          return (
            <button
              key={loc.code}
              type="button"
              onClick={() => {
                onSelect(loc);
                onClose();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',

                padding: '10px 12px',

                borderRadius: '16px',

                border: isSelected
                  ? '1px solid #ff5a00'
                  : '1px solid rgba(255, 255, 255, 0.06)',

                backgroundColor: isSelected
                  ? 'rgba(255, 90, 0, 0.10)'
                  : 'rgba(255, 255, 255, 0.03)',

                cursor: 'pointer',
                transition: 'all 0.15s ease',
                textAlign: 'left',
                boxSizing: 'border-box',
                flexShrink: 0,
              }}
            >

              {/* Airport code */}
              <div
                style={{
                  backgroundColor: isSelected
                    ? '#ff5a00'
                    : 'rgba(255, 255, 255, 0.08)',

                  color: isSelected
                    ? '#ffffff'
                    : '#ff5a00',

                  fontWeight: '800',
                  fontSize: '11px',

                  borderRadius: '10px',

                  width: '44px',
                  minWidth: '44px',
                  height: '36px',

                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',

                  flexShrink: 0,
                }}
              >
                {loc.code}
              </div>

              {/* Location text */}
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <div
                  style={{
                    fontSize: '14px',
                    fontWeight: '700',
                    color: '#ffffff',
                    lineHeight: 1.25,
                  }}
                >
                  {cityName}
                </div>

                <div
                  style={{
                    fontSize: '10.5px',
                    color: '#85858b',
                    marginTop: '3px',

                    // IMPORTANT:
                    // allow long airport names to wrap
                    whiteSpace: 'normal',
                    overflow: 'visible',
                    textOverflow: 'clip',

                    lineHeight: 1.3,
                  }}
                >
                  {airportName}
                </div>
              </div>

              {/* Selected check */}
              {isSelected && (
                <div
                  style={{
                    width: '22px',
                    height: '22px',
                    minWidth: '22px',
                    borderRadius: '50%',
                    backgroundColor: '#ff5a00',

                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',

                    flexShrink: 0,
                  }}
                >
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="3.5"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              )}

            </button>
          );
        })}
      </div>
    </div>
  </div>
);

  const handlePrevMonth = (month, setMonth, year, setYear) => {
    const isCurrentMonth = month === currentDate.getMonth() && year === currentDate.getFullYear();
    if (isCurrentMonth) return;

    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const handleNextMonth = (month, setMonth, year, setYear) => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const renderCalendar = (month, year, setMonth, setYear, selectedDate, setSelectedDate, onClose, minAllowedDate = today) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    
    const isCurrentMonthView = month === currentDate.getMonth() && year === currentDate.getFullYear();

    // --- MOBILE CALENDAR UI ---
    if (isMobile) {
      return (
        <div 
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }} 
          onClick={onClose}
        >
          <div 
            style={{
              backgroundColor: '#16171a',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '24px',
              width: '100%',
              maxWidth: '340px',
              padding: '20px 16px',
              boxShadow: '0 25px 50px rgba(0,0,0,0.85)',
              boxSizing: 'border-box',
              overflow: 'hidden'
            }} 
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px' }}>
              <button 
                onClick={() => handlePrevMonth(month, setMonth, year, setYear)} 
                disabled={isCurrentMonthView}
                style={{ background: 'none', border: 'none', color: isCurrentMonthView ? 'rgba(255,255,255,0.15)' : '#ff5a00', cursor: isCurrentMonthView ? 'not-allowed' : 'pointer', fontWeight: '800', fontSize: '20px', padding: '0 8px' }}
              >‹</button>
              <span style={{ color: '#ffffff', fontSize: '15px', fontWeight: '800' }}>
                {new Date(year, month).toLocaleString('default', { month: 'long' })} {year}
              </span>
              <button onClick={() => handleNextMonth(month, setMonth, year, setYear)} style={{ background: 'none', border: 'none', color: '#ff5a00', cursor: 'pointer', fontWeight: '800', fontSize: '20px', padding: '0 8px' }}>›</button>
            </div>

            {/* Mobile Days Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '4px', textAlign: 'center', justifyItems: 'center', width: '100%' }}>
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, idx) => (
                <span key={idx} style={{ fontSize: '12px', color: '#ff5a00', fontWeight: '800', marginBottom: '6px', width: '100%' }}>{d}</span>
              ))}
              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} style={{ width: '100%', aspectRatio: '1' }} />
              ))}
              {days.map((day) => {
                const dateObj = new Date(year, month, day);
                const isPast = dateObj < minAllowedDate;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const isSel = selectedDate === dateStr;

                return (
                  <button
                    key={day}
                    disabled={isPast}
                    onClick={() => { if (!isPast) { setSelectedDate(dateStr); onClose(); } }}
                    style={{
                      width: '100%',
                      maxWidth: '36px',
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: isSel ? '#ff5a00' : 'transparent',
                      color: isPast ? '#4a4b50' : isSel ? '#ffffff' : '#d1d1d6',
                      border: 'none',
                      borderRadius: '50%',
                      fontSize: '13px',
                      fontWeight: '700',
                      cursor: isPast ? 'not-allowed' : 'pointer',
                      padding: 0
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // --- DESKTOP CALENDAR UI ---
    return (
      <div style={{ position: 'absolute', top: 'calc(100% + 14px)', left: '50%', transform: 'translateX(-50%)', zIndex: 120 }} onClick={(e) => e.stopPropagation()}>
        <div style={{
          backgroundColor: '#16171a',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          width: '320px',
          padding: '18px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.85)',
          boxSizing: 'border-box',
          overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '10px' }}>
            <button 
              onClick={() => handlePrevMonth(month, setMonth, year, setYear)} 
              disabled={isCurrentMonthView}
              style={{ background: 'none', border: 'none', color: isCurrentMonthView ? 'rgba(255,255,255,0.15)' : '#ff5a00', cursor: isCurrentMonthView ? 'not-allowed' : 'pointer', fontWeight: '800', fontSize: '18px', padding: '0 6px' }}
            >‹</button>
            <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: '800', letterSpacing: '0.3px' }}>
              {new Date(year, month).toLocaleString('default', { month: 'long' })} {year}
            </span>
            <button onClick={() => handleNextMonth(month, setMonth, year, setYear)} style={{ background: 'none', border: 'none', color: '#ff5a00', cursor: 'pointer', fontWeight: '800', fontSize: '18px', padding: '0 6px' }}>›</button>
          </div>

          {/* Desktop Days Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '4px', justifyItems: 'center', width: '100%' }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d, idx) => (
              <span key={idx} style={{ fontSize: '11px', color: '#ff5a00', fontWeight: '800', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '24px' }}>{d}</span>
            ))}
            {Array.from({ length: firstDayIndex }).map((_, idx) => (
              <div key={`empty-${idx}`} style={{ width: '100%', aspectRatio: '1' }} />
            ))}
            {days.map((day) => {
              const dateObj = new Date(year, month, day);
              const isPast = dateObj < minAllowedDate;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSel = selectedDate === dateStr;

              return (
                <button
                  key={day}
                  disabled={isPast}
                  onClick={() => { if (!isPast) { setSelectedDate(dateStr); onClose(); } }}
                  style={{
                    width: '100%',
                    maxWidth: '34px',
                    aspectRatio: '1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isSel ? '#ff5a00' : 'transparent',
                    color: isPast ? '#4a4b50' : isSel ? '#ffffff' : '#d1d1d6',
                    border: 'none',
                    borderRadius: '50%',
                    fontSize: '12px',
                    fontWeight: '700',
                    cursor: isPast ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s ease',
                    padding: 0
                  }}
                  onMouseEnter={(e) => {
                    if (!isPast && !isSel) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 90, 0, 0.15)';
                      e.currentTarget.style.color = '#ff5a00';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isPast && !isSel) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#d1d1d6';
                    }
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const dividerStyle = {
    width: '1px',
    height: '32px',
    backgroundColor: 'rgba(255, 255, 255, 0.08)'
  };

  const minReturnDate = pickupDate ? new Date(pickupDate) : today;

  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%', position: 'relative', zIndex: 90 }}>
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); border-radius: 100px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #ff5a00; border-radius: 100px; }

        /* SweetAlert2 Glassmorphism Styling */
        .custom-swal-popup {
          border: 1px solid rgba(255, 255, 255, 0.12) !important;
          border-radius: 24px !important;
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.9) !important;
          padding: 24px !important;
          backdrop-filter: blur(16px) !important;
        }

        .custom-swal-title {
          font-size: 20px !important;
          font-weight: 800 !important;
          color: #ffffff !important;
        }

        .custom-swal-button {
          background-color: #ff5a00 !important;
          color: #ffffff !important;
          font-size: 14px !important;
          font-weight: 800 !important;
          padding: 12px 32px !important;
          border-radius: 50px !important;
          border: none !important;
          cursor: pointer !important;
          box-shadow: 0 4px 15px rgba(255, 90, 0, 0.35) !important;
          transition: transform 0.15s ease, background-color 0.15s ease !important;
          margin-top: 10px !important;
        }

        .custom-swal-button:hover {
          background-color: #e04f00 !important;
          transform: translateY(-1px);
        }
      `}</style>

      <div className="search-bar-container" style={{
        background: 'linear-gradient(135deg, rgba(26,26,30,.92), rgba(14,14,18,.92))',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '100px',
        padding: '12px 24px 12px 36px',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        width: '95%',
        maxWidth: '1200px',
        boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
        boxSizing: 'border-box'
      }}>

        {/* PICKUP POINT */}
        <div ref={pickupRef} className="search-field-box" style={{ position: 'relative', flex: 1, cursor: 'pointer', minWidth: 0 }}>
          <div onClick={() => { closeAll(); setPickupOpen(true); }} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <span style={{ fontSize: '10px', color: '#88888b', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Pickup Point</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '170px' }}>
                {pickup.name.split(' - ')[0]} <span style={{ color: '#ff5a00' }}>({pickup.code})</span>
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
          </div>

          {pickupOpen && (
            isMobile ? (
              renderLocationModal('Select Pickup', pickup, setPickup, () => setPickupOpen(false))
            ) : (
              <div className="custom-scrollbar" style={{
                position: 'absolute', top: 'calc(100% + 14px)', left: 0, backgroundColor: '#16171a',
                border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '8px', zIndex: 120, width: '280px', maxHeight: '280px', overflowY: 'auto',
                boxShadow: '0 25px 50px rgba(0,0,0,0.85)'
              }}>
                {locations.map((loc) => (
                  <div key={loc.code} onClick={() => { setPickup(loc); setPickupOpen(false); }} style={{
                    padding: '12px 14px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', borderRadius: '8px',
                    color: pickup.code === loc.code ? '#ff5a00' : '#ffffff', backgroundColor: pickup.code === loc.code ? 'rgba(255,90,0,0.08)' : 'transparent',
                    marginBottom: '2px', transition: 'all 0.1s ease'
                  }}>
                    {loc.name} ({loc.code})
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        <div className="search-divider" style={dividerStyle} />

        {/* RETURN POINT */}
        <div ref={returnRef} className="search-field-box" style={{ position: 'relative', flex: 1, cursor: 'pointer', minWidth: 0 }}>
          <div onClick={() => { closeAll(); setReturnOpen(true); }} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
              <span style={{ fontSize: '10px', color: '#88888b', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Return Point</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '4px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '170px' }}>
                {returnPt.name.split(' - ')[0]} <span style={{ color: '#ff5a00' }}>({returnPt.code})</span>
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
          </div>

          {returnOpen && (
            isMobile ? (
              renderLocationModal('Select Return', returnPt, setReturnPt, () => setReturnOpen(false))
            ) : (
              <div className="custom-scrollbar" style={{
                position: 'absolute', top: 'calc(100% + 14px)', left: 0, backgroundColor: '#16171a',
                border: '1px solid rgba(255, 255, 255, 0.12)', borderRadius: '16px', padding: '8px', zIndex: 120, width: '280px', maxHeight: '280px', overflowY: 'auto',
                boxShadow: '0 25px 50px rgba(0,0,0,0.85)'
              }}>
                {locations.map((loc) => (
                  <div key={loc.code} onClick={() => { setReturnPt(loc); setReturnOpen(false); }} style={{
                    padding: '12px 14px', cursor: 'pointer', fontSize: '13px', fontWeight: '700', borderRadius: '8px',
                    color: returnPt.code === loc.code ? '#ff5a00' : '#ffffff', backgroundColor: returnPt.code === loc.code ? 'rgba(255,90,0,0.08)' : 'transparent',
                    marginBottom: '2px', transition: 'all 0.1s ease'
                  }}>
                    {loc.name} ({loc.code})
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        <div className="search-divider" style={dividerStyle} />

        {/* PICKUP DATE */}
        <div ref={pickupCalRef} className="search-field-box" style={{ position: 'relative', flex: 1, cursor: 'pointer', minWidth: 0 }}>
          <div onClick={() => { closeAll(); setPickupCalOpen(true); }} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <span style={{ fontSize: '10px', color: '#88888b', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Pick-Up Date</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: pickupDate ? '#ffffff' : '#88888b' }}>
                {pickupDate ? pickupDate : "Select date"}
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
          </div>

          {pickupCalOpen && renderCalendar(pMonth, pYear, setPMonth, setPYear, pickupDate, setPickupDate, () => setPickupCalOpen(false), today)}
        </div>

        <div className="search-divider" style={dividerStyle} />

        {/* RETURN DATE */}
        <div ref={returnCalRef} className="search-field-box" style={{ position: 'relative', flex: 1, cursor: 'pointer', minWidth: 0 }}>
          <div onClick={() => { closeAll(); setReturnCalOpen(true); }} style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <span style={{ fontSize: '10px', color: '#88888b', fontWeight: '800', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Return Date</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: returnDate ? '#ffffff' : '#88888b' }}>
                {returnDate ? returnDate : "Select date"}
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
          </div>

          {returnCalOpen && renderCalendar(rMonth, rYear, setRMonth, setRYear, returnDate, setReturnDate, () => setReturnCalOpen(false), minReturnDate)}
        </div>

        {/* SUBMIT BUTTON */}
        <button
          onClick={handleSearchSubmit}
          className="search-submit-btn"
          style={{
            backgroundColor: '#ff5a00',
            border: 'none',
            borderRadius: '50px',
            color: '#ffffff',
            padding: '14px 28px',
            fontSize: '14px',
            fontWeight: '800',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: '0 4px 15px rgba(255, 90, 0, 0.35)',
            whiteSpace: 'nowrap'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <span className="search-btn-label">Search</span>
        </button>

      </div>
    </div>
  );
}