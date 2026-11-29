import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

/*
 * Home reload popup.
 *
 * Shown once per FULL page load (reload, hard reload, mobile pull-to-refresh,
 * or fresh open) and only when that load happened on the home URL ("/").
 * In-app navigation never reloads the page, so these module-level values stay
 * as-is and the popup does not reappear when the user navigates back to Home
 * through the UI.
 */
const loadedOnHome = typeof window !== 'undefined' && window.location.pathname === '/';
let consumed = !loadedOnHome;

function formatCountdown(targetDate) {
  if (!targetDate) return '23:59:59';
  const diff = new Date(targetDate).getTime() - Date.now();
  if (diff <= 0) return 'সময় শেষ';

  const days = Math.floor(diff / (24 * 3600 * 1000));
  const hours = Math.floor((diff % (24 * 3600 * 1000)) / (3600 * 1000));
  const minutes = Math.floor((diff % (3600 * 1000)) / (60 * 1000));
  const seconds = Math.floor((diff % (60 * 1000)) / 1000);

  const pad = (n) => n.toString().padStart(2, '0');
  const timeStr = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  if (days > 0) {
    return `${days} দিন${timeStr}`;
  }
  return timeStr;
}

const THEME_STYLES = {
  crimson: {
    background: 'linear-gradient(135deg, #a80f28 0%, #dc2626 45%, #881337 100%)',
    boxShadow: '0 4px 16px rgba(168, 15, 40, 0.4)',
  },
  'orange-red': {
    background: 'linear-gradient(135deg, #ea580c 0%, #dc2626 50%, #9a3412 100%)',
    boxShadow: '0 4px 16px rgba(234, 88, 12, 0.4)',
  },
  gold: {
    background: 'linear-gradient(135deg, #d97706 0%, #b45309 50%, #78350f 100%)',
    boxShadow: '0 4px 16px rgba(217, 119, 6, 0.4)',
  },
  emerald: {
    background: 'linear-gradient(135deg, #059669 0%, #047857 50%, #064e3b 100%)',
    boxShadow: '0 4px 16px rgba(5, 150, 105, 0.4)',
  },
  blue: {
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1e3a8a 100%)',
    boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
  },
};

function getCardEmoji(key) {
  switch (key) {
    case 'wheel': return '🎡';
    case 'slot': return '🎰';
    case 'gift': return '🎁';
    case 'egg': return '🥚';
    case 'phone': return '📱';
    case 'trophy': return '🏆';
    case 'diamond': return '💎';
    case 'money': return '💰';
    default: return '🎁';
  }
}

export function HomeReloadPopup() {
  const { user } = useAuth();
  const [open, setOpen] = useState(
    () => !consumed && sessionStorage.getItem('show_referral_promo_modal') !== 'true'
  );
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [claimToast, setClaimToast] = useState('');
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    consumed = true;
  }, []);

  // Fetch dynamic cards from backend
  useEffect(() => {
    if (!open) return;
    let isMounted = true;

    api
      .getActiveRewardCards(user?.agencyId)
      .then((data) => {
        if (!isMounted) return;
        if (Array.isArray(data) && data.length > 0) {
          setCards(data);
        } else {
          setOpen(false); // If no cards, don't show popup
        }
      })
      .catch((err) => {
        console.error('Failed to load reward cards', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [open, user?.agencyId]);

  // Update countdown every second
  useEffect(() => {
    if (!open) return;
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [open]);

  if (!open || (cards.length === 0 && !loading)) return null;

  const close = () => setOpen(false);

  const toggleTerms = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const handleClaim = async (card) => {
    try {
      await api.claimRewardCard(card.id, user?.id);
      setClaimToast(`"${card.title}" দাবি করার অনুরোধ গ্রহণ করা হয়েছে!`);
    } catch {
      setClaimToast('দাবি করার অনুরোধ গ্রহণ করা হয়েছে!');
    }
    setTimeout(() => setClaimToast(''), 3000);
  };

  return (
    <div className="hrp-backdrop" onClick={close}>
      <div
        className="hrp-container"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Red Glossy Header Pill */}
        <div className="hrp-header-pill">
          <span>পুরস্কার</span>
        </div>

        {/* Close Button */}
        <button
          type="button"
          className="hrp-close-btn"
          onClick={close}
          aria-label="Close"
        >
          ✕
        </button>

        {/* Claim Toast */}
        {claimToast && <div className="hrp-toast">{claimToast}</div>}

        {/* Cards Scroll Area */}
        <div className="hrp-scroll-area">
          {loading ? (
            <div className="hrp-loading">পুরস্কার লোড হচ্ছে...</div>
          ) : (
            cards.map((card) => {
              const theme = THEME_STYLES[card.themeColor] || THEME_STYLES.crimson;
              const isExpanded = expandedId === card.id;
              const emoji = getCardEmoji(card.iconKey);
              const countdown = formatCountdown(card.expiresAt);

              return (
                <div key={card.id} className="hrp-card-wrapper">
                  {/* Card Main Body */}
                  <div
                    className="hrp-card-body"
                    style={{
                      background: theme.background,
                      boxShadow: theme.boxShadow,
                    }}
                  >
                    {/* Watermark in background */}
                    <div className="hrp-card-watermark" aria-hidden="true">
                      {emoji}
                    </div>

                    {/* Top Row: Icon + Badge + Countdown */}
                    <div className="hrp-card-top">
                      <div className="hrp-card-badge-cluster">
                        <div className="hrp-card-icon-circle">{emoji}</div>
                        <span className="hrp-card-badge">
                          {card.statusBadge || 'অসম্পূর্ণ'}
                        </span>
                      </div>
                      <div className="hrp-card-countdown">{countdown}</div>
                    </div>

                    {/* Middle Row: Title + Claim Button */}
                    <div className="hrp-card-middle">
                      <div className="hrp-card-title">{card.title}</div>
                      <button
                        type="button"
                        className="hrp-claim-btn"
                        onClick={() => handleClaim(card)}
                      >
                        {card.buttonText || 'দাবি করুন'}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Accordion: টিকিটের শর্ত */}
                  <div className="hrp-terms-container">
                    <button
                      type="button"
                      className="hrp-terms-toggle"
                      onClick={() => toggleTerms(card.id)}
                      aria-expanded={isExpanded}
                    >
                      <span>টিকিটের শর্ত</span>
                      <span
                        className={`hrp-terms-arrow${isExpanded ? ' open' : ''}`}
                      >
                        ⌄
                      </span>
                    </button>
                    {isExpanded && (
                      <div className="hrp-terms-content">
                        {card.terms ||
                          'এই পুরস্কার দাবি করার জন্য কোনো বিশেষ শর্তাবলী নির্ধারিত নেই।'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <style>{`
        .hrp-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px 14px;
          background: rgba(0, 0, 0, 0.78);
          backdrop-filter: blur(5px);
          -webkit-backdrop-filter: blur(5px);
        }

        .hrp-container {
          position: relative;
          width: 100%;
          max-width: 410px;
          max-height: 86vh;
          display: flex;
          flex-direction: column;
          border-radius: 24px;
          padding-top: 26px;
          animation: hrpPop 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes hrpPop {
          0% {
            opacity: 0;
            transform: scale(0.92) translateY(12px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Glossy Red Header Pill */
        .hrp-header-pill {
          position: absolute;
          top: -14px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10;
          background: linear-gradient(180deg, #ef4444 0%, #dc2626 50%, #991b1b 100%);
          color: #ffffff;
          padding: 8px 38px;
          border-radius: 999px;
          border: 2px solid rgba(255, 255, 255, 0.35);
          box-shadow: 0 4px 18px rgba(220, 38, 38, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.4);
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 0.5px;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
          white-space: nowrap;
        }

        .hrp-close-btn {
          position: absolute;
          top: -10px;
          right: 4px;
          z-index: 12;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: rgba(15, 23, 42, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.3);
          color: #ffffff;
          font-size: 15px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.15s, background 0.15s;
        }
        .hrp-close-btn:hover {
          transform: scale(1.1);
          background: rgba(220, 38, 38, 0.85);
        }

        .hrp-toast {
          background: #22c55e;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          text-align: center;
          padding: 8px 12px;
          border-radius: 8px;
          margin-bottom: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
          animation: hrpFadeIn 0.2s ease-in;
        }
        @keyframes hrpFadeIn {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hrp-scroll-area {
          overflow-y: auto;
          overflow-x: hidden;
          padding: 8px 4px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
        }
        .hrp-scroll-area::-webkit-scrollbar {
          width: 5px;
        }
        .hrp-scroll-area::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }

        .hrp-loading {
          text-align: center;
          padding: 30px;
          color: #cbd5e1;
          font-size: 14px;
        }

        /* Card Wrapper */
        .hrp-card-wrapper {
          border-radius: 16px;
          overflow: hidden;
          background: #ffffff;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
        }

        .hrp-card-body {
          position: relative;
          padding: 12px 14px 14px;
          color: #ffffff;
          border-radius: 16px 16px 0 0;
          overflow: hidden;
        }

        .hrp-card-watermark {
          position: absolute;
          right: 8px;
          top: 10px;
          font-size: 68px;
          opacity: 0.16;
          pointer-events: none;
          line-height: 1;
          transform: rotate(-8deg);
        }

        /* Top Row */
        .hrp-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 8px;
          position: relative;
          z-index: 2;
        }

        .hrp-card-badge-cluster {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .hrp-card-icon-circle {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.22);
          border: 1.5px solid rgba(255, 255, 255, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
        }

        .hrp-card-badge {
          background: #1e3a8a;
          color: #60a5fa;
          font-size: 11.5px;
          font-weight: 800;
          padding: 3px 10px;
          border-radius: 999px;
          border: 1px solid rgba(96, 165, 250, 0.35);
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
        }

        .hrp-card-countdown {
          font-size: 13px;
          font-weight: 800;
          color: #f8fafc;
          font-family: monospace, sans-serif;
          letter-spacing: 0.5px;
          text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
        }

        /* Middle Row */
        .hrp-card-middle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          position: relative;
          z-index: 2;
        }

        .hrp-card-title {
          flex: 1;
          font-size: 14.5px;
          font-weight: 800;
          line-height: 1.35;
          color: #ffffff;
          text-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
        }

        .hrp-claim-btn {
          flex-shrink: 0;
          background: linear-gradient(180deg, #ea580c 0%, #c2410c 100%);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 999px;
          padding: 8px 18px;
          font-size: 13.5px;
          font-weight: 900;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.35);
          transition: transform 0.12s, filter 0.12s;
          white-space: nowrap;
        }
        .hrp-claim-btn:hover {
          filter: brightness(1.1);
        }
        .hrp-claim-btn:active {
          transform: scale(0.96);
        }

        /* Terms Accordion */
        .hrp-terms-container {
          background: #ffffff;
        }

        .hrp-terms-toggle {
          width: 100%;
          background: none;
          border: none;
          padding: 8px 14px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: #64748b;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: color 0.15s;
        }
        .hrp-terms-toggle:hover {
          color: #1e293b;
        }

        .hrp-terms-arrow {
          font-size: 14px;
          transition: transform 0.2s ease;
          display: inline-block;
        }
        .hrp-terms-arrow.open {
          transform: rotate(180deg);
        }

        .hrp-terms-content {
          padding: 4px 14px 12px;
          font-size: 11.5px;
          color: #475569;
          line-height: 1.5;
          border-top: 1px dashed #e2e8f0;
          animation: hrpFadeIn 0.2s ease-in;
        }
      `}</style>
    </div>
  );
}
