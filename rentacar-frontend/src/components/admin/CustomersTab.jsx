import React, { useState, useEffect } from 'react';
import { Mail, Phone, UserCheck, Trash2, RefreshCw, CreditCard, ShieldAlert } from 'lucide-react';
import Swal from 'sweetalert2';

export default function CustomersTab({ customerList: initialCustomers, setCustomerList, apiBase, token }) {
  const [customers, setCustomers] = useState(initialCustomers || []);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  // 🔄 Fetch all registered customers from SQL Server
  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      let res = await fetch(`${apiBase}/admin/customers`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) {
        res = await fetch(`${apiBase}/customers`, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
      }

      if (res.ok) {
        const data = await res.json();
        const clientOnlyData = data.filter(c => c.email !== 'admin@rentacar.com' && c.id !== 1);
        setCustomers(clientOnlyData);
        if (setCustomerList) setCustomerList(clientOnlyData);
      } else {
        setError(`Server returned status ${res.status}`);
      }
    } catch (err) {
      console.error("Failed to load customers from SQL:", err);
      setError("Network error: Could not connect to API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // SweetAlert2 Delete Confirmation Handler
  const handleDeleteCustomer = (customerId, displayName) => {
    Swal.fire({
      title: 'Delete Customer Account?',
      html: `Are you sure you want to permanently delete <strong style="color: #FF6A00;">"${displayName}"</strong>?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#2A2A2F',
      confirmButtonText: 'Yes, Delete Account',
      cancelButtonText: 'Cancel',
      background: '#18181C',
      color: '#FFFFFF',
      customClass: {
        popup: 'swal2-dark-modal'
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        setDeletingId(customerId);

        try {
          let res = await fetch(`${apiBase}/admin/customers/${customerId}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });

          if (!res.ok) {
            res = await fetch(`${apiBase}/customers/${customerId}`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              }
            });
          }

          if (res.ok) {
            const updatedList = customers.filter(c => c.id !== customerId);
            setCustomers(updatedList);
            if (setCustomerList) setCustomerList(updatedList);

            Swal.fire({
              title: 'Deleted!',
              text: `Account for ${displayName} has been purged.`,
              icon: 'success',
              confirmButtonColor: '#FF6A00',
              background: '#18181C',
              color: '#FFFFFF'
            });
          } else {
            const errData = await res.json().catch(() => ({}));
            Swal.fire({
              title: 'Action Blocked',
              text: errData.message || 'Failed to delete account. The user may have active bookings linked to their account.',
              icon: 'error',
              confirmButtonColor: '#FF6A00',
              background: '#18181C',
              color: '#FFFFFF'
            });
          }
        } catch (err) {
          console.error("Delete account error:", err);
          Swal.fire({
            title: 'Network Error',
            text: 'Could not communicate with the server.',
            icon: 'error',
            confirmButtonColor: '#FF6A00',
            background: '#18181C',
            color: '#FFFFFF'
          });
        } finally {
          setDeletingId(null);
        }
      }
    });
  };

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 1s linear infinite; }
        .customer-tr { transition: background 0.15s ease-in-out; }
        .customer-tr:hover { background: #1C1C22 !important; }
        .swal2-dark-modal { border: 1px solid #2A2A2F !important; border-radius: 16px !important; }
      `}</style>

      {/* HEADER BAR */}
      <div style={styles.header}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '800', letterSpacing: '-0.02em', color: '#FFF' }}>
            Registered Customers
          </h2>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#71717A' }}>Manage registered client accounts and credentials</p>
        </div>

        <div style={styles.headerActions}>
          <button 
            onClick={fetchCustomers} 
            disabled={loading}
            style={styles.refreshBtn}
            title="Reload Data"
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Refreshing...' : 'Reload Data'}</span>
          </button>

          <span style={styles.counterBadge}>
            {customers.length} Client Accounts
          </span>
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <ShieldAlert size={16} />
          <span>{error}</span>
        </div>
      )}

      {loading && customers.length === 0 ? (
        <div style={styles.centerState}>
          <RefreshCw size={32} color="#FF6A00" className="spin" />
          <p style={{ marginTop: '12px', color: '#A1A1AA', fontSize: '13px', fontWeight: '600' }}>
            Synchronizing customer records from SQL Server...
          </p>
        </div>
      ) : customers.length === 0 ? (
        <div style={styles.centerState}>
          <p style={{ color: '#71717A', fontSize: '13.5px', margin: 0 }}>
            No registered customer accounts found in database.
          </p>
        </div>
      ) : (
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>CUSTOMER</th>
                <th style={styles.th}>EMAIL ADDRESS</th>
                <th style={styles.th}>PHONE</th>
                <th style={styles.th}>DRIVER LICENSE</th>
                <th style={styles.th}>ACCOUNT ID</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => {
                const displayName = `${cust.firstName || cust.FirstName || 'Customer'} ${cust.lastName || cust.LastName || ''}`.trim();
                const isDeleting = deletingId === cust.id;

                return (
                  <tr key={cust.id} className="customer-tr" style={styles.tr}>
                    
                    {/* CUSTOMER NAME + AVATAR */}
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', whiteSpace: 'nowrap' }}>
                        <div style={styles.avatar}>
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span style={{ fontWeight: '700', color: '#FFFFFF', fontSize: '14px' }}>
                            {displayName}
                          </span>
                          <span style={styles.memberStatus}>
                            <UserCheck size={11} color="#22C55E" /> Member
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* EMAIL */}
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#D4D4D8', fontSize: '13px', whiteSpace: 'nowrap' }}>
                        <Mail size={14} color="#71717A" style={{ flexShrink: 0 }} />
                        <span>{cust.email || cust.Email || 'N/A'}</span>
                      </div>
                    </td>

                    {/* PHONE */}
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#A1A1AA', fontSize: '13px', whiteSpace: 'nowrap' }}>
                        <Phone size={14} color="#71717A" style={{ flexShrink: 0 }} />
                        <span>{cust.phoneNumber || cust.PhoneNumber || 'N/A'}</span>
                      </div>
                    </td>

                    {/* DRIVER LICENSE */}
                    <td style={styles.td}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#A1A1AA', fontSize: '13px', whiteSpace: 'nowrap' }}>
                        <CreditCard size={14} color="#71717A" style={{ flexShrink: 0 }} />
                        <span>{cust.driverLicenceNumber || cust.DriverLicenceNumber || 'N/A'}</span>
                      </div>
                    </td>

                    {/* ACCOUNT ID BADGE */}
                    <td style={styles.td}>
                      <span style={styles.idBadge}>
                        #{cust.id}
                      </span>
                    </td>

                    {/* DELETE ACTION BUTTON */}
                    <td style={{ ...styles.td, textAlign: 'right' }}>
                      <button 
                        onClick={() => handleDeleteCustomer(cust.id, displayName)}
                        disabled={isDeleting}
                        style={styles.deleteBtn}
                        title="Delete Account"
                      >
                        <Trash2 size={14} />
                        <span>{isDeleting ? 'Purging...' : 'Delete Account'}</span>
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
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
    padding: '24px',
    color: '#FFF',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    width: '100%',
    boxSizing: 'border-box'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '24px'
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0
  },
  refreshBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: '#18181C',
    border: '1px solid #2A2A2F',
    color: '#A1A1AA',
    padding: '9px 16px',
    borderRadius: '10px',
    fontSize: '12px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  counterBadge: {
    background: 'rgba(255, 106, 0, 0.08)',
    border: '1px solid rgba(255, 106, 0, 0.25)',
    color: '#FF6A00',
    padding: '8px 16px',
    borderRadius: '100px',
    fontSize: '12px',
    fontWeight: '800',
    whiteSpace: 'nowrap'
  },
  errorBox: {
    padding: '12px 16px',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: '#EF4444',
    borderRadius: '12px',
    fontSize: '13px',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  centerState: {
    padding: '60px 20px',
    textAlign: 'center',
    background: '#141417',
    borderRadius: '16px',
    border: '1px solid #2A2A2F',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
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
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap'
  },
  tr: {
    borderBottom: '1px solid #2A2A2F'
  },
  td: {
    padding: '16px 20px',
    verticalAlign: 'middle'
  },
  avatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #FF6A00 0%, #B33600 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '900',
    color: '#FFFFFF',
    fontSize: '14px',
    flexShrink: 0,
    boxShadow: '0 2px 8px rgba(255, 106, 0, 0.2)'
  },
  memberStatus: {
    fontSize: '11px',
    color: '#22C55E',
    fontWeight: '700',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px'
  },
  idBadge: {
    background: '#0E0E11',
    padding: '6px 12px',
    borderRadius: '6px',
    border: '1px solid #2A2A2F',
    fontSize: '12px',
    fontWeight: '800',
    color: '#FF6A00',
    fontFamily: 'monospace',
    whiteSpace: 'nowrap'
  },
  deleteBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: '#EF4444',
    padding: '8px 14px',
    borderRadius: '10px',
    fontWeight: '700',
    fontSize: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap'
  }
};