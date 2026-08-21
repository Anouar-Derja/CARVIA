import React, { useState } from 'react';
import { RefreshCw, Zap, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SyncBookingsButton({ onSyncSuccess }) {
  const [loading, setLoading] = useState(false);
  const [syncData, setSyncData] = useState(null);
  const [error, setError] = useState(null);
  const [lastSyncTime, setLastSyncTime] = useState(null);

  const handleSync = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://localhost:65034/api/bookings/sync-statuses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || 'Failed to sync statuses with server.');
      }

      const data = await response.json();
      setSyncData(data);
      
      const now = new Date();
      setLastSyncTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

      if (onSyncSuccess) {
        onSyncSuccess(data);
      }
    } catch (err) {
      console.error('Failed to synchronize fleet statuses:', err);
      setError(err.message || 'Failed to sync fleet statuses.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'relative',
      background: 'linear-gradient(135deg, rgba(24, 24, 27, 0.85) 0%, rgba(14, 14, 17, 0.95) 100%)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 90, 0, 0.25)',
      borderRadius: '16px',
      padding: '20px 24px',
      boxShadow: '0 12px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
      marginBottom: '28px',
      overflow: 'hidden'
    }}>
      {/* Top Gradient Glow Accent */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '10%',
        right: '10%',
        height: '1px',
        background: 'linear-gradient(90deg, transparent, #ff5a00, transparent)',
        opacity: 0.8
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        {/* Card Title & Operational Metrics */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff', fontSize: '15px', fontWeight: '800', letterSpacing: '-0.3px' }}>
            <Zap size={16} color="#ff5a00" fill="#ff5a00" />
            <span>Fleet Synchronization</span>
          </div>
          <p style={{ margin: '4px 0 0 0', color: '#71717a', fontSize: '12.5px', fontWeight: '500' }}>
            Real-time fleet consistency monitor
          </p>

          {/* Status Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '12px', fontSize: '11.5px', fontWeight: '600' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px', 
              color: '#22c55e', 
              background: 'rgba(34, 197, 94, 0.08)', 
              padding: '3px 10px', 
              borderRadius: '20px', 
              border: '1px solid rgba(34, 197, 94, 0.2)' 
            }}>
              <span style={{ 
                width: '6px', 
                height: '6px', 
                borderRadius: '50%', 
                background: '#22c55e', 
                boxShadow: '0 0 8px #22c55e' 
              }} />
              System Healthy
            </div>

            <span style={{ color: '#71717a' }}>
              Last Sync: <strong style={{ color: '#d4d4d8', fontWeight: '700' }}>{lastSyncTime ? lastSyncTime : 'Just now'}</strong>
            </span>
          </div>
        </div>

        {/* Sync Button */}
        <button
          onClick={handleSync}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '11px 22px',
            borderRadius: '12px',
            background: loading ? '#27272a' : 'linear-gradient(135deg, #ff5a00 0%, #d94d00 100%)',
            color: '#ffffff',
            fontWeight: '700',
            fontSize: '13px',
            border: 'none',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 4px 20px rgba(255, 90, 0, 0.35)',
            transition: 'all 0.2s ease-in-out',
            outline: 'none'
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 24px rgba(255, 90, 0, 0.5)';
            }
          }}
          onMouseLeave={(e) => {
            if (!loading) {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(255, 90, 0, 0.35)';
            }
          }}
        >
          <RefreshCw 
            size={15} 
            style={{ 
              animation: loading ? 'spin 1s linear infinite' : 'none',
              transition: 'transform 0.3s ease'
            }} 
          />
          <span>{loading ? 'Syncing...' : 'Sync Fleet'}</span>
        </button>
      </div>

      {/* Sync Execution Results Banner */}
      {syncData && (
        <div style={{
          marginTop: '16px',
          padding: '10px 14px',
          background: 'rgba(34, 197, 94, 0.08)',
          border: '1px solid rgba(34, 197, 94, 0.2)',
          borderRadius: '10px',
          fontSize: '12px',
          color: '#4ade80',
          display: 'flex',
          alignItems: 'center',
          justify: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={15} />
            <span>{syncData.message || 'Fleet and booking statuses synchronized.'}</span>
          </div>
          <div style={{ display: 'flex', gap: '14px', fontWeight: '700' }}>
            <span style={{ color: '#a1a1aa' }}>Activated: <strong style={{ color: '#ffffff' }}>{syncData.activatedBookings}</strong></span>
            <span style={{ color: '#a1a1aa' }}>Completed: <strong style={{ color: '#ffffff' }}>{syncData.completedBookings}</strong></span>
          </div>
        </div>
      )}

      {error && (
        <div style={{
          marginTop: '16px',
          padding: '10px 14px',
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: '10px',
          fontSize: '12px',
          color: '#f87171',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {/* Embedded Spin Keyframes */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}