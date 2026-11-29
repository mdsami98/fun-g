import { GamePosterArt } from './GamePosterArt';
import '../styles/games.css';

/**
 * Authentic 3D Casino Game Box (Card)
 * Matches real mobile casino apps (Nagad88, Babu88, Krikya)
 */
export function GameCard({ game, onOpen }) {
  const isHot = game.badge && game.badge.toLowerCase() === 'hot';
  const isNew = game.badge && game.badge.toLowerCase() === 'new';

  return (
    <button
      type="button"
      className="casino-game-box"
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        overflow: 'hidden',
        borderRadius: '10px',
        background: 'rgb(10, 39, 51)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: 'rgba(0, 0, 0, 0.4) 0px 2px 8px',
        cursor: 'pointer',
        textAlign: 'left',
        padding: 0,
        margin: 0,
        outline: 'none',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
      onClick={() => onOpen(game)}
      aria-label={`Play ${game.name}`}
    >
      <div
        className="casino-box-media"
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '1 / 1.02',
          background: 'rgb(8, 34, 48)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '10px 10px 0 0',
        }}
      >
        {/* Strictly pinned TOP-LEFT badge */}
        {game.badge && (
          <span
            className={`casino-box-badge ${game.badge.toLowerCase()}`}
            style={{
              position: 'absolute',
              top: '6px',
              left: '6px',
              right: 'auto',
              bottom: 'auto',
              zIndex: 10,
              background: isNew
                ? 'linear-gradient(135deg, #10b981 0%, #047857 100%)'
                : 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
              color: '#ffffff',
              fontSize: '8.5px',
              fontWeight: 900,
              padding: '2px 5px',
              borderRadius: '4px',
              lineHeight: 1,
              letterSpacing: '0.4px',
              boxShadow: 'rgba(0, 0, 0, 0.6) 0px 1px 4px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              textTransform: 'uppercase',
              pointerEvents: 'none',
            }}
          >
            {game.badge.toUpperCase()}
          </span>
        )}

        <div
          style={{
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {game.img ? (
            <img
              alt={game.name}
              decoding="async"
              loading="lazy"
              src={game.img}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
                maxWidth: '100%',
                maxHeight: '100%',
              }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.nextElementSibling;
                if (fallback) fallback.style.display = 'block';
              }}
            />
          ) : null}
          <div style={{ display: game.img ? 'none' : 'block', width: '100%', height: '100%' }}>
            <GamePosterArt game={game} />
          </div>
        </div>
      </div>

      <div
        style={{
          width: '100%',
          padding: '4px 6px 6px',
          minHeight: '30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgb(10, 39, 51)',
        }}
      >
        <div
          className="casino-box-name"
          style={{
            fontSize: '11px',
            fontWeight: 700,
            color: 'rgb(255, 255, 255)',
            lineHeight: '14px',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            width: '100%',
          }}
        >
          {game.name}
        </div>
      </div>
    </button>
  );
}

