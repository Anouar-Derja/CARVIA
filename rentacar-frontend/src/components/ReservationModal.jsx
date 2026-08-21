import React, { useState, useEffect } from 'react';
import { Calendar, X, Clock, CheckCircle2, AlertCircle, DollarSign, Car } from 'lucide-react';
import { getCarImage } from '../utils/carHelpers';

export default function ReservationModal({ car, user, onClose, onSuccess }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalDays, setTotalDays] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const dailyRate = car?.dailyRate || car?.DailyRate || 0;
  const carMake = car?.make || car?.Make || 'Vehicle';
  const carModel = car?.model || car?.Model || 'Edition';

  // Get today's date formatted YYYY-MM-DD for min date constraints
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate rental duration and total price on date change
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end <= start) {
        setError('Return date must be after pick-up date.');
        setTotalDays(0);
        setTotalPrice(0);
        return;
      }

      setError('');
      const diffTime = Math.abs(end - start);
      const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      setTotalDays(days);
      setTotalPrice(days * dailyRate);
    } else {
      setTotalDays(0);
      setTotalPrice(0);
    }
  }, [startDate, endDate, dailyRate]);

  const handleConfirmReservation = async (e) => {
    e.preventDefault();
    if (totalDays <= 0) {
      setError('Please select valid pick-up and return dates.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:65034/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          carId: car.id || car.Id,
          customerId: user?.id || user?.Id || user?.email,
          startDate: startDate,
          endDate: endDate,
          totalPrice: totalPrice
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to complete reservation.');
      }

      setSuccess(true);
      setTimeout(() => {
        if (onSuccess) onSuccess();
        onClose();
      }, 2000);

    } catch (err) {
      setError(err.message || 'Reservation submission failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!car) return null;

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        
        {/* CLOSE BUTTON */}
        <button onClick={onClose} style={closeButtonStyle}>
          <X size={18} color="#a0a0aa" />
        </button>

        {/* HEADER */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
          <div style={iconBadgeStyle}>
            <Car size={20} color="#ff5a00" />
          </div>
          <div>
            <h2 style={titleStyle}>CONFIRM RESERVATION</h2>
            <p style={{ margin: 0, fontSize: '12px', color: '#71717a', fontWeight: '600' }}>
              {carMake} <span style={{ color: '#ff5a00' }}>{carModel}</span>
            </p>
          </div>
        </div>

        {/* CAR SUMMARY CARD */}
        <div style={summaryBoxStyle}>
          <img 
            src={getCarImage(car)} 
            alt={`${carMake} ${carModel}`} 
            style={{ width: '80px', height: '55px', objectFit: 'cover', borderRadius: '8px' }} 
          />
          <div style={{ flex: 1 }}>
            <div style={{ color: '#ffffff', fontWeight: '800', fontSize: '14px', textTransform: 'uppercase' }}>
              {carMake} {carModel}
            </div>
            <div style={{ color: '#71717a', fontSize: '11px', fontWeight: '700' }}>
              Rate: <span style={{ color: '#ff5a00' }}>${dailyRate}</span> / day
            </div>
          </div>
        </div>

        {success ? (
          <div style={successContainerStyle}>
            <CheckCircle2 size={48} color="#22c55e" />
            <h3 style={{ color: '#ffffff', margin: '12px 0 4px 0', fontSize: '18px' }}>RESERVATION CONFIRMED</h3>
            <p style={{ color: '#71717a', fontSize: '12px', textAlign: 'center', margin: 0 }}>
              Your booking for the {carMake} {carModel} is locked in. Redirecting...
            </p>
          </div>
        ) : (
          <form onSubmit={handleConfirmReservation} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* DATE PICKERS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={labelStyle}>Pick-Up Date</label>
                <div style={inputWrapperStyle}>
                  <Calendar size={15} color="#71717a" style={{ marginLeft: '12px' }} />
                  <input 
                    type="date" 
                    min={todayStr}
                    value={startDate} 
                    onChange={(e) => setStartDate(e.target.value)} 
                    required 
                    style={dateInputStyle} 
                  />
                </div>
              </div>

              <div>
                <label style={labelStyle}>Return Date</label>
                <div style={inputWrapperStyle}>
                  <Calendar size={15} color="#71717a" style={{ marginLeft: '12px' }} />
                  <input 
                    type="date" 
                    min={startDate || todayStr}
                    value={endDate} 
                    onChange={(e) => setEndDate(e.target.value)} 
                    required 
                    style={dateInputStyle} 
                  />
                </div>
              </div>
            </div>

            {/* COST BREAKDOWN */}
            {totalDays > 0 && (
              <div style={breakdownBoxStyle}>
                <div style={breakdownRowStyle}>
                  <span style={{ color: '#88888b' }}>Duration</span>
                  <span style={{ color: '#ffffff', fontWeight: '700' }}>{totalDays} {totalDays === 1 ? 'Day' : 'Days'}</span>
                </div>
                <div style={breakdownRowStyle}>
                  <span style={{ color: '#88888b' }}>Daily Rate</span>
                  <span style={{ color: '#ffffff', fontWeight: '700' }}>${dailyRate}</span>
                </div>
                <div style={{ ...breakdownRowStyle, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', marginTop: '6px' }}>
                  <span style={{ color: '#ffffff', fontWeight: '900', textTransform: 'uppercase' }}>Total Amount</span>
                  <span style={{ color: '#ff5a00', fontWeight: '900', fontSize: '18px' }}>${totalPrice}</span>
                </div>
              </div>
            )}

            {error && (
              <div style={errorBoxStyle}>
                <AlertCircle size={15} color="#ff4d4d" />
                <span>{error}</span>
              </div>
            )}

            {/* ACTION BUTTON */}
            <button 
              type="submit" 
              disabled={loading || totalDays <= 0} 
              style={{
                ...submitButtonStyle,
                opacity: (loading || totalDays <= 0) ? 0.5 : 1,
                cursor: (loading || totalDays <= 0) ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'PROCESSING...' : `CONFIRM & PAY $${totalPrice}`}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}

// --- STYLES ---
const overlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  width: '100vw',
  height: '100vh',
  backgroundColor: 'rgba(0, 0, 0, 0.85)',
  backdropFilter: 'blur(8px)',
  display: 'flex',
  alignItems: 'center',
  justify: 'center',
  zIndex: 9999,
  padding: '20px',
  boxSizing: 'border-box'
};

const modalStyle = {
  backgroundColor: '#111113',
  border: '1px solid rgba(255, 90, 0, 0.2)',
  borderRadius: '20px',
  width: '100%',
  maxWidth: '460px',
  padding: '32px',
  boxSizing: 'border-box',
  position: 'relative',
  boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)'
};

const closeButtonStyle = {
  position: 'absolute',
  top: '20px',
  right: '20px',
  background: '#1c1c1e',
  border: 'none',
  borderRadius: '50%',
  width: '32px',
  height: '32px',
  display: 'flex',
  alignItems: 'center',
  justify: 'center',
  cursor: 'pointer'
};

const iconBadgeStyle = {
  width: '40px',
  height: '40px',
  borderRadius: '10px',
  background: 'rgba(255, 90, 0, 0.15)',
  display: 'flex',
  alignItems: 'center',
  justify: 'center',
  border: '1px solid rgba(255, 90, 0, 0.3)'
};

const titleStyle = {
  fontFamily: '"Arial Black", sans-serif',
  fontSize: '18px',
  fontWeight: '900',
  color: '#ffffff',
  margin: 0,
  letterSpacing: '-0.5px'
};

const summaryBoxStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '14px',
  backgroundColor: '#18181b',
  padding: '12px',
  borderRadius: '12px',
  border: '1px solid rgba(255, 255, 255, 0.04)',
  marginBottom: '20px'
};

const labelStyle = {
  display: 'block',
  fontSize: '10px',
  fontWeight: '800',
  textTransform: 'uppercase',
  marginBottom: '6px',
  color: '#a0a0aa',
  letterSpacing: '0.5px'
};

const inputWrapperStyle = {
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#18181b',
  border: '1px solid #27272a',
  borderRadius: '8px',
  overflow: 'hidden'
};

const dateInputStyle = {
  width: '100%',
  padding: '12px 10px',
  backgroundColor: 'transparent',
  border: 'none',
  color: '#ffffff',
  fontSize: '12px',
  outline: 'none',
  colorScheme: 'dark'
};

const breakdownBoxStyle = {
  backgroundColor: '#18181b',
  borderRadius: '12px',
  padding: '16px',
  border: '1px solid rgba(255, 255, 255, 0.04)'
};

const breakdownRowStyle = {
  display: 'flex',
  justify: 'space-between',
  fontSize: '12px',
  marginBottom: '6px'
};

const errorBoxStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  color: '#ff4d4d',
  fontSize: '12px',
  fontWeight: '700',
  backgroundColor: 'rgba(255, 90, 0, 0.05)',
  padding: '10px',
  borderRadius: '8px',
  borderLeft: '2px solid #ff5a00'
};

const submitButtonStyle = {
  backgroundColor: '#ff5a00',
  color: '#ffffff',
  border: 'none',
  padding: '16px',
  fontFamily: '"Arial Black", sans-serif',
  fontWeight: '900',
  fontSize: '13px',
  borderRadius: '10px',
  letterSpacing: '0.5px',
  boxShadow: '0 4px 14px rgba(255, 90, 0, 0.25)',
  transition: 'all 0.2s ease'
};

const successContainerStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justify: 'center',
  padding: '30px 10px'
};