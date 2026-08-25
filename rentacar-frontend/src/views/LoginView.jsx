import React, { useState } from 'react';
import { authService } from '../services/authService';
import { Car, Mail, Lock, User, Phone, FileText, Eye, EyeOff, ArrowRight, KeyRound } from 'lucide-react';

export default function AuthPortal({ onLoginSuccess }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Field-specific validation errors for registration mode
  const [fieldErrors, setFieldErrors] = useState({
    email: '',
    driverLicenceNumber: ''
  });

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    driverLicenceNumber: '',
    password: '',
    newPassword: ''
  });

  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: '', color: '#333' };
    let score = 0;
    if (pass.length > 5) score++;
    if (pass.length > 8) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score <= 2) return { score: 33, label: 'Weak', color: '#ef4444' };
    if (score <= 4) return { score: 66, label: 'Medium', color: '#f59e0b' };
    return { score: 100, label: 'Strong', color: '#22c55e' };
  };

  const strength = getPasswordStrength(isForgotPasswordMode ? formData.newPassword : formData.password);

  const formatPhoneNumber = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const formatDriverLicence = (value) => {
    const chars = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (chars.length <= 3) return chars;
    if (chars.length <= 6) return `${chars.slice(0, 3)}-${chars.slice(3)}`;
    return `${chars.slice(0, 3)}-${chars.slice(3, 6)}-${chars.slice(6, 9)}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;

    if (name === 'phoneNumber') {
      processedValue = formatPhoneNumber(value);
    } else if (name === 'driverLicenceNumber') {
      processedValue = formatDriverLicence(value);
    }

    setFormData({ ...formData, [name]: processedValue });

    // Validate email format instantly in registration mode
    if (name === 'email' && !isLoginMode && !isForgotPasswordMode) {
      if (processedValue && !processedValue.toLowerCase().endsWith('@gmail.com')) {
        setFieldErrors(prev => ({ ...prev, email: 'Email must end with @gmail.com' }));
      } else {
        setFieldErrors(prev => ({ ...prev, email: '' }));
      }
    }

    // Validate driver licence format instantly in registration mode
    if (name === 'driverLicenceNumber' && !isLoginMode && !isForgotPasswordMode) {
      const licenceRegex = /^[A-Z0-9]{3}-[A-Z0-9]{3}-[A-Z0-9]{3}$/;
      if (processedValue && !licenceRegex.test(processedValue)) {
        setFieldErrors(prev => ({ ...prev, driverLicenceNumber: 'Licence format must be XXX-XXX-XXX' }));
      } else {
        setFieldErrors(prev => ({ ...prev, driverLicenceNumber: '' }));
      }
    }
  };

  const handleToggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setIsForgotPasswordMode(false);
    setMessage({ text: '', type: '' });
    setFieldErrors({ email: '', driverLicenceNumber: '' });
  };

  const handleBackToLogin = () => {
    setIsForgotPasswordMode(false);
    setIsLoginMode(true);
    setMessage({ text: '', type: '' });
    setFieldErrors({ email: '', driverLicenceNumber: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    // Perform checks before proceeding with Registration
    if (!isLoginMode && !isForgotPasswordMode) {
      let hasError = false;
      const errors = { email: '', driverLicenceNumber: '' };

      if (!formData.email.toLowerCase().endsWith('@gmail.com')) {
        errors.email = 'Email must end with @gmail.com';
        hasError = true;
      }

      const licenceRegex = /^[A-Z0-9]{3}-[A-Z0-9]{3}-[A-Z0-9]{3}$/;
      if (!licenceRegex.test(formData.driverLicenceNumber)) {
        errors.driverLicenceNumber = 'Licence format must be XXX-XXX-XXX';
        hasError = true;
      }

      setFieldErrors(errors);
      if (hasError) return;
    }

    setLoading(true);

    try {
      if (isForgotPasswordMode) {
        const response = await fetch('http://localhost:65034/api/customers/reset-password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email.trim(),
            driverLicenceNumber: formData.driverLicenceNumber.trim(),
            newPassword: formData.newPassword
          })
        });

        const responseText = await response.text();
        let data;
        try {
          data = responseText ? JSON.parse(responseText) : {};
        } catch {
          data = { message: responseText };
        }

        if (!response.ok) {
          throw new Error(data.message || 'Details do not match database records.');
        }

        setMessage({ text: 'Password successfully reset in database! Please login.', type: 'success' });
        setTimeout(() => {
          setIsForgotPasswordMode(false);
          setIsLoginMode(true);
          setMessage({ text: '', type: '' });
        }, 2000);

      } else if (isLoginMode) {
        await authService.login(formData.email.trim(), formData.password);
        onLoginSuccess();
      } else {
        await authService.register(formData);
        setMessage({ text: 'Account created successfully! Please sign in.', type: 'success' });
        setIsLoginMode(true);
      }
    } catch (err) {
      setMessage({ text: err.message || 'Authentication error.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-portal-wrapper">   
      <div className="login-view-shell">

        {/* LEFT PANEL - FORM */}
        <div className="login-form-panel">
          
          {/* BRANDING HEADER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px', marginTop: '40px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'rgba(255, 90, 0, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(255, 90, 0, 0.3)' }}>
              <Car size={24} color="#ff5a00" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontFamily: '"Arial Black", sans-serif', fontSize: '24px', fontWeight: '900', letterSpacing: '-1px', color: '#ffffff' }}>CARVIA</span>
                <span style={{ backgroundColor: '#FF5A00', width: '2px', height: '18px' }}></span>
                <span style={{ color: '#a0a0aa', fontSize: '10px', fontWeight: 'bold', letterSpacing: '2px' }}>PORTAL</span>
              </div>
              <div style={{ fontSize: '11px', color: '#71717a', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Luxury Vehicle Rental
              </div>
            </div>
          </div>

          <h2 style={{ fontFamily: '"Arial Black", sans-serif', fontSize: '30px', fontWeight: '900', margin: '0 0 6px 0', letterSpacing: '-1px', color: '#ffffff', textTransform: 'uppercase' }}>
            {isForgotPasswordMode ? 'Reset Password' : (isLoginMode ? 'Welcome to CARVIA' : 'Create Account')}
          </h2>
          <p style={{ color: '#71717a', fontSize: '13px', margin: '0 0 24px 0', fontWeight: '600' }}>
            {isForgotPasswordMode 
              ? 'Verify your email and driver licence to securely update your password.' 
              : (isLoginMode ? 'Sign in to manage luxury fleet rows and booking parameters.' : 'Register your details to access the exclusive luxury fleet.')}
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', paddingBottom: '0px' }}>
            
            {/* EMAIL ADDRESS (LOGIN & RESET MODES) */}
            {(isLoginMode || isForgotPasswordMode) && (
              <div>
                <label style={labelStyle}>Email Address</label>
                <div style={{...inputWrapperStyle, borderColor: (fieldErrors.email && (isLoginMode || isForgotPasswordMode)) ? '#ff4d4d' : '#222227'}}>
                  <Mail size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                  <input 
                    type="email" 
                    name="email" 
                    value={formData.email} 
                    onChange={handleChange} 
                    placeholder="name@example.com"
                    required 
                    style={inputWithIconStyle} 
                  />
                </div>
              </div>
            )}

            {/* RESET PASSWORD MODE */}
            {isForgotPasswordMode && (
              <>
                <div>
                  <label style={labelStyle}>Driver Licence Number</label>
                  <div style={inputWrapperStyle}>
                    <FileText size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                    <input 
                      type="text" 
                      name="driverLicenceNumber" 
                      value={formData.driverLicenceNumber} 
                      onChange={handleChange} 
                      placeholder="Enter driver licence to verify" 
                      required 
                      style={inputWithIconStyle} 
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>New Password</label>
                  <div style={inputWrapperStyle}>
                    <KeyRound size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="newPassword" 
                      value={formData.newPassword} 
                      onChange={handleChange} 
                      placeholder="Enter new password" 
                      required 
                      style={inputWithIconStyle} 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', paddingRight: '14px', display: 'flex', alignItems: 'center' }}
                    >
                      {showPassword ? <EyeOff size={16} color="#71717a" /> : <Eye size={16} color="#71717a" />}
                    </button>
                  </div>

                  {formData.newPassword && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>
                        <span style={{ color: '#71717a' }}>Password Strength</span>
                        <span style={{ color: strength.color }}>{strength.label}</span>
                      </div>
                      <div style={{ width: '100%', height: '4px', background: '#1c1c20', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ width: `${strength.score}%`, height: '100%', background: strength.color, transition: 'all 0.3s ease' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* CREATE ACCOUNT (REGISTER) MODE */}
            {!isLoginMode && !isForgotPasswordMode && (
              <>
                <div>
                  <label style={labelStyle}>Email Address</label>
                  <div style={{ ...inputWrapperStyle, borderColor: fieldErrors.email ? '#ff4d4d' : '#222227' }}>
                    <Mail size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                    <input 
                      type="email" 
                      name="email" 
                      value={formData.email} 
                      onChange={handleChange} 
                      placeholder="name@gmail.com"
                      required 
                      style={inputWithIconStyle} 
                    />
                  </div>
                  {fieldErrors.email && (
                    <div style={fieldAlertStyle}>
                      ⚠️ {fieldErrors.email}
                    </div>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={labelStyle}>First Name</label>
                    <div style={inputWrapperStyle}>
                      <User size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                      <input 
                        type="text" 
                        name="firstName" 
                        value={formData.firstName} 
                        onChange={handleChange} 
                        placeholder="e.g. Anouar"
                        required 
                        style={inputWithIconStyle} 
                      />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Last Name</label>
                    <div style={inputWrapperStyle}>
                      <User size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                      <input 
                        type="text" 
                        name="lastName" 
                        value={formData.lastName} 
                        onChange={handleChange} 
                        placeholder="e.g. Derja"
                        required 
                        style={inputWithIconStyle} 
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={labelStyle}>Phone Number</label>
                    <div style={inputWrapperStyle}>
                      <Phone size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                      <input 
                        type="text" 
                        name="phoneNumber" 
                        value={formData.phoneNumber} 
                        onChange={handleChange} 
                        placeholder="123-456-7890" 
                        maxLength="12"
                        required 
                        style={inputWithIconStyle} 
                      />
                    </div>
                  </div>
                  <div>
                    <label style={labelStyle}>Driver Licence</label>
                    <div style={{ ...inputWrapperStyle, borderColor: fieldErrors.driverLicenceNumber ? '#ff4d4d' : '#222227' }}>
                      <FileText size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                      <input 
                        type="text" 
                        name="driverLicenceNumber" 
                        value={formData.driverLicenceNumber} 
                        onChange={handleChange} 
                        placeholder="XXX-XXX-XXX" 
                        maxLength="11"
                        required 
                        style={inputWithIconStyle} 
                      />
                    </div>
                    {fieldErrors.driverLicenceNumber && (
                      <div style={fieldAlertStyle}>
                        ⚠️ {fieldErrors.driverLicenceNumber}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Password</label>
                  <div style={inputWrapperStyle}>
                    <Lock size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                    <input 
                      type={showPassword ? "text" : "password"} 
                      name="password" 
                      value={formData.password} 
                      onChange={handleChange} 
                      placeholder="••••••••" 
                      required 
                      style={inputWithIconStyle} 
                    />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', paddingRight: '14px', display: 'flex', alignItems: 'center' }}
                    >
                      {showPassword ? <EyeOff size={16} color="#71717a" /> : <Eye size={16} color="#71717a" />}
                    </button>
                  </div>

                  {formData.password && (
                    <div style={{ marginTop: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>
                        <span style={{ color: '#71717a' }}>Password Strength</span>
                        <span style={{ color: strength.color }}>{strength.label}</span>
                      </div>
                      <div style={{ width: '100%', height: '4px', background: '#1c1c20', borderRadius: '2px', overflow: 'hidden' }}>
                        <div style={{ width: `${strength.score}%`, height: '100%', background: strength.color, transition: 'all 0.3s ease' }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* LOGIN PASSWORD FIELD */}
            {isLoginMode && !isForgotPasswordMode && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ ...labelStyle, marginBottom: 0 }}>Password</label>
                  <button 
                    type="button" 
                    onClick={() => {
                      setIsForgotPasswordMode(true);
                      setIsLoginMode(false);
                    }} 
                    style={{ background: 'none', border: 'none', color: '#FF5A00', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}
                  >
                    Forgot Password?
                  </button>
                </div>
                
                <div style={inputWrapperStyle}>
                  <Lock size={16} color="#71717a" style={{ marginLeft: '14px', flexShrink: 0 }} />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    name="password" 
                    value={formData.password} 
                    onChange={handleChange} 
                    placeholder="••••••••" 
                    required 
                    style={inputWithIconStyle} 
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', paddingRight: '14px', display: 'flex', alignItems: 'center' }}
                  >
                    {showPassword ? <EyeOff size={16} color="#71717a" /> : <Eye size={16} color="#71717a" />}
                  </button>
                </div>
              </div>
            )}

            {/* GLOBAL ALERTS */}
            {message.text && (
              <div style={{ 
                color: message.type === 'error' ? '#ff4d4d' : '#22c55e', 
                fontSize: '13px', 
                fontWeight: 'bold', 
                borderLeft: `2px solid ${message.type === 'error' ? '#FF5A00' : '#22c55e'}`, 
                backgroundColor: message.type === 'error' ? 'rgba(255, 90, 0, 0.05)' : 'rgba(34, 197, 94, 0.05)',
                padding: '12px'
              }}>
                {message.type === 'error' ? '⚠️ ' : '✔ '} {message.text}
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button type="submit" disabled={loading} className="auth-submit-btn" style={{ 
              backgroundColor: '#FF5A00', 
              color: '#ffffff', 
              border: 'none', 
              padding: '16px', 
              fontFamily: '"Arial Black", sans-serif', 
              fontWeight: '900', 
              fontSize: '14px', 
              cursor: loading ? 'not-allowed' : 'pointer', 
              textTransform: 'uppercase', 
              borderRadius: '8px',
              marginTop: '8px',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
              boxShadow: '0 4px 14px rgba(255, 90, 0, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              textAlign: 'center',
              gap: '8px'
            }}>
              {loading ? 'PROCESSING...' : (isForgotPasswordMode ? 'Reset Password' : (isLoginMode ? 'Login' : 'Create Account'))}
              {!loading && <ArrowRight size={16} />}
            </button>

            {/* TOGGLE MODE */}
            <div style={{ textAlign: 'center', marginTop: '12px' }}>
              {isForgotPasswordMode ? (
                <button type="button" onClick={handleBackToLogin} style={{ 
                  background: 'none', border: 'none', color: '#ffffff', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', padding: 0, textDecoration: 'underline'
                }}>
                  Back to Login
                </button>
              ) : (
                <>
                  <span style={{ color: '#71717a', fontSize: '13px', fontWeight: '600' }}>
                    {isLoginMode ? "Don't have an account? " : "Already have an account? "}
                  </span>
                  <button type="button" onClick={handleToggleMode} style={{ 
                    background: 'none', border: 'none', color: '#ffffff', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer', padding: 0, textDecoration: 'underline'
                  }}>
                    {isLoginMode ? 'Create Account' : 'Login'}
                  </button>
                </>
              )}
            </div>

          </form>
        </div>

        {/* RIGHT PANEL IMAGE */}
        <div 
          className="auth-image-panel" 
          style={{ 
            flex: '1', 
            backgroundImage: 'linear-gradient(to right, #000000, rgba(0,0,0,0.2)), url("https://images.unsplash.com/photo-1489657780376-e0d8630c4bd3?auto=format&fit=crop&w=1200&q=80")', 
            backgroundSize: 'cover', 
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundColor: '#050505'
          }} 
        />

        <style>{`
          .auth-submit-btn {
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            text-align: center !important;
          }

          .auth-submit-btn:hover:not(:disabled) {
            background-color: #ff7022 !important;
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(255, 90, 0, 0.45) !important;
          }

          input:-webkit-autofill,
          input:-webkit-autofill:hover, 
          input:-webkit-autofill:focus, 
          input:-webkit-autofill:active {
            -webkit-box-shadow: 0 0 0 30px #121215 inset !important;
            -webkit-text-fill-color: #ffffff !important;
            transition: background-color 5000s ease-in-out 0s;
          }
        `}</style>
      </div>
    </div>
  );
}

const labelStyle = { 
  display: 'block', 
  fontSize: '11px', 
  fontWeight: '800', 
  textTransform: 'uppercase', 
  marginBottom: '6px', 
  color: '#a0a0aa',
  letterSpacing: '0.5px'
};

const inputWrapperStyle = {
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#121215',
  border: '1px solid #222227',
  borderRadius: '8px',
  overflow: 'hidden',
  transition: 'border-color 0.2s'
};

const inputWithIconStyle = { 
  width: '100%', 
  padding: '14px 12px', 
  backgroundColor: 'transparent', 
  border: 'none', 
  color: '#ffffff', 
  fontSize: '14px', 
  boxSizing: 'border-box',
  outline: 'none'
};

const fieldAlertStyle = {
  color: '#ff4d4d',
  fontSize: '11px',
  fontWeight: 'bold',
  marginTop: '4px',
  paddingLeft: '2px'
};