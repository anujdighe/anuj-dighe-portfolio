import React from 'react';

/**
 * Reusable portrait frame: pass `src` to render your real photo,
 * or omit `src` to show the architectural monogram placeholder.
 */
export default function PortraitFrame({
  src,
  alt = 'Anuj D. Dighe portrait',
  initials = 'AD',
  name = 'Anuj D. Dighe',
  location = 'Mumbai, IN',
  code = 'AD · 001',
}) {
  return (
    <div className="about-portrait-card" aria-label={src ? alt : 'Portrait placeholder'}>
      <div className="portrait-top-meta">
        <span>{code}</span>
        <span>4:5</span>
      </div>
      {src ? (
        <img
          src={src}
          alt={alt}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }}
        />
      ) : (
        <div className="portrait-center">
          <div className="portrait-monogram">{initials}</div>
          <div className="portrait-hint">
            Portrait slot ready
            <br />
            Drop your photo here anytime
          </div>
        </div>
      )}
      <div className="portrait-bottom-meta">
        <span>{name}</span>
        <span>{location}</span>
      </div>
    </div>
  );
}
