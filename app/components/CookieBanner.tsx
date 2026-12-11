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
      background: '#142322', color: '#f3f1e8',
      padding: '10px 12px 10px 16px', borderRadius: '4px',
      display: 'flex', alignItems: 'center', gap: '14px',
      fontFamily: "'Figtree', system-ui, sans-serif",
      fontSize: '14px', zIndex: 9999,
      maxWidth: '520px', width: 'calc(100% - 24px)',
      boxShadow: '0 0 0 1px rgba(243,241,232,0.18), 0 8px 24px rgba(5,20,20,0.35)'
    }}>
      <p style={{ color: '#d6dcd3', lineHeight: 1.45, flex: 1 }}>
        Vi bruker bare nødvendige informasjonskapsler. Les mer i{' '}
        <a href="/personvern" style={{ color: '#e2c486', textDecoration: 'underline', textUnderlineOffset: '3px' }}>personvernerklæringen</a>.
      </p>
      <button onClick={godta} style={{
        background: '#c9a45c', color: '#2b230f',
        border: 'none', borderRadius: '4px',
        padding: '9px 18px', fontSize: '14px',
        fontWeight: 600, cursor: 'pointer',
        fontFamily: "'Figtree', system-ui, sans-serif",
        whiteSpace: 'nowrap'
      }}>
        OK
      </button>
    </div>
  );
}