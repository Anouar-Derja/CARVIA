import React from 'react';

export default function PrestigeFooter() {
  const fleetLinks = [
    'All Vehicles',
    'Luxury Cars',
    'Sedans',
    'SUVs'
  ];

  const companyLinks = [
    'About Us',
    'How It Works',
    'Rental Terms',
    'Contact Us'
  ];

  return (
    <footer
      className="prestige-footer-shell"
      style={{
        backgroundColor: '#050507',
        borderTop: '1px solid rgba(255,255,255,0.04)',
        padding: '100px 0 40px 0',
        color: '#ffffff',
        fontFamily: '"Plus Jakarta Sans", sans-serif'
      }}
    >
      <style>{`
        .prestige-footer-grid {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 40px;
          display: grid;
          grid-template-columns: 1.2fr 0.8fr 0.8fr 1.2fr;
          gap: 50px;
          box-sizing: border-box;
        }

        .prestige-footer-link {
          cursor: pointer;
          transition: color 0.2s ease, transform 0.2s ease;
        }

        .prestige-footer-link:hover {
          color: #ffffff !important;
          transform: translateX(3px);
        }

        .prestige-newsletter {
          display: flex;
          width: 100%;
          max-width: 300px;
        }

        .prestige-newsletter input {
          flex: 1;
          min-width: 0;
          background-color: #000;
          border: 1px solid rgba(255,255,255,0.06);
          border-right: none;
          border-radius: 6px 0 0 6px;
          padding: 12px 14px;
          color: #fff;
          font-size: 12.5px;
          outline: none;
          font-family: inherit;
          box-sizing: border-box;
        }

        .prestige-newsletter input::placeholder {
          color: #555558;
        }

        .prestige-newsletter input:focus {
          border-color: rgba(255,90,0,0.45);
        }

        .prestige-newsletter button {
          background-color: #ff5a00;
          border: none;
          color: #fff;
          border-radius: 0 6px 6px 0;
          padding: 0 18px;
          font-weight: 800;
          cursor: pointer;
          font-size: 12px;
          font-family: inherit;
          transition: background-color 0.2s ease;
        }

        .prestige-newsletter button:hover {
          background-color: #ff6a1a;
        }

        .prestige-footer-social {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #88888b;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .prestige-footer-social:hover {
          background-color: #ff5a00;
          color: #ffffff;
          border-color: #ff5a00;
          box-shadow: 0 0 16px rgba(255,90,0,0.25);
        }

        .prestige-footer-bottom {
          max-width: 1200px;
          margin: 50px auto 0 auto;
          padding: 30px 40px 0 40px;
          border-top: 1px solid rgba(255,255,255,0.03);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
          box-sizing: border-box;
        }

        @media (max-width: 900px) {
          .prestige-footer-shell {
            padding-top: 70px !important;
          }

          .prestige-footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 45px 35px;
          }
        }

        @media (max-width: 600px) {
          .prestige-footer-shell {
            padding-top: 60px !important;
          }

          .prestige-footer-grid {
            grid-template-columns: 1fr;
            padding: 0 24px;
            gap: 40px;
          }

          .prestige-footer-bottom {
            padding: 25px 24px 0;
            margin-top: 40px;
            flex-direction: column;
            align-items: flex-start;
          }

          .prestige-newsletter {
            max-width: 100%;
          }
        }

        @media (max-width: 400px) {
          .prestige-newsletter {
            flex-direction: column;
            gap: 8px;
          }

          .prestige-newsletter input {
            border-right: 1px solid rgba(255,255,255,0.06);
            border-radius: 6px;
          }

          .prestige-newsletter button {
            height: 42px;
            border-radius: 6px;
          }
        }
      `}</style>

      {/* MAIN FOOTER GRID */}
      <div className="prestige-footer-grid">

        {/* BRAND */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 22,
              letterSpacing: -1,
              fontWeight: 900,
              marginBottom: 20
            }}
          >
            <span>CARVIA</span>

            <span
              style={{
                color: '#ff5a00',
                fontSize: '10px',
                fontWeight: '900',
                letterSpacing: '1px'
              }}
            >
              DRIVE™
            </span>
          </div>

          <p
            style={{
              fontSize: '13px',
              color: '#88888b',
              lineHeight: '1.7',
              fontWeight: '500',
              maxWidth: '320px',
              margin: 0
            }}
          >
            Discover premium vehicles and enjoy a simple,
            seamless car rental experience designed around you.
          </p>
        </div>

        {/* FLEET */}
        <div>
          <h4
            style={{
              fontSize: '14px',
              fontWeight: '800',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              color: '#ff5a00',
              margin: '0 0 20px 0'
            }}
          >
            Our Fleet
          </h4>

          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              fontSize: '13.5px',
              fontWeight: '600',
              color: '#88888b'
            }}
          >
            {fleetLinks.map((link, i) => (
              <li
                key={i}
                className="prestige-footer-link"
              >
                {link}
              </li>
            ))}
          </ul>
        </div>

        {/* COMPANY */}
        <div>
          <h4
            style={{
              fontSize: '14px',
              fontWeight: '800',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              color: '#ff5a00',
              margin: '0 0 20px 0'
            }}
          >
            Company
          </h4>

          <ul
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              fontSize: '13.5px',
              fontWeight: '600',
              color: '#88888b'
            }}
          >
            {companyLinks.map((link, i) => (
              <li
                key={i}
                className="prestige-footer-link"
              >
                {link}
              </li>
            ))}
          </ul>
        </div>

        {/* NEWSLETTER */}
        <div>
          <h4
            style={{
              fontSize: '14px',
              fontWeight: '800',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              color: '#ff5a00',
              margin: '0 0 20px 0'
            }}
          >
            Stay Updated
          </h4>

          <p
            style={{
              fontSize: '13px',
              color: '#88888b',
              margin: '0 0 20px 0',
              fontWeight: '500',
              lineHeight: '1.6'
            }}
          >
            Get updates, special offers, and new vehicle arrivals.
          </p>

          <div className="prestige-newsletter">
            <input
              type="email"
              placeholder="Enter your email"
              aria-label="Email address"
            />

            <button type="button">
              JOIN
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="prestige-footer-bottom">

        {/* COPYRIGHT */}
        <span
          style={{
            fontSize: '12px',
            color: '#555558',
            fontWeight: '600',
            lineHeight: '1.5'
          }}
        >
          © 2026 CARVIA DRIVE™. All rights reserved.
        </span>

        {/* SOCIAL ICONS */}
        <div
          style={{
            display: 'flex',
            gap: '12px'
          }}
        >

          {/* X */}
          <div
            className="prestige-footer-social"
            aria-label="X"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M18 3L21 3L14.5 10.4L22 21H16.1L11.5 14.4L5.7 21H2.7L9.7 13L2.5 3H8.5L12.6 8.8L18 3Z" />
            </svg>
          </div>

          {/* INSTAGRAM */}
          <div
            className="prestige-footer-social"
            aria-label="Instagram"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <rect
                x="2"
                y="2"
                width="20"
                height="20"
                rx="5"
                ry="5"
              />

              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />

              <line
                x1="17.5"
                y1="6.5"
                x2="17.51"
                y2="6.5"
              />
            </svg>
          </div>

          {/* FACEBOOK */}
          <div
            className="prestige-footer-social"
            aria-label="Facebook"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
          </div>

        </div>
      </div>
    </footer>
  );
}