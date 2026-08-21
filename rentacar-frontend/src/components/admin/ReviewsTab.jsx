import React, { useState, useEffect } from 'react';
import { 
  Star, Trash2, RefreshCw, MessageSquare, 
  Car, User, Calendar, AlertCircle 
} from 'lucide-react';
import Swal from 'sweetalert2';

const REVIEWS_API = 'http://localhost:65034/api/reviews';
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

export default function ReviewsTab({ initialReviews = [] }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAllReviews = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getToken();
      if (!token) throw new Error('Authentication token missing. Please log in.');

      const response = await fetch(REVIEWS_API, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to load reviews (${response.status})`);
      }

      const data = await response.json();
      setReviews(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const handleDeleteReview = async (reviewId) => {
    const confirmResult = await swalDark.fire({
      title: 'Delete Review?',
      text: 'This customer review will be permanently deleted from SQL Server.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel'
    });

    if (!confirmResult.isConfirmed) return;

    try {
      const token = getToken();
      const response = await fetch(`${REVIEWS_API}/${reviewId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete review');
      }

      setReviews(prev => prev.filter(r => (r.id ?? r.Id) !== reviewId));

      swalDark.fire({
        icon: 'success',
        title: 'Deleted!',
        text: 'The review has been removed.',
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

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

        .swal2-container {
          z-index: 99999 !important;
        }

        .swal2-dark-popup {
          border: 1px solid #2A2A2F !important;
          border-radius: 16px !important;
          box-shadow: 0 20px 40px rgba(0,0,0,0.6) !important;
        }

        .review-card {
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .review-card:hover {
          transform: translateY(-2px);
          border-color: rgba(255, 106, 0, 0.3) !important;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        }

        .delete-review-btn {
          opacity: 0.7;
          transition: all 0.2s ease;
        }
        .delete-review-btn:hover {
          opacity: 1;
          background: rgba(239, 68, 68, 0.2) !important;
          color: #EF4444 !important;
        }
      `}</style>

      {/* HEADER SECTION */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            <MessageSquare size={22} color="#FF6A00" style={{ marginRight: '10px' }} />
            Customer Reviews Audit
          </h2>
          <p style={styles.subtitle}>Manage and inspect all client feedback across your fleet</p>
        </div>
        <button style={styles.refreshBtn} onClick={fetchAllReviews} title="Refresh Reviews">
          <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
        </button>
      </div>

      {/* CONTENT STATES */}
      {loading ? (
        <div style={styles.centerState}>
          <RefreshCw size={36} color="#FF6A00" style={{ animation: 'spin 1s linear infinite' }} />
          <p style={styles.stateText}>Fetching customer reviews from SQL database...</p>
        </div>
      ) : error ? (
        <div style={styles.centerState}>
          <AlertCircle size={44} color="#EF4444" />
          <p style={{ ...styles.stateText, color: '#EF4444', fontWeight: '700' }}>{error}</p>
          <button style={styles.primaryBtn} onClick={fetchAllReviews}>Retry</button>
        </div>
      ) : reviews.length === 0 ? (
        <div style={styles.centerState}>
          <MessageSquare size={48} color="#3F3F46" style={{ marginBottom: '14px' }} />
          <h4 style={{ margin: 0, color: '#FFF', fontSize: '16px', fontWeight: '700' }}>No Customer Reviews</h4>
          <p style={{ color: '#71717A', fontSize: '13px', marginTop: '6px' }}>There are currently no reviews submitted in SQL Server.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {reviews.map((r, i) => {
            const reviewId = r.id ?? r.Id;
            const ratingVal = r.rating ?? r.Rating ?? 5;
            const commentText = r.comment ?? r.Comment;
            const author = r.fullName || r.FullName || 'Verified Client';
            const vehicle = r.vehicleName || r.VehicleName || 'Fleet Vehicle';
            const dateStr = r.createdAt ? new Date(r.createdAt).toLocaleDateString() : null;

            return (
              <div key={reviewId || i} className="review-card" style={styles.card}>
                
                {/* CARD TOP BAR */}
                <div style={styles.cardHeader}>
                  <div style={styles.ratingRow}>
                    {[...Array(5)].map((_, starIndex) => (
                      <Star 
                        key={starIndex} 
                        size={15} 
                        fill={starIndex < ratingVal ? '#FF6A00' : 'none'} 
                        color={starIndex < ratingVal ? '#FF6A00' : '#3F3F46'} 
                      />
                    ))}
                  </div>
                  <button 
                    className="delete-review-btn" 
                    style={styles.deleteBtn} 
                    onClick={() => handleDeleteReview(reviewId)}
                    title="Delete Review"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                {/* COMMENT TEXT */}
                <p style={styles.comment}>"{commentText}"</p>

                {/* CARD FOOTER INFO */}
                <div style={styles.cardFooter}>
                  <div style={styles.infoRow}>
                    <User size={13} color="#FF6A00" />
                    <span>{author}</span>
                  </div>
                  <div style={styles.infoRow}>
                    <Car size={13} color="#71717A" />
                    <span>{vehicle}</span>
                  </div>
                  {dateStr && (
                    <div style={styles.infoRow}>
                      <Calendar size={13} color="#71717A" />
                      <span>{dateStr}</span>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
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
    marginBottom: '24px'
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '800',
    color: '#FFF',
    display: 'flex',
    alignItems: 'center'
  },
  subtitle: {
    margin: '4px 0 0 0',
    fontSize: '13px',
    color: '#71717A'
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
    cursor: 'pointer'
  },
  primaryBtn: {
    marginTop: '16px',
    padding: '10px 20px',
    background: '#FF6A00',
    color: '#FFF',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '700',
    cursor: 'pointer'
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
  stateText: {
    marginTop: '14px',
    color: '#A1A1AA',
    fontSize: '14px',
    fontWeight: '500'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '16px'
  },
  card: {
    background: '#141417',
    border: '1px solid #2A2A2F',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '16px'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  ratingRow: {
    display: 'flex',
    gap: '4px'
  },
  deleteBtn: {
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: '#EF4444',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  comment: {
    margin: 0,
    fontSize: '14px',
    color: '#D4D4D8',
    lineHeight: '1.5',
    fontStyle: 'italic'
  },
  cardFooter: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    paddingTop: '12px',
    borderTop: '1px solid #2A2A2F'
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '12px',
    color: '#A1A1AA'
  }
};