import { useEffect, useState } from 'react';

export function SuperWinJackpot() {
  const [amount, setAmount] = useState(21702917.73);

  useEffect(() => {
    const interval = setInterval(() => {
      setAmount((prev) => prev + (Math.random() * 0.45 + 0.12));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const formatted = amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <div style={{ padding: '8px 10px 0px', width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
      <div
        className="rounded-xl overflow-hidden flex items-start justify-center super-win-jackpot-card"
        style={{
          height: '110px',
          padding: '0px 6px',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
          backgroundColor: 'rgb(5, 15, 14)',
          backgroundImage:
            'radial-gradient(ellipse at top, #0d3830 0%, #061c18 60%, #030d0a 100%)',
          backgroundSize: '100% auto',
          backgroundPosition: 'center top',
          backgroundRepeat: 'no-repeat',
          boxShadow: 'rgba(0, 0, 0, 0.55) 0px 4px 16px',
          border: '1px solid rgba(248, 193, 21, 0.2)',
          borderRadius: '12px',
          position: 'relative',
        }}
      >
        {/* Jackpot Header */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span style={{ fontSize: '13px' }}>🎰</span>
          <span
            style={{
              fontFamily: '"Trajan Pro", Cinzel, "Palatino Linotype", Georgia, serif',
              fontSize: '13px',
              fontWeight: 900,
              letterSpacing: '2px',
              color: '#f8c115',
              textShadow: '0 0 10px rgba(248, 193, 21, 0.7)',
            }}
          >
            SUPER JACKPOT
          </span>
          <span style={{ fontSize: '13px' }}>💎</span>
        </div>

        <div style={{ marginTop: '48px', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
          <div
            style={{
              gap: '2px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              maxWidth: '100%',
              flexWrap: 'nowrap',
            }}
          >
            {formatted.split('').map((char, idx) => {
              if (char === ',' || char === '.') {
                return (
                  <span
                    key={idx}
                    className="font-black"
                    style={{
                      color: 'rgb(248, 193, 21)',
                      fontSize: 'clamp(14px, 3.5vw, 18px)',
                      lineHeight: 1,
                      fontWeight: 900,
                      padding: '0 1px',
                      flexShrink: 0,
                    }}
                  >
                    {char}
                  </span>
                );
              }

              return (
                <span
                  key={idx}
                  className="tabular-nums"
                  style={{
                    width: 'clamp(17px, 5.2vw, 24px)',
                    height: 'clamp(26px, 7vw, 32px)',
                    borderRadius: '4px',
                    background:
                      'linear-gradient(rgb(26, 26, 26) 0%, rgb(0, 0, 0) 55%, rgb(30, 30, 30) 100%)',
                    border: '1px solid rgb(248, 193, 21)',
                    color: 'rgb(255, 215, 0)',
                    fontSize: 'clamp(13px, 4vw, 17px)',
                    fontWeight: 900,
                    textShadow: 'rgba(255, 215, 0, 0.6) 0px 0px 6px',
                    boxShadow:
                      'rgba(0, 0, 0, 0.6) 0px 2px 5px, rgba(255, 215, 0, 0.25) 0px 1px 0px inset',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

