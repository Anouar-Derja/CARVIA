import React, { useState, useRef, useEffect } from 'react';

const locations = [
  { name: "Marrakech - Menara Airport", code: "RAK" },
  { name: "Casablanca - Mohammed V Airport", code: "CMN" },
  { name: "Rabat - Rabat-Salé Airport", code: "RBA" },
  { name: "Tangier - Ibn Battouta Airport", code: "TNG" },
  { name: "Agadir - Al Massira Airport", code: "AGA" },
  { name: "Fes - Saïss Airport", code: "FEZ" }
];

// Simple premium dark-theme calendar helper functions
const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function SearchBar({ onSearch }) {
  const [pickup, setPickup] = useState(locations[0]);
  const [returnPt, setReturnPt] = useState(locations[0]);
  
  // Dates stored as clean strings (YYYY-MM-DD)
  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  // UI Dropdown toggles
  const [pickupOpen, setPickupOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [pickupCalOpen, setPickupCalOpen] = useState(false);
  const [returnCalOpen, setReturnCalOpen] = useState(false);

  // Calendar navigation states
  const [pMonth, setPMonth] = useState(6); // July
  const [pYear, setPYear] = useState(2026);
  const [rMonth, setRMonth] = useState(6); // July
  const [rYear, setRYear] = useState(2026);

  const pickupRef = useRef(null);
  const returnRef = useRef(null);
  const pickupCalRef = useRef(null);
  const returnCalRef = useRef(null);

  // Close all custom dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (pickupRef.current && !pickupRef.current.contains(event.target)) setPickupOpen(false);
      if (returnRef.current && !returnRef.current.contains(event.target)) setReturnOpen(false);
      if (pickupCalRef.current && !pickupCalRef.current.contains(event.target)) setPickupCalOpen(false);
      if (returnCalRef.current && !returnCalRef.current.contains(event.target)) setReturnCalOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = async () => {
    if (!pickupDate || !returnDate) {
      alert("Please choose both Pick-Up and Return dates.");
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

  // Renders a custom, responsive dark calendar widget
  const renderCalendar = (month, year, setMonth, setYear, selectedDate, onSelectDate, closeCalendar) => {
    const daysInMonth = getDaysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);
    const days = [];

    // Empty blank spacers for days of the week leading up to the 1st
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} style={{ width: '32px', height: '32px' }} />);
    }

    // Interactive day grid cells
    for (let day = 1; day <= daysInMonth; day++) {
      const dateString = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isSelected = selectedDate === dateString;
      days.push(
        <div
          key={day}
          onClick={() => {
            onSelectDate(dateString);
            closeCalendar();
          }}
          style={{
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            backgroundColor: isSelected ? '#ff5a00' : 'transparent',
            color: isSelected ? '#ffffff' : '#e4e4e7',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            if (!isSelected) {
              e.currentTarget.style.backgroundColor = 'rgba(255, 90, 0, 0.15)';
              e.currentTarget.style.color = '#ff5a00';
            }
          }}
          onMouseLeave={(e) => {
            if (!isSelected) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#e4e4e7';
            }
          }}
        >
          {day}
        </div>
      );
    }

    const changeMonth = (direction) => {
      if (direction === 'prev') {
        if (month === 0) {
          setMonth(11);
          setYear(year - 1);
        } else {
          setMonth(month - 1);
        }
      } else {
        if (month === 11) {
          setMonth(0);
          setYear(year + 1);
        } else {
          setMonth(month + 1);
        }
      }
    };

    return (
      <div style={calendarDropdownStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
          <button onClick={() => changeMonth('prev')} style={calArrowButtonStyle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="15 18 9 12 15 6"></polyline></svg>
          </button>
          <span style={{ fontSize: '13px', fontWeight: '800', color: '#ffffff' }}>
            {monthNames[month]} {year}
          </span>
          <button onClick={() => changeMonth('next')} style={calArrowButtonStyle}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', justifyItems: 'center', marginBottom: '8px' }}>
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
            <span key={d} style={{ fontSize: '10.5px', color: '#555558', fontWeight: '800' }}>{d}</span>
          ))}
          {days}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', width: '100%', position: 'relative', zIndex: 90 }}>
      
      {/* Scrollbar Custom Injector */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 100px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #ff5a00;
          border-radius: 100px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #ff6c1a;
        }
      `}</style>

      <div style={{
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

        {/*  PICKUP POINT DROPDOWN */}
        <div ref={pickupRef} style={{ position: 'relative', flex: 1, cursor: 'pointer',minWidth: 0 }}>
          <div onClick={() => { setPickupOpen(!pickupOpen); setReturnOpen(false); setPickupCalOpen(false); setReturnCalOpen(false); }} style={{ display: 'flex', flexDirection: 'column' }}>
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
            <div className="custom-scrollbar" style={dropdownListStyle}>
              {locations.map((loc) => (
                <div key={loc.code} onClick={() => { setPickup(loc); setPickupOpen(false); }} style={dropdownItemStyle(pickup.code === loc.code)}>
                  {loc.name} ({loc.code})
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={dividerStyle} />

        {/*  RETURN POINT DROPDOWN */}
        <div ref={returnRef} style={{ position: 'relative', flex: 1, cursor: 'pointer',minWidth: 0 }}>
          <div onClick={() => { setReturnOpen(!returnOpen); setPickupOpen(false); setPickupCalOpen(false); setReturnCalOpen(false); }} style={{ display: 'flex', flexDirection: 'column' }}>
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
            <div className="custom-scrollbar" style={dropdownListStyle}>
              {locations.map((loc) => (
                <div key={loc.code} onClick={() => { setReturnPt(loc); setReturnOpen(false); }} style={dropdownItemStyle(returnPt.code === loc.code)}>
                  {loc.name} ({loc.code})
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={dividerStyle} />

        {/* PREMIUM CUSTOM PICKUP DATE SELECTOR */}
        <div ref={pickupCalRef} style={{ position: 'relative', flex: 1, cursor: 'pointer',minWidth: 0 }}>
          <div onClick={() => { setPickupCalOpen(!pickupCalOpen); setPickupOpen(false); setReturnOpen(false); setReturnCalOpen(false); }} style={{ display: 'flex', flexDirection: 'column' }}>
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

          {pickupCalOpen && renderCalendar(pMonth, pYear, setPMonth, setPYear, pickupDate, setPickupDate, () => setPickupCalOpen(false))}
        </div>

        <div style={dividerStyle} />

        {/* 📅 PREMIUM CUSTOM RETURN DATE SELECTOR */}
        <div ref={returnCalRef} style={{ position: 'relative', flex: 1, cursor: 'pointer',minWidth: 0 }}>
          <div onClick={() => { setReturnCalOpen(!returnCalOpen); setPickupOpen(false); setReturnOpen(false); setPickupCalOpen(false); }} style={{ display: 'flex', flexDirection: 'column' }}>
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

          {returnCalOpen && renderCalendar(rMonth, rYear, setRMonth, setRYear, returnDate, setReturnDate, () => setReturnCalOpen(false))}
        </div>

        {/* PREMIUM GLOWING SEARCH BUTTON */}
        <button 
          onClick={handleSearchSubmit}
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
            gap: '8px',
            boxShadow: '0 4px 15px rgba(255, 90, 0, 0.35)',
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#ff6c1a';
            e.currentTarget.style.transform = 'scale(1.03)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#ff5a00';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          
        </button>

      </div>
    </div>
  );
}

// 🖤 LUXURY STYLING SCHEMES
const dividerStyle = {
  width: '1px',
  height: '36px',
  backgroundColor: 'rgba(255, 255, 255, 0.08)'
};

const dropdownListStyle = {
  position: 'absolute',
  top: 'calc(100% + 18px)',
  left: '-12px',
  width: '260px',
  maxHeight: '250px',
  backgroundColor: '#121214',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '12px',
  overflowY: 'auto',
  boxShadow: '0 25px 50px rgba(0,0,0,0.8)',
  zIndex: 120,
  padding: '6px',
  boxSizing: 'border-box'
};

const dropdownItemStyle = (selected) => ({
  padding: '12px 14px',
  borderRadius: '8px',
  fontSize: '13px',
  fontWeight: '600',
  color: selected ? '#ff5a00' : '#d5d5d7',
  background: selected ? 'rgba(255, 90, 0, 0.08)' : 'transparent',
  transition: 'all 0.1s ease',
  marginBottom: '2px',
  cursor: 'pointer'
});

const calendarDropdownStyle = {
  position: 'absolute',
  top: 'calc(100% + 18px)',
  left: '50%',
  transform: 'translateX(-50%)',
  width: '280px',
  backgroundColor: '#121214',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  borderRadius: '16px',
  boxShadow: '0 25px 50px rgba(0,0,0,0.8)',
  zIndex: 120,
  padding: '18px',
  boxSizing: 'border-box'
};

const calArrowButtonStyle = {
  background: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.06)',
  borderRadius: '6px',
  color: '#ffffff',
  width: '26px',
  height: '26px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'all 0.2s'
};