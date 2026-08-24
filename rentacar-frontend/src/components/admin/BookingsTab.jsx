import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Search, Filter, Calendar, User, Car, 
  Edit3, X, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight,
  Info, Phone, CreditCard, Mail
} from 'lucide-react';
import Swal from 'sweetalert2';
import { getCarImage } from "../../utils/carHelpers";
import {
  updateBookingStatus,
  updateBooking
} from "../../services/bookingService";

export const normalizeBooking = (b) => ({
  id: Number(b.id ?? b.Id ?? 0),
  status: normalizeStatus(b.status ?? b.Status),
  startDate: b.startDate ?? b.StartDate ?? null,
  endDate: b.endDate ?? b.EndDate ?? null,
  totalCost: Number(b.totalCost ?? b.TotalCost ?? 0),
  pickupLocation: b.pickupLocation ?? b.PickupLocation ?? '',
  returnLocation: b.returnLocation ?? b.ReturnLocation ?? '',
  vehicleId: Number(b.vehicleId ?? b.VehicleId ?? b.vehicle?.id ?? b.Vehicle?.Id ?? 0),
  customerId: Number(b.customerId ?? b.CustomerId ?? b.customer?.id ?? b.Customer?.Id ?? 0),
  customer: extractCustomerInfo(b),
  vehicle: extractVehicleInfo(b)
});

const normalizeStatus = (status) => {
  if (status === null || status === undefined) return 'Pending';
  const s = String(status).toLowerCase().trim();
  if (s === '0' || s === 'pending') return 'Pending';
  if (s === '1' || s === 'approved') return 'Approved';
  if (s === 'active') return 'Active';
  if (s === '2' || s === 'completed') return 'Completed';
  if (s === '3' || s === 'cancelled') return 'Cancelled';
  return String(status);
};

const extractCustomerInfo = (b) => {
  const c = b.customer || b.Customer;
  
  if (c && typeof c === 'object') {
    const firstName = c.firstName || c.FirstName || '';
    const lastName = c.lastName || c.LastName || '';
    const fullName = c.fullName || c.FullName || c.name || c.Name;
    return {
      id: c.id || c.Id || 0,
      name: fullName || `${firstName} ${lastName}`.trim() || 'Unspecified Customer',
      email: c.email || c.Email || '',
      phone: c.phoneNumber || c.PhoneNumber || c.phone || c.Phone || '',
      driverLicenceNumber: c.driverLicenceNumber || c.DriverLicenceNumber || c.driverLicenseNumber || c.DriverLicenseNumber || c.licenceNumber || c.LicenceNumber || ''
    };
  }

  const firstName = b.firstName || b.FirstName || '';
  const lastName = b.lastName || b.LastName || '';
  const fullName = b.customerName || b.CustomerName || b.fullName || b.FullName || b.userName || b.UserName;

  return {
    id: b.customerId || b.CustomerId || b.id || b.Id || 0,
    name: fullName || `${firstName} ${lastName}`.trim() || 'Unspecified Customer',
    email: b.customerEmail || b.CustomerEmail || b.userEmail || b.UserEmail || b.email || b.Email || '',
    phone: b.customerPhone || b.CustomerPhone || b.phoneNumber || b.PhoneNumber || b.phone || b.Phone || '',
    driverLicenceNumber: b.driverLicenceNumber || b.DriverLicenceNumber || b.driverLicenseNumber || b.DriverLicenseNumber || b.licenceNumber || b.LicenceNumber || ''
  };
};

const extractVehicleInfo = (b) => {
  const v = b.vehicle || b.Vehicle;
  let make = '';
  let model = '';

  if (v && typeof v === 'object') {
    make = v.make || v.Make || '';
    model = v.model || v.Model || '';
  }

  const name = make ? `${make} ${model}`.trim() : (b.vehicleName || b.carName || b.CarName || 'Rental Vehicle');

  const rawImageUrl = 
    v?.imageUrl || v?.ImageUrl || v?.imagePath || v?.ImagePath ||
    b.imageUrl || b.ImageUrl || b.vehicleImageUrl || b.VehicleImageUrl ||
    (typeof getCarImage === 'function' ? getCarImage(v || b) : '');

  let imageUrl = rawImageUrl;
  if (imageUrl && typeof imageUrl === 'string' && !imageUrl.startsWith('http') && !imageUrl.startsWith('data:')) {
    const API_BASE_URL = 'http://localhost:65034';
    imageUrl = `${API_BASE_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
  }

  return { name, imageUrl };
};

/* --- Custom Dark Dropdown Component --- */
function CustomDarkDropdown({ value, onChange, options, minWidth = '150px', showIcon = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLabel = options.find(o => o.value === value)?.label || value;

  return (
    <div ref={dropdownRef} className="custom-dropdown-container" style={{ position: 'relative', minWidth, width: 'fit-content' }}>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          background: '#18181c',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '12px',
          padding: '10px 14px',
          color: '#ffffff',
          fontSize: '13px',
          fontWeight: '600',
          cursor: 'pointer',
          width: '100%',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {showIcon && <Filter size={14} color="#71717a" />}
          <span>{selectedLabel}</span>
        </div>
        <ChevronDown size={14} color="#71717a" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }} />
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '110%',
          left: 0,
          right: 0,
          background: '#18181c',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          overflow: 'hidden',
          zIndex: 100,
          padding: '4px'
        }}>
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              style={{
                padding: '10px 12px',
                fontSize: '13px',
                color: value === option.value ? '#ff5500' : '#d4d4d8',
                fontWeight: value === option.value ? '700' : '500',
                background: value === option.value ? 'rgba(255,85,0,0.1)' : 'transparent',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'background 0.15s ease'
              }}
              onMouseEnter={(e) => { if(value !== option.value) e.target.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={(e) => { if(value !== option.value) e.target.style.background = 'transparent'; }}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* --- Custom Dark Date Picker Component --- */
function CustomDatePicker({ value, onChange, placeholder = 'Select Date' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const initialDate = value ? new Date(value) : new Date();
  const [viewDate, setViewDate] = useState(isNaN(initialDate.getTime()) ? new Date() : initialDate);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
  };

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfWeek = (year, month) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleSelectDate = (day) => {
    const selected = new Date(viewDate.getFullYear(), viewDate.getMonth(), day);
    const isoString = selected.toISOString().split('T')[0];
    onChange(isoString);
    setIsOpen(false);
  };

  const selectedDateObj = value ? new Date(value) : null;
  const isSelected = (day) => {
    if (!selectedDateObj || isNaN(selectedDateObj.getTime())) return false;
    return selectedDateObj.getFullYear() === viewDate.getFullYear() &&
           selectedDateObj.getMonth() === viewDate.getMonth() &&
           selectedDateObj.getDate() === day;
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getFirstDayOfWeek(year, month);
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const calendarDays = [];
  for (let i = 0; i < startDay; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#18181c',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px',
          padding: '10px 12px',
          color: value ? '#ffffff' : '#71717a',
          fontSize: '13px',
          cursor: 'pointer',
          boxSizing: 'border-box'
        }}
      >
        <span>{value ? formatDisplayDate(value) : placeholder}</span>
        <Calendar size={14} color="#71717a" />
      </button>

      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '110%',
          left: 0,
          background: '#18181c',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '12px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
          padding: '14px',
          zIndex: 200,
          width: '250px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '13px', fontWeight: '700', color: '#ffffff' }}>
              {monthNames[month]} {year}
            </span>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button type="button" onClick={handlePrevMonth} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '2px' }}>
                <ChevronLeft size={16} />
              </button>
              <button type="button" onClick={handleNextMonth} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: '2px' }}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', textAlign: 'center', marginBottom: '6px' }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d} style={{ fontSize: '11px', fontWeight: '600', color: '#71717a' }}>{d}</span>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {calendarDays.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} />;
              }
              const selected = isSelected(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDate(day)}
                  style={{
                    padding: '6px 0',
                    fontSize: '12px',
                    fontWeight: selected ? '700' : '500',
                    color: selected ? '#ffffff' : '#d4d4d8',
                    background: selected ? '#ff5500' : 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    transition: 'background 0.15s ease'
                  }}
                  onMouseEnter={(e) => { if (!selected) e.target.style.background = 'rgba(255,255,255,0.08)'; }}
                  onMouseLeave={(e) => { if (!selected) e.target.style.background = 'transparent'; }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BookingsTab({ 
  bookingsList: rawBookingsList = [], 
  onStatusChange = null,
  onUpdateBookingStatus = null,
  onViewDetails, 
  onEdit, 
  onDelete 
}) {
  const [bookingsList, setBookingsList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortField, setSortField] = useState('id');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [editingBooking, setEditingBooking] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});
  const [loadingId, setLoadingId] = useState(null);

  const itemsPerPage = 6;
  const statusUpdateHandler = onStatusChange || onUpdateBookingStatus;

  useEffect(() => {
    setBookingsList(rawBookingsList.map(normalizeBooking));
  }, [rawBookingsList]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const showToast = (title, text, icon = 'success') => {
    Swal.fire({
      title,
      text,
      icon,
      background: '#18181c',
      color: '#ffffff',
      confirmButtonColor: '#ff5500',
      iconColor: icon === 'success' ? '#22c55e' : '#ef4444',
      customClass: {
        popup: 'premium-swal-popup',
        title: 'premium-swal-title',
        confirmButton: 'premium-swal-button'
      }
    });
  };

  const calculateDays = (startStr, endStr) => {
    if (!startStr || !endStr) return 1;
    const d1 = new Date(startStr);
    const d2 = new Date(endStr);
    if (isNaN(d1.getTime()) || isNaN(d2.getTime())) return 1;
    const diffDays = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return String(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleQuickStatusChange = async (booking, newStatus) => {
    setLoadingId(booking.id);

    try {
      let isSuccess = false;

      if (statusUpdateHandler) {
        isSuccess = await statusUpdateHandler(booking.id, newStatus);
      } else {
        await updateBookingStatus(booking.id, newStatus);
        isSuccess = true;
      }

      if (isSuccess !== false) {
        setBookingsList((prev) =>
          prev.map((b) => (b.id === booking.id ? { ...b, status: newStatus } : b))
        );
        showToast(
          'Status Updated',
          `Booking BK-${String(booking.id).padStart(4, '0')} updated to ${newStatus}.`,
          'success'
        );
      } else {
        showToast(
          'Update Failed',
          `Could not update booking BK-${String(booking.id).padStart(4, '0')}.`,
          'error'
        );
      }
    } catch (err) {
      console.error('Status Change Error:', err);
      const errorMessage = err.response?.data?.message || 'An error occurred while updating the status.';
      showToast('Error', errorMessage, 'error');
    } finally {
      setLoadingId(null);
    }
  };

  const handleEditSave = async (updatedNormalizedBooking) => {
    setLoadingId(updatedNormalizedBooking.id);

    try {
      const backendPayload = {
        Id: updatedNormalizedBooking.id,
        Status: updatedNormalizedBooking.status,
        StartDate: updatedNormalizedBooking.startDate,
        EndDate: updatedNormalizedBooking.endDate,
        TotalCost: updatedNormalizedBooking.totalCost,
        PickupLocation: updatedNormalizedBooking.pickupLocation,
        ReturnLocation: updatedNormalizedBooking.returnLocation,
        VehicleId: updatedNormalizedBooking.vehicleId,
        CustomerId: updatedNormalizedBooking.customerId
      };

      const response = await updateBooking(
        updatedNormalizedBooking.id,
        backendPayload
      );

      const savedBooking = normalizeBooking(response.booking);

      setBookingsList(prev =>
        prev.map(b =>
          b.id === savedBooking.id
            ? savedBooking
            : b
        )
      );

      setEditingBooking(null);

      showToast(
        'Saved Successfully',
        `Booking BK-${String(updatedNormalizedBooking.id).padStart(4, '0')} updated.`,
        'success'
      );

    } catch (err) {
      console.error('Save Error:', err);
      console.error('Response:', err.response?.data);

      const errorMessage =
        err.response?.data?.message ||
        'Server Error while saving changes.';

      showToast('Error', errorMessage, 'error');

    } finally {
      setLoadingId(null);
    }
  };

  const metrics = useMemo(() => {
    let pending = 0, completed = 0, cancelled = 0, totalRev = 0;

    bookingsList.forEach(b => {
      if (b.status === 'Pending') pending++;
      else if (b.status === 'Completed' || b.status === 'Approved') completed++;
      else if (b.status === 'Cancelled') cancelled++;

      if (b.status !== 'Cancelled') {
        totalRev += b.totalCost;
      }
    });

    return { total: bookingsList.length, pending, completed, cancelled, totalRev };
  }, [bookingsList]);

  const filteredBookings = useMemo(() => {
    return bookingsList.filter(b => {
      const matchStatus = statusFilter === 'All' || b.status.toLowerCase() === statusFilter.toLowerCase();
      const formattedId = `BK-${String(b.id).padStart(4, '0')}`.toLowerCase();
      const query = searchTerm.toLowerCase();

      return matchStatus && (
        formattedId.includes(query) ||
        b.customer.name.toLowerCase().includes(query) ||
        b.vehicle.name.toLowerCase().includes(query)
      );
    });
  }, [bookingsList, statusFilter, searchTerm]);

  const sortedBookings = useMemo(() => {
    return [...filteredBookings].sort((a, b) => {
      let aVal = a.id;
      let bVal = b.id;
      if (sortField === 'price') {
        aVal = a.totalCost;
        bVal = b.totalCost;
      }
      return sortOrder === 'asc' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
    });
  }, [filteredBookings, sortField, sortOrder]);

  const totalPages = Math.ceil(sortedBookings.length / itemsPerPage) || 1;
  const paginatedBookings = sortedBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const filterOptions = [
    { value: 'All', label: 'All Statuses' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Approved', label: 'Approved' },
    { value: 'Active', label: 'Active' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Cancelled', label: 'Cancelled' }
  ];

  return (
    <div className="admin-bookings-tab" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Mobile Responsive Style Injector */}
      <style>{`
        @media (max-width: 768px) {
          .admin-bookings-tab {
            gap: 16px !important;
          }

          /* Summary Metric Cards 2x2 Grid */
          .admin-bookings-tab-summary {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 10px !important;
          }

          .admin-bookings-tab-card-wrapper {
            padding: 16px !important;
            border-radius: 16px !important;
          }

          /* Controls Header Stacking */
          .admin-bookings-tab-controls {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 12px !important;
          }

          .custom-dropdown-container {
            width: 100% !important;
          }

          /* Mobile Card Layout replacing standard table structure */
          .responsive-table-container table,
          .responsive-table-container tbody,
          .responsive-table-container tr,
          .responsive-table-container td {
            display: block !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }

          .responsive-table-container thead {
            display: none !important;
          }

          .responsive-table-container tr {
            background: #18181c !important;
            border: 1px solid rgba(255, 255, 255, 0.08) !important;
            border-radius: 16px !important;
            padding: 16px !important;
            margin-bottom: 12px !important;
          }

          .responsive-table-container td {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            padding: 10px 0 !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
            text-align: right !important;
          }

          .responsive-table-container td:last-child {
            border-bottom: none !important;
            padding-bottom: 0 !important;
          }

          .responsive-table-container td::before {
            content: attr(data-label);
            font-size: 11px;
            font-weight: 800;
            color: #71717a;
            text-transform: uppercase;
            padding-right: 12px;
            text-align: left;
          }

          .responsive-table-container td[data-label="CUSTOMER"] > div {
            justify-content: flex-end !important;
            width: auto !important;
          }

          .responsive-table-container td[data-label="ACTIONS"] {
            justify-content: space-between !important;
            margin-top: 4px;
          }
        }
      `}</style>

      {/* SUMMARY HEADER */}
      <div className="admin-bookings-tab-summary" style={summaryContainerStyle}>
        <div style={metricCardStyle}>
          <span style={metricLabelStyle}>Total Bookings</span>
          <span style={metricValueStyle}>{metrics.total}</span>
        </div>
        <div style={metricCardStyle}>
          <span style={metricLabelStyle}>Pending Approval</span>
          <span style={{ ...metricValueStyle, color: '#ffc107' }}>{metrics.pending}</span>
        </div>
        <div style={metricCardStyle}>
          <span style={metricLabelStyle}>Approved / Completed</span>
          <span style={{ ...metricValueStyle, color: '#22c55e' }}>{metrics.completed}</span>
        </div>
        <div style={metricCardStyle}>
          <span style={metricLabelStyle}>Revenue</span>
          <span style={{ ...metricValueStyle, color: '#22c55e' }}>${metrics.totalRev.toLocaleString()}</span>
        </div>
      </div>

      {/* MAIN TABLE WRAPPER */}
      <div className="admin-bookings-tab-card-wrapper" style={{ background: '#121215', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '20px', padding: '24px' }}>
        
        {/* FILTERS */}
        <div className="admin-bookings-tab-controls" style={{ display: 'flex', justifyContent: 'space-between', gap: '14px', marginBottom: '24px' }}>
          <div style={searchWrapperStyle}>
            <Search size={16} color="#71717a" style={{ marginLeft: '14px' }} />
            <input 
              type="text" 
              placeholder="Search Ref ID, Customer, Vehicle..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={searchInputStyle}
            />
          </div>

          <CustomDarkDropdown 
            value={statusFilter} 
            onChange={(val) => setStatusFilter(val)} 
            options={filterOptions}
          />
        </div>

        {/* TABLE */}
        <div className="responsive-table-container" style={{ width: '100%' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#18181c', color: '#a1a1aa', fontSize: '11px', fontWeight: '800' }}>
                <th style={thStyle}>REF ID</th>
                <th style={thStyle}>CUSTOMER</th>
                <th style={thStyle}>VEHICLE</th>
                <th style={thStyle}>DATES</th>
                <th style={thStyle}>TOTAL</th>
                <th style={thStyle}>STATUS</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>DECISION / ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.length > 0 ? (
                paginatedBookings.map((b, index) => {
                  const days = calculateDays(b.startDate, b.endDate);
                  const isItemLoading = loadingId === b.id;

                  return (
                    <tr key={b.id || index} style={{ background: index % 2 === 0 ? '#121215' : '#16161a' }}>
                      <td data-label="REF ID" style={tdStyle}><strong>BK-{String(b.id).padStart(4, '0')}</strong></td>
                      
                      <td data-label="CUSTOMER" style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', width: '100%' }}>
                          <span>{b.customer.name}</span>
                          {b.customer && (
                            <button
                              type="button"
                              title="View Customer Details"
                              onClick={() => setSelectedCustomer(b.customer)}
                              style={{
                                background: 'rgba(255,255,255,0.06)',
                                border: '1px solid rgba(255,255,255,0.12)',
                                borderRadius: '6px',
                                padding: '4px',
                                color: '#a1a1aa',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.15s ease',
                                flexShrink: 0
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = '#ff5500';
                                e.currentTarget.style.borderColor = 'rgba(255,85,0,0.4)';
                                e.currentTarget.style.background = 'rgba(255,85,0,0.1)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = '#a1a1aa';
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                                e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
                              }}
                            >
                              <Info size={13} />
                            </button>
                          )}
                        </div>
                      </td>

                      <td data-label="VEHICLE" style={tdStyle}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {!brokenImages[b.id] ? (
                            <img 
                              src={b.vehicle.imageUrl} 
                              alt={b.vehicle.name} 
                              style={vehicleImgStyle} 
                              onError={() => setBrokenImages(prev => ({ ...prev, [b.id]: true }))}
                            />
                          ) : (
                            <div style={vehiclePlaceholderStyle}><Car size={16} color="#71717a"/></div>
                          )}
                          <span>{b.vehicle.name}</span>
                        </div>
                      </td>
                      <td data-label="DATES" style={tdStyle}>{formatDate(b.startDate)} ({days}d)</td>
                      <td data-label="TOTAL" style={{ ...tdStyle, color: '#22c55e', fontWeight: '800' }}>
                        ${b.totalCost.toLocaleString()}
                      </td>
                      <td data-label="STATUS" style={tdStyle}><StatusPill status={b.status} /></td>
                      <td data-label="ACTIONS" style={{ ...tdStyle, textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', alignItems: 'center' }}>
                          
                          {/* APPROVE / COMPLETE BUTTON */}
                          {b.status === 'Approved' ? (
                            <button 
                              title="Mark as Completed"
                              disabled={isItemLoading}
                              onClick={() => handleQuickStatusChange(b, 'Completed')} 
                              style={{
                                ...actionBtnStyle,
                                background: 'rgba(34,197,94,0.3)',
                                color: '#22c55e',
                                borderColor: 'rgba(34,197,94,0.6)',
                                opacity: isItemLoading ? 0.4 : 1,
                                cursor: isItemLoading ? 'default' : 'pointer'
                              }}
                            >
                              <CheckCheck size={14} />
                            </button>
                          ) : (
                            <button 
                              title="Approve Booking"
                              disabled={isItemLoading || b.status === 'Completed'}
                              onClick={() => handleQuickStatusChange(b, 'Approved')} 
                              style={{
                                ...actionBtnStyle,
                                background: b.status === 'Completed' ? 'rgba(34,197,94,0.1)' : 'rgba(34,197,94,0.2)',
                                color: '#22c55e',
                                borderColor: 'rgba(34,197,94,0.4)',
                                opacity: (isItemLoading || b.status === 'Completed') ? 0.4 : 1,
                                cursor: (isItemLoading || b.status === 'Completed') ? 'default' : 'pointer'
                              }}
                            >
                              <Check size={14} />
                            </button>
                          )}

                          {/* CANCEL BUTTON */}
                          <button 
                            title="Cancel Booking"
                            disabled={isItemLoading || b.status === 'Cancelled' || b.status === 'Completed'}
                            onClick={() => handleQuickStatusChange(b, 'Cancelled')} 
                            style={{
                              ...actionBtnStyle,
                              background: b.status === 'Cancelled' ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.2)',
                              color: '#ef4444',
                              borderColor: 'rgba(239,68,68,0.4)',
                              opacity: (isItemLoading || b.status === 'Cancelled' || b.status === 'Completed') ? 0.4 : 1,
                              cursor: (isItemLoading || b.status === 'Cancelled' || b.status === 'Completed') ? 'default' : 'pointer'
                            }}
                          >
                            <X size={14} />
                          </button>

                          {/* EDIT MODAL BUTTON */}
                          <button 
                            title="Edit Booking Details"
                            disabled={isItemLoading}
                            onClick={() => setEditingBooking(b)} 
                            style={{ ...actionBtnStyle, background: '#18181c', color: '#fff', borderColor: 'rgba(255,255,255,0.1)', opacity: isItemLoading ? 0.4 : 1 }}
                          >
                            <Edit3 size={14} />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7" style={{ ...tdStyle, textAlign: 'center', padding: '32px', color: '#71717a' }}>
                    No bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION CONTROLS */}
        <div style={paginationContainerStyle}>
          <button 
            disabled={currentPage === 1} 
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            style={{
              ...pageButtonStyle,
              color: currentPage === 1 ? '#52525b' : '#a1a1aa',
              cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
              borderColor: currentPage === 1 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'
            }}
          >
            <ChevronLeft size={16} />
            <span>Previous</span>
          </button>

          <button 
            disabled={currentPage >= totalPages} 
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            style={{
              ...pageButtonStyle,
              color: currentPage >= totalPages ? '#52525b' : '#ffffff',
              cursor: currentPage >= totalPages ? 'not-allowed' : 'pointer',
              borderColor: currentPage >= totalPages ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)'
            }}
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>

      </div>

      {/* BOOKING EDIT MODAL */}
      {editingBooking && (
        <BookingEditModal
          booking={editingBooking}
          bookings={bookingsList}
          onSave={handleEditSave}
          onClose={() => setEditingBooking(null)}
        />
      )}

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <CustomerDetailsModal 
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
        />
      )}

    </div>
  );
}

/* --- CUSTOMER DETAILS MODAL --- */
function CustomerDetailsModal({ customer, onClose }) {
  return (
    <div style={modalOverlayStyle}>
      <div style={{ ...modalContentStyle, width: '90%', maxWidth: '400px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(255,85,0,0.1)', border: '1px solid rgba(255,85,0,0.3)', color: '#ff5500' }}>
              <User size={18} />
            </div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800' }}>Customer Profile</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          
          <div style={detailCardStyle}>
            <span style={detailLabelStyle}>Full Name</span>
            <div style={detailValueStyle}>
              <User size={15} color="#ff5500" />
              <span>{customer.name || 'N/A'}</span>
            </div>
          </div>

          <div style={detailCardStyle}>
            <span style={detailLabelStyle}>Email Address</span>
            <div style={detailValueStyle}>
              <Mail size={15} color="#ff5500" />
              <span style={{ wordBreak: 'break-all' }}>{customer.email || 'N/A'}</span>
            </div>
          </div>

          <div style={detailCardStyle}>
            <span style={detailLabelStyle}>Phone Number</span>
            <div style={detailValueStyle}>
              <Phone size={15} color="#ff5500" />
              <span>{customer.phone || 'N/A'}</span>
            </div>
          </div>

          <div style={detailCardStyle}>
            <span style={detailLabelStyle}>Driver License Number</span>
            <div style={{ ...detailValueStyle, fontFamily: 'monospace' }}>
              <CreditCard size={15} color="#ff5500" />
              <span>{customer.driverLicenceNumber || 'N/A'}</span>
            </div>
          </div>

        </div>

        <div style={{ marginTop: '20px' }}>
          <button 
            type="button" 
            onClick={onClose} 
            style={{
              width: '100%',
              background: '#ff5500',
              border: 'none',
              color: '#fff',
              padding: '10px',
              borderRadius: '10px',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '13px',
              transition: 'background 0.15s ease'
            }}
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}

/* --- BOOKING EDIT MODAL --- */
function BookingEditModal({ booking, bookings, onSave, onClose }) {
  const formatDateForInput = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return typeof dateStr === 'string' && dateStr.includes('-') ? dateStr.split('T')[0] : '';
    }
    return date.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    status: booking.status,
    startDate: formatDateForInput(booking.startDate),
    endDate: formatDateForInput(booking.endDate),
    totalCost: booking.totalCost,
    pickupLocation: booking.pickupLocation,
    returnLocation: booking.returnLocation,
    vehicleId: booking.vehicleId,
    customerId: booking.customerId,
  });

  const statusOptions = [
    { value: 'Pending', label: 'Pending' },
    { value: 'Approved', label: 'Approved' },
    { value: 'Completed', label: 'Completed' },
    { value: 'Cancelled', label: 'Cancelled' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.startDate || !formData.endDate) {
      Swal.fire({
        title: 'Missing Dates',
        text: 'Please select both start and end dates.',
        icon: 'warning',
        background: '#18181c',
        color: '#ffffff',
        confirmButtonColor: '#ff5500'
      });

      return;
    }

    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);

    if (endDate <= startDate) {
      Swal.fire({
        title: 'Invalid Dates',
        text: 'The end date must be after the start date.',
        icon: 'warning',
        background: '#18181c',
        color: '#ffffff',
        confirmButtonColor: '#ff5500'
      });

      return;
    }

    const conflictingBooking = bookings.find((existingBooking) => {
      if (existingBooking.id === booking.id) {
        return false;
      }

      if (existingBooking.vehicleId !== Number(formData.vehicleId)) {
        return false;
      }

      if (existingBooking.status === 'Cancelled') {
        return false;
      }

      return datesOverlap(
        formData.startDate,
        formData.endDate,
        existingBooking.startDate,
        existingBooking.endDate
      );
    });

    if (conflictingBooking) {
      Swal.fire({
        title: 'Vehicle Already Booked',
        text: `This vehicle is already booked from ${formatDateForInput(
          conflictingBooking.startDate
        )} to ${formatDateForInput(
          conflictingBooking.endDate
        )}. Please choose different dates or another vehicle.`,
        icon: 'error',
        background: '#18181c',
        color: '#ffffff',
        confirmButtonColor: '#ff5500'
      });

      return;
    }

    onSave({
      ...booking,
      status: formData.status,
      startDate: new Date(formData.startDate).toISOString(),
      endDate: new Date(formData.endDate).toISOString(),
      totalCost: Number(formData.totalCost),
      pickupLocation: formData.pickupLocation,
      returnLocation: formData.returnLocation,
      vehicleId: Number(formData.vehicleId),
      customerId: Number(formData.customerId)
    });
  };

  const datesOverlap = (startA, endA, startB, endB) => {
    if (!startA || !endA || !startB || !endB) return false;

    const start1 = new Date(startA);
    const end1 = new Date(endA);
    const start2 = new Date(startB);
    const end2 = new Date(endB);

    return start1 < end2 && start2 < end1;
  };

  return (
    <div style={modalOverlayStyle}>
      <div style={{ ...modalContentStyle, width: '90%', maxWidth: '420px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>
            Update Booking BK-{String(booking.id).padStart(4, '0')}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#71717a', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={labelStyle}>Decision / Status</label>
            <CustomDarkDropdown 
              value={formData.status} 
              onChange={(val) => setFormData({ ...formData, status: val })} 
              options={statusOptions}
              showIcon={false}
              minWidth="100%"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Start Date</label>
              <CustomDatePicker 
                value={formData.startDate} 
                onChange={(val) => setFormData({ ...formData, startDate: val })}
              />
            </div>
            <div>
              <label style={labelStyle}>End Date</label>
              <CustomDatePicker 
                value={formData.endDate} 
                onChange={(val) => setFormData({ ...formData, endDate: val })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Pickup Location</label>
              <input 
                type="text" 
                value={formData.pickupLocation} 
                onChange={(e) => setFormData({ ...formData, pickupLocation: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Return Location</label>
              <input 
                type="text" 
                value={formData.returnLocation} 
                onChange={(e) => setFormData({ ...formData, returnLocation: e.target.value })}
                style={inputStyle}
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>Total Cost ($)</label>
            <input 
              type="number" 
              step="0.01"
              value={formData.totalCost} 
              onChange={(e) => setFormData({ ...formData, totalCost: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button type="button" onClick={onClose} style={cancelBtnStyle}>Cancel</button>
            <button type="submit" style={saveBtnStyle}>Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const isApproved = status === 'Approved';
  const isCompleted = status === 'Completed';
  const isCancelled = status === 'Cancelled';
  return (
    <span style={{ 
      background: isCompleted ? 'rgba(34,197,94,0.25)' : isApproved ? 'rgba(34,197,94,0.15)' : isCancelled ? 'rgba(239,68,68,0.15)' : 'rgba(255,193,7,0.15)',
      color: (isApproved || isCompleted) ? '#22c55e' : isCancelled ? '#ef4444' : '#ffc107',
      padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '800'
    }}>
      {status}
    </span>
  );
}

// STYLES
const summaryContainerStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' };
const metricCardStyle = { background: '#121215', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '4px' };
const metricLabelStyle = { fontSize: '11px', fontWeight: '800', color: '#71717a', textTransform: 'uppercase' };
const metricValueStyle = { fontSize: '22px', fontWeight: '900', color: '#ffffff' };
const searchWrapperStyle = { display: 'flex', alignItems: 'center', background: '#18181c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', flex: '1' };
const searchInputStyle = { background: 'transparent', border: 'none', padding: '10px', color: '#ffffff', fontSize: '13px', outline: 'none', width: '100%' };
const thStyle = { padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' };
const tdStyle = { padding: '12px 16px', color: '#d4d4d8' };
const vehicleImgStyle = { width: '50px', height: '32px', objectFit: 'cover', borderRadius: '6px' };
const vehiclePlaceholderStyle = { width: '50px', height: '32px', background: '#18181c', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const actionBtnStyle = { border: '1px solid', padding: '6px 8px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };

const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '16px' };
const modalContentStyle = { background: '#121215', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px', width: '420px', color: '#fff' };
const labelStyle = { display: 'block', fontSize: '11px', fontWeight: '700', color: '#a1a1aa', marginBottom: '6px', textTransform: 'uppercase' };
const inputStyle = { width: '100%', background: '#18181c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '13px', outline: 'none', boxSizing: 'border-box' };

const detailCardStyle = {
  background: '#18181c',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '12px',
  padding: '12px 14px',
  display: 'flex',
  flexDirection: 'column',
  gap: '4px'
};

const detailLabelStyle = {
  fontSize: '10px',
  fontWeight: '700',
  color: '#71717a',
  textTransform: 'uppercase',
  letterSpacing: '0.5px'
};

const detailValueStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '13px',
  fontWeight: '600',
  color: '#ffffff'
};

const cancelBtnStyle = { background: 'transparent', border: 'none', color: '#a1a1aa', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' };
const saveBtnStyle = { background: '#ff5500', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '700' };

const paginationContainerStyle = { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px', marginTop: '20px' };
const pageButtonStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  background: '#18181c',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: '12px',
  padding: '8px 16px',
  fontSize: '13px',
  fontWeight: '600',
  transition: 'all 0.15s ease'
};