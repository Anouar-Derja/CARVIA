import React, { useState, useEffect, useRef } from 'react';
import { LayoutDashboard, FileText, User, LogOut } from 'lucide-react';

export default function PrestigeHeader({ activeTab, setActiveTab, onSignOut, userName ,isAuthenticated,role}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userData, setUserData] = useState({ name: userName || 'Valued Client', role: 'Customer', email: '' });
  const [userAvatar, setUserAvatar] = useState(null);
  
  const [bookingCount, setBookingCount] = useState(0);
  const menuRef = useRef(null);

  const loadAccountAvatar = (email) => {
    if (email) {
      const scopedAvatar = localStorage.getItem(`profile_avatar_${email}`);
      if (scopedAvatar) return scopedAvatar;
    }
    return localStorage.getItem(`profile_avatar_${email}`) || null;
  };
  

  useEffect(() => {
    const fetchBookingCount = async () => {
      if (!isAuthenticated) {
      setBookingCount(0);
      return;
    }
      const token = localStorage.getItem('accessToken');
        if (!token) {
      setBookingCount(0);
      return;
    }

      try {
        const res = await fetch('http://localhost:65034/api/bookings/my-bookings', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (res.ok) {
          const bookings = await res.json();
          if (Array.isArray(bookings)) {
            const activeBookings = bookings.filter(b => 
              ['Pending', 'Confirmed', 'Active', 'Ready'].includes(b.status)
            );
            setBookingCount(activeBookings.length);
          }
        }
      } catch (err) {
        console.warn('Booking count endpoint offline:', err);
      }
    };

    fetchBookingCount();
    const interval = setInterval(fetchBookingCount, 30000);
    return () => clearInterval(interval);
  },  [isAuthenticated, role]);

  useEffect(() => {
    const handleAvatarUpdate = (e) => { if (e.detail) setUserAvatar(e.detail); };
    const handleNameUpdate = (e) => { if (e.detail) setUserData(prev => ({ ...prev, name: e.detail })); };

    window.addEventListener('userAvatarUpdated', handleAvatarUpdate);
    window.addEventListener('userNameUpdated', handleNameUpdate);

    return () => {
      window.removeEventListener('userAvatarUpdated', handleAvatarUpdate);
      window.removeEventListener('userNameUpdated', handleNameUpdate);
    };
  }, []);

  useEffect(() => {
  if (!isAuthenticated) {
    setUserAvatar(null);
    setUserData({
      name: userName || 'Valued Client',
      role: 'Customer',
      email: ''
    });
    return;
  }

  const avatar = loadAccountAvatar(userData.email);
  setUserAvatar(avatar);
}, [isAuthenticated, isMenuOpen, userData.email, userName]);

  useEffect(() => {
    const fetchUserProfile = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) return;

      try {
        const res = await fetch('http://localhost:65034/api/customers/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (res.ok) {
          const customer = await res.json();
          const fullName = `${customer.firstName || ''} ${customer.lastName || ''}`.trim();
          const email = customer.email || '';

          if (fullName) {
            setUserData(prev => ({ ...prev, name: fullName, email }));
          }

          const currentAvatar = loadAccountAvatar(email);
          setUserAvatar(currentAvatar);
          return;
        }
      } catch (err) {
        console.warn('Customer profile endpoint offline:', err);
      }

      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const nameFromToken = 
          payload["fullName"] ||
          payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] ||
          payload["unique_name"] ||
          payload["name"] ||
          userName;

        const emailFromToken = payload["email"] || payload["sub"] || '';

        if (nameFromToken && !nameFromToken.includes('@')) {
          setUserData(prev => ({ ...prev, name: nameFromToken, email: emailFromToken }));
        }

        const currentAvatar = loadAccountAvatar(emailFromToken);
        setUserAvatar(currentAvatar);
      } catch (e) {
        console.error("Error parsing JWT payload:", e);
      }
    };

    fetchUserProfile();
  }, [userName]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (tab) => {
    setActiveTab(tab);
    setIsMenuOpen(false);
    if (tab === 'bookings') {
      setBookingCount(0);
    }
  };

 const handleManualLogoutClick = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');

  setUserAvatar(null);
  setUserData({
    name: 'Valued Client',
    role: 'Customer',
    email: ''
  });

  setBookingCount(0);
  setIsMenuOpen(false);

  if (onSignOut) {
    onSignOut();
  }
};

  const fallbackAvatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=1c1c22&color=ffffff&bold=true&length=2`;

  return (
    <div className="prestige-header-shell" style={{ 
      position: 'absolute', 
      top: 0, 
      left: 0, 
      width: '100%', 
      display: 'flex', 
      justifyContent: 'center', 
      paddingTop: '24px', 
      zIndex: 100 
    }}>
      <style>{`
        @keyframes menuDropdownEntrance {
          from { opacity: 0; transform: translateY(-10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .prestige-nav-item {
          color: #aaaaaa;
          font-weight: 500;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.25s ease;
          letter-spacing: 0.3px;
          white-space: nowrap;
          position: relative;
          display: inline-flex;
          align-items: center;
          padding-right: 12px;
        }
        .prestige-nav-item:hover, .prestige-nav-item.active {
          color: #ff5a00;
          font-weight: 700;
        }

        /* BADGE POSITION ADJUSTMENT */
        .premium-mini-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ff5a00;
          color: #ffffff;
          font-size: 10px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #19191c;
          box-shadow: 0 0 8px rgba(255, 90, 0, 0.6);
          pointer-events: none;
          line-height: 1;
        }

        .dropdown-badge {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: #ff5a00;
          color: #ffffff;
          font-size: 9px;
          font-weight: 900;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid #19191c;
          margin-left: auto;
          box-shadow: 0 0 8px rgba(255, 90, 0, 0.5);
          line-height: 1;
        }

        .prestige-avatar-btn {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: #141417;
          border: 1px solid ${isMenuOpen ? '#ff5a00' : 'rgba(255, 255, 255, 0.2)'};
          box-shadow: ${isMenuOpen ? '0 0 18px rgba(255, 90, 0, 0.35)' : 'none'};
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.25s ease;
          color: #ffffff;
          padding: 0;
          overflow: hidden;
          flex-shrink: 0;
        }
        .prestige-avatar-btn:hover {
          border-color: #ff5a00;
          box-shadow: 0 0 14px rgba(255, 90, 0, 0.25);
        }

        .prestige-profile-menu {
          position: absolute;
          top: 50px;
          right: 0;
          width: 240px;
          background: #111114;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 16px;
          padding: 12px 10px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.75), 0 0 0 1px rgba(255, 255, 255, 0.05);
          animation: menuDropdownEntrance 220ms ease forwards;
          transform-origin: top right;
          z-index: 110;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        .dropdown-profile-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 10px 10px 10px;
        }

        .dropdown-avatar-box {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: #1c1c24;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-left: 3px solid #ff5a00;
          flex-shrink: 0;
        }

        .dropdown-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .dropdown-username-text {
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 0.5px;
          color: #ffffff;
          text-transform: uppercase;
        }

        .prestige-menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 14px;
          border-radius: 10px;
          color: #cccccc;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          text-decoration: none;
          background: transparent;
          border: none;
          width: 100%;
          text-align: left;
          box-sizing: border-box;
        }
        .prestige-menu-item svg {
          stroke: #88888b;
          transition: stroke 0.25s ease;
          flex-shrink: 0;
        }
        .prestige-menu-item:hover {
          background: #1c1c1f;
          color: #ffffff;
          transform: translateX(4px);
        }
        .prestige-menu-item:hover svg {
          stroke: #ff5a00;
        }

        .prestige-menu-item.logout { color: #ff5d5d; }
        .prestige-menu-item.logout svg { stroke: #ff5d5d; }
        .prestige-menu-item.logout:hover {
          background: #2a1111;
          color: #ff4d4d;
          transform: translateX(4px);
        }

        .prestige-menu-divider {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          margin: 8px 0;
        }
      `}</style>

      {/* HEADER CONTAINER */}
      <header className="prestige-main-header" style={{ 
        background: "rgba(25, 25, 28, 0.85)",
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '100px',
        padding: "12px 30px",
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        alignItems: 'center',
        width: '90%',
        maxWidth: '1150px',
        boxSizing: 'border-box',
        boxShadow: "0 20px 50px rgba(0,0,0,.45)"
      }}>
        
        {/* Logo */}
        <div onClick={() => setActiveTab('home')} style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 20,
          cursor: "pointer",
          letterSpacing: -1,
          fontWeight: 800,
          justifySelf: 'start'
        }}>
          <span style={{ fontWeight: 900, fontSize: 24, color: '#ffffff', letterSpacing: '-0.5px' }}>CARVIA</span>
          <span style={{ color: '#ff5a00', fontSize: '11px', fontWeight: '900', letterSpacing: '1px' }}>DRIVE™</span>
        </div>

        {/* Navigation */}
        <nav
  className="prestige-main-nav"
  style={{
    display: 'flex',
    gap: '32px',
    alignItems: 'center',
    justifySelf: 'center'
  }}
>
  <span
    className={`prestige-nav-item ${activeTab === 'home' ? 'active' : ''}`}
    onClick={() => setActiveTab('home')}
  >
    Home
  </span>

  <span
    className={`prestige-nav-item ${activeTab === 'vehicles' ? 'active' : ''}`}
    onClick={() => setActiveTab('vehicles')}
  >
    Vehicles
  </span>

  {isAuthenticated && (
    <span
      className={`prestige-nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
      onClick={() => handleNavClick('bookings')}
    >
      <span>My Bookings</span>

      {bookingCount > 0 && (
        <span className="premium-mini-badge">
          {bookingCount}
        </span>
      )}
    </span>
  )}
</nav>

        {/* Profile Avatar Button */}
        {/* Profile / Login */}
<div style={{ position: 'relative', justifySelf: 'end' }} ref={menuRef}>

  <button
    className="prestige-avatar-btn"
    onClick={() => setIsMenuOpen(!isMenuOpen)}
  >
    {isAuthenticated ? (
  <img
    src={userAvatar || fallbackAvatarUrl}
    alt="Profile"
    style={{
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }}
    onError={(e) => {
      e.target.src = fallbackAvatarUrl;
    }}
  />
) : (
  <User
    size={19}
    strokeWidth={2}
     style={{
      color: '#ff5a00',
      filter: 'drop-shadow(0 0 5px rgba(255, 90, 0, 0.45))'
    }}
  />
)}
    
  </button>

  {isMenuOpen && (
    <div className="prestige-profile-menu">

      {isAuthenticated ? (
        <>
          <div className="dropdown-profile-header">
            <div className="dropdown-avatar-box">
              <img
                src={userAvatar || fallbackAvatarUrl}
                alt="Avatar"
                className="dropdown-avatar-img"
                onError={(e) => {
                  e.target.src = fallbackAvatarUrl;
                }}
              />
            </div>

            <span className="dropdown-username-text">
              {userData.name}
            </span>
          </div>

          <div className="prestige-menu-divider" />

          <button
            className="prestige-menu-item"
            onClick={() => handleNavClick('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </button>

          <button
            className="prestige-menu-item"
            onClick={() => handleNavClick('bookings')}
          >
            <FileText size={18} />
            <span>My Bookings</span>

            {bookingCount > 0 && (
              <span className="dropdown-badge">
                {bookingCount}
              </span>
            )}
          </button>

          <button
            className="prestige-menu-item"
            onClick={() => handleNavClick('profile')}
          >
            <User size={18} />
            <span>Account Profile</span>
          </button>

          <div className="prestige-menu-divider" />

          <button
            className="prestige-menu-item logout"
            onClick={handleManualLogoutClick}
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </>
      ) : (
        <button
          className="prestige-menu-item"
          onClick={() => {
            setIsMenuOpen(false);
            setActiveTab('login');
          }}
        >
          <User size={18} />
          <span>Log In</span>
        </button>
      )}

    </div>
  )}
</div>
      </header>
    </div>
  );
}