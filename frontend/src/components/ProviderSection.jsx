import React from 'react';

/**
 * Provider Horizontal Carousel Section
 * Matches commercial mobile casino app design (Nagad88, Babu88, Krikya)
 */
export function ProviderSection({ providerName, providerData, onOpenGame, onViewAll }) {
  if (!providerData || !providerData.games || providerData.games.length === 0) return null;

  return (
    <div
      style={{
        padding: '0 10px',
        marginTop: '14px',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {providerData.logo && (
            <img
              alt={providerName}
              src={providerData.logo}
              style={{
                height: '20px',
                maxHeight: '20px',
                width: 'auto',
                maxWidth: '90px',
                objectFit: 'contain',
                display: 'block',
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <h2
            style={{
              fontSize: '13px',
              fontWeight: 800,
              color: '#ffffff',
              margin: 0,
              letterSpacing: '0.3px',
            }}
          >
            {providerName}
          </h2>
        </div>
        <button
          type="button"
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '10px',
            fontWeight: 700,
            color: 'rgb(248, 193, 21)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            cursor: 'pointer',
            padding: '2px 4px',
          }}
          onClick={() => onViewAll && onViewAll(providerName)}
        >
          সব দেখুন →
        </button>
      </div>

      <div
        className="no-scrollbar"
        style={{
          display: 'flex',
          gap: '10px',
          overflowX: 'auto',
          width: '100%',
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          paddingBottom: '6px',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {providerData.games.map((game, idx) => (
          <div
            key={idx}
            className="provider-hcard"
            style={{
              flexShrink: 0,
              width: '105px',
              borderRadius: '10px',
              overflow: 'hidden',
              background: '#0A2733',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.35)',
              cursor: 'pointer',
            }}
            onClick={() => onOpenGame && onOpenGame({ ...game, provider: providerName })}
          >
            <div
              style={{
                width: '105px',
                height: '130px',
                position: 'relative',
                overflow: 'hidden',
                background: 'rgb(8, 34, 48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                alt={game.name}
                className="hcard-img"
                src={game.img}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  transition: 'transform 0.3s ease',
                }}
                onError={(e) => {
                  e.currentTarget.style.opacity = '0.5';
                }}
              />
              <div
                className="hcard-play-overlay"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(0, 0, 0, 0.45)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0,
                  transition: 'opacity 0.2s ease',
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: '#f8c115',
                    boxShadow: '0 0 10px rgba(248, 193, 21, 0.6)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="black"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ marginLeft: '2px', color: '#000000' }}
                  >
                    <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
                  </svg>
                </div>
              </div>
            </div>
            <div
              style={{
                padding: '6px 4px',
                background: '#06212B',
                minHeight: '26px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  fontSize: '9.5px',
                  fontWeight: 700,
                  color: '#ffffff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  textAlign: 'center',
                  width: '100%',
                }}
              >
                {game.name}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
