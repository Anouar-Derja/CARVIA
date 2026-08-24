import React, { useEffect, useState } from 'react';
export default function PrestigeHero({ onViewFleetClick, setActiveTab ,isAuthenticated}) {
 const [isMobile, setIsMobile] = useState(false);
const [isSmallMobile, setIsSmallMobile] = useState(false);

useEffect(() => {
  const handleResize = () => {
    setIsMobile(window.innerWidth <= 850);
    setIsSmallMobile(window.innerWidth <= 390);
  };

  handleResize();

  window.addEventListener('resize', handleResize);

  return () => window.removeEventListener('resize', handleResize);
}, []);
const handleReserve = () => {
  if (!isAuthenticated) {
    setActiveTab('login'); // <--- Sets activeTab to 'login'
    return;
  }
  setActiveTab('vehicles');
};
  return (
    <section style={{
    position: "relative",
    height: isMobile
      ? "calc(100svh - 60px)"
      : "calc(100vh - 80px)",
    width: "100vw",
    maxWidth: "100vw",
    marginLeft: 0,
    overflow: "hidden",
    backgroundColor: "#000000",

    backgroundImage: `
      linear-gradient(
        90deg,
        rgba(0, 0, 0, 0.78) 18%,
        rgba(0, 0, 0, 0.28) 48%,
        rgba(0, 0, 0, 0.72) 100%
      ),
      url("https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=2200&auto=format&fit=crop&q=90")
    `,

    backgroundSize: "cover",

    backgroundPosition: isMobile
      ? "center 25%"
      : "center 75%",

    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",

    animation: isMobile
      ? "none"
      : "heroZoom 18s ease-in-out infinite alternate"
  }}
>
      {isMobile && (
    <div
      style={{
        position: "absolute",
        top: 27,
        left: 0,
        width: "100%",
        height: 15,
        background:
        "linear-gradient(to bottom, transparent, rgba(0,0,0,0.95) 45%, transparent)",
        zIndex: 3,
        pointerEvents: "none",
      }}
    />
  )}
      
      {/* MULTI-LAYERED AMBIENT LIGHT ENGINES */}
      <div style={{
        position: "absolute",
        width: 700,
        height: 700,
        right: -220,
        bottom: -200,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(255,90,0,.45) 0%, rgba(255,90,0,.18) 40%, transparent 70%)",
        filter: "blur(140px)",
        zIndex: 1,
        pointerEvents: "none"
      }} />

      <div style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle at center, transparent 40%, rgba(0,0,0,.45) 100%)",
        pointerEvents: "none",
        zIndex: 1
      }} />

      {/* HERO MAIN CONTENT MATRIX */}
      <div style={{ 
       width: "100%",
    maxWidth: "1400px",
    margin: "0 auto",

    padding: isMobile
      ? (isSmallMobile
          ? "70px 24px 190px"
          : "75px 28px 190px")
      : "120px 80px 100px",

    boxSizing: "border-box",

    display: "flex",
    justifyContent: "space-between",

    // CENTER HERO CONTENT VERTICALLY ON MOBILE
    alignItems: isMobile ? "center" : "flex-end",

    position: "relative",
    zIndex: 10,
    flex: 1,

    
      }}>
        
        <div style={{ zIndex: 12 }}>
          <div style={{
            
             display: "inline-flex",
            alignItems: "center",
            alignItems: isMobile ? "center" : "flex-start",
            gap: 10,
            padding: "8px 16px",
            background: "linear-gradient(135deg, rgba(255, 90, 0, 0.15) 0%, rgba(255, 90, 0, 0.05) 100%)",
            border: "1px solid rgba(255, 90, 0, 0.35)",
            borderRadius: 999,
            color: "#ff8d4a",
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: "1px",
            textTransform: "uppercase",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            marginBottom: 28,
            boxShadow: "0 8px 32px 0 rgba(255, 90, 0, 0.08), inset 0 1px 1px rgba(255, 255, 255, 0.05)"
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#ff5a00" stroke="#ff5a00" strokeWidth="1">
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.64 5.64l2.83 2.83M15.53 15.53l2.83 2.83M5.64 18.36l2.83-2.83M15.53 8.47l2.83-2.83" />
            </svg>
            <span>Premium Sports Car Rental</span>
          </div>

          <h1 style={{ 
         fontSize: isMobile
      ? (isSmallMobile ? 34 : 38)
      : 44,

    fontWeight: "500",

    letterSpacing: isMobile
      ? "-1.5px"
      : "-2px",

    lineHeight: 0.95,

    margin: 0,

    color: "#ffffff",

    textShadow: "0 8px 30px rgba(0,0,0,.6)",

    textTransform: "uppercase",

    maxWidth: isMobile
      ? "340px"
      : "600px"
          }}>
            Luxury Cars ,<br />
            <span style={{ fontWeight: '300', color:"#ff5a00" ,opacity: 0.95 }}>Unlimited Freedom</span>
          </h1>

          {/* Specifications row */}
         <div style={{
  display: "grid",
  gridTemplateColumns: isMobile
  ? "repeat(2, minmax(0, 1fr))"
  : "repeat(2, max-content)",

gap: isMobile
  ? "14px 20px"
  : "16px 36px",

marginTop: isMobile ? 24 : 30,

fontSize: isMobile ? 13 : 14,
  color: "#d5d5d5",
  fontWeight: 600,
  letterSpacing: '0.5px',
  maxWidth: isMobile ? "340px" : "none",
}}>
  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5">
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
      <line x1="4" y1="22" x2="4" y2="15"></line>
    </svg>
    <span>Premium Fleet</span>
  </div>

  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
    <span>Automatic</span>
  </div>

  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    </svg>
    <span>Fully Insured</span>
  </div>

  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ff5a00" strokeWidth="2.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
    <span>Morocco</span>
  </div>
</div>

          <div  style={{
    display: "flex",
    gap: isMobile ? 12 : 20,
    marginTop: isMobile ? 28 : 45,
    width: isMobile ? "100%" : "auto",
    maxWidth: isMobile ? "340px" : "none"
  }}>
            {/* Navigates to VehiclesSearchSection component */}
            <button 
  onClick={handleReserve}
  style={{
     padding: isMobile
    ? "16px 22px"
    : "18px 42px",

  borderRadius: 999,
  border: "none",
  fontWeight: 700,

  fontSize: isMobile ? 14 : 16,

  cursor: "pointer",
  background: "#ff5a00",
  color: "white",

  boxShadow: "0 20px 40px rgba(255,90,0,.35)",

  flex: isMobile ? 1 : "none"
  }}
>
  Reserve Now
</button>

            {/* Smoothly scrolls down to #fleet-section underneath */}
            <button 
              onClick={onViewFleetClick}
              style={{
                padding: isMobile
    ? "15px 20px"
    : "16px 34px",

  borderRadius: 999,
  background: "transparent",
  color: "white",

  border: "1px solid rgba(255,255,255,.3)",

  cursor: "pointer",
  fontWeight: 600,

  fontSize: isMobile ? 14 : 16,

  flex: isMobile ? 1 : "none"
              }}
            >
              View Fleet
            </button>
          </div>
        </div>
      </div>

      <div style={{
        position: 'absolute',
       bottom: '-1px',
        left: 0,
        width: '100%',
        height: '160px',
        background: 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.8) 50%, #000000 100%)',
        zIndex: 15,
        pointerEvents: 'none'
      }} />

    </section>
  );
}