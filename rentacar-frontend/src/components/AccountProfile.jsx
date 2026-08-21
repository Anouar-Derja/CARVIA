import React, { useState, useEffect, useRef } from 'react';
import { secureRequest } from '../services/api';
import Swal from 'sweetalert2';
import { 
  User, 
  Car, 
  Lock, 
  Eye, 
  EyeOff, 
  Camera, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  Calendar
} from 'lucide-react';

// 🖼️ Helper function to generate an initial-based fallback avatar
const getFallbackAvatar = (name) => {
  const displayName = name && name.trim() ? name.trim() : 'User';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=FF5A00&color=ffffff&bold=true&length=2`;
};

// 🗓️ Custom Luxury Dark Calendar Component
function PremiumDatePicker({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Parse existing date or default to current date
  const selectedDate = value ? new Date(value) : new Date();
  const [viewDate, setViewDate] = useState(selectedDate);

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectDate = (day) => {
    const formattedMonth = String(month + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const changeMonth = (offset) => {
    setViewDate(new Date(year, month + offset, 1));
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      {/* TRIGGER DISPLAY FIELD */}
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          background: '#16161a',
          border: isOpen ? '1px solid #ff5a00' : '1px solid rgba(255, 255, 255, 0.08)',
          color: value ? '#ffffff' : '#88888b',
          padding: '14px 16px',
          borderRadius: '10px',
          fontSize: '14px',
          fontWeight: '600',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          transition: 'all 0.2s ease',
          boxShadow: isOpen ? '0 0 12px rgba(255, 90, 0, 0.2)' : 'none'
        }}
      >
        <span>{value ? new Date(value).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'Select Expiration Date'}</span>
        <Calendar size={18} color="#ff5a00" />
      </div>

      {/* LUXURY POPUP CALENDAR */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '110%',
          left: 0,
          zIndex: 100,
          background: '#0f0f12',
          border: '1px solid rgba(255, 90, 0, 0.3)',
          borderRadius: '16px',
          padding: '20px',
          width: '300px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.8), 0 0 15px rgba(255, 90, 0, 0.15)',
          backdropFilter: 'blur(10px)'
        }}>
          {/* MONTH & YEAR HEADER */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <button 
              type="button"
              onClick={() => changeMonth(-1)}
              style={{ background: '#16161a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ‹
            </button>
            <span style={{ fontWeight: '800', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.5px', color: '#ffffff' }}>
              {months[month]} <span style={{ color: '#ff5a00' }}>{year}</span>
            </span>
            <button 
              type="button"
              onClick={() => changeMonth(1)}
              style={{ background: '#16161a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', width: '28px', height: '28px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ›
            </button>
          </div>

          {/* DAYS OF WEEK */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: '11px', fontWeight: '800', color: '#ff5a00', marginBottom: '10px' }}>
            <span>SU</span><span>MO</span><span>TU</span><span>WE</span><span>TH</span><span>FR</span><span>SA</span>
          </div>

          {/* CALENDAR DAYS GRID */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const isSelected = value && new Date(value).getDate() === day && new Date(value).getMonth() === month && new Date(value).getFullYear() === year;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDate(day)}
                  style={{
                    height: '34px',
                    border: 'none',
                    borderRadius: '8px',
                    background: isSelected ? '#ff5a00' : 'transparent',
                    color: isSelected ? '#ffffff' : '#e4e4e7',
                    fontWeight: isSelected ? '900' : '600',
                    fontSize: '13px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected ? '0 4px 12px rgba(255, 90, 0, 0.4)' : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.target.style.background = 'rgba(255, 90, 0, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.target.style.background = 'transparent';
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* QUICK ACTION BUTTONS */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button 
              type="button"
              onClick={() => { onChange(''); setIsOpen(false); }}
              style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '11px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase' }}
            >
              Clear
            </button>
            <button 
              type="button"
              onClick={() => {
                const today = new Date().toISOString().split('T')[0];
                onChange(today);
                setIsOpen(false);
              }}
              style={{ background: 'none', border: 'none', color: '#ff5a00', fontSize: '11px', fontWeight: '800', cursor: 'pointer', textTransform: 'uppercase' }}
            >
              Set Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AccountProfile({ onSignOut }) {
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  // 📷 Profile Photo State
  const [profileImage, setProfileImage] = useState(null);

  // 👤 1. Personal Information State
  const [personal, setPersonal] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    emailVerified: true,
    phoneVerified: true
  });
  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savedPersonalCheck, setSavedPersonalCheck] = useState(false);

  // 🚗 2. Driver Information State
  const [driver, setDriver] = useState({
    driverLicenceNumber: '',
    licenceExpirationDate: '',
    countryOfIssue: 'Morocco'
  });
  const [savingDriver, setSavingDriver] = useState(false);
  const [savedDriverCheck, setSavedDriverCheck] = useState(false);

  // 🔒 3. Security / Password State
  const [security, setSecurity] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);
  const [savedSecurityCheck, setSavedSecurityCheck] = useState(false);

  // Fetch account data on component load
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await secureRequest('http://localhost:65034/api/customers/me');
        if (res.ok) {
          const data = await res.json();
          setPersonal({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            email: data.email || '',
            phoneNumber: data.phoneNumber || '',
            emailVerified: data.emailVerified ?? true,
            phoneVerified: data.phoneVerified ?? true
          });
          setDriver({
            driverLicenceNumber: data.driverLicenceNumber || '',
            licenceExpirationDate: data.licenceExpirationDate ? data.licenceExpirationDate.split('T')[0] : '',
            countryOfIssue: data.countryOfIssue || 'Morocco'
          });

          // Look for account-specific custom image in localStorage
          const storageKey = `profile_avatar_${data.email}`;
          const localAvatar = localStorage.getItem(storageKey);

          if (localAvatar) {
            setProfileImage(localAvatar);
          } else if (data.avatarUrl) {
            setProfileImage(data.avatarUrl);
          } else {
            // Generate dynamic fallback using initials
            const fullName = `${data.firstName || ''} ${data.lastName || ''}`.trim() || data.email;
            setProfileImage(getFallbackAvatar(fullName));
          }
        }
      } catch (err) {
        console.error("Error loading account data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle Profile Photo Upload Selection from PC
  const handlePhotoSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      Swal.fire({
        icon: 'error',
        title: 'Invalid File',
        text: 'Please select an image file (PNG, JPG, or JPEG).',
        background: '#141417',
        color: '#ffffff',
        confirmButtonColor: '#ff5a00'
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = async (uploadEvent) => {
      const base64Image = uploadEvent.target.result;
      setProfileImage(base64Image);

      // Save scoped to current logged-in account email
      if (personal.email) {
        const storageKey = `profile_avatar_${personal.email}`;
        localStorage.setItem(storageKey, base64Image);
        
        // Broadcast custom event so header navbar updates avatar instantly
        window.dispatchEvent(new CustomEvent('userAvatarUpdated', { detail: base64Image }));
      }

      try {
        const formData = new FormData();
        formData.append('file', file);

        await secureRequest('http://localhost:65034/api/customers/avatar', {
          method: 'POST',
          body: formData
        });
      } catch (err) {
        console.warn('Backend avatar endpoint not configured, saved locally for this account:', err);
      }

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: '✔ Profile picture updated.',
        showConfirmButton: false,
        timer: 2500,
        background: '#141417',
        color: '#ffffff'
      });
    };

    reader.readAsDataURL(file);
  };

  // Password Strength Evaluator
  const calculatePasswordStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '', color: '#333' };
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    switch (score) {
      case 1: return { score: 25, label: 'Weak', color: '#ef4444' };
      case 2: return { score: 50, label: 'Fair', color: '#f59e0b' };
      case 3: return { score: 75, label: 'Good', color: '#3b82f6' };
      case 4: return { score: 100, label: 'Strong', color: '#22c55e' };
      default: return { score: 10, label: 'Very Weak', color: '#ef4444' };
    }
  };

  const passwordStrength = calculatePasswordStrength(security.newPassword);

  // 1. Save Personal Information
  const handleSavePersonal = async (e) => {
    e.preventDefault();
    setSavingPersonal(true);
    try {
      const res = await secureRequest('http://localhost:65034/api/customers/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...personal, ...driver })
      });

      if (res.ok) {
        setSavedPersonalCheck(true);
        setTimeout(() => setSavedPersonalCheck(false), 3000);

        // 📢 Broadcast real-time name update to PrestigeHeader
        const newFullName = `${personal.firstName} ${personal.lastName}`.trim();
        window.dispatchEvent(new CustomEvent('userNameUpdated', { detail: newFullName }));

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: '✔ Profile updated successfully.',
          showConfirmButton: false,
          timer: 3000,
          background: '#141417',
          color: '#ffffff'
        });
      } else {
        let errorMsg = 'Could not update profile.';
        try {
          const errData = await res.json();
          if (errData?.message) errorMsg = errData.message;
        } catch (_) {}

        Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: errorMsg,
          background: '#141417',
          color: '#ffffff',
          confirmButtonColor: '#ff5a00'
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingPersonal(false);
    }
  };

  // 2. Save Driver Licence Information
  const handleSaveDriver = async (e) => {
    e.preventDefault();
    setSavingDriver(true);
    try {
      const res = await secureRequest('http://localhost:65034/api/customers/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...personal, ...driver })
      });

      if (res.ok) {
        setSavedDriverCheck(true);
        setTimeout(() => setSavedDriverCheck(false), 3000);
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: '✔ Driver licence updated successfully.',
          showConfirmButton: false,
          timer: 3000,
          background: '#141417',
          color: '#ffffff'
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingDriver(false);
    }
  };

  // 3. Change Password Handler
  const handleSaveSecurity = async (e) => {
    e.preventDefault();

    if (security.newPassword !== security.confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Password Mismatch',
        text: 'New password and confirmation do not match.',
        background: '#141417',
        color: '#ffffff',
        confirmButtonColor: '#ff5a00'
      });
      return;
    }

    setSavingSecurity(true);

    try {
      const res = await secureRequest('http://localhost:65034/api/customers/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: security.currentPassword,
          newPassword: security.newPassword
        })
      });

      if (res.ok) {
        setSavedSecurityCheck(true);
        setSecurity({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => setSavedSecurityCheck(false), 3000);

        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: '✔ Password changed successfully.',
          showConfirmButton: false,
          timer: 3000,
          background: '#141417',
          color: '#ffffff'
        });
      } else {
        let errorMessage = 'Current password is incorrect.';
        try {
          const errData = await res.json();
          if (errData?.message) errorMessage = errData.message;
        } catch (_) {}

        Swal.fire({
          icon: 'error',
          title: 'Password Change Failed',
          text: errorMessage,
          background: '#141417',
          color: '#ffffff',
          confirmButtonColor: '#ff5a00'
        });
      }
    } catch (err) {
      console.error('Password change failed:', err);
    } finally {
      setSavingSecurity(false);
    }
  };

  // 4. Delete Account Handler
  const handleDeleteAccount = () => {
    Swal.fire({
      title: 'Delete Account Permanently?',
      html: `<div style="text-align: left; font-size: 14px; color: #aaaaaa;">
               <p style="color: #ef4444; font-weight: 800; margin-bottom: 12px;">Deleting your account permanently removes:</p>
               <ul style="line-height: 1.8;">
                 <li> Active and historical bookings</li>
                 <li> Customer reviews and ratings</li>
                 <li> Saved personal profile data</li>
                 <li> Driver licence credentials</li>
               </ul>
             </div>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#242428',
      confirmButtonText: 'Yes, Delete My Account',
      cancelButtonText: 'Cancel',
      background: '#141417',
      color: '#ffffff'
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await secureRequest('http://localhost:65034/api/customers/me', {
            method: 'DELETE'
          });

          if (res.ok) {
            if (personal.email) {
              localStorage.removeItem(`profile_avatar_${personal.email}`);
            }
            Swal.fire({
              title: 'Account Purged',
              text: 'Your account record has been removed.',
              icon: 'success',
              confirmButtonColor: '#ff5a00',
              background: '#141417',
              color: '#ffffff'
            }).then(() => {
              onSignOut();
            });
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  if (loading) {
    return (
      <div style={{ padding: '140px 0', textAlign: 'center', color: '#ff5a00', fontWeight: 'bold' }}>
        Loading account settings...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '140px 20px 80px 20px', color: '#ffffff' }}>
      <style>{`
        .settings-header-group { margin-bottom: 40px; }
        .settings-title { font-size: 38px; font-weight: 900; text-transform: uppercase; margin: 0 0 8px 0; letter-spacing: -1px; }
        .settings-title span { color: #ff5a00; }
        .settings-subtitle { color: #88888b; font-size: 14px; margin: 0; }

        .settings-card {
          background: #0f0f12;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 32px;
          margin-bottom: 32px;
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.4);
        }

        .settings-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .settings-card-title {
          font-size: 18px;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 12px;
          text-transform: uppercase;
          letter-spacing: -0.3px;
        }

        .header-icon-box {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: rgba(255, 90, 0, 0.1);
          color: #ff5a00;
        }

        .field-group { margin-bottom: 20px; }
        .field-label { display: block; font-size: 11px; font-weight: 800; text-transform: uppercase; color: #a0a0aa; margin-bottom: 8px; letter-spacing: 0.5px; }
        
        .input-wrapper { position: relative; display: flex; align-items: center; }
        
        .settings-input {
          width: 100%;
          background: #16161a;
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: #ffffff;
          padding: 14px 16px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }
        .settings-input:focus { outline: none; border-color: #ff5a00; }

        .verification-badge {
          position: absolute;
          right: 14px;
          font-size: 11px;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .verification-badge.verified { color: #22c55e; }
        .verification-badge.unverified { color: #f59e0b; cursor: pointer; }

        .eye-toggle-btn {
          position: absolute;
          right: 14px;
          background: none;
          border: none;
          color: #88888b;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          border-radius: 6px;
          transition: color 0.2s, background 0.2s;
        }
        .eye-toggle-btn:hover { color: #ffffff; background: rgba(255, 255, 255, 0.05); }

        .section-action-btn {
          background: #ff5a00;
          color: #ffffff;
          border: none;
          padding: 13px 24px;
          border-radius: 10px;
          font-weight: 800;
          font-size: 13px;
          cursor: pointer;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .section-action-btn:hover { background: #ff7722; transform: translateY(-2px); }

        .danger-card {
          background: rgba(239, 68, 68, 0.03);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 20px;
          padding: 32px;
        }
        .danger-delete-btn {
          background: rgba(239, 68, 68, 0.12);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 800;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          text-transform: uppercase;
        }
        .danger-delete-btn:hover { background: #ef4444; color: #ffffff; box-shadow: 0 4px 14px rgba(239, 68, 68, 0.3); }

        .profile-photo-circle {
          position: relative;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: #1c1c22;
          border: 2px dashed rgba(255, 90, 0, 0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-size: 10px;
          color: #88888b;
          font-weight: 700;
          transition: all 0.2s;
          gap: 4px;
          overflow: hidden;
          box-shadow: 0 0 12px rgba(255, 90, 0, 0.2);
        }
        .profile-photo-circle:hover { 
          border-color: #ff5a00; 
          color: #ffffff; 
          background: rgba(255, 90, 0, 0.08); 
          transform: scale(1.05);
        }
        .profile-photo-preview {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .profile-photo-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .profile-photo-circle:hover .profile-photo-overlay {
          opacity: 1;
        }
      `}</style>

      {/* HEADER SECTION */}
      <div className="settings-header-group">
        <h1 className="settings-title">Account <span>Settings</span></h1>
        <p className="settings-subtitle">Manage your personal profile parameters, driver credentials, and security settings.</p>
      </div>

      {/* 👤 SECTION 1: PERSONAL INFORMATION */}
      <div className="settings-card">
        <div className="settings-card-header">
          <div className="settings-card-title">
            <div className="header-icon-box">
              <User size={20} />
            </div>
            <span>Personal Information</span>
          </div>

          {/* 📷 HIDDEN FILE INPUT & UPLOAD AVATAR BUTTON */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handlePhotoSelect} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />
          
          <div 
            className="profile-photo-circle" 
            onClick={() => fileInputRef.current?.click()}
            title="Click to upload profile picture from your computer"
          >
            {profileImage ? (
              <>
                <img src={profileImage} alt="Profile Avatar" className="profile-photo-preview" />
                <div className="profile-photo-overlay">
                  <Camera size={20} color="#ffffff" />
                </div>
              </>
            ) : (
              <>
                <Camera size={18} color="#ff5a00" />
                <span>Upload</span>
              </>
            )}
          </div>
        </div>

        <form onSubmit={handleSavePersonal}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="field-group">
              <label className="field-label">First Name</label>
              <input
                type="text"
                className="settings-input"
                value={personal.firstName}
                onChange={(e) => setPersonal({ ...personal, firstName: e.target.value })}
                required
              />
            </div>
            <div className="field-group">
              <label className="field-label">Last Name</label>
              <input
                type="text"
                className="settings-input"
                value={personal.lastName}
                onChange={(e) => setPersonal({ ...personal, lastName: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Email Address</label>
            <div className="input-wrapper">
              <input
                type="email"
                className="settings-input"
                value={personal.email}
                onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                required
              />
              <span className={`verification-badge ${personal.emailVerified ? 'verified' : 'unverified'}`}>
                {personal.emailVerified ? (
                  <>
                    <CheckCircle2 size={13} /> Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle size={13} /> Verify Email
                  </>
                )}
              </span>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Phone Number</label>
            <div className="input-wrapper">
              <input
                type="text"
                className="settings-input"
                value={personal.phoneNumber}
                onChange={(e) => setPersonal({ ...personal, phoneNumber: e.target.value })}
                required
              />
              <span className={`verification-badge ${personal.phoneVerified ? 'verified' : 'unverified'}`}>
                {personal.phoneVerified ? (
                  <>
                    <CheckCircle2 size={13} /> Verified
                  </>
                ) : (
                  <>
                    <AlertTriangle size={13} /> Verify Phone
                  </>
                )}
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <button type="submit" className="section-action-btn" disabled={savingPersonal}>
              {savingPersonal ? 'Saving...' : (savedPersonalCheck ? '✔ Saved' : 'Save Personal Information')}
            </button>
          </div>
        </form>
      </div>

      {/* 🚗 SECTION 2: DRIVER INFORMATION */}
      <div className="settings-card">
        <div className="settings-card-header">
          <div className="settings-card-title">
            <div className="header-icon-box">
              <Car size={20} />
            </div>
            <span>Driver Information</span>
          </div>
        </div>

        <form onSubmit={handleSaveDriver}>
          <div className="field-group">
            <label className="field-label">Driver Licence Number</label>
            <input
              type="text"
              className="settings-input"
              value={driver.driverLicenceNumber}
              onChange={(e) => setDriver({ ...driver, driverLicenceNumber: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {/* 🔑 CUSTOM LUXURY DATE PICKER */}
            <div className="field-group">
              <label className="field-label">Licence Expiration Date</label>
              <PremiumDatePicker 
                value={driver.licenceExpirationDate} 
                onChange={(dateStr) => setDriver({ ...driver, licenceExpirationDate: dateStr })} 
              />
            </div>

            <div className="field-group">
              <label className="field-label">Country of Issue</label>
              <select
                className="settings-input"
                value={driver.countryOfIssue}
                onChange={(e) => setDriver({ ...driver, countryOfIssue: e.target.value })}
              >
                <option value="Morocco">Morocco 🇲🇦</option>
                <option value="France">France 🇫🇷</option>
                <option value="Spain">Spain 🇪🇸</option>
                <option value="United States">United States 🇺🇸</option>
                <option value="United Arab Emirates">United Arab Emirates 🇦🇪</option>
              </select>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <button type="submit" className="section-action-btn" disabled={savingDriver}>
              {savingDriver ? 'Saving...' : (savedDriverCheck ? '✔ Updated' : 'Update Driver Licence')}
            </button>
          </div>
        </form>
      </div>

      {/* 🔒 SECTION 3: SECURITY */}
      <div className="settings-card">
        <div className="settings-card-header">
          <div className="settings-card-title">
            <div className="header-icon-box">
              <Lock size={20} />
            </div>
            <span>Security</span>
          </div>
        </div>

        <form onSubmit={handleSaveSecurity}>
          <div className="field-group">
            <label className="field-label">Current Password</label>
            <div className="input-wrapper">
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                className="settings-input"
                placeholder="••••••••••••"
                value={security.currentPassword}
                onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                required
              />
              <button type="button" className="eye-toggle-btn" onClick={() => setShowCurrentPassword(!showCurrentPassword)}>
                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">New Password</label>
            <div className="input-wrapper">
              <input
                type={showNewPassword ? 'text' : 'password'}
                className="settings-input"
                placeholder="••••••••••••"
                value={security.newPassword}
                onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                required
              />
              <button type="button" className="eye-toggle-btn" onClick={() => setShowNewPassword(!showNewPassword)}>
                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* PASSWORD STRENGTH BAR */}
            {security.newPassword && (
              <div style={{ marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '800', marginBottom: '4px' }}>
                  <span style={{ color: '#88888b' }}>Password Strength</span>
                  <span style={{ color: passwordStrength.color }}>{passwordStrength.label}</span>
                </div>
                <div style={{ height: '6px', width: '100%', background: '#1c1c22', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${passwordStrength.score}%`, background: passwordStrength.color, transition: 'all 0.3s ease' }} />
                </div>
              </div>
            )}
          </div>

          <div className="field-group">
            <label className="field-label">Confirm New Password</label>
            <div className="input-wrapper">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="settings-input"
                placeholder="••••••••••••"
                value={security.confirmPassword}
                onChange={(e) => setSecurity({ ...security, confirmPassword: e.target.value })}
                required
              />
              <button type="button" className="eye-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: '24px' }}>
            <button type="submit" className="section-action-btn" disabled={savingSecurity}>
              {savingSecurity ? 'Updating...' : (savedSecurityCheck ? '✔ Changed' : 'Change Password')}
            </button>
          </div>
        </form>
      </div>

      {/* ⚠ SECTION 4: DANGER ZONE */}
      <div className="danger-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <ShieldAlert size={20} /> Danger Zone
            </div>
            <p style={{ color: '#88888b', fontSize: '13px', margin: 0 }}>
              Permanently delete your account and all associated reservations. This action cannot be undone.
            </p>
          </div>
          <button className="danger-delete-btn" onClick={handleDeleteAccount}>
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}