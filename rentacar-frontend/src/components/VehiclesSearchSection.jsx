import React, { useState, useEffect } from 'react';
import { getCarImage } from '../utils/carHelpers';
import ReservePage from './ReservePage';

export default function VehiclesSearchSection({ carsList = [], onBookingSuccess ,isAuthenticated,onRequireLogin}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("Lowest price");
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [carToReserve, setCarToReserve] = useState(null);

  // Auto-scroll to top smoothly when a vehicle is selected for reservation
  useEffect(() => {
    if (carToReserve) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [carToReserve]);

  const [activeSelections, setActiveSelections] = useState({
    type: "All",
    transmission: "All", 
    seatBracket: "All",
    yearMin: "All",
    rateMax: 2000
  });

  const [appliedCriteria, setAppliedCriteria] = useState({
    type: "All",
    transmission: "All", 
    seatBracket: "All",
    yearMin: "All",
    rateMax: 2000
  });

  // Helper function to safely extract transmission string
  const formatTransmission = (car) => {
    const rawTrans = 
      car.transmission || 
      car.Transmission || 
      car.trans || 
      car.Trans || 
      car.gearbox || 
      car.Gearbox || 
      car.transmissionType || 
      car.TransmissionType;

    if (rawTrans) return rawTrans;

    const make = (car.make || car.Make || "").toLowerCase();
    const model = (car.model || car.Model || "").toLowerCase();
    const type = (car.type || car.Type || "").toLowerCase();

    if (make.includes("tesla") || model.includes("ev") || model.includes("taycan") || model.includes("id.4") ||
      model.includes("etron") || model.includes("i4") || model.includes("ev6") || model.includes("lucid") ||
      model.includes("eqb") || model.includes("zoe") || model.includes("e-tron") || model.includes("ioniq") ||
      model.includes("ev9") || model.includes("id.3") || model.includes("eqc") || model.includes("eqe") ||
      model.includes("leaf") || type.includes("electric")) {
      return "Electric";
    }

    return "Manual";
  };

  const safeCarsList = carsList || [];

  const filteredCars = safeCarsList.filter(car => {
    const isDeleted = car.isDeleted ?? car.IsDeleted;

     if (
  isDeleted === true ||
  isDeleted === 1 ||
  isDeleted === "1" ||
  String(isDeleted).toLowerCase() === "true"
) {
  return false;
}

    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || (
      (car.make || car.Make || "").toLowerCase().includes(query) ||
      (car.model || car.Model || "").toLowerCase().includes(query)
    );

    const dbType = (car.type || car.Type || "Sports Coupe").toLowerCase();
    const dbSeats = parseInt(car.seats || car.Seats || 4);
    const dbYear = parseInt(car.year || car.Year || 2009);
    const dbRate = parseFloat(car.dailyRate || car.DailyRate || 0);

    const matchesType = appliedCriteria.type === "All" || dbType === appliedCriteria.type.toLowerCase();
    const matchesYear = appliedCriteria.yearMin === "All" || dbYear >= parseInt(appliedCriteria.yearMin);
    const matchesRate = dbRate <= parseFloat(appliedCriteria.rateMax);
    
    const displayTrans = formatTransmission(car).toLowerCase();
    const matchesTransmission = 
      appliedCriteria.transmission === "All" || 
      displayTrans === appliedCriteria.transmission.toLowerCase();

    let matchesSeats = true;
    if (appliedCriteria.seatBracket === "2-4") {
      matchesSeats = dbSeats >= 2 && dbSeats <= 4;
    } else if (appliedCriteria.seatBracket === "6") {
      matchesSeats = dbSeats >= 6;
    }

    return matchesSearch && matchesType && matchesTransmission && matchesYear && matchesRate && matchesSeats;
  });

  const sortedCars = [...filteredCars].sort((a, b) => {
    const rateA = a.dailyRate || a.DailyRate || 0;
    const rateB = b.dailyRate || b.DailyRate || 0;
    if (sortBy === "Lowest price") return rateA - rateB;
    if (sortBy === "Highest price") return rateB - rateA;
    return (b.id || b.Id) - (a.id || a.Id);
  });

  const handleApplyFilters = () => {
    setAppliedCriteria(activeSelections);
    setIsFilterModalOpen(false);
  };

  const handleResetFilters = () => {
    const cleared = { type: "All", transmission: "All", seatBracket: "All", yearMin: "All", rateMax: 2000 };
    setActiveSelections(cleared);
    setAppliedCriteria(cleared);
  };

 const handleFinalizeReservation = async (completedPayload) => {
  try {
    if (onBookingSuccess) {
      await onBookingSuccess(completedPayload);
    }

    // Only leave ReservePage if booking succeeded
    setCarToReserve(null);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });

  } catch (error) {
    console.error("Error completing reservation:", error);

    // Keep ReservePage open if booking failed
    throw error;
  }
};

  // Render ReservePage with top padding to clear fixed header bar
  if (carToReserve) {
    return (
      <div style={{ paddingTop: '100px', minHeight: '100vh', background: '#000000', paddingBottom: '60px' }}>
        <ReservePage 
          car={carToReserve} 
          onBack={() => {
            setCarToReserve(null);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }} 
          onConfirm={handleFinalizeReservation} 
        />
      </div>
    );
  }

  return (
    <div style={showroomContainerStyle}>
      <style>{`
        .pill-filter-chip {
          background: #111113;
          color: #88888b;
          border: 1px solid rgba(255, 255, 255, 0.04);
          padding: 10px 22px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
        }
        .pill-filter-chip:hover {
          color: #ffffff;
          border-color: rgba(255, 255, 255, 0.1);
          background-color: #1a1a1f;
        }
        .pill-filter-chip.orange-active {
          background: #ff5a00;
          color: #ffffff;
          border-color: #ff5a00;
        }
        
        .studio-car-card {
          background: #111113;
          border: 1px solid rgba(255, 255, 255, 0.02);
          border-radius: 24px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          position: relative;
          height: 100%;
          box-sizing: border-box;
          transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .studio-car-card:hover {
          border-color: rgba(255, 90, 0, 0.2);
          box-shadow: 0 25px 45px rgba(0, 0, 0, 0.6);
        }
        
        .card-top-header-row {
          min-height: 28px;
          margin-bottom: 12px;
          display: flex;
          align-items: center;
        }
        .card-availability-tag {
          background: #ff5a00;
          color: #ffffff;
          font-size: 10px;
          font-weight: 900;
          padding: 6px 12px;
          border-radius: 30px;
          display: inline-block;
          letter-spacing: 0.5px;
        }
        .card-rented-tag {
          background: #242428 !important;
          color: #666668 !important;
        }

        .card-title-box {
          min-height: 58px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          margin-bottom: 8px;
        }
        .card-model-heading {
          font-size: 18px;
          font-weight: 900;
          margin: 0;
          letter-spacing: -0.3px;
          text-transform: uppercase;
          line-height: 1.3;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          word-break: break-word;
        }

        .studio-img-container {
          width: 100%;
          height: 190px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 16px 0;
          overflow: hidden;
          border-radius: 16px;
          background: #18181b;
          border: 1px solid rgba(255, 255, 255, 0.02);
        }
        .studio-vehicle-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .card-spec-grid-layout {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-top: 12px;
        }
        .search-input-field {
          width: 100%;
          max-width: 320px;
          background: #111113;
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 12px;
          padding: 12px 18px;
          font-size: 13px;
          outline: none;
          color: #ffffff;
        }
        .search-input-field:focus { border-color: #ff5a00; }

        .price-metrics-block-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.04);
          padding-top: 18px;
          margin-top: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .card-action-orange-rent-btn {
          background: #ff5a00;
          color: #ffffff;
          border: none;
          border-radius: 12px;
          padding: 12px 24px;
          font-size: 13px;
          font-weight: 800;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 0.2s ease;
        }
        .card-action-orange-rent-btn:hover { background: #ff6a14; }
        .card-action-orange-rent-btn:disabled {
          background: #1c1c1e;
          color: #555558;
          border: 1px solid rgba(255,255,255,0.02);
          cursor: not-allowed;
        }

        .filter-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(8px);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .filter-modal-box {
          background: #111113;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          width: 100%;
          max-width: 480px;
          overflow: hidden;
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.8);
          animation: modalPopIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes modalPopIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .modal-section-title {
          font-size: 12px;
          font-weight: 800;
          color: #88888b;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 20px 0 10px 0;
        }

        .selection-grid-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .modal-select-pill {
          background: #1c1c1e;
          color: #aaaaaa;
          border: 1px solid rgba(255, 255, 255, 0.04);
          padding: 10px 16px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          flex: 1 1 auto;
          text-align: center;
        }
        .modal-select-pill:hover {
          color: #ffffff;
          background: #242428;
        }
        .modal-select-pill.active {
          background: #ff5a00;
          color: #ffffff;
          border-color: #ff5a00;
        }

        .premium-budget-range-slider {
          width: 100%;
          accent-color: #ff5a00;
          cursor: pointer;
        }

        .modal-submit-orange-btn {
          width: 100%;
          background: #ff5a00;
          color: #ffffff;
          border: none;
          border-radius: 14px;
          padding: 14px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: background 0.2s ease;
        }
        .modal-submit-orange-btn:hover {
          background: #ff6a14;
        }
      `}</style>

      {/* Header section */}
      <div style={{ textAlign: 'center', marginBottom: '30px', paddingTop: '120px' }}>
        <h2 style={mainShowroomHeadingStyle}>AVAILABLE <span style={{ color: '#ff5a00' }}>CARS</span></h2>
        <p style={sectionSubtitleStyle}>Browse our premium collection of luxury and sports vehicles.</p>
      </div>

      {/* Filter Control Bar */}
      <div style={topMenuBarStickyStyle}>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', zIndex: 50 }}>
            <button 
              className="pill-filter-chip"
              onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
              style={{ position: 'relative', paddingRight: '26px' }}
            >
              ⇅ Sort: {sortBy}
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: 'absolute', right: '12px', top: '48%' }}><path d="M1 1l4 4 4-4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>

            {isSortDropdownOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 90 }} onClick={() => setIsSortDropdownOpen(false)} />
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, width: '200px', background: '#111113', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', padding: '6px', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {["Lowest price", "Highest price"].map((option) => (
                    <button
                      key={option}
                      onClick={() => { setSortBy(option); setIsSortDropdownOpen(false); }}
                      style={{ background: sortBy === option ? 'rgba(255, 90, 0, 0.15)' : 'transparent', color: sortBy === option ? '#ff5a00' : '#b5b5b5', border: 'none', borderRadius: '8px', padding: '10px 14px', textAlign: 'left', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}
                    >
                      ⇅ {option}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <button className="pill-filter-chip orange-active" onClick={() => setIsFilterModalOpen(true)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line></svg>
            Filters Matrix
          </button>
        </div>

        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search make or model..."
          className="search-input-field"
        />
      </div>

      {/* Grid Display Container */}
      <div style={matrixGridCatalogStyle}>
        {sortedCars.length === 0 ? (
          <div style={emptyShowroomOverlayStyle}>
            <h4 style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', margin: '0 0 8px 0' }}>No vehicles matched filters</h4>
            <p style={{ color: '#88888b', fontSize: '14px', margin: 0 }}>Clear parameters or change your selections.</p>
          </div>
        ) : (
          sortedCars.map((car) => {
            const rawStatus = car.status ?? car.Status;

          const isAvailable = rawStatus === 0 || rawStatus === "0" ||  String(rawStatus).toLowerCase() === "available";
            const displayMake = car.make || car.Make || "Unknown";
            const displayModel = car.model || car.Model || "Edition";
            const displayRate = car.dailyRate || car.DailyRate || 0;
            const displayYear = car.year || car.Year || "2009";
            const displayPlate = car.plateNumber || car.PlateNumber || "263-491-967";
            const displayType = car.type || car.Type || "Sports Coupe";
            const displaySeats = car.seats || car.Seats || 4;
            const displayTrans = formatTransmission(car);

            return (
              <div key={car.id || car.Id} className="studio-car-card">
                
                {/* 1. Header status row */}
                <div className="card-top-header-row">
                  <span className={`card-availability-tag ${!isAvailable ? 'card-rented-tag' : ''}`}>
                    {isAvailable ? 'AVAILABLE NOW' : 'RENTED'}
                  </span>
                </div>

                {/* 2. Fixed-height Title area */}
                <div className="card-title-box">
                  <h3 className="card-model-heading">
                    <span style={{ color: '#ffffff' }}>{displayMake.toUpperCase()} </span>
                    <span style={{ color: '#ff5a00' }}>{displayModel.toUpperCase()}</span>
                  </h3>
                  <p style={cardSubcategoryLabelStyle}>{displayType} • Guaranteed Model</p>
                </div>

                {/* 3. Image Frame */}
                <div className="studio-img-container">
                  <img 
                    src={getCarImage(car)} 
                    alt={`${displayMake} ${displayModel}`} 
                    className="studio-vehicle-img" 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/images/default-car.png';
                    }}
                  />
                </div>

                {/* 4. Specifications Grid */}
                <div className="card-spec-grid-layout">
                  <span style={microBadgeItemStyle}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    Year: {displayYear}
                  </span>
                  <span style={microBadgeItemStyle}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><rect x="2" y="5" width="20" height="14" rx="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line></svg>
                    Plate: {displayPlate}
                  </span>
                  <span style={microBadgeItemStyle}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4l3 3"/></svg>
                    Type: {displayType}
                  </span>
                  <span style={microBadgeItemStyle}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5">
                      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                    </svg>
                    Trans: {displayTrans}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '14px 0 16px 0', paddingLeft: '4px' }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"/></svg>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff' }}>Configuration: {displaySeats} Seats</span>
                </div>

                {/* 5. Bottom Action & Pricing Row */}
                <div className="price-metrics-block-footer">
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={kilometerVerificationTextStyle}>✓ Unlimited kilometers available</span>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '6px' }}>
                      <span style={boldRateNumStyle}>${displayRate}</span>
                      <span style={lightPriceUnitStyle}>/day</span>
                    </div>
                  </div>

                  <button 
                    className="card-action-orange-rent-btn"
                    disabled={!isAvailable}
                    onClick={() => {
                   if (!isAvailable) return;

                       if (!isAuthenticated) {
                          // Tell App.jsx to open Login
                         onRequireLogin();
                          return;
                             }

                                setCarToReserve(car);
                     }}
                  >
                    {isAvailable ? 'Rent' : 'Rented'}
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

      {/* FILTERS MATRIX MODAL */}
      {isFilterModalOpen && (
        <div className="filter-modal-overlay" onClick={() => setIsFilterModalOpen(false)}>
          <div className="filter-modal-box" onClick={(e) => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <button style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '18px', cursor: 'pointer' }} onClick={() => setIsFilterModalOpen(false)}>✕</button>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '900', color: '#ffffff' }}>Filters Matrix</h3>
              <button style={{ background: 'none', border: 'none', color: '#ff5a00', fontSize: '14px', fontWeight: '800', cursor: 'pointer' }} onClick={handleResetFilters}>Clear All</button>
            </div>

            <div style={{ padding: '4px 24px 28px 24px' }}>
              
              <h4 className="modal-section-title">Transmission</h4>
              <div className="selection-grid-row">
                {["All", "Automatic", "Manual"].map(feat => (
                  <button key={feat} className={`modal-select-pill ${activeSelections.transmission === feat ? 'active' : ''}`} onClick={() => setActiveSelections(p=>({...p, transmission: feat}))}>
                    {feat}
                  </button>
                ))}
              </div>

              <h4 className="modal-section-title">Seats Range</h4>
              <div className="selection-grid-row">
                {[
                  { label: "Any Seats", value: "All" },
                  { label: "2 - 4 Seats", value: "2-4" },
                  { label: "6+ Seats", value: "6" }
                ].map(bracket => (
                  <button key={bracket.value} className={`modal-select-pill ${activeSelections.seatBracket === bracket.value ? 'active' : ''}`} onClick={() => setActiveSelections(p=>({...p, seatBracket: bracket.value}))}>
                    {bracket.label}
                  </button>
                ))}
              </div>

              <h4 className="modal-section-title">Minimum Production Year</h4>
              <div className="selection-grid-row">
                {["All", "2009", "2010", "2020", "2024"].map(yr => (
                  <button key={yr} className={`modal-select-pill ${activeSelections.yearMin === yr ? 'active' : ''}`} onClick={() => setActiveSelections(p=>({...p, yearMin: yr}))}>
                    {yr === "All" ? "Any Year" : `${yr}+`}
                  </button>
                ))}
              </div>

              <h4 className="modal-section-title">Maximum Daily Budget</h4>
              <div style={{ background: '#1c1c1e', padding: '16px 20px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.02)' }}>
                <input 
                  type="range" 
                  min="100" 
                  max="2000" 
                  value={activeSelections.rateMax} 
                  onChange={(e) => setActiveSelections(p => ({ ...p, rateMax: parseInt(e.target.value) }))}
                  className="premium-budget-range-slider"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <div style={{ background: '#111113', padding: '10px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: '700', color: '#aaaaaa', border: '1px solid rgba(255,255,255,0.04)' }}>
                    $ 100
                  </div>
                  <span style={{ color: '#666668', fontWeight: '900' }}>-</span>
                  <div style={{ background: '#111113', padding: '10px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: '700', color: '#ff5a00', border: '1px solid #ff5a00' }}>
                    $ {activeSelections.rateMax}
                  </div>
                </div>
              </div>

            </div>

            <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.05)', backgroundColor: '#151518' }}>
              <button className="modal-submit-orange-btn" onClick={handleApplyFilters}>
                Apply & Show Offers
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

const showroomContainerStyle = {
  backgroundColor: '#000000',
  minHeight: '100vh',
  padding: '20px clamp(12px, 4vw, 40px) 140px'
};const topMenuBarStickyStyle = { maxWidth: '1200px', margin: '0 auto 24px auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#111113', padding: '16px 24px', borderRadius: '16px', border: '1px solid rgba(255, 255, 255, 0.03)' };
const matrixGridCatalogStyle = {
  maxWidth: '1200px',
  margin: '0 auto',
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))',
  gap: '30px'
};const cardSubcategoryLabelStyle = { fontSize: '12px', color: '#88888b', fontWeight: '600', margin: '4px 0 0 0' };
const microBadgeItemStyle = { backgroundColor: '#1c1c1e', color: '#d5d5d7', fontSize: '11px', fontWeight: '700', padding: '8px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.02)', display: 'inline-flex', alignItems: 'center', gap: '6px' };
const kilometerVerificationTextStyle = { fontSize: '11px', color: '#22c55e', fontWeight: '700' };
const boldRateNumStyle = { fontSize: '22px', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.5px' };
const lightPriceUnitStyle = { fontSize: '12px', color: '#88888b', fontWeight: '600', marginRight: '8px' };
const mainShowroomHeadingStyle = { fontSize: '38px', fontWeight: '900', color: '#ffffff', margin: '0 0 6px 0', letterSpacing: '-1px' };
const sectionSubtitleStyle = { fontSize: '14px', color: '#b5b5b5', margin: 0, fontWeight: '500' };
const emptyShowroomOverlayStyle = { textAlign: 'center', padding: '100px 0', width: '100%', gridColumn: '1 / -1' };