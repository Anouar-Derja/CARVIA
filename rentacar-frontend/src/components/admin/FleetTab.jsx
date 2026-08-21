import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, Search, Filter, ArrowUpDown, Eye, Trash2, 
  X, Car, CheckCircle2, Key, Wrench, ChevronLeft, ChevronRight, 
  TrendingUp, RefreshCw, Image as ImageIcon, Edit3, Upload, ChevronDown, Check
} from 'lucide-react';
import Swal from 'sweetalert2';

const API_BASE_URL = 'http://localhost:65034/api/vehicles';

// Helper to retrieve auth token consistently across all endpoints
const getToken = () => localStorage.getItem('accessToken') || localStorage.getItem('token');

// Standard fallback image for broken links
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=800';

// Custom Dropdown Component
function CustomSelect({ value, onChange, options, icon: Icon, placeholder = 'Select...' }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const selectedOption = options.find(o => String(o.value) === String(value)) || options[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} style={{ position: 'relative', minWidth: '160px' }}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          width: '100%',
          height: '40px',
          background: '#18181C',
          border: '1px solid #2A2A2F',
          borderRadius: '10px',
          padding: '0 14px',
          color: '#FFF',
          fontSize: '13px',
          fontWeight: '600',
          cursor: 'pointer',
          outline: 'none',
          boxSizing: 'border-box'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
          {Icon && <Icon size={14} color="#71717A" />}
          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whitespace: 'nowrap' }}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown size={14} color="#71717A" style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '46px',
            left: 0,
            right: 0,
            background: '#18181C',
            border: '1px solid #2A2A2F',
            borderRadius: '10px',
            overflow: 'hidden',
            zIndex: 999,
            boxShadow: '0 10px 25px rgba(0,0,0,0.6)',
            padding: '4px'
          }}
        >
          {options.map((opt) => {
            const isSelected = String(value) === String(opt.value);
            return (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: isSelected ? '700' : '500',
                  color: isSelected ? '#FF6A00' : '#A1A1AA',
                  background: isSelected ? 'rgba(255, 106, 0, 0.12)' : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.15s, color 0.15s'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = '#2A2A2F';
                    e.currentTarget.style.color = '#FFF';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#A1A1AA';
                  }
                }}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={14} color="#FF6A00" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function FleetTab() {
  const [carsList, setCarsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Sorting
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modals & Drawers
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [quickViewCar, setQuickViewCar] = useState(null);
  const [imageModalCar, setImageModalCar] = useState(null);
  const [newImageUrl, setNewImageUrl] = useState('');

  // Form State
  const initialFormState = { 
    make: '', 
    model: '', 
    year: new Date().getFullYear(), 
    plateNumber: '', 
    dailyRate: '', 
    status: 0, 
    imageUrl: '',
    maintDate: new Date().toISOString().split('T')[0],
    maintDescription: '',
    maintCost: ''
  };
  const [carForm, setCarForm] = useState(initialFormState);
  const [imageInputMode, setImageInputMode] = useState('url');

  // Validation State
  const [plateValidation, setPlateValidation] = useState({ isValid: true, message: '' });

  // --- API 1: GET ALL VEHICLES ---
  const fetchVehicles = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      if (!token) throw new Error('Authentication token missing. Please log in first.');

      const response = await fetch(API_BASE_URL, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        if (response.status === 401) throw new Error('Unauthorized access. Your session may have expired.');
        throw new Error('Failed to fetch vehicles from database.');
      }

      const data = await response.json();
      const activeVehicles = data.filter(c => !c.isDeleted);
      setCarsList(activeVehicles);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();

    // Event Listener for external booking status changes
    const handleFleetUpdate = (event) => {
      if (event?.detail?.vehicleId && event?.detail?.newStatus !== undefined) {
        setCarsList(prev => prev.map(c => 
          c.id === event.detail.vehicleId ? { ...c, status: event.detail.newStatus } : c
        ));
      } else {
        fetchVehicles();
      }
    };

    window.addEventListener('fleetUpdated', handleFleetUpdate);
    return () => window.removeEventListener('fleetUpdated', handleFleetUpdate);
  }, []);

  // Live Plate Number Validation
  const handlePlateChange = (rawVal) => {
    const formattedVal = rawVal.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 9);
    setCarForm(prev => ({ ...prev, plateNumber: formattedVal }));

    if (!formattedVal.trim()) {
      setPlateValidation({ isValid: false, message: 'Plate number is required' });
      return;
    }

    if (formattedVal.length < 3) {
      setPlateValidation({ isValid: false, message: 'Must be at least 3 alphanumeric characters' });
      return;
    }

    const exists = carsList.some(
      c => c.plateNumber.toUpperCase() === formattedVal.trim() && c.id !== editingCar?.id
    );

    if (exists) {
      setPlateValidation({ isValid: false, message: '❌ Plate number already exists' });
    } else {
      setPlateValidation({ isValid: true, message: `✔ Valid plate (${formattedVal.length}/9 chars)` });
    }
  };

  // --- API 2: CREATE / UPDATE VEHICLE ---
  const handleSaveCar = async (e) => {
    e.preventDefault();
    if (!plateValidation.isValid) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid Plate Number',
        text: 'Please check your plate number format (capital letters and numbers only, max 9 characters).',
        background: '#18181C',
        color: '#FFF',
        confirmButtonColor: '#FF6A00'
      });
      return;
    }

    const token = getToken();
    if (!token) {
      Swal.fire({ icon: 'warning', title: 'Session Expired', text: 'Please log in again.', background: '#18181C', color: '#FFF' });
      return;
    }

    const isEdit = !!editingCar;
    const url = isEdit ? `${API_BASE_URL}/${editingCar.id}` : API_BASE_URL;
    const method = isEdit ? 'PUT' : 'POST';

    const formattedPayload = {
      ...carForm,
      year: Number(carForm.year) || new Date().getFullYear(),
      dailyRate: Number(carForm.dailyRate) || 0,
      status: Number(carForm.status) || 0,
      maintCost: carForm.maintCost ? Number(carForm.maintCost) : null,
      ...(isEdit && { id: editingCar.id })
    };

    try {
      Swal.fire({
        title: 'Saving Vehicle...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
        background: '#18181C',
        color: '#FFF'
      });

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formattedPayload)
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(resData.message || 'Failed to save vehicle');

      closeFormDrawer();
      await fetchVehicles();

      Swal.fire({
        icon: 'success',
        title: isEdit ? 'Vehicle Updated!' : 'Vehicle Created!',
        text: `${carForm.make} ${carForm.model} saved successfully.`,
        timer: 2000,
        showConfirmButton: false,
        background: '#18181C',
        color: '#FFF'
      });
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Save Failed',
        text: err.message,
        background: '#18181C',
        color: '#FFF',
        confirmButtonColor: '#FF6A00'
      });
    }
  };

  // --- API 3: UPDATE IMAGE ONLY ---
  const handleUpdateImage = async (e) => {
    e.preventDefault();
    if (!imageModalCar) return;

    try {
      const token = getToken();
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/${imageModalCar.id}/image`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ imageUrl: newImageUrl })
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(resData.message || 'Failed to update image');

      setCarsList(prev => prev.map(c => c.id === imageModalCar.id ? { ...c, imageUrl: newImageUrl } : c));
      setImageModalCar(null);
      setNewImageUrl('');

      Swal.fire({
        icon: 'success',
        title: 'Image Updated',
        timer: 1800,
        showConfirmButton: false,
        background: '#18181C',
        color: '#FFF'
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Error', text: err.message, background: '#18181C', color: '#FFF' });
    }
  };

  // --- API 4: DELETE VEHICLE ---
  const handleDeleteCar = async (id) => {
    const result = await Swal.fire({
      title: 'Delete Vehicle?',
      text: "This vehicle will be permanently removed from your active database records.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#2A2A2F',
      confirmButtonText: 'Yes, delete it',
      background: '#18181C',
      color: '#FFF'
    });

    if (!result.isConfirmed) return;

    try {
      const token = getToken();
      if (!token) return;

      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || 'Failed to delete vehicle');
      }

      setCarsList(prev => prev.filter(c => c.id !== id));
      Swal.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Vehicle removed successfully.',
        timer: 1800,
        showConfirmButton: false,
        background: '#18181C',
        color: '#FFF'
      });
    } catch (err) {
      Swal.fire({ icon: 'error', title: 'Delete Failed', text: err.message, background: '#18181C', color: '#FFF' });
    }
  };

  const openEditDrawer = (car) => {
    setEditingCar(car);
    setCarForm({
      make: car.make || '',
      model: car.model || '',
      year: car.year || new Date().getFullYear(),
      plateNumber: car.plateNumber || '',
      dailyRate: car.dailyRate || '',
      status: car.status ?? 0,
      imageUrl: car.imageUrl || '',
      maintDate: car.maintDate || new Date().toISOString().split('T')[0],
      maintDescription: car.maintDescription || '',
      maintCost: car.maintCost || ''
    });
    setPlateValidation({ isValid: true, message: '✔ Plate number valid' });
    setIsAddDrawerOpen(true);
  };

  const closeFormDrawer = () => {
    setIsAddDrawerOpen(false);
    setEditingCar(null);
    setCarForm(initialFormState);
    setPlateValidation({ isValid: true, message: '' });
  };

  const stats = useMemo(() => ({
    total: carsList.length,
    available: carsList.filter(c => c.status === 0).length,
    rented: carsList.filter(c => c.status === 1).length,
    maintenance: carsList.filter(c => c.status === 2).length
  }), [carsList]);

  const filteredCars = useMemo(() => {
    return carsList.filter(car => {
      const matchesSearch = 
        car.make.toLowerCase().includes(search.toLowerCase()) ||
        car.model.toLowerCase().includes(search.toLowerCase()) ||
        car.plateNumber.toLowerCase().includes(search.toLowerCase());

      const matchesStatus = 
        statusFilter === 'ALL' ||
        (statusFilter === '0' && car.status === 0) ||
        (statusFilter === '1' && car.status === 1) ||
        (statusFilter === '2' && car.status === 2);

      return matchesSearch && matchesStatus;
    }).sort((a, b) => {
      if (sortBy === 'rate-asc') return a.dailyRate - b.dailyRate;
      if (sortBy === 'rate-desc') return b.dailyRate - a.dailyRate;
      if (sortBy === 'year') return b.year - a.year;
      return b.id - a.id;
    });
  }, [carsList, search, statusFilter, sortBy]);

  const totalPages = Math.ceil(filteredCars.length / itemsPerPage) || 1;

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const paginatedCars = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCars.slice(start, start + itemsPerPage);
  }, [filteredCars, currentPage]);

  const renderStatusPill = (status) => {
    switch (status) {
      case 0: return <span style={styles.pillAvailable}>Available</span>;
      case 1: return <span style={styles.pillRented}> Booked</span>;
      case 2: return <span style={styles.pillMaintenance}> Maintenance</span>;
      default: return <span style={styles.pillAvailable}> Available</span>;
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCarForm(prev => ({ ...prev, imageUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };
  const handleDeleteWithSwal = async (carId, onDeleteConfirm) => {
  const result = await Swal.fire({
    title: 'Drop Vehicle Record?',
    text: 'This action will permanently delete the vehicle from the database.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#ff5a00',
    cancelButtonColor: '#27272a',
    confirmButtonText: 'Yes, Delete',
    cancelButtonText: 'Cancel',
    background: '#141417',
    color: '#ffffff'
  });

  if (result.isConfirmed) {
    await onDeleteConfirm(carId);
    Swal.fire({
      title: 'Deleted!',
      text: 'Vehicle record has been removed.',
      icon: 'success',
      toast: true,
      position: 'top-end',
      timer: 3000,
      showConfirmButton: false,
      background: '#141417',
      color: '#ffffff',
      iconColor: '#ff5a00'
    });
  }
};

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* STATS */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statHeader}><span style={styles.statTitle}>Vehicles</span><Car size={18} color="#FF6A00" /></div>
          <div style={styles.statNumber}>{stats.total}</div>
          <div style={styles.statTrend}><TrendingUp size={12} /> Active Fleet</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statHeader}><span style={styles.statTitle}>Available</span><CheckCircle2 size={18} color="#22C55E" /></div>
          <div style={styles.statNumber}>{stats.available}</div>
          <div style={{ ...styles.statTrend, color: '#22C55E' }}>Ready to rent</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statHeader}><span style={styles.statTitle}>Booked</span><Key size={18} color="#3B82F6" /></div>
          <div style={styles.statNumber}>{stats.rented}</div>
          <div style={{ ...styles.statTrend, color: '#3B82F6' }}>On road</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statHeader}><span style={styles.statTitle}>Service</span><Wrench size={18} color="#F59E0B" /></div>
          <div style={styles.statNumber}>{stats.maintenance}</div>
          <div style={{ ...styles.statTrend, color: '#F59E0B' }}>In maintenance</div>
        </div>
      </div>

      {/* TOOLBAR WITH CUSTOM DROPDOWNS */}
      <div style={styles.toolbar}>
        <div style={styles.searchBox}>
          <Search size={16} color="#71717A" />
          <input
            type="text"
            placeholder="Search Make, Model, Plate..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            style={styles.searchInput}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          
          {/* Custom Status Dropdown */}
          <CustomSelect
            icon={Filter}
            value={statusFilter}
            onChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: '0', label: ' Available' },
              { value: '1', label: ' Booked' },
              { value: '2', label: ' Maintenance' }
            ]}
          />

          {/* Custom Sort Dropdown */}
          <CustomSelect
            icon={ArrowUpDown}
            value={sortBy}
            onChange={(val) => setSortBy(val)}
            options={[
              { value: 'newest', label: 'Newest First' },
              { value: 'rate-asc', label: 'Rate: Low to High' },
              { value: 'rate-desc', label: 'Rate: High to Low' },
              { value: 'year', label: 'Year: Newest' }
            ]}
          />

          <button style={styles.refreshBtn} onClick={fetchVehicles} title="Refresh Data">
            <RefreshCw size={16} />
          </button>

          <button style={styles.primaryBtn} onClick={() => { setEditingCar(null); setCarForm(initialFormState); setPlateValidation({ isValid: true, message: '' }); setIsAddDrawerOpen(true); }}>
            <Plus size={18} /> <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      {/* TABLE DATA */}
      {loading ? (
        <div style={styles.loadingState}>
          <RefreshCw size={32} color="#FF6A00" style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '12px', color: '#71717A' }}>Loading fleet database...</p>
        </div>
      ) : error ? (
        <div style={styles.emptyState}>
          <p style={{ color: '#EF4444', fontWeight: '700' }}>{error}</p>
          <button style={{ ...styles.primaryBtn, marginTop: '12px' }} onClick={fetchVehicles}>Retry Request</button>
        </div>
      ) : filteredCars.length === 0 ? (
        <div style={styles.emptyState}>
          <Car size={48} color="#FF6A00" style={{ marginBottom: '16px', opacity: 0.8 }} />
          <h4 style={{ margin: '0 0 8px 0', fontSize: '18px', color: '#FFF' }}>No vehicles found</h4>
          <button style={styles.primaryBtn} onClick={() => { setEditingCar(null); setCarForm(initialFormState); setPlateValidation({ isValid: true, message: '' }); setIsAddDrawerOpen(true); }}>
            <Plus size={18} /> <span>Add Vehicle</span>
          </button>
        </div>
      ) : (
        <>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.th}>Image</th>
                  <th style={styles.th}>Vehicle</th>
                  <th style={styles.th}>Plate Number</th>
                  <th style={styles.th}>Daily Rate</th>
                  <th style={styles.th}>Status</th>
                  <th style={{ ...styles.th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCars.map((car) => (
                  <tr key={car.id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={{ position: 'relative', display: 'inline-block' }}>
                        <img 
                          src={car.imageUrl || FALLBACK_IMAGE} 
                          alt={`${car.make} ${car.model}`} 
                          style={styles.carImg}
                          onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
                        />
                        <button
                          title="Change Image"
                          style={styles.imageOverlayBtn}
                          onClick={() => { setImageModalCar(car); setNewImageUrl(car.imageUrl || ''); }}
                        >
                          <ImageIcon size={12} />
                        </button>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontWeight: '700', color: '#FFF', fontSize: '14px' }}>{car.make} {car.model}</div>
                      <div style={{ color: '#71717A', fontSize: '12px', marginTop: '2px' }}>{car.year}</div>
                    </td>
                    <td style={styles.td}><span style={styles.plateBadge}>{car.plateNumber}</span></td>
                    <td style={styles.td}>
                      <span style={{ color: '#22C55E', fontWeight: '800', fontSize: '15px' }}>${car.dailyRate}</span>
                      <span style={{ color: '#71717A', fontSize: '12px' }}>/day</span>
                    </td>
                    <td style={styles.td}>{renderStatusPill(car.status)}</td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>
                      <div style={styles.actionGroup}>
                        <button title="View Details" style={styles.iconBtn} onClick={() => setQuickViewCar(car)}>
                          <Eye size={15} />
                        </button>
                        <button title="Edit Details" style={styles.iconBtn} onClick={() => openEditDrawer(car)}>
                          <Edit3 size={15} />
                        </button>
                        <button title="Delete Vehicle" style={{ ...styles.iconBtn, color: '#EF4444' }} onClick={() => handleDeleteCar(car.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div style={styles.pagination}>
            <span style={{ color: '#71717A', fontSize: '13px' }}>
              Showing {((currentPage - 1) * itemsPerPage) + 1}–{Math.min(currentPage * itemsPerPage, filteredCars.length)} of {filteredCars.length} vehicles
            </span>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} style={{ ...styles.pageBtn, opacity: currentPage === 1 ? 0.4 : 1 }}>
                <ChevronLeft size={16} /> Previous
              </button>
              <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} style={{ ...styles.pageBtn, opacity: currentPage === totalPages ? 0.4 : 1 }}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* UPDATE IMAGE MODAL */}
      {imageModalCar && (
        <div style={styles.overlay} onClick={() => setImageModalCar(null)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800' }}>
                Update Image for {imageModalCar.make} {imageModalCar.model}
              </h3>
              <button style={styles.closeBtn} onClick={() => setImageModalCar(null)}><X size={18} /></button>
            </div>
            <form onSubmit={handleUpdateImage} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={styles.formGroup}>
                <label style={styles.label}>New Image URL</label>
                <input 
                  type="text" 
                  required
                  placeholder="https://images.unsplash.com/..." 
                  value={newImageUrl} 
                  onChange={e => setNewImageUrl(e.target.value)} 
                  style={styles.input} 
                />
              </div>
              {newImageUrl && (
                <img 
                  src={newImageUrl} 
                  alt="Preview" 
                  style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: '8px' }} 
                  onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
                />
              )}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => setImageModalCar(null)} style={styles.cancelBtn}>Cancel</button>
                <button type="submit" style={styles.primaryBtn}>Save Image</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT DRAWER */}
      {isAddDrawerOpen && (
        <div style={styles.overlay} onClick={closeFormDrawer}>
          <div style={styles.drawerEnhanced} onClick={(e) => e.stopPropagation()}>
            <div style={styles.drawerHeaderEnhanced}>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: '#FFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
                   {editingCar ? `Edit ${editingCar.make} ${editingCar.model}` : 'Add New Vehicle'}
                </h3>
                {editingCar && (
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginTop: '6px' }}>
                    <span style={styles.idBadge}>Vehicle ID #{editingCar.id}</span>
                  </div>
                )}
              </div>
              <button style={styles.closeBtn} onClick={closeFormDrawer}><X size={20} /></button>
            </div>

            <form onSubmit={handleSaveCar} style={styles.drawerBodyEnhanced}>
              {/* IMAGE PREVIEW */}
              <div style={styles.imageBoxContainer}>
                <div style={styles.imagePreviewWrapper}>
                  {carForm.imageUrl ? (
                    <img 
                      src={carForm.imageUrl} 
                      alt="Vehicle Preview" 
                      style={styles.imagePreviewImg} 
                      onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
                    />
                  ) : (
                    <div style={styles.imagePreviewPlaceholder}>
                      <Car size={36} color="#3F3F46" />
                      <span style={{ fontSize: '12px', color: '#71717A', marginTop: '6px' }}>No Image Provided</span>
                    </div>
                  )}
                </div>

                <div style={styles.imageToggleBar}>
                  <button
                    type="button"
                    style={{ ...styles.toggleModeBtn, ...(imageInputMode === 'url' ? styles.toggleModeActive : {}) }}
                    onClick={() => setImageInputMode('url')}
                  >
                    <ImageIcon size={13} /> Paste URL
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.toggleModeBtn, ...(imageInputMode === 'upload' ? styles.toggleModeActive : {}) }}
                    onClick={() => setImageInputMode('upload')}
                  >
                    <Upload size={13} /> Upload File
                  </button>
                </div>

                {imageInputMode === 'url' ? (
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={carForm.imageUrl}
                    onChange={e => setCarForm({ ...carForm, imageUrl: e.target.value })}
                    style={styles.inputEnhanced}
                  />
                ) : (
                  <label style={styles.uploadDropzone}>
                    <Upload size={18} color="#FF6A00" />
                    <span style={{ fontSize: '12px', color: '#A1A1AA' }}>Click to select local image file</span>
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleFileUpload}
                    />
                  </label>
                )}
              </div>

              {/* MAKE & MODEL */}
              <div style={styles.gridTwoCols}>
                <div style={styles.formGroup}>
                  <label style={styles.labelEnhanced}>Make</label>
                  <input
                    type="text"
                    placeholder="Bentley"
                    required
                    value={carForm.make}
                    onChange={e => setCarForm({ ...carForm, make: e.target.value })}
                    style={styles.inputEnhanced}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.labelEnhanced}>Model</label>
                  <input
                    type="text"
                    placeholder="Continental GT"
                    required
                    value={carForm.model}
                    onChange={e => setCarForm({ ...carForm, model: e.target.value })}
                    style={styles.inputEnhanced}
                  />
                </div>
              </div>

              {/* YEAR & PLATE */}
              <div style={styles.gridTwoCols}>
                <div style={styles.formGroup}>
                  <label style={styles.labelEnhanced}>Year</label>
                  <input
                    type="number"
                    required
                    value={carForm.year}
                    onChange={e => setCarForm({ ...carForm, year: e.target.value })}
                    style={styles.inputEnhanced}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.labelEnhanced}>Plate Number (Max 9)</label>
                  <input
                    type="text"
                    placeholder="2W2456FGT"
                    required
                    maxLength={9}
                    value={carForm.plateNumber}
                    onChange={e => handlePlateChange(e.target.value)}
                    style={{
                      ...styles.inputEnhanced,
                      borderColor: !plateValidation.isValid ? '#EF4444' : '#2A2A2F',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      fontWeight: '700'
                    }}
                  />
                  {carForm.plateNumber && (
                    <div style={{
                      fontSize: '11px',
                      marginTop: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: plateValidation.isValid ? '#22C55E' : '#EF4444'
                    }}>
                      {plateValidation.message}
                    </div>
                  )}
                </div>
              </div>

              {/* RATE & STATUS */}
              <div style={styles.gridTwoCols}>
                <div style={styles.formGroup}>
                  <label style={styles.labelEnhanced}>Daily Rate ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="900"
                    required
                    value={carForm.dailyRate}
                    onChange={e => setCarForm({ ...carForm, dailyRate: e.target.value })}
                    style={styles.inputEnhanced}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.labelEnhanced}>Status</label>
                  <div style={styles.customStatusGroup}>
                    <button
                      type="button"
                      style={{
                        ...styles.statusOptionBtn,
                        ...(carForm.status === 0 ? styles.statusAvailableActive : {})
                      }}
                      onClick={() => setCarForm({ ...carForm, status: 0 })}
                    >
                       Available
                    </button>
                    <button
                      type="button"
                      style={{
                        ...styles.statusOptionBtn,
                        ...(carForm.status === 1 ? styles.statusRentedActive : {})
                      }}
                      onClick={() => setCarForm({ ...carForm, status: 1 })}
                    >
                       Booked
                    </button>
                    <button
                      type="button"
                      style={{
                        ...styles.statusOptionBtn,
                        ...(carForm.status === 2 ? styles.statusMaintActive : {})
                      }}
                      onClick={() => setCarForm({ ...carForm, status: 2 })}
                    >
                       Maint.
                    </button>
                  </div>
                </div>
              </div>

              {/* MAINTENANCE DETAILS */}
              {carForm.status === 2 && (
                <div style={styles.maintenanceSection}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#F59E0B', fontWeight: '700', fontSize: '13px' }}>
                    <Wrench size={15} /> Maintenance Record Details
                  </div>
                  
                  <div style={styles.gridTwoCols}>
                    <div style={styles.formGroup}>
                      <label style={styles.labelEnhanced}>Service Date</label>
                      <input
                        type="date"
                        value={carForm.maintDate}
                        onChange={e => setCarForm({ ...carForm, maintDate: e.target.value })}
                        style={styles.inputEnhanced}
                      />
                    </div>
                    <div style={styles.formGroup}>
                      <label style={styles.labelEnhanced}>Est. Cost ($)</label>
                      <input
                        type="number"
                        placeholder="250.00"
                        value={carForm.maintCost}
                        onChange={e => setCarForm({ ...carForm, maintCost: e.target.value })}
                        style={styles.inputEnhanced}
                      />
                    </div>
                  </div>

                  <div style={{ ...styles.formGroup, marginTop: '12px' }}>
                    <label style={styles.labelEnhanced}>Reason / Service Description</label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Regular oil change, brake pad replacement..."
                      value={carForm.maintDescription}
                      onChange={e => setCarForm({ ...carForm, maintDescription: e.target.value })}
                      style={{ ...styles.inputEnhanced, height: 'auto', paddingTop: '8px' }}
                    />
                  </div>
                </div>
              )}

              {/* FOOTER */}
              <div style={styles.drawerFooterEnhanced}>
                <button type="button" onClick={closeFormDrawer} style={styles.cancelBtnEnhanced}>
                  Cancel
                </button>
                <button type="submit" style={styles.primarySaveBtn}>
                  {editingCar ? 'Save Changes' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUICK VIEW DRAWER */}
      {quickViewCar && (
        <div style={styles.overlay} onClick={() => setQuickViewCar(null)}>
          <div style={styles.drawer} onClick={(e) => e.stopPropagation()}>
            <div style={styles.drawerHeader}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800' }}>
                {quickViewCar.make} {quickViewCar.model}
              </h3>
              <button style={styles.closeBtn} onClick={() => setQuickViewCar(null)}><X size={20} /></button>
            </div>
            <div style={styles.drawerBody}>
              <img 
                src={quickViewCar.imageUrl || FALLBACK_IMAGE} 
                alt={`${quickViewCar.make} ${quickViewCar.model}`} 
                style={styles.quickViewImg} 
                onError={(e) => { e.target.onerror = null; e.target.src = FALLBACK_IMAGE; }}
              />
              <div style={styles.detailRow}><span style={styles.detailLabel}>ID:</span><span>#{quickViewCar.id}</span></div>
              <div style={styles.detailRow}><span style={styles.detailLabel}>Make:</span><span>{quickViewCar.make}</span></div>
              <div style={styles.detailRow}><span style={styles.detailLabel}>Model:</span><span>{quickViewCar.model}</span></div>
              <div style={styles.detailRow}><span style={styles.detailLabel}>Year:</span><span>{quickViewCar.year}</span></div>
              <div style={styles.detailRow}><span style={styles.detailLabel}>Plate:</span><span style={styles.plateBadge}>{quickViewCar.plateNumber}</span></div>
              <div style={styles.detailRow}><span style={styles.detailLabel}>Rate:</span><span style={{ color: '#22C55E', fontWeight: '800' }}>${quickViewCar.dailyRate}/day</span></div>
              <div style={styles.detailRow}><span style={styles.detailLabel}>Status:</span>{renderStatusPill(quickViewCar.status)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { background: '#0E0E11', border: '1px solid #2A2A2F', borderRadius: '18px', padding: '24px', color: '#FFF', fontFamily: 'system-ui, sans-serif' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' },
  statCard: { background: 'rgba(24, 24, 28, 0.6)', border: '1px solid #2A2A2F', borderRadius: '14px', padding: '16px 20px' },
  statHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  statTitle: { color: '#A1A1AA', fontSize: '13px', fontWeight: '600' },
  statNumber: { fontSize: '28px', fontWeight: '800', color: '#FFF', marginBottom: '4px' },
  statTrend: { fontSize: '11px', color: '#71717A', display: 'flex', alignItems: 'center', gap: '4px' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' },
  searchBox: { display: 'flex', alignItems: 'center', gap: '10px', background: '#18181C', border: '1px solid #2A2A2F', borderRadius: '10px', padding: '10px 14px', flex: '1', minWidth: '240px' },
  searchInput: { background: 'transparent', border: 'none', color: '#FFF', outline: 'none', width: '100%', fontSize: '13px' },
  refreshBtn: { background: '#18181C', border: '1px solid #2A2A2F', color: '#A1A1AA', height: '40px', width: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  primaryBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px 20px', background: 'linear-gradient(135deg, #FF6A00 0%, #FF7E1D 100%)', color: '#FFF', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '13px', cursor: 'pointer' },
  loadingState: { padding: '60px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  tableWrapper: { overflowX: 'auto', borderRadius: '12px', border: '1px solid #2A2A2F' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#18181C' },
  tableHeaderRow: { borderBottom: '1px solid #2A2A2F', background: '#121215' },
  th: { padding: '14px 16px', color: '#A1A1AA', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #2A2A2F' },
  td: { padding: '14px 16px', verticalAlign: 'middle' },
  carImg: { width: '52px', height: '38px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #2A2A2F' },
  imageOverlayBtn: { position: 'absolute', bottom: '-4px', right: '-4px', background: '#FF6A00', border: 'none', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFF', cursor: 'pointer' },
  plateBadge: { background: '#000', padding: '4px 10px', borderRadius: '6px', border: '1px solid #3A3A40', fontFamily: 'monospace', fontWeight: '700', fontSize: '12px' },
  pillAvailable: { background: 'rgba(34, 197, 94, 0.1)', color: '#22C55E', border: '1px solid rgba(34, 197, 94, 0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' },
  pillRented: { background: 'rgba(59, 130, 246, 0.1)', color: '#3B82F6', border: '1px solid rgba(59, 130, 246, 0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' },
  pillMaintenance: { background: 'rgba(245, 158, 11, 0.1)', color: '#F59E0B', border: '1px solid rgba(245, 158, 11, 0.2)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '700' },
  actionGroup: { display: 'inline-flex', gap: '6px' },
  iconBtn: { background: '#121215', border: '1px solid #2A2A2F', color: '#A1A1AA', width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  pagination: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', flexWrap: 'wrap', gap: '10px' },
  pageBtn: { background: '#18181C', border: '1px solid #2A2A2F', color: '#FFF', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' },
  emptyState: { padding: '60px 20px', textAlign: 'center', background: '#18181C', borderRadius: '12px', border: '1px solid #2A2A2F', display: 'flex', flexDirection: 'column', alignItems: 'center' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end', alignItems: 'center' },
  drawer: { width: '420px', maxWidth: '100%', height: '100%', background: '#18181C', borderLeft: '1px solid #2A2A2F', display: 'flex', flexDirection: 'column' },
  modal: { width: '380px', background: '#18181C', border: '1px solid #2A2A2F', borderRadius: '14px', margin: 'auto' },
  drawerHeader: { padding: '20px 24px', borderBottom: '1px solid #2A2A2F', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  closeBtn: { background: 'transparent', border: 'none', color: '#A1A1AA', cursor: 'pointer' },
  drawerBody: { padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '12px', color: '#A1A1AA', fontWeight: '600' },
  input: { width: '100%', background: '#0E0E11', border: '1px solid #2A2A2F', borderRadius: '8px', padding: '10px 12px', color: '#FFF', fontSize: '13px', outline: 'none', boxSizing: 'border-box' },
  cancelBtn: { flex: 1, padding: '10px', background: '#2A2A2F', border: 'none', color: '#FFF', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' },
  quickViewImg: { width: '100%', height: '180px', objectFit: 'cover', borderRadius: '10px', border: '1px solid #2A2A2F' },
  detailRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #2A2A2F' },
  detailLabel: { color: '#A1A1AA', fontSize: '13px' },
  drawerEnhanced: { width: '500px', maxWidth: '100%', height: '100%', background: '#141417', borderLeft: '1px solid #2A2A2F', display: 'flex', flexDirection: 'column', boxShadow: '-10px 0 30px rgba(0,0,0,0.5)' },
  drawerHeaderEnhanced: { padding: '24px', borderBottom: '1px solid #2A2A2F', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: '#18181C' },
  idBadge: { background: '#2A2A2F', color: '#A1A1AA', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600' },
  drawerBodyEnhanced: { padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' },
  imageBoxContainer: { background: '#18181C', border: '1px solid #2A2A2F', borderRadius: '12px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '12px' },
  imagePreviewWrapper: { width: '100%', height: '140px', borderRadius: '8px', overflow: 'hidden', background: '#0E0E11', border: '1px solid #2A2A2F', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  imagePreviewImg: { width: '100%', height: '100%', objectFit: 'cover' },
  imagePreviewPlaceholder: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  imageToggleBar: { display: 'flex', gap: '8px', background: '#0E0E11', padding: '4px', borderRadius: '8px', border: '1px solid #2A2A2F' },
  toggleModeBtn: { flex: 1, background: 'transparent', border: 'none', color: '#71717A', fontSize: '12px', fontWeight: '600', padding: '6px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' },
  toggleModeActive: { background: '#2A2A2F', color: '#FFF' },
  uploadDropzone: { border: '1px dashed #3A3A40', borderRadius: '8px', padding: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', cursor: 'pointer', background: '#0E0E11' },
  gridTwoCols: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  labelEnhanced: { fontSize: '13px', color: '#A1A1AA', fontWeight: '600', marginBottom: '4px' },
  inputEnhanced: { width: '100%', height: '44px', background: '#0E0E11', border: '1px solid #2A2A2F', borderRadius: '8px', padding: '0 14px', color: '#FFF', fontSize: '13px', outline: 'none', boxSizing: 'border-box' },
  customStatusGroup: { display: 'flex', gap: '4px', background: '#0E0E11', padding: '4px', borderRadius: '8px', border: '1px solid #2A2A2F', height: '44px', boxSizing: 'border-box' },
  statusOptionBtn: { flex: 1, background: 'transparent', border: 'none', color: '#71717A', fontSize: '11px', fontWeight: '700', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' },
  statusAvailableActive: { background: 'rgba(34, 197, 94, 0.15)', color: '#22C55E', border: '1px solid rgba(34, 197, 94, 0.3)' },
  statusRentedActive: { background: 'rgba(59, 130, 246, 0.15)', color: '#3B82F6', border: '1px solid rgba(59, 130, 246, 0.3)' },
  statusMaintActive: { background: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', border: '1px solid rgba(245, 158, 11, 0.3)' },
  maintenanceSection: { background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)', borderRadius: '12px', padding: '16px' },
  drawerFooterEnhanced: { display: 'flex', gap: '12px', marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid #2A2A2F' },
  cancelBtnEnhanced: { flex: 1, height: '46px', background: '#2A2A2F', border: 'none', color: '#FFF', borderRadius: '10px', fontWeight: '700', fontSize: '14px', cursor: 'pointer' },
  primarySaveBtn: { flex: 2, height: '46px', background: 'linear-gradient(135deg, #FF6A00 0%, #FF7E1D 100%)', border: 'none', color: '#FFF', borderRadius: '10px', fontWeight: '700', fontSize: '14px', cursor: 'pointer', boxShadow: '0 4px 14px rgba(255, 106, 0, 0.3)' }
};