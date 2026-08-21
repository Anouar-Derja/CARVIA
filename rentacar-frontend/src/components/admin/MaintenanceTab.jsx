import React, { useState, useEffect, useRef } from 'react';
import { 
  Wrench, Plus, Trash2, RefreshCw, CalendarDays, DollarSign, X, 
  AlertCircle, CarFront, BadgeInfo, ChevronDown, Check, FileText 
} from 'lucide-react';
import Swal from 'sweetalert2';

// 1. Import react-datepicker and its default CSS
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const MAINTENANCE_API = 'http://localhost:65034/api/maintenance';
const VEHICLES_API = 'http://localhost:65034/api/vehicles';

const getToken = () => localStorage.getItem('accessToken') || localStorage.getItem('token');

const swalDark = Swal.mixin({
  background: '#18181C',
  color: '#FFFFFF',
  confirmButtonColor: '#FF6A00',
  cancelButtonColor: '#2A2A2F',
  customClass: {
    popup: 'swal2-dark-popup'
  }
});

export default function MaintenanceTab() {
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal & Form State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [cost, setCost] = useState('');
  const [description, setDescription] = useState('');
  
  // 2. Initialize date state as a Date object for react-datepicker
  const [maintenanceDate, setMaintenanceDate] = useState(new Date());

  // Custom Dropdown UI State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      if (!token) throw new Error('Authentication token missing. Please log in.');

      const authHeader = { 'Authorization': `Bearer ${token}` };

      const [logsRes, vehiclesRes] = await Promise.all([
        fetch(MAINTENANCE_API, { headers: authHeader }),
        fetch(VEHICLES_API, { headers: authHeader })
      ]);

      if (!logsRes.ok || !vehiclesRes.ok) {
        throw new Error('Failed to fetch maintenance data from backend.');
      }

      const logsData = await logsRes.json();
      const vehiclesData = await vehiclesRes.json();

      setLogs(logsData);
      setVehicles(vehiclesData.filter(v => !v.isDeleted));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Close custom dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

 const handleCreateLog = async (e) => {
  e.preventDefault();

  if (!selectedVehicle) {
    swalDark.fire({
      icon: 'warning',
      title: 'Vehicle Required',
      text: 'Please select a target vehicle from the list.'
    });
    return;
  }

  // 1. Get vehicle ID regardless of whether C# returned PascalCase or camelCase
  const vehicleId = selectedVehicle.id ?? selectedVehicle.Id;

  try {
    const token = getToken();

    // 2. Show loading modal
    Swal.fire({
      title: 'Saving Record...',
      text: 'Updating database',
      background: '#18181C',
      color: '#FFF',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // 3. Match ASP.NET Core DTO property naming exactly
    const payload = {
      VehicleId: vehicleId,
      Description: description,
      MaintenanceDate: maintenanceDate ? maintenanceDate.toISOString() : new Date().toISOString(),
      Cost: parseFloat(cost)
    };

    const response = await fetch(`${MAINTENANCE_API}/${vehicleId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.message || `Server returned error status ${response.status}`);
    }

    // 4. Close active Swal loading dialog before firing success modal
    Swal.close();

    await swalDark.fire({
      icon: 'success',
      title: 'Saved Successfully',
      text: 'Maintenance record saved successfully.',
      timer: 1800,
      showConfirmButton: false
    });

    // 5. Reset form and refresh table state
    setIsAddModalOpen(false);
    setDescription('');
    setCost('');
    setSelectedVehicle(null);
    setSearchQuery('');
    setMaintenanceDate(new Date());
    loadData();

  } catch (err) {
    Swal.close(); // Ensure spinner clears on error
    swalDark.fire({
      icon: 'error',
      title: 'Save Failed',
      text: err.message
    });
  }
};

  const handleDeleteLog = async (logId) => {
    const confirmResult = await swalDark.fire({
      title: 'Delete Maintenance Record?',
      text: 'This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete It',
      cancelButtonText: 'Cancel'
    });

    if (!confirmResult.isConfirmed) return;

    try {
      const token = getToken();
      const response = await fetch(`${MAINTENANCE_API}/${logId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to delete maintenance log');

      setLogs(prev => prev.filter(item => item.id !== logId && item.Id !== logId));

      swalDark.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'Maintenance record deleted successfully.',
        timer: 1500,
        showConfirmButton: false
      });
    } catch (err) {
      swalDark.fire({
        icon: 'error',
        title: 'Delete Failed',
        text: err.message
      });
    }
  };

  const getVehicleInfo = (log) => {
    const vId = log.vehicleId ?? log.VehicleId;
    if (log.vehicle || log.Vehicle) return log.vehicle || log.Vehicle;
    return vehicles.find(v => v.id === vId) || { make: 'Vehicle', model: 'Details', plateNumber: 'N/A' };
  };

  const filteredVehicles = vehicles.filter(v => {
    const q = searchQuery.toLowerCase();
    return (
      (v.make && v.make.toLowerCase().includes(q)) ||
      (v.model && v.model.toLowerCase().includes(q)) ||
      (v.plateNumber && v.plateNumber.toLowerCase().includes(q))
    );
  });

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        /* =========================================================
           CARVIA LUXURY Theme Overrides for react-datepicker
        ========================================================= */
     .react-datepicker-wrapper {
    width: 100% !important;
    display: block !important;
  }
          .swal2-container {
    z-index: 99999 !important;
  }

       .carvia-datepicker {
    width: 100% !important;
    min-height: 45px !important;
    background: #0E0E11 !important;
    border: 1px solid #2A2A2F !important;
    border-radius: 10px !important;
    padding: 10px 14px !important;
    color: #FFF !important;
    font-size: 13px !important;
    outline: none !important;
    box-sizing: border-box !important;
  }

        .carvia-datepicker:focus {
          border-color: #FF6A00 !important;
          box-shadow: 0 0 0 3px rgba(255, 106, 0, 0.15) !important;
        }

        .react-datepicker {
          font-family: Inter, system-ui, -apple-system, sans-serif !important;
          background-color: #111114 !important;
          border: 1px solid #2A2A2F !important;
          border-radius: 20px !important;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.8), 0 0 20px rgba(255, 90, 0, 0.05) !important;
          overflow: hidden;
          padding: 8px;
        }

        .react-datepicker__header {
          background-color: #1b1b1f !important;
          border-bottom: 1px solid #2A2A2F !important;
          border-top-left-radius: 16px !important;
          border-top-right-radius: 16px !important;
          padding-top: 12px !important;
        }

        .react-datepicker__current-month {
          color: #FFFFFF !important;
          font-weight: 800 !important;
          font-size: 14px !important;
          text-transform: uppercase !important;
          letter-spacing: 0.05em !important;
          margin-bottom: 8px !important;
        }

        .react-datepicker__day-name {
          color: #71717A !important;
          font-weight: 700 !important;
          width: 36px !important;
          line-height: 36px !important;
          margin: 2px !important;
        }

        .react-datepicker__day {
          color: #FFFFFF !important;
          font-weight: 600 !important;
          width: 36px !important;
          line-height: 36px !important;
          margin: 2px !important;
          border-radius: 10px !important;
          transition: all 0.2s ease !important;
        }

        .react-datepicker__day:hover {
          background-color: rgba(255, 90, 0, 0.2) !important;
          color: #FF5A00 !important;
        }

        .react-datepicker__day--selected,
        .react-datepicker__day--keyboard-selected {
          background-color: #FF5A00 !important;
          color: #FFFFFF !important;
          font-weight: 800 !important;
          border-radius: 10px !important;
          box-shadow: 0 0 12px rgba(255, 90, 0, 0.6) !important;
        }

        .react-datepicker__day--outside-month {
          color: #3F3F46 !important;
        }

        .react-datepicker__navigation-icon::before {
          border-color: #FF5A00 !important;
          border-width: 2px 2px 0 0 !important;
        }

        .react-datepicker__navigation:hover .react-datepicker__navigation-icon::before {
          border-color: #FFFFFF !important;
        }

        /* Remove default arrow indicator callout */
        .react-datepicker__triangle {
          display: none !important;
        }

        .swal2-dark-popup {
    border: 1px solid #2A2A2F !important;
    border-radius: 16px !important;
    box-shadow: 0 20px 40px rgba(0,0,0,0.6) !important;
  }

        .maintenance-tr {
          transition: background 0.15s ease-in-out;
        }
        .maintenance-tr:hover {
          background: #1C1C22 !important;
        }

        .vehicle-option-card {
          transition: all 0.15s ease;
        }
        .vehicle-option-card:hover {
          background: #25252B !important;
          border-color: #FF6A00 !important;
        }
      `}</style>

      {/* HEADER BAR */}
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '800', letterSpacing: '-0.02em', color: '#FFF' }}>
            Maintenance Log Database
          </h2>
          
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={styles.refreshBtn} onClick={loadData} title="Refresh Data">
            <RefreshCw size={16} />
          </button>
          <button style={styles.primaryBtn} onClick={() => setIsAddModalOpen(true)}>
            <Plus size={18} /> <span>Log Service</span>
          </button>
        </div>
      </div>

      {/* MAIN TABLE */}
      {loading ? (
        <div style={styles.centerState}>
          <RefreshCw size={36} color="#FF6A00" style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '14px', color: '#A1A1AA', fontSize: '14px', fontWeight: '500' }}>Loading maintenance logs...</p>
        </div>
      ) : error ? (
        <div style={styles.centerState}>
          <AlertCircle size={44} color="#EF4444" />
          <p style={{ color: '#EF4444', fontWeight: '700', marginTop: '12px', fontSize: '15px' }}>{error}</p>
          <button style={{ ...styles.primaryBtn, marginTop: '16px' }} onClick={loadData}>Retry</button>
        </div>
      ) : logs.length === 0 ? (
        <div style={styles.centerState}>
          <Wrench size={48} color="#3F3F46" style={{ marginBottom: '14px' }} />
          <h4 style={{ margin: 0, color: '#FFF', fontSize: '16px', fontWeight: '700' }}>No Maintenance Logs Found</h4>
          <p style={{ color: '#71717A', fontSize: '13px', marginTop: '6px' }}>No maintenance logs have been created yet.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>LOG RECORD</th>
                <th style={styles.th}>VEHICLE DETAILS</th>
                <th style={styles.th}>SERVICE DATE</th>
                <th style={styles.th}>TOTAL COST</th>
                <th style={styles.th}>WORK DESCRIPTION</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => {
                const logId = log.id ?? log.Id;
                const costVal = log.cost ?? log.Cost;
                const rawDate = log.maintenanceDate ?? log.MaintenanceDate;
                const desc = log.description ?? log.Description;
                const vehicle = getVehicleInfo(log);

                return (
                  <tr key={logId} className="maintenance-tr" style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.idBadgeWrapper}>
                        <Wrench size={13} color="#FF6A00" />
                        <span>LOG-{logId}</span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={styles.carIconWrapper}>
                          <CarFront size={16} color="#FF6A00" />
                        </div>
                        <div>
                          <div style={{ fontWeight: '700', color: '#FFFFFF', fontSize: '14px' }}>
                            {vehicle.make} {vehicle.model}
                          </div>
                          <div style={{ fontSize: '12px', color: '#71717A', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <BadgeInfo size={12} color="#71717A" />
                            <span>Plate:</span> <span style={{ color: '#A1A1AA' }}>{vehicle.plateNumber || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#A1A1AA', fontSize: '13px' }}>
                        <CalendarDays size={14} color="#FF6A00" />
                        {new Date(rawDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', color: '#22C55E', fontWeight: '700', fontSize: '14px' }}>
                        <DollarSign size={14} style={{ marginRight: '-2px' }} />
                        {Number(costVal).toFixed(2)}
                      </div>
                    </td>
                    <td style={{ ...styles.td, color: '#D4D4D8', fontSize: '13px', maxWidth: '320px', lineHeight: '1.4' }}>
                      {desc}
                    </td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>
                      <button 
                        title="Delete Record" 
                        style={styles.deleteBtn} 
                        onClick={() => handleDeleteLog(logId)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* LUXURY MODAL WITH TWO-COLUMN LAYOUT & CUSTOM SEARCHABLE VEHICLE CARDS */}
      {isAddModalOpen && (
        <div style={styles.overlay} onClick={() => setIsAddModalOpen(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={styles.modalIconBox}>
                  <Wrench size={20} color="#FF6A00" />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', fontWeight: '800', color: '#FFF' }}>Log Service Record</h3>
                  <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#71717A' }}>Create new entry in maintenance ledger</p>
                </div>
              </div>
              <button style={styles.closeBtn} onClick={() => setIsAddModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateLog} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              
              {/* TWO COLUMN ROW: VEHICLE SELECT & DATE */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                
                {/* CUSTOM CARD DROPDOWN SELECTOR */}
                <div style={styles.formGroup} ref={dropdownRef}>
                  <label style={styles.label}>
                    <CarFront size={12} color="#FF6A00" /> SELECT VEHICLE
                  </label>
                  
                  <div style={{ position: 'relative' }}>
                    <div 
                      style={styles.customSelectTrigger} 
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                      {selectedVehicle ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <CarFront size={16} color="#FF6A00" />
                          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
                            <span style={{ fontWeight: '700', color: '#FFF', fontSize: '13px' }}>
                              {selectedVehicle.make} {selectedVehicle.model}
                            </span>
                            <span style={{ fontSize: '11px', color: '#71717A', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                              <BadgeInfo size={10} color="#71717A" /> {selectedVehicle.plateNumber}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span style={{ color: '#71717A', fontSize: '13px' }}>Select Vehicle Target...</span>
                      )}
                      <ChevronDown size={16} color="#71717A" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
                    </div>

                    {isDropdownOpen && (
                      <div style={styles.customDropdownMenu}>
                        <div style={{ padding: '8px', borderBottom: '1px solid #2A2A2F' }}>
                          <input
                            type="text"
                            placeholder="Search make, model, or plate..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={styles.searchInput}
                            autoFocus
                          />
                        </div>

                        <div style={{ maxHeight: '220px', overflowY: 'auto', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {filteredVehicles.length === 0 ? (
                            <div style={{ padding: '12px', textAlign: 'center', color: '#71717A', fontSize: '12px' }}>
                              No matching vehicles found.
                            </div>
                          ) : (
                            filteredVehicles.map((v) => {
                              const isSelected = selectedVehicle?.id === v.id;
                              return (
                                <div
                                  key={v.id}
                                  className="vehicle-option-card"
                                  onClick={() => {
                                    setSelectedVehicle(v);
                                    setIsDropdownOpen(false);
                                  }}
                                  style={{
                                    ...styles.vehicleCardOption,
                                    borderColor: isSelected ? '#FF6A00' : '#2A2A2F',
                                    background: isSelected ? 'rgba(255, 106, 0, 0.08)' : '#18181C'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{ ...styles.carIconWrapper, width: '28px', height: '28px' }}>
                                      <CarFront size={14} color="#FF6A00" />
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: '700', color: '#FFF', fontSize: '13px' }}>
                                        {v.make} {v.model}
                                      </div>
                                      <div style={{ fontSize: '11px', color: '#71717A', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                                        <BadgeInfo size={10} color="#71717A" /> {v.plateNumber}
                                      </div>
                                    </div>
                                  </div>
                                  {isSelected && <Check size={16} color="#FF6A00" />}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. CUSTOM REACT DATEPICKER INTEGRATION */}
                <div style={styles.formGroup}>
  <label style={styles.label}>
    <CalendarDays size={12} color="#FF6A00" /> MAINTENANCE DATE
  </label>
  <DatePicker 
    selected={maintenanceDate} 
    onChange={(date) => setMaintenanceDate(date)} 
    dateFormat="yyyy-MM-dd"
    className="carvia-datepicker"
    calendarClassName="carvia-calendar"
    popperClassName="carvia-popper"
    required
  />
</div>
              </div>

              {/* SELECTED VEHICLE PREVIEW CARD */}
              {selectedVehicle && (
                <div style={styles.previewCard}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={styles.previewIconBox}>
                      <CarFront size={22} color="#FF6A00" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: '800', color: '#FFF' }}>
                        {selectedVehicle.make} {selectedVehicle.model}
                      </div>
                      <div style={{ fontSize: '12px', color: '#A1A1AA', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <BadgeInfo size={12} color="#FF6A00" />
                        <span>Plate: <strong style={{ color: '#FFF' }}>{selectedVehicle.plateNumber}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* COST FIELD */}
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <DollarSign size={12} color="#FF6A00" /> TOTAL COST ($)
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#71717A', fontWeight: '700' }}>$</span>
                  <input 
                    type="number" 
                    step="0.01" 
                    placeholder="150.00" 
                    required 
                    value={cost} 
                    onChange={e => setCost(e.target.value)} 
                    style={{ ...styles.input, paddingLeft: '28px' }} 
                  />
                </div>
              </div>

              {/* DESCRIPTION FIELD */}
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <FileText size={12} color="#FF6A00" /> SERVICE DESCRIPTION
                </label>
                <textarea 
                  rows="3" 
                  required 
                  placeholder="Describe maintenance actions taken (e.g., Oil change, brake replacement...)" 
                  value={description} 
                  onChange={e => setDescription(e.target.value)} 
                  style={{ ...styles.input, resize: 'none' }} 
                />
              </div>

              {/* ACTION BUTTONS */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '6px' }}>
                <button type="button" onClick={() => setIsAddModalOpen(false)} style={styles.cancelBtn}>
                  Cancel
                </button>
                <button type="submit" style={styles.submitBtn}>
                  <Check size={16} /> <span>Save Record</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { 
    background: '#0E0E11', 
    border: '1px solid #2A2A2F', 
    borderRadius: '20px', 
    padding: '28px', 
    color: '#FFF', 
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    width: '100%',
    boxSizing: 'border-box'
  },
  header: { 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: '28px' 
  },
  codeBadge: {
    background: '#18181C',
    color: '#FF6A00',
    padding: '2px 8px',
    borderRadius: '6px',
    border: '1px solid #2A2A2F',
    fontFamily: 'monospace',
    fontSize: '12px'
  },
  refreshBtn: { 
    background: '#18181C', 
    border: '1px solid #2A2A2F', 
    color: '#A1A1AA', 
    height: '42px', 
    width: '42px', 
    borderRadius: '12px', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  primaryBtn: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '8px', 
    padding: '0 20px', 
    height: '42px',
    background: 'linear-gradient(135deg, #FF6A00 0%, #FF8000 100%)', 
    color: '#FFF', 
    border: 'none', 
    borderRadius: '12px', 
    fontWeight: '700', 
    fontSize: '13px', 
    cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(255, 106, 0, 0.25)'
  },
  centerState: { 
    padding: '80px 20px', 
    textAlign: 'center', 
    background: '#141417', 
    borderRadius: '16px', 
    border: '1px solid #2A2A2F', 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center' 
  },
  tableWrapper: { 
    overflowX: 'auto', 
    borderRadius: '16px', 
    border: '1px solid #2A2A2F',
    background: '#141417'
  },
  table: { 
    width: '100%', 
    borderCollapse: 'collapse', 
    textAlign: 'left'
  },
  tableHeaderRow: { 
    borderBottom: '1px solid #2A2A2F', 
    background: '#18181C' 
  },
  th: { 
    padding: '16px 20px', 
    color: '#71717A', 
    fontSize: '11px', 
    fontWeight: '800', 
    letterSpacing: '0.05em' 
  },
  tr: { 
    borderBottom: '1px solid #2A2A2F' 
  },
  td: { 
    padding: '16px 20px', 
    verticalAlign: 'middle' 
  },
  idBadgeWrapper: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: '#18181C',
    padding: '4px 10px',
    borderRadius: '6px',
    border: '1px solid #2A2A2F',
    fontFamily: 'monospace',
    fontSize: '12px',
    color: '#FF6A00',
    fontWeight: '700'
  },
  carIconWrapper: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'rgba(255, 106, 0, 0.08)',
    border: '1px solid rgba(255, 106, 0, 0.18)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  deleteBtn: { 
    background: 'rgba(239, 68, 68, 0.08)', 
    border: '1px solid rgba(239, 68, 68, 0.2)', 
    color: '#EF4444', 
    width: '34px', 
    height: '34px', 
    borderRadius: '10px', 
    display: 'inline-flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  overlay: { 
    position: 'fixed', 
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0, 0, 0, 0.75)', 
    backdropFilter: 'blur(8px)', 
    WebkitBackdropFilter: 'blur(8px)',
    zIndex: 9999, 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center',
    margin: 0,
    padding: 0
  },
  modal: { 
    width: '100%',
    maxWidth: '560px', 
    background: '#141417', 
    border: '1px solid #2A2A2F', 
    borderRadius: '20px',
    boxShadow: '0 24px 48px rgba(0, 0, 0, 0.7)',
    margin: 'auto',
    position: 'relative'
  },
  modalHeader: { 
    padding: '20px 24px', 
    borderBottom: '1px solid #2A2A2F', 
    display: 'flex', 
    justifyContent: 'space-between', 
    alignItems: 'center' 
  },
  modalIconBox: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    background: 'rgba(255, 106, 0, 0.1)',
    border: '1px solid rgba(255, 106, 0, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  closeBtn: { 
    background: 'transparent', 
    border: 'none', 
    color: '#71717A', 
    cursor: 'pointer',
    padding: '4px'
  },
  formGroup: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '8px' 
  },
  label: { 
    fontSize: '11px', 
    color: '#71717A', 
    fontWeight: '800',
    letterSpacing: '0.05em',
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  input: { 
    width: '100%', 
    background: '#0E0E11', 
    border: '1px solid #2A2A2F', 
    borderRadius: '10px', 
    padding: '12px 14px', 
    color: '#FFF', 
    fontSize: '13px', 
    outline: 'none', 
    boxSizing: 'border-box' 
  },
  customSelectTrigger: {
    width: '100%',
    background: '#0E0E11',
    border: '1px solid #2A2A2F',
    borderRadius: '10px',
    padding: '10px 14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    boxSizing: 'border-box',
    minHeight: '45px'
  },
  customDropdownMenu: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    left: 0,
    width: '100%',
    background: '#141417',
    border: '1px solid #2A2A2F',
    borderRadius: '12px',
    boxShadow: '0 12px 28px rgba(0,0,0,0.5)',
    zIndex: 10,
    boxSizing: 'border-box'
  },
  searchInput: {
    width: '100%',
    background: '#0E0E11',
    border: '1px solid #2A2A2F',
    borderRadius: '8px',
    padding: '8px 12px',
    color: '#FFF',
    fontSize: '12px',
    outline: 'none',
    boxSizing: 'border-box'
  },
  vehicleCardOption: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #2A2A2F',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer'
  },
  previewCard: {
    background: 'rgba(255, 106, 0, 0.05)',
    border: '1px solid rgba(255, 106, 0, 0.2)',
    borderRadius: '12px',
    padding: '14px 16px'
  },
  previewIconBox: {
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    background: 'rgba(255, 106, 0, 0.1)',
    border: '1px solid rgba(255, 106, 0, 0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelBtn: { 
    flex: 1, 
    padding: '12px', 
    background: '#18181C', 
    border: '1px solid #2A2A2F', 
    color: '#A1A1AA', 
    borderRadius: '10px', 
    fontWeight: '700', 
    fontSize: '13px',
    cursor: 'pointer' 
  },
  submitBtn: { 
    flex: 1, 
    padding: '12px', 
    background: 'linear-gradient(135deg, #FF6A00 0%, #FF8000 100%)', 
    border: 'none', 
    color: '#FFF', 
    borderRadius: '10px', 
    fontWeight: '700', 
    fontSize: '13px',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(255, 106, 0, 0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px'
  }
};