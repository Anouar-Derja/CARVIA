import React, { useState, useEffect } from 'react';
import { Mail, Phone, UserCheck, Trash2, RefreshCw, CreditCard } from 'lucide-react';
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
        setError(`Server returned ${res.status}`);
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

  //  SweetAlert2 Delete Confirmation Handler
  const handleDeleteCustomer = (customerId, displayName) => {
    Swal.fire({
      title: 'Delete Customer Account?',
      html: `Are you sure you want to permanently delete <strong style="color: #ff5a00;">"${displayName}"`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#27272a',
      confirmButtonText: 'Yes, Delete Account',
      cancelButtonText: 'Cancel',
      background: '#121215',
      color: '#ffffff',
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
              confirmButtonColor: '#ff5a00',
              background: '#121215',
              color: '#ffffff'
            });
          } else {
            const errData = await res.json().catch(() => ({}));
            Swal.fire({
              title: 'Action Blocked',
              text: errData.message || 'Failed to delete account. The user may have active bookings linked to their account.',
              icon: 'error',
              confirmButtonColor: '#ff5a00',
              background: '#121215',
              color: '#ffffff'
            });
          }
        } catch (err) {
          console.error("Delete account error:", err);
          Swal.fire({
            title: 'Network Error',
            text: 'Could not communicate with the server.',
            icon: 'error',
            confirmButtonColor: '#ff5a00',
            background: '#121215',
            color: '#ffffff'
          });
        } finally {
          setDeletingId(null);
        }
      }
    });
  };

  return (
    <div className="admin-customers-tab" style={{ background: '#121215', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '18px', padding: '24px' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '900', letterSpacing: '-0.3px' }}>REGISTERED CUSTOMERS</h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#71717a' }}>Manage client accounts .</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={fetchCustomers} 
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#18181c', border: '1px solid rgba(255,255,255,0.1)', color: '#a1a1aa', padding: '8px 14px', borderRadius: '10px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>{loading ? 'Refreshing...' : 'Reload Data'}</span>
          </button>

          <span style={{ background: '#18181c', border: '1px solid rgba(255,90,0,0.3)', color: '#ff5a00', padding: '6px 14px', borderRadius: '100px', fontSize: '12px', fontWeight: '800' }}>
            {customers.length} Client Accounts
          </span>
        </div>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', borderRadius: '12px', fontSize: '13px', marginBottom: '20px' }}>
           {error}
        </div>
      )}

      {loading && customers.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#ff5a00', fontWeight: '700' }}>
          🔄 Synchronizing customer records from SQL Server...
        </div>
      ) : customers.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#71717a', fontSize: '13.5px' }}>
          No registered customer accounts found in database.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', color: '#a1a1aa', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <th style={{ padding: '14px 12px' }}>Customer</th>
                <th style={{ padding: '14px 12px' }}>Email</th>
                <th style={{ padding: '14px 12px' }}>Phone</th>
                <th style={{ padding: '14px 12px' }}>Driver License</th>
                <th style={{ padding: '14px 12px' }}>Account ID</th>
                <th style={{ padding: '14px 12px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((cust) => {
                const displayName = `${cust.firstName || cust.FirstName || 'Customer'} ${cust.lastName || cust.LastName || ''}`.trim();
                const isDeleting = deletingId === cust.id;

                return (
                  <tr key={cust.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '13.5px' }}>
                    
                    <td style={{ padding: '16px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #ff5a00 0%, #8a3000 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', color: '#ffffff', fontSize: '14px' }}>
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: '800', color: '#ffffff' }}>{displayName}</div>
                          <span style={{ fontSize: '11px', color: '#22c55e', fontWeight: '700', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <UserCheck size={12} /> Member
                          </span>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '16px 12px', color: '#d4d4d8' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Mail size={14} color="#a1a1aa" />
                        <span>{cust.email || cust.Email || 'N/A'}</span>
                      </div>
                    </td>

                    <td style={{ padding: '16px 12px', color: '#a1a1aa' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Phone size={14} color="#a1a1aa" />
                        <span>{cust.phoneNumber || cust.PhoneNumber || 'N/A'}</span>
                      </div>
                    </td>

                    <td style={{ padding: '16px 12px', color: '#a1a1aa' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <CreditCard size={14} color="#a1a1aa" />
                        <span>{cust.driverLicenceNumber || cust.DriverLicenceNumber || 'N/A'}</span>
                      </div>
                    </td>

                    <td style={{ padding: '16px 12px' }}>
                      <span style={{ background: '#000000', padding: '4px 10px', borderRadius: '6px', border: '1px solid #27272a', fontSize: '12px', fontWeight: '800', color: '#ff5a00' }}>
                        #{cust.id}
                      </span>
                    </td>

                    <td style={{ padding: '16px 12px' }}>
                      <button 
                        onClick={() => handleDeleteCustomer(cust.id, displayName)}
                        disabled={isDeleting}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '6px',
                          background: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                          color: '#ef4444', padding: '8px 12px', borderRadius: '8px',
                          fontWeight: '700', fontSize: '12px', cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <Trash2 size={14} />
                        <span>{isDeleting ? 'Deleting...' : 'Delete Account'}</span>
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