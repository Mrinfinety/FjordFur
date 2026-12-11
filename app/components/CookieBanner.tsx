'use client';
import { useState, useEffect } from 'react';

export default function CookieBanner() {
  const [synlig, setSynlig] = useState(false);

  useEffect(() => {
    const godtatt = localStorage.getItem('cookies-godtatt');
    if (godtatt) return;
    setSynlig(true);
    // Butikken bruker bare nødvendig lagring, så dette er en opplysning og ikke et samtykke.
    // Den skal derfor ikke bli liggende over kjøpsknappene.
    const t = setTimeout(() => {
      localStorage.setItem('cookies-godtatt', 'ja');
      setSynlig(false);
    }, 12000);
    return () => clearTimeout(t);
  }, []);

  function godta() {
    localStorage.setItem('cookies-godtatt', 'ja');
    setSynlig(false);
  }

  if (!synlig) return null;

  return (
    <div style={{
      position: 'fixed', bottom: '12px', left: '50%',
      transform: 'translateX(-50%)',
      background: '#1a1a18', color: '#fafaf8',
      padding: '10px 12px 10px 16px', borderRadius: '8px',
      display: 'flex', alignItems: 'center', gap: '14px',
      fontFamily: "'DM Sans', sans-serif",
      fontSize: '12px', zIndex: 9999,
      maxWidth: '520px', width: 'calc(100% - 24px)',
      boxShadow: '0 4px 24px rgba(0,0,0,0.15)'
    }}>
      <p style={{ color: '#ccc', lineHeight: 1.45, flex: 1 }}>
        Vi bruker bare nødvendige informasjonskapsler. Les mer i{' '}
        <a href="/personvern" style={{ color: '#6fd3b0' }}>personvernerklæringen</a>.
      </p>
      <button onClick={godta} style={{
        background: '#1D9E75', color: '#fafaf8',
        border: 'none', borderRadius: '8px',
        padding: '8px 16px', fontSize: '12px',
        fontWeight: 500, cursor: 'pointer',
        fontFamily: "'DM Sans', sans-serif",
        whiteSpace: 'nowrap'
      }}>
        OK
      </button>
    </div>
  );
}