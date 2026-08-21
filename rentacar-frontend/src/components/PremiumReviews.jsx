import React, { useState, useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

// =========================================================
// 🎨 SWEETALERT2 DARK LUXURY THEME CONFIGURATION
// =========================================================
const swalDark = Swal.mixin({
  background: '#121214',
  color: '#ffffff',
  confirmButtonColor: '#ff5a00',
  cancelButtonColor: '#1a1a1e',
  customClass: {
    popup: 'swal2-carvia-popup',
    title: 'swal2-carvia-title',
    htmlContainer: 'swal2-carvia-text',
    confirmButton: 'swal2-carvia-confirm'
  }
});

// =========================================================
// 📊 PURE-REACT VIEWPORT COUNTUP MODULE
// =========================================================
function AnimatedCounter({ endValue, duration = 2000, suffix = "" }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          let start = 0;
          const totalFrames = 60;
          const increment = endValue / totalFrames;
          const frameDuration = duration / totalFrames;

          const counter = setInterval(() => {
            start += increment;
            if (start >= endValue) {
              setCount(endValue);
              clearInterval(counter);
            } else {
              setCount(Math.floor(start));
            }
          }, frameDuration);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) observer.observe(elementRef.current);
    return () => observer.disconnect();
  }, [endValue, duration]);

  return <span ref={elementRef}>{count.toLocaleString()}{suffix}</span>;
}

// =========================================================
// ⭐️ PREMIUM REVIEWS MASTER PANEL
// =========================================================
export default function PremiumReviews() {
  const [reviews, setReviews] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [userRole, setUserRole] = useState('Customer');
  const [loggedInName, setLoggedInName] = useState('');
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(false);
  
  const [form, setForm] = useState({ rating: 5, comment: '', gender: 'Male' });
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const API_BASE = "http://localhost:65034/api";
  const GLOBAL_SYSTEM_VEHICLE_ID = 2; 

  const renderPremiumIcon = () => {
    return (
      <div style={{ width: '44px', height: '44px', borderRadius: '50%', border: '1px solid #ff5a00', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 90, 0, 0.02)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 2h14M5 22h14M19 2l-7 7-7-7M5 22l7-7 7 7M12 9v6" />
        </svg>
      </div>
    );
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));

        const extractedId = parseInt(
          payload["nameid"] || 
          payload["sub"] || 
          payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"]
        );
        
        const assignedRole = 
          payload["role"] || 
          payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || 
          "Customer";
          
        const accountName = payload["unique_name"] || payload["name"] || payload["sub"] || "Club Member";
        
        if (!isNaN(extractedId)) {
          setCurrentUserId(extractedId);
        }
        setUserRole(assignedRole);
        setLoggedInName(accountName);
        setIsUserLoggedIn(true);
      } catch (e) {
        console.error("Token decoding parsing exception:", e);
      }
    }
    fetchLiveReviews();
  }, []);

  const fetchLiveReviews = async () => {
    try {
      const response = await fetch(`${API_BASE}/reviews/vehicle/${GLOBAL_SYSTEM_VEHICLE_ID}`);
      if (response.ok) {
        const rawData = await response.json();
        
        const parsed = rawData.map(r => {
          const commentRaw = r.comment || r.Comment || "";
          
          if (commentRaw.includes('|')) {
            const parts = commentRaw.split('|');
            return {
              id: r.id ?? r.Id,
              customerId: r.customerId ?? r.CustomerId,
              rating: r.rating ?? r.Rating ?? 5,
              comment: parts[0] || commentRaw,
              gender: parts[1] || "Male",
              name: parts[2] || r.fullName || r.FullName || `Client #${r.customerId ?? r.CustomerId}`,
              role: parts[3] || "Verified Driver"
            };
          }

          return {
            id: r.id ?? r.Id,
            customerId: r.customerId ?? r.CustomerId,
            rating: r.rating ?? r.Rating ?? 5,
            comment: commentRaw,
            gender: "Male",
            name: r.fullName || r.FullName || `Client #${r.customerId ?? r.CustomerId}`,
            role: "Verified Driver"
          };
        });

        setReviews(parsed);
      }
    } catch (err) {
      console.error("Failed fetching reviews:", err);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!form.comment.trim()) {
      swalDark.fire({
        icon: 'warning',
        title: 'Missing Comment',
        text: 'Please enter your comment remarks before submitting.'
      });
      return;
    }
    setSubmitting(true);

    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');
    const autoRole = userRole === 'Admin' ? 'Executive Admin' : 'Prestige Driver';
    const packedPayload = `${form.comment.trim()}|${form.gender}|${loggedInName}|${autoRole}`;

    const reviewDto = {
      rating: form.rating,
      comment: packedPayload
    };

    try {
      const res = await fetch(`${API_BASE}/reviews/${GLOBAL_SYSTEM_VEHICLE_ID}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(reviewDto)
      });

      if (res.ok) {
        await fetchLiveReviews();
        setForm({ rating: 5, comment: '', gender: 'Male' });
        
        swalDark.fire({
          icon: 'success',
          title: 'Review Recorded',
          text: 'Your luxury experience review has been recorded!',
          timer: 2000,
          showConfirmButton: false
        });
      } else {
        swalDark.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: 'Server validation error committing entry.'
        });
      }
    } catch (err) {
      swalDark.fire({
        icon: 'error',
        title: 'Transmission Error',
        text: 'Error processing database transmission.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    const confirmResult = await swalDark.fire({
      title: 'Erase Review?',
      text: 'Are you sure you want to completely erase your review statement?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel'
    });

    if (!confirmResult.isConfirmed) return;

    const token = localStorage.getItem('accessToken') || localStorage.getItem('token');

    try {
      const res = await fetch(`${API_BASE}/reviews/${reviewId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setReviews(prev => prev.filter(r => r.id !== reviewId));
        
        swalDark.fire({
          icon: 'success',
          title: 'Deleted',
          text: 'Your review has been successfully deleted from our records.',
          timer: 1800,
          showConfirmButton: false
        });
      } else {
        swalDark.fire({
          icon: 'error',
          title: 'Access Denied',
          text: 'You are not authorized to delete this review.'
        });
      }
    } catch (err) {
      swalDark.fire({
        icon: 'error',
        title: 'Error',
        text: 'Error processing deletion sequence.'
      });
    }
  };

  return (
    <div style={{ 
      background: 'radial-gradient(circle at 80% 20%, rgba(255, 90, 0, 0.04), transparent 50%), radial-gradient(circle at 10% 70%, rgba(255, 90, 0, 0.03), transparent 45%), #09090b',
      color: '#ffffff',
      padding: '140px 0',
      position: 'relative',
      overflow: 'hidden'
    }}>
      
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-card { animation: fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both; }

        /* SweetAlert2 Dark Theme Enhancements */
        .swal2-container {
          z-index: 99999 !important;
        }
        .swal2-carvia-popup {
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-radius: 20px !important;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8) !important;
        }
        .swal2-carvia-confirm {
          font-weight: 700 !important;
          border-radius: 10px !important;
          padding: 10px 24px !important;
        }
      `}</style>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 40px' }}>
        
        {/* COUNTER GRID MODULE */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', textAlign: 'center', marginBottom: '120px' }}>
          {[
            { value: 10000, suffix: "+", label: "Premium Miles Driven" },
            { value: 250, suffix: "+", label: "Luxury Fleet Vehicles" },
            { value: 24, suffix: "/7", label: "Concierge Support Nodes" },
            { value: 50, suffix: "+", label: "Global Five-Star Awards" }
          ].map((stat, i) => (
            <div key={i} className="animate-card" style={{ animationDelay: `${i * 100}ms` }}>
              <div style={{ fontSize: '48px', fontWeight: '800', color: '#ff5a00', letterSpacing: '-1px', marginBottom: '6px' }}>
                <AnimatedCounter endValue={stat.value} suffix={stat.suffix} />
              </div>
              <div style={{ fontSize: '12px', color: '#88888b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <span style={{ color: '#ff5a00', fontSize: '11px', fontWeight: '800', letterSpacing: '2px', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>Prestige Endorsements</span>
          <h2 style={{ fontSize: '36px', fontWeight: '800', margin: 0, letterSpacing: '-1px' }}>WHAT ELITE DRIVERS SAY</h2>
        </div>

        {/* REVIEWS GRID GALLERY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', marginBottom: '100px' }}>
          {reviews.map((rev, index) => (
            <div 
              key={rev.id || index}
              className="animate-card"
              style={{
                backgroundColor: '#111113',
                borderRadius: '24px',
                padding: '40px',
                border: '1px solid rgba(255,255,255,0.03)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                transition: 'all 0.35s ease',
                animationDelay: `${index * 150}ms`
              }}
            >
              {/* TOP ACTIONS SEGMENT */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[...Array(rev.rating)].map((_, i) => (
                    <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="#ff5a00" stroke="#ff5a00">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                  ))}
                </div>
                
                {/* REMOVAL ACTION (Triggers if matching author ID OR Admin) */}
                {(rev.customerId === currentUserId || userRole === 'Admin') && (
                  <button 
                    onClick={() => handleDeleteReview(rev.id)}
                    style={{ 
                      position: 'absolute',
                      top: '40px',
                      right: '40px',
                      background: 'none', 
                      border: 'none', 
                      color: '#ff4444', 
                      cursor: 'pointer', 
                      fontSize: '12px', 
                      fontWeight: '900', 
                      textTransform: 'uppercase', 
                      letterSpacing: '1px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = '0.8'}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
                  >
                    DELETE 🗑
                  </button>
                )}
              </div>
              
              {/* MAIN COMMENT BODY */}
              <p style={{ fontSize: '15px', color: '#d5d5d7', lineHeight: '1.6', margin: 0, fontWeight: '500', fontStyle: 'italic', paddingRight: '120px' }}>
                "{rev.comment}"
              </p>

              {/* PROFILE SIGNATURE NODE */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '24px' }}>
                {renderPremiumIcon()}
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: '700', color: '#ffffff', letterSpacing: '-0.3px' }}>{rev.name}</h4>
                  <span style={{ fontSize: '12px', color: '#88888b', fontWeight: '600' }}>{rev.role}</span>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* TESTIMONIAL LOGGER INPUT CONTROL */}
        {isUserLoggedIn && userRole !== 'Admin' && (
          <div style={{ maxWidth: '650px', margin: '0 auto 120px auto', backgroundColor: '#121214', border: '1px solid rgba(255,255,255,0.04)', borderRadius: '24px', padding: '40px' }}>
            <h3 style={{ fontSize: '20px', fontWeight: '800', margin: '0 0 6px 0', textAlign: 'center', letterSpacing: '-0.5px' }}>LOG YOUR CARVIA EXPERIENCE</h3>
            <p style={{ fontSize: '13px', color: '#88888b', margin: '0 0 28px 0', textAlign: 'center', fontWeight: '500' }}>Logged in as <strong style={{ color: '#ff5a00' }}>{loggedInName}</strong>.</p>
            
            <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', color: '#88888b', fontSize: '11px', fontWeight: '800', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Select Visual Profile</label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button
                    type="button"
                    onClick={() => setForm({...form, gender: 'Male'})}
                    style={{
                      flex: 1, padding: '14px 0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: form.gender === 'Male' ? '1px solid #ff5a00' : '1px solid rgba(255,255,255,0.06)',
                      backgroundColor: form.gender === 'Male' ? 'rgba(255, 90, 0, 0.08)' : '#000000',
                      color: form.gender === 'Male' ? '#ff5a00' : '#88888b',
                      fontWeight: '700', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >
                    Gentleman
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({...form, gender: 'Female'})}
                    style={{
                      flex: 1, padding: '14px 0', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      border: form.gender === 'Female' ? '1px solid #ff5a00' : '1px solid rgba(255,255,255,0.06)',
                      backgroundColor: form.gender === 'Female' ? 'rgba(255, 90, 0, 0.08)' : '#000000',
                      color: form.gender === 'Female' ? '#ff5a00' : '#88888b',
                      fontWeight: '700', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >
                    Lady
                  </button>
                </div>
              </div>

              {/* STARS SELECTOR */}
              <div>
                <label style={{ display: 'block', color: '#88888b', fontSize: '11px', fontWeight: '800', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Experience Score</label>
                <div style={{ display: 'flex', gap: '4px', backgroundColor: '#000000', padding: '14px 18px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)', alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map((starIndex) => {
                    const active = starIndex <= (hoverRating || form.rating);
                    return (
                      <svg
                        key={starIndex}
                        onClick={() => setForm({ ...form, rating: starIndex })}
                        onMouseEnter={() => setHoverRating(starIndex)}
                        onMouseLeave={() => setHoverRating(0)}
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill={active ? "#ff5a00" : "none"}
                        stroke={active ? "#ff5a00" : "#444446"}
                        strokeWidth="2"
                        style={{ cursor: 'pointer' }}
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                      </svg>
                    );
                  })}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', color: '#88888b', fontSize: '11px', fontWeight: '800', marginBottom: '8px', textTransform: 'uppercase' }}>Comment Remarks</label>
                <textarea required rows="4" value={form.comment} onChange={e => setForm({...form, comment: e.target.value})} placeholder="Draft your vehicle review remarks here..." style={textareaStyle} />
              </div>

              <button type="submit" disabled={submitting} style={submitButtonStyle}>
                {submitting ? "Publishing profile row..." : "Publish Experience Review"}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}

const textareaStyle = {
  width: '100%',
  backgroundColor: '#000000',
  border: '1px solid rgba(255,255,255,0.06)',
  borderRadius: '12px',
  padding: '14px',
  color: '#ffffff',
  fontSize: '13.5px',
  outline: 'none',
  boxSizing: 'border-box',
  resize: 'none',
  fontFamily: 'inherit'
};

const submitButtonStyle = {
  backgroundColor: '#ff5a00',
  color: '#fff',
  border: 'none',
  borderRadius: '12px',
  padding: '16px 0',
  fontWeight: '800',
  cursor: 'pointer',
  fontSize: '13px',
  textTransform: 'uppercase',
  boxShadow: '0 8px 25px rgba(255, 90, 0, 0.2)'
};