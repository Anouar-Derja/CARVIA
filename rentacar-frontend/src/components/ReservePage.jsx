import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { getCarImage } from '../utils/carHelpers';
import { secureRequest } from '../services/api'; 
import Swal from 'sweetalert2';
import { Calendar, User, CheckCircle2, CreditCard } from 'lucide-react';

export default function ReservePage({ car, onBack, onConfirm }) {
  const [currentStep, setCurrentStep] = useState(1); 
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [availabilityError, setAvailabilityError] = useState(null);
  
  const [driverForm, setDriverForm] = useState({
    FirstName: '',
    LastName: '',
    PhoneNumber: '',
    StartDate: null,
    EndDate: null,
    PickupLocation: '',
    ReturnLocation: ''
  });

  const [originalPhone, setOriginalPhone] = useState('');
  const [rentalDays, setRentalDays] = useState(0);
  const [liveGrossTotal, setLiveGrossTotal] = useState(0);
  const [liveNetTotal, setLiveNetTotal] = useState(0);

  const displayMake = car?.make || car?.Make || "Unknown";
  const displayModel = car?.model || car?.Model || "Edition";
  const displayRate = car?.dailyRate || car?.DailyRate || 0;
  const displayYear = car?.year || car?.Year || "2024";
  const displayPlate = car?.plateNumber || car?.PlateNumber || "N/A";
  const displayType = car?.type || car?.Type || "Sports Coupe";
  const displayTrans = car?.transmission || car?.Transmission || "Manual";
  const displaySeats = car?.seats || car?.Seats || 4;
  
  const vehicleId = car?.id || car?.Id || car?.VehicleId || 0;

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await secureRequest('http://localhost:65034/api/customers/me');
        if (res.ok) {
          const data = await res.json();
          setDriverForm(prev => ({
            ...prev,
            FirstName: data.firstName || '',
            LastName: data.lastName || '',
            PhoneNumber: data.phoneNumber || ''
          }));
          setOriginalPhone(data.phoneNumber || '');
        }
      } catch (err) {
        console.error('Failed to load profile for reservation:', err);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    if (driverForm.StartDate && driverForm.EndDate) {
      const start = new Date(driverForm.StartDate);
      const end = new Date(driverForm.EndDate);
      const differenceInTime = end.getTime() - start.getTime();
      const calculatedDays = Math.ceil(differenceInTime / (1000 * 3600 * 24));
      
      if (calculatedDays > 0) {
        setRentalDays(calculatedDays);
        const base = calculatedDays * displayRate;
        setLiveGrossTotal(base);
        
        const discount = calculatedDays > 7 ? base * 0.10 : 0;
        const mandatoryFee = 15.00; 
        setLiveNetTotal(base - discount + mandatoryFee);
      } else {
        setRentalDays(0);
        setLiveGrossTotal(0);
        setLiveNetTotal(0);
      }
    } else {
      setRentalDays(0);
      setLiveGrossTotal(0);
      setLiveNetTotal(0);
    }
  }, [driverForm.StartDate, driverForm.EndDate, displayRate]);

  if (!car) return null;

  const handleValidatedChange = (e) => {
    const { name, value } = e.target;
    let sanitizedValue = value;

    if (name === 'FirstName' || name === 'LastName') {
      sanitizedValue = value.replace(/[^a-zA-Z\s]/g, '');
    } else if (name === 'PhoneNumber') {
      sanitizedValue = value.replace(/[^0-9]/g, '');
    } else if (name === 'PickupLocation' || name === 'ReturnLocation') {
      sanitizedValue = value.replace(/[^a-zA-Z\s]/g, '');
    }

    setDriverForm(prev => ({ ...prev, [name]: sanitizedValue }));
  };

  const handleFinalizeBookingSubmit = async () => {
    setIsSubmitting(true);
    setErrorMessage('');

    if (driverForm.PhoneNumber && driverForm.PhoneNumber !== originalPhone) {
      try {
        await secureRequest('http://localhost:65034/api/customers/me', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName: driverForm.FirstName,
            lastName: driverForm.LastName,
            phoneNumber: driverForm.PhoneNumber
          })
        });
        setOriginalPhone(driverForm.PhoneNumber);
      } catch (err) {
        console.error('Auto-update phone number failed:', err);
      }
    }

    const createSafeIsoDate = (dateVal) => {
      if (!dateVal) return '';
      const d = new Date(dateVal);
      d.setHours(12, 0, 0, 0); 
      return d.toISOString();
    };

    const bookingPayload = {
      VehicleId: parseInt(vehicleId),
      StartDate: createSafeIsoDate(driverForm.StartDate),
      EndDate: createSafeIsoDate(driverForm.EndDate),
      PickupLocation: driverForm.PickupLocation,
      ReturnLocation: driverForm.ReturnLocation
    };

    try {
      const response = await secureRequest('http://localhost:65034/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload)
      });

      const dataText = await response.text();

      if (response.ok) {
        Swal.fire({
          title: 'Done!',
          text: `Your reservation for the ${displayMake} ${displayModel} has been successfully created and is waiting for approval. Total Cost: $${liveNetTotal.toFixed(2)}`,
          icon: 'success',
          confirmButtonColor: '#ff5a00',
          confirmButtonText: 'Return to Fleet Gallery',
          background: '#ffffff',
          color: '#353535',
          customClass: {
            popup: 'swal2-premium-round',
            title: 'swal2-premium-title'
          }
        }).then((result) => {
          if (result.isConfirmed) {
            onBack();
          }
        });

        if (onConfirm) {
          onConfirm({ ...car, driverDetails: bookingPayload });
        }
      }  else {
  try {
    const parsedErr = JSON.parse(dataText);

    if (parsedErr.code === 'VEHICLE_UNAVAILABLE') {
  setAvailabilityError({
    message: parsedErr.message,
    startDate: parsedErr.conflictingStartDate,
    endDate: parsedErr.conflictingEndDate,
    status: parsedErr.conflictingStatus
  });

  setErrorMessage('');

  // Go back to Step 2 so the availability card is visible
  setCurrentStep(2);

    } else {
      setErrorMessage(
        parsedErr.message ||
        parsedErr.title ||
        `Server error code: ${response.status}`
      );
    }

  } catch {
    setErrorMessage(
      dataText ||
      `HTTP ${response.status}: Validation pipeline transaction rejected.`
    );
  }
}
    } catch (error) {
      setErrorMessage('Communication error: Failed to reach backend controller API pipeline.');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinalizeBookingSubmit();
    }
  };
  

  return (
    <div className="reserve-page-shell" style={{ maxWidth: '1150px', margin: '0 auto', padding: '0px 20px 80px 20px', color: '#ffffff', position: 'relative' }}>
      <style>{`
        .reserve-wizard-box { background: #111113; border: 1px solid rgba(255, 255, 255, 0.04); border-radius: 24px; display: flex; flex-direction: column; overflow: hidden; box-shadow: 0 30px 60px rgba(0, 0, 0, 0.6); }
        .reserve-top-nav-bar { display: flex; justify-content: space-between; align-items: center; padding: 24px 32px; border-bottom: 1px solid rgba(255, 255, 255, 0.04); background: #151518; }
        .reserve-step-indicator-row { display: flex; align-items: center; gap: 28px; }
        .reserve-step-node { font-size: 13px; font-weight: 800; color: #555558; text-transform: uppercase; letter-spacing: 0.5px; }
        .reserve-step-node.active { color: #ff5a00; }
        .reserve-body-split-layout { display: flex; min-height: 540px; }
        .reserve-left-workspace-panel { flex: 1.3; padding: 40px; border-right: 1px solid rgba(255, 255, 255, 0.04); }
        .reserve-right-summary-sidebar { flex: 0.7; background: #161619; padding: 40px; display: flex; flex-direction: column; justify-content: space-between; }
        .sql-input-field-wrapper { margin-bottom: 18px; }
        .sql-label-text-style { color: #88888b; font-size: 11px; font-weight: 800; display: block; margin-bottom: 6px; letter-spacing: 0.5px; text-transform: uppercase; }
        .sql-input-element { width: 100%; background: #1c1c1e; border: 1px solid rgba(255, 255, 255, 0.06); border-radius: 12px; padding: 14px 18px; color: #ffffff; font-size: 14px; outline: none; box-sizing: border-box; transition: border-color 0.2s ease; }
        .sql-input-element:focus { border-color: #ff5a00; }

        .react-datepicker-wrapper { width: 100%; }
        .react-datepicker-popper { z-index: 9999 !important; }
        .react-datepicker {
          background-color: #141417 !important;
          border: 1px solid rgba(255, 90, 0, 0.4) !important;
          border-radius: 20px !important;
          font-family: inherit !important;
          box-shadow: 0 20px 40px rgba(0,0,0,0.9) !important;
          padding: 12px !important;
        }
        .react-datepicker__header {
          background-color: #1c1c20 !important;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-radius: 14px !important;
          padding: 12px 0 8px 0 !important;
        }
        .react-datepicker__current-month {
          color: #ff5a00 !important;
          font-weight: 900 !important;
          text-transform: uppercase !important;
          font-size: 14px !important;
          letter-spacing: 0.8px !important;
        }
        .react-datepicker__day-name {
          color: #71717a !important;
          font-weight: 800 !important;
          font-size: 12px !important;
          width: 36px !important;
          line-height: 36px !important;
          margin: 2px !important;
        }
        .react-datepicker__day {
          color: #f4f4f5 !important;
          font-weight: 600 !important;
          width: 36px !important;
          height: 36px !important;
          line-height: 36px !important;
          border-radius: 10px !important;
          margin: 2px !important;
          transition: all 0.2s ease !important;
        }
        .react-datepicker__day:hover {
          background-color: rgba(255, 90, 0, 0.25) !important;
          color: #ff5a00 !important;
        }
        .react-datepicker__day--selected,
        .react-datepicker__day--in-range,
        .react-datepicker__day--keyboard-selected {
          background-color: #ff5a00 !important;
          color: #ffffff !important;
          font-weight: 900 !important;
          box-shadow: 0 4px 12px rgba(255, 90, 0, 0.5) !important;
        }
        .react-datepicker__day--in-selecting-range {
          background-color: rgba(255, 90, 0, 0.4) !important;
          color: #ffffff !important;
        }
        .react-datepicker__day--disabled {
          color: #3f3f46 !important;
          opacity: 0.4 !important;
          cursor: not-allowed !important;
        }
        .react-datepicker__navigation-icon::before {
          border-color: #ff5a00 !important;
          border-width: 2px 2px 0 0 !important;
        }
        .react-datepicker__triangle { display: none !important; }

        .date-input-container {
          position: relative;
          display: flex;
          align-items: center;
        }
        .date-input-icon {
          position: absolute;
          right: 16px;
          color: #ff5a00;
          pointer-events: none;
        }

        .reserve-action-orange-btn { background: #ff5a00; color: #ffffff; border: none; padding: 16px 0; border-radius: 14px; font-size: 14px; font-weight: 800; cursor: pointer; width: 100%; text-transform: uppercase; letter-spacing: 0.5px; transition: background 0.2s ease; }
        .reserve-action-orange-btn:hover { background: #ff6a14; }
        .reserve-action-orange-btn:disabled { background: #242428; color: #555558; cursor: not-allowed; }
        .sidebar-metrics-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; font-size: 14px; }
        .reserve-form-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .reserve-spec-output-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; color: #aaaaaa; font-size: 14px; margin-top: 20px; }
        .wizard-step-return-link-btn { background: none; border: none; color: #ff5a00; font-size: 12px; font-weight: 800; text-transform: uppercase; cursor: pointer; padding: 0; margin-bottom: 24px; display: inline-flex; align-items: center; gap: 6px; }
        
        .swal2-premium-round { border-radius: 28px !important; font-family: inherit; }
        .swal2-premium-title { font-size: 34px !important; font-weight: 800 !important; color: #353535 !important; }
      `}</style>

      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#ff5a00', fontWeight: '700', cursor: 'pointer', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '15px' }}>
        ← Return to Vehicle Showroom
      </button>

      <div className="reserve-wizard-box">
        <div className="reserve-top-nav-bar">
          <span style={{ fontWeight: '900', fontSize: '15px', letterSpacing: '-0.5px' }}>VEHICLE CHECKOUT</span>
          <div className="reserve-step-indicator-row">
            <span className={`reserve-step-node ${currentStep >= 1 ? 'active' : ''}`}>① Car Specs</span>
            <span className={`reserve-step-node ${currentStep >= 2 ? 'active' : ''}`}>② Driver Details</span>
            <span className={`reserve-step-node ${currentStep === 3 ? 'active' : ''}`}>③ Checkout Payment</span>
          </div>
        </div>

        <div className="reserve-body-split-layout">
          <div className="reserve-left-workspace-panel">
            
            {/* STEP 1: CAR SPECS VIEW PANEL */}
            {currentStep === 1 && (
              <div>
                <h2 style={{ margin: '0 0 4px 0', fontSize: '28px', fontWeight: '900', textTransform: 'uppercase' }}>
                  {displayMake} <span style={{ color: '#ff5a00' }}>{displayModel}</span>
                </h2>
                <p style={{ margin: '0 0 24px 0', color: '#88888b', fontSize: '13px', fontWeight: '600' }}>{displayType} • Guaranteed Premium Selection</p>
                
                {/* Updated Image Container with proper centering and aspect ratio scaling */}
                <div style={{ 
      width: '100%', 
      height: '320px', 
      borderRadius: '16px', 
      marginBottom: '28px', 
      background: '#18181b', 
      border: '1px solid rgba(255,255,255,0.02)',
      overflow: 'hidden'
                }}>
                  <img 
        src={getCarImage(car)} 
        alt={`${displayMake} ${displayModel}`} 
        style={{ 
          width: '100%', 
          height: '100%', 
          objectFit: 'cover',
          objectPosition: 'center 55%'
        }} 
      />
                </div>
                
                <h3 style={{ fontSize: '16px', fontWeight: '800', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '10px', margin: '0 0 16px 0' }}>All Specifications</h3>
                <div className="reserve-spec-output-grid">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Calendar size={16} color="#ff5a00" />
                    <span>Year of Manufacture: <strong style={{ color: '#ffffff' }}>{displayYear}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} color="#ff5a00" />
                    <span>Transmission Box: <strong style={{ color: '#ffffff' }}>{displayTrans}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <User size={16} color="#ff5a00" />
                    <span>Configuration Profile: <strong style={{ color: '#ffffff' }}>{displaySeats} Seats</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CreditCard size={16} color="#ff5a00" />
                    <span>Plate Registration: <strong style={{ color: '#ffffff' }}>{displayPlate}</strong></span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: DRIVER DETAILS */}
            {currentStep === 2 && (
              <div>
                <button className="wizard-step-return-link-btn" onClick={() => setCurrentStep(1)}>
                  ← Return to Car Specs
                </button>
                
                <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '900', color: '#ff5a00' }}>Main Driver Details</h3>
                
                <div className="reserve-form-two-col">
                  <div className="sql-input-field-wrapper">
                    <label className="sql-label-text-style">First Name</label>
                    <input type="text" name="FirstName" value={driverForm.FirstName} onChange={handleValidatedChange} placeholder="First name..." className="sql-input-element" />
                  </div>
                  <div className="sql-input-field-wrapper">
                    <label className="sql-label-text-style">Last Name</label>
                    <input type="text" name="LastName" value={driverForm.LastName} onChange={handleValidatedChange} placeholder="Last name..." className="sql-input-element" />
                  </div>
                </div>

                <div className="sql-input-field-wrapper">
                  <label className="sql-label-text-style">Contact Phone Number</label>
                  <input type="text" name="PhoneNumber" value={driverForm.PhoneNumber} onChange={handleValidatedChange} placeholder="e.g. 3524574585" className="sql-input-element" />
                </div>

                <div className="reserve-form-two-col" style={{ marginTop: '10px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
                  <div className="sql-input-field-wrapper">
                    <label className="sql-label-text-style">Start Date</label>
                    <div className="date-input-container">
                      <DatePicker
                        selected={driverForm.StartDate}
                        onChange={(date) => {
                         setDriverForm(prev => ({ 
                             ...prev, 
                              StartDate: date 
                           }));
                              setAvailabilityError(null);
                             setErrorMessage('');
                          }}
                        selectsStart
                        startDate={driverForm.StartDate}
                        endDate={driverForm.EndDate}
                        minDate={new Date()}
                        placeholderText="Select pickup date"
                        className="sql-input-element"
                        dateFormat="MM/dd/yyyy"
                      />
                      <Calendar size={18} className="date-input-icon" />
                    </div>
                  </div>

                  <div className="sql-input-field-wrapper">
                    <label className="sql-label-text-style">End Date</label>
                    <div className="date-input-container">
                      <DatePicker
                        selected={driverForm.EndDate}
                        onChange={(date) => {
                        setDriverForm(prev => ({ 
                             ...prev, 
                           EndDate: date 
                             }));
                            setAvailabilityError(null);
                           setErrorMessage('');
                               }}
                        selectsEnd
                        startDate={driverForm.StartDate}
                        endDate={driverForm.EndDate}
                        minDate={driverForm.StartDate || new Date()}
                        placeholderText="Select return date"
                        className="sql-input-element"
                        dateFormat="MM/dd/yyyy"
                      />
                      <Calendar size={18} className="date-input-icon" />
                    </div>
                  </div>
                </div>
                {availabilityError && (
  <div
    style={{
      background: 'rgba(255, 90, 0, 0.05)',
      border: '1px solid rgba(255, 90, 0, 0.3)',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '20px',
      marginTop: '10px'
    }}
  >
    {/* Existing Reservation Section */}
    <div
      style={{
        background: 'rgba(0, 0, 0, 0.25)',
        borderRadius: '8px',
        padding: '12px 14px',
        marginBottom: '12px'
      }}
    >
      <div
        style={{
          color: '#ff5a00',
          fontSize: '10px',
          fontWeight: '800',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '10px'
        }}
      >
        Existing Reservation
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px'
        }}
      >
        <div>
          <div
            style={{
              color: '#71717a',
              fontSize: '11px',
              marginBottom: '3px'
            }}
          >
            Reserved From
          </div>

          <div
            style={{
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '800'
            }}
          >
            {availabilityError.startDate
              ? new Date(availabilityError.startDate).toLocaleDateString(
                  'en-US',
                  {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }
                )
              : 'Unknown'}
          </div>
        </div>

        <div>
          <div
            style={{
              color: '#71717a',
              fontSize: '11px',
              marginBottom: '3px'
            }}
          >
            Reserved Until
          </div>

          <div
            style={{
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: '800'
            }}
          >
            {availabilityError.endDate
              ? new Date(availabilityError.endDate).toLocaleDateString(
                  'en-US',
                  {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  }
                )
              : 'Unknown'}
          </div>
        </div>
      </div>

      <div style={{ marginTop: '12px' }}>
        <div
          style={{
            color: '#71717a',
            fontSize: '11px',
            marginBottom: '4px'
          }}
        >
          Current Status
        </div>

        <span
          style={{
            display: 'inline-block',
            padding: '4px 10px',
            borderRadius: '20px',
            background: 'rgba(255, 90, 0, 0.15)',
            color: '#ff5a00',
            fontSize: '11px',
            fontWeight: '800'
          }}
        >
          {availabilityError.status || 'Reserved'}
        </span>
      </div>
    </div>

    {/* Warning Message */}
    <div
      style={{
        color: '#d4d4d8',
        fontSize: '12px',
        lineHeight: '1.5'
      }}
    >
      Your selected dates overlap with another reservation. Please select a
      later return date or choose another vehicle.
    </div>
  </div>
)}
      
                <div className="reserve-form-two-col">
                  <div className="sql-input-field-wrapper">
                    <label className="sql-label-text-style">Pickup Location</label>
                    <input type="text" name="PickupLocation" value={driverForm.PickupLocation} onChange={handleValidatedChange} placeholder="Pickup city..." className="sql-input-element" />
                  </div>
                  <div className="sql-input-field-wrapper">
                    <label className="sql-label-text-style">Return Location</label>
                    <input type="text" name="ReturnLocation" value={driverForm.ReturnLocation} onChange={handleValidatedChange} placeholder="Return hub..." className="sql-input-element" />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: PAYMENT GATEWAY VIEW */}
            {currentStep === 3 && (
              <div>
                <button className="wizard-step-return-link-btn" onClick={() => setCurrentStep(2)}>
                  ← Return to Driver Details
                </button>
                
                <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: '900' }}>Select Payment Method</h3>
                <div style={{ background: '#1c1c1e', padding: '24px', borderRadius: '16px', border: '1px solid #ff5a00', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <input type="radio" checked readOnly style={{ accentColor: '#ff5a00', width: '18px', height: '18px' }} />
                  <span style={{ fontWeight: '800', fontSize: '14px' }}> 💳 Secure Terminal Processing (Visa, MasterCard)</span>
                </div>
                
                {errorMessage && (
                  <div style={{ padding: '14px 18px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', borderRadius: '12px', fontSize: '13px', fontWeight: '700', marginBottom: '16px', lineHeight: '1.5', whiteSpace: 'pre-wrap' }}>
                    ✕ {errorMessage}
                  </div>
                )}
                
                <div style={{ color: '#88888b', fontSize: '13px', lineHeight: '1.6' }}>
                  <p>✓ Priority configuration engine tracking parameters enabled automatically.</p>
                  <p>✓ Free modification pathways unlocked inside your active client logs timeline profile.</p>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT SIDE SUMMARY PANEL */}
          <div className="reserve-right-summary-sidebar">
            <div>
              <h3 style={{ margin: '0 0 24px 0', fontSize: '12px', color: '#88888b', textTransform: 'uppercase', fontWeight: '800', letterSpacing: '0.5px' }}>Rental Plan Summary</h3>
              
              <div className="sidebar-metrics-row">
                <span style={{ color: '#b5b5b5' }}>Base Daily Rate</span>
                <span style={{ fontWeight: '700' }}>${displayRate} / day</span>
              </div>
              
              <div className="sidebar-metrics-row">
                <span style={{ color: '#b5b5b5' }}>Calculated Term</span>
                <span style={{ fontWeight: '700', color: rentalDays > 0 ? '#ffffff' : '#666' }}>
                  {rentalDays > 0 ? `${rentalDays} Days` : 'Dates pending'}
                </span>
              </div>

              {rentalDays > 7 && (
                <div className="sidebar-metrics-row" style={{ color: '#22c55e' }}>
                  <span>10% Term Discount</span>
                  <span>-${(liveGrossTotal * 0.10).toFixed(2)}</span>
                </div>
              )}

              {rentalDays > 0 && (
                <div className="sidebar-metrics-row" style={{ fontSize: '13px', color: '#88888b' }}>
                  <span>Mandatory Service Fee</span>
                  <span>+$15.00</span>
                </div>
              )}

              <div className="sidebar-metrics-row" style={{ borderTop: '1px dashed rgba(255,255,255,0.05)', paddingTop: '14px', marginTop: '14px' }}>
                <span style={{ color: '#b5b5b5', fontWeight: '700' }}>Total Cost</span>
                <span style={{ fontWeight: '900', color: liveNetTotal > 0 ? '#ff5a00' : '#666', fontSize: '18px' }}>
                  ${liveNetTotal.toFixed(2)}
                </span>
              </div>
            </div>

            <div>
              <button 
                className="reserve-action-orange-btn"
                onClick={handleNextStep}
                disabled={
                  isSubmitting ||
                  (currentStep === 2 && (
                    !driverForm.FirstName || 
                    !driverForm.LastName || 
                    !driverForm.PhoneNumber || 
                    !driverForm.StartDate || 
                    !driverForm.EndDate ||
                    !driverForm.PickupLocation ||
                    !driverForm.ReturnLocation ||
                    rentalDays <= 0
                  ))
                }
              >
                {isSubmitting ? 'SAVING...' : currentStep === 3 ? 'Confirm & Reserve Car' : 'Continue'}
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}