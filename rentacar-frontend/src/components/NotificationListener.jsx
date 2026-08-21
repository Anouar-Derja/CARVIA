// src/components/NotificationListener.jsx
import { useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import Swal from 'sweetalert2';

// Dynamic image fallback resolver for SQL records

const getCarImageFromBooking = (data) => {
  if (!data) return 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80';
  
  const vehicle = data.car || data.vehicle || data.Car || data.Vehicle || data;
  return (
    vehicle.imageUrl || 
    vehicle.image || 
    vehicle.img || 
    vehicle.ImageUrl || 
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80'
  );
};

export const showCustomerNotification = (data, onNavigate) => {
  if (!data) return;

  // 1. Extract real SQL fields (supporting PascalCase and camelCase)
  const vehicleObj = data.car || data.vehicle || data.Car || data.Vehicle || data;
  
  const make = vehicleObj.make || vehicleObj.Make || data.carName || data.vehicleName || 'VEHICLE';
  const model = vehicleObj.model || vehicleObj.Model || '';
  const vehicleName = `${make} ${model}`.trim().toUpperCase();

  // Real SQL Booking ID (e.g. 8941 or 8940)
  const reservationId = data.bookingId || data.id || data.Id || data.BookingId || "N/A";
  const carImageUrl = getCarImageFromBooking(data);

  // 2. Normalize SQL Status (Handles int 0,1,2,3 or strings 'Pending', 'Approved', etc.)
  const rawStatus = (data.status ?? data.Status ?? '0').toString();
  let statusKey = rawStatus;
  if (rawStatus === '0') statusKey = 'Pending';
  if (rawStatus === '1') statusKey = 'Approved';
  if (rawStatus === '2') statusKey = 'Completed';
  if (rawStatus === '3') statusKey = 'Cancelled';

  // Status Styling Configuration
  const statusConfigs = {
    Approved: {
      badgeBg: 'rgba(34, 197, 94, 0.15)',
      badgeColor: '#4ade80',
      borderColor: 'rgba(34, 197, 94, 0.3)',
      dotColor: '#22c55e',
      text: 'Confirmed',
      icon: '✓',
      iconColor: '#4ade80'
    },
    Confirmed: {
      badgeBg: 'rgba(34, 197, 94, 0.15)',
      badgeColor: '#4ade80',
      borderColor: 'rgba(34, 197, 94, 0.3)',
      dotColor: '#22c55e',
      text: 'Confirmed',
      icon: '✓',
      iconColor: '#4ade80'
    },
    Pending: {
      badgeBg: 'rgba(249, 115, 22, 0.15)',
      badgeColor: '#fb923c',
      borderColor: 'rgba(249, 115, 22, 0.3)',
      dotColor: '#f97316',
      text: 'Pending',
      icon: '🕒',
      iconColor: '#fb923c'
    },
    Completed: {
      badgeBg: 'rgba(59, 130, 246, 0.15)',
      badgeColor: '#60a5fa',
      borderColor: 'rgba(59, 130, 246, 0.3)',
      dotColor: '#3b82f6',
      text: 'Completed',
      icon: '',
      iconColor: '#60a5fa'
    },
    Cancelled: {
      badgeBg: 'rgba(239, 68, 68, 0.15)',
      badgeColor: '#f87171',
      borderColor: 'rgba(239, 68, 68, 0.3)',
      dotColor: '#ef4444',
      text: 'Cancelled',
      icon: '✕',
      iconColor: '#f87171'
    }
  };

  const config = statusConfigs[statusKey] || statusConfigs.Pending;

  // 3. Card HTML Layout
  const notificationHtml = `
    <div style="font-family: 'Plus Jakarta Sans', system-ui, sans-serif; text-align: left; padding: 2px;">
      
      <!-- Top Row: Icon + Header + Close -->
      <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.1);">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="color: ${config.iconColor}; font-size: 0.9rem; font-weight: 900;">
            ${config.icon}
          </span>
          <span style="font-size: 0.85rem; font-weight: 700; color: #ffffff; letter-spacing: 0.3px;">
            Reservation Updated
          </span>
        </div>
        <button id="swal-close-card-btn" style="background: transparent; border: none; color: #71717a; cursor: pointer; font-size: 0.85rem;" onmouseover="this.style.color='#ffffff'" onmouseout="this.style.color='#71717a'">✕</button>
      </div>

      <!-- Real Vehicle Image -->
      <div style="width: 100%; height: 110px; border-radius: 10px; overflow: hidden; margin: 12px 0 10px 0; background: #000; border: 1px solid rgba(255, 255, 255, 0.08);">
        <img 
          src="${carImageUrl}" 
          alt="${vehicleName}" 
          style="width: 100%; height: 100%; object-fit: cover;"
          onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80';"
        />
      </div>

      <!-- Vehicle Title & Real Reservation ID -->
      <div style="font-size: 0.95rem; font-weight: 800; color: #ffffff; letter-spacing: 0.5px; margin-bottom: 2px;">
        ${vehicleName}
      </div>
      <div style="font-size: 0.75rem; color: #a1a1aa; font-weight: 600; margin-bottom: 12px;">
        Reservation #${reservationId}
      </div>

      <!-- Status Row -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
        <span style="font-size: 0.8rem; color: #a1a1aa; font-weight: 600;">Status</span>
        
        <div style="
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 3px 10px;
          border-radius: 9999px;
          font-size: 0.725rem;
          font-weight: 700;
          background: ${config.badgeBg};
          color: ${config.badgeColor};
          border: 1px solid ${config.borderColor};
        ">
          <span style="height: 6px; width: 6px; border-radius: 50%; background-color: ${config.dotColor}; display: inline-block;"></span>
          ${config.text}
        </div>
      </div>

      <!-- Footer: Timestamp + CTA -->
      <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 6px;">
        <span style="font-size: 0.75rem; color: #71717a; font-weight: 500;">
          Just now
        </span>

        <button id="swal-view-booking-btn" style="
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 0.825rem;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          border-radius: 6px;
          transition: all 0.2s ease;
        " onmouseover="this.style.color='#ff5a00'; this.style.background='rgba(255,90,0,0.1)';" onmouseout="this.style.color='#ffffff'; this.style.background='transparent';">
          View →
        </button>
      </div>

    </div>
  `;

  Swal.fire({
    html: notificationHtml,
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 6000,
    timerProgressBar: true,
    background: 'rgba(18, 18, 18, 0.88)',
    color: '#ffffff',
    customClass: {
      popup: 'prestige-glass-toast'
    },
    didOpen: (toast) => {
      toast.style.backdropFilter = 'blur(18px)';
      toast.style.webkitBackdropFilter = 'blur(18px)';
      toast.style.border = '1px solid rgba(255, 255, 255, 0.08)';
      toast.style.boxShadow = '0 20px 50px rgba(0, 0, 0, 0.45)';
      toast.style.borderRadius = '16px';
      toast.style.padding = '16px';
      toast.style.width = '320px';

      const closeBtn = toast.querySelector('#swal-close-card-btn');
      if (closeBtn) closeBtn.addEventListener('click', () => Swal.close());

      const viewBtn = toast.querySelector('#swal-view-booking-btn');
      if (viewBtn && onNavigate) {
        viewBtn.addEventListener('click', () => {
          onNavigate('bookings');
          Swal.close();
        });
      }
    }
  });
};

export default function NotificationListener({ isAuthenticated, HUB_URL, onBookingUpdated, onNavigate }) {
  useEffect(() => {
  const token = localStorage.getItem('accessToken');

  if (!isAuthenticated || !token || !HUB_URL) {
    return;
  }

  let isMounted = true;

  const connection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, {
      accessTokenFactory: () =>
        localStorage.getItem('accessToken') || ''
    })
    .withAutomaticReconnect()
    .build();

  const handleIncomingNotification = (data) => {
    if (onBookingUpdated) {
      onBookingUpdated(data);
    }

    showCustomerNotification(data, onNavigate);
  };

  connection.on(
    "ReceiveBookingNotification",
    handleIncomingNotification
  );

  connection.on(
    "ReceiveBookingUpdate",
    handleIncomingNotification
  );

  connection
    .start()
    .then(() => {
      if (isMounted) {
        console.log("🟢 SignalR connected");
      }
    })
    .catch((err) => {
      if (isMounted) {
        console.error("🔴 SignalR Connection Error:", err);
      }
    });

  return () => {
    isMounted = false;

    connection.off(
      "ReceiveBookingNotification",
      handleIncomingNotification
    );

    connection.off(
      "ReceiveBookingUpdate",
      handleIncomingNotification
    );

    connection.stop();
  };
}, [
  isAuthenticated,
  HUB_URL,
  onBookingUpdated,
  onNavigate
]);
  return null;
}