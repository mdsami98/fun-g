import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useGameSocket } from '../../hooks/useGameSocket';
import { useLiveBetsFeed } from '../../hooks/useLiveBetsFeed';
import { AuthPromptModal } from '../../components/AuthPromptModal';
import { LiveBetsFeed } from '../../components/LiveBetsFeed';
import { SpribeBetPanel } from '../../components/SpribeBetPanel';
import { GameMenuPopup } from '../../components/GameMenuPopup';
import { FlightPlane } from '../../components/FlightPlane';
import { AviatorStartupScreen } from '../../components/AviatorStartupScreen';
import { Icon } from '../../components/Icon';
import { buildFlightPath } from './flightPath';
import planePng from '../../images/plane.png';
import aviatorTextLogo from '../../images/aviator_text_logo.png';
import '../../styles/userTheme.css';
import '../../styles/aviatorTheme.css';

/* Plane scaling constants */
const PLANE_MIN = 46;
const PLANE_MAX = 78;
const PLANE_WIDTH_RATIO = 0.17;
const DEFAULT_BETTING_MS = 7000;

function getPillCategory(crashPoint) {
  const value = Number(crashPoint);
  if (value >= 10) return 'mega-pink';
  if (value >= 2) return 'mid-purple';
  return 'low-blue';
}

export function AviatorGame() {
  const { isAuthenticated, accessToken, user } = useAuth();
  const game = useGameSocket(isAuthenticated ? accessToken : undefined);
  const feed = useLiveBetsFeed(game);

  // Dual Betting Panel amounts
  const [betAmount1, setBetAmount1] = useState(10);
  const [betAmount2, setBetAmount2] = useState(10);
  const [showPanel2, setShowPanel2] = useState(true);

  const [error, setError] = useState('');
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showGameMenu, setShowGameMenu] = useState(false);
  const [showStartup, setShowStartup] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (game.phase === 'running' || game.phase === 'crashed') {
      setShowStartup(false);
    }
  }, [game.phase]);

  const countdownSeconds = useMemo(() => {
    if (game.phase !== 'betting' || !game.bettingClosesAt) return null;
    const remaining = Math.max(0, new Date(game.bettingClosesAt).getTime() - now);
    return Math.ceil(remaining / 1000);
  }, [game.phase, game.bettingClosesAt, now]);

  const startBar = useMemo(() => {
    if (game.phase !== 'betting' || !game.bettingClosesAt) return null;
    const remaining = Math.max(0, new Date(game.bettingClosesAt).getTime() - Date.now());
    const total = Math.max(remaining, DEFAULT_BETTING_MS);
    return { remaining, total, from: total ? remaining / total : 0 };
  }, [game.phase, game.bettingClosesAt]);

  const bettingTargetTime = useMemo(() => {
    if (game.phase !== 'betting') return null;
    if (game.bettingClosesAt) return new Date(game.bettingClosesAt).getTime();
    return Date.now() + DEFAULT_BETTING_MS;
  }, [game.phase, game.roundId, game.bettingClosesAt]);

  const [smoothMultiplier, setSmoothMultiplier] = useState('1.00');
  const [flightTime, setFlightTime] = useState(0);

  useEffect(() => {
    if (game.phase !== 'running' || !game.startedAt) {
      if (game.phase === 'crashed') {
        setSmoothMultiplier(game.crashPoint ?? game.multiplier ?? '1.00');
      } else if (game.phase === 'betting') {
        setSmoothMultiplier('1.00');
        setFlightTime(0);
      }
      return undefined;
    }

    let animId;
    const startMs = new Date(game.startedAt).getTime();

    const update = () => {
      const elapsed = Math.max(0, Date.now() - startMs);
      const t = elapsed / 1000;
      const calc = 1.0 + 0.05 * t + 0.022 * t * t;
      setSmoothMultiplier(calc.toFixed(2));
      setFlightTime(t);
      animId = requestAnimationFrame(update);
    };

    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [game.phase, game.startedAt, game.crashPoint, game.multiplier]);

  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const measure = () => setCanvasSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const drawnMultiplier = useMemo(() => {
    if (game.phase === 'betting' || !game.phase) return 1;
    if (game.phase === 'crashed') return Number(game.crashPoint ?? game.multiplier);
    return Number(smoothMultiplier);
  }, [game.phase, game.multiplier, game.crashPoint, smoothMultiplier]);

  const path = useMemo(
    () => buildFlightPath(drawnMultiplier, canvasSize.w, canvasSize.h, flightTime),
    [drawnMultiplier, canvasSize, flightTime],
  );

  const planeTransform = useMemo(() => {
    if (!path) return '';
    const size = Math.min(PLANE_MAX, Math.max(PLANE_MIN, canvasSize.w * PLANE_WIDTH_RATIO));
    // Compensate for the ~14deg upward pitch built into plane.png artwork
    const dynamicTilt = (path.angle ?? 6) - 14;
    return `translate(${path.tip.x.toFixed(2)} ${path.tip.y.toFixed(2)}) rotate(${(-dynamicTilt).toFixed(2)}) scale(${(size / 100).toFixed(3)})`;
  }, [path, canvasSize.w]);

  // Expose DevTools console inspection helper
  useEffect(() => {
    window.__AVIATOR_PLANE__ = {
      setRotate: (deg) => {
        document.getElementById('spribe-flying-plane')?.style.setProperty('--plane-custom-rot', `${deg}deg`);
        console.log(`✈️ [Aviator] Plane rotation set to ${deg}deg`);
      },
      setOffset: (x, y) => {
        if (x !== undefined) document.getElementById('spribe-flying-plane')?.style.setProperty('--plane-custom-x', `${x}px`);
        if (y !== undefined) document.getElementById('spribe-flying-plane')?.style.setProperty('--plane-custom-y', `${y}px`);
        console.log(`✈️ [Aviator] Plane offset set to (${x ?? 0}px, ${y ?? 0}px)`);
      },
      setScale: (s) => {
        document.getElementById('spribe-flying-plane')?.style.setProperty('--plane-custom-scale', `${s}`);
        console.log(`✈️ [Aviator] Plane scale set to ${s}`);
      },
      reset: () => {
        const el = document.getElementById('spribe-flying-plane');
        if (el) {
          el.style.removeProperty('--plane-custom-rot');
          el.style.removeProperty('--plane-custom-x');
          el.style.removeProperty('--plane-custom-y');
          el.style.removeProperty('--plane-custom-scale');
        }
        console.log('✈️ [Aviator] Plane custom styles reset to default');
      },
      getCss: () => {
        const el = document.getElementById('spribe-flying-plane');
        if (!el) return 'Element #spribe-flying-plane not found';
        return {
          '--plane-custom-rot': el.style.getPropertyValue('--plane-custom-rot') || '0deg',
          '--plane-custom-x': el.style.getPropertyValue('--plane-custom-x') || '0px',
          '--plane-custom-y': el.style.getPropertyValue('--plane-custom-y') || '0px',
          '--plane-custom-scale': el.style.getPropertyValue('--plane-custom-scale') || '1',
        };
      },
    };
    return () => {
      delete window.__AVIATOR_PLANE__;
    };
  }, []);

  // Betting Actions
  const handlePlaceBet = async (amount, panelIndex = 1) => {
    setError('');
    if (!isAuthenticated) {
      setShowAuthPrompt(true);
      return;
    }
    const val = Number(amount);
    if (!val || val <= 0) {
      setError('Enter a valid bet amount');
      return;
    }
    const ack = await game.placeBet(val, panelIndex);
    if (!ack.ok) setError(ack.reason);
  };

  const handleCashOut = async (panelIndex = 1) => {
    setError('');
    if (!isAuthenticated) return;
    const ack = await game.cashOut(panelIndex);
    if (!ack.ok) setError(ack.reason);
  };

  const formattedBalance = game.balance
    ? Number(game.balance).toFixed(2)
    : user?.balance
      ? Number(user.balance).toFixed(2)
      : '0.00';

  const defaultHistory = [
    { roundId: 'h1', crashPoint: '9.41' },
    { roundId: 'h2', crashPoint: '1.39' },
    { roundId: 'h3', crashPoint: '1.22' },
    { roundId: 'h4', crashPoint: '7.20' },
    { roundId: 'h5', crashPoint: '1.18' },
    { roundId: 'h6', crashPoint: '1.07' },
    { roundId: 'h7', crashPoint: '1.27' },
    { roundId: 'h8', crashPoint: '3.37' },
    { roundId: 'h9', crashPoint: '4.31' },
    { roundId: 'h10', crashPoint: '1.78' },
    { roundId: 'h11', crashPoint: '6.05' },
    { roundId: 'h12', crashPoint: '6.58' },
    { roundId: 'h13', crashPoint: '4.26' },
    { roundId: 'h14', crashPoint: '47.26' },
    { roundId: 'h15', crashPoint: '8.10' },
    { roundId: 'h16', crashPoint: '87.19' },
    { roundId: 'h17', crashPoint: '5.06' },
    { roundId: 'h18', crashPoint: '9.06' },
    { roundId: 'h19', crashPoint: '1.02' },
  ];

  const displayHistory = game.history.length > 0 ? game.history : defaultHistory;

  return (
    <div className="spribe-aviator-root">
      {/* Official Spribe UFC Launch Splash Screen */}
      {showStartup && (
        <AviatorStartupScreen
          mode="fullscreen"
          onComplete={() => setShowStartup(false)}
        />
      )}

      {/* ═══ TOP NAVBAR ═══ */}
      <header className="spribe-topbar">
        <div className="topbar-left">
          <Link to="/" className="spribe-logo" aria-label="Aviator Home">
            <img src={aviatorTextLogo} alt="Aviator" className="spribe-logo-img" />
          </Link>
        </div>

        <div className="topbar-right">
          <div className="spribe-balance-display">
            <span className="balance-val">{formattedBalance}</span>
            <span className="balance-currency">BDT</span>
          </div>

          <button
            type="button"
            className="spribe-menu-btn"
            aria-label="Open Game Menu"
            onClick={() => setShowGameMenu((v) => !v)}
          >
            <span className="menu-bar" />
            <span className="menu-bar" />
            <span className="menu-bar" />
          </button>
        </div>

        <GameMenuPopup
          open={showGameMenu}
          onClose={() => setShowGameMenu(false)}
          username={user?.username || user?.name || 'User'}
          onSelect={(key) => {
            if (key === 'bet-history') setShowHistoryModal(true);
          }}
        />
      </header>

      {/* ═══ MAIN RESPONSIVE GAME AREA ═══ */}
      <main className="spribe-main-layout">
        {/* LEFT COLUMN (Desktop): Live Bets Feed */}
        <aside className="spribe-desktop-sidebar">
          <LiveBetsFeed {...feed} />
        </aside>

        {/* RIGHT COLUMN: Canvas Flight Stage & Dual Betting Panels */}
        <section className="spribe-game-stage-container">
          {/* History Multipliers Bar */}
          <div className="spribe-history-bar">
            <div className="history-pills-scroll">
              {displayHistory.map((h) => {
                const cat = getPillCategory(h.crashPoint);
                return (
                  <span key={h.roundId || h.crashPoint} className={`spribe-pill ${cat}`}>
                    {Number(h.crashPoint).toFixed(2)}x
                  </span>
                );
              })}
            </div>
            <button
              type="button"
              className="spribe-history-menu-btn"
              onClick={() => setShowHistoryModal(true)}
              aria-label="Round History"
            >
              •••
            </button>
          </div>

          {/* Flight Stage Canvas */}
          <div className={`spribe-canvas-stage ${game.phase ?? ''}`} ref={canvasRef}>
            {/* Dark Sunburst Rays radiating from bottom-left corner */}
            <div className="spribe-canvas-rays" />

            {/* Waiting / Betting Stage - Official Spribe UFC Partners Screen */}
            {game.phase === 'betting' && (
              <AviatorStartupScreen
                key={game.roundId || 'betting'}
                mode="embedded"
                targetTime={bettingTargetTime}
                duration={DEFAULT_BETTING_MS}
              />
            )}

            {/* In-Flight Multiplier Curve */}
            {path && game.phase !== 'betting' && (
              <svg
                className="spribe-svg-curve"
                viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
                width={canvasSize.w}
                height={canvasSize.h}
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="spribeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e5133a" stopOpacity="0.8" />
                    <stop offset="50%" stopColor="#b91c1c" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.05" />
                  </linearGradient>
                  <filter id="spribeLineGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {game.phase !== 'crashed' && (
                  <>
                    <path d={path.areaD} fill="url(#spribeAreaGrad)" />
                    <path
                      d={path.curveD}
                      fill="none"
                      stroke="#ff1a49"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      filter="url(#spribeLineGlow)"
                    />
                  </>
                )}
                <g className={game.phase === 'crashed' ? 'plane-flew-away' : ''} transform={planeTransform}>
                  <FlightPlane />
                </g>
              </svg>
            )}

            {/* Huge Centered Multiplier */}
            {game.phase !== 'betting' && (
              <div className={`spribe-stage-multiplier${game.phase === 'crashed' ? ' crashed' : ''}`}>
                {game.phase === 'crashed' && <div className="spribe-flew-away-text">FLEW AWAY!</div>}
                <div className="spribe-multiplier-num">
                  {game.phase === 'crashed' ? `${game.crashPoint}x` : `${smoothMultiplier}x`}
                </div>
              </div>
            )}

            {/* Bottom-Right Watchers Badge */}
            <div className="spribe-stage-watchers">
              <div className="watchers-avatar-stack">
                <span className="w-avatar" style={{ backgroundColor: '#f87171' }}>R</span>
                <span className="w-avatar" style={{ backgroundColor: '#34d399' }}>S</span>
                <span className="w-avatar" style={{ backgroundColor: '#818cf8' }}>M</span>
              </div>
              <span className="watchers-count-text">
                {(feed.stats.totalCount || 2150).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="spribe-error-banner" role="alert">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* DUAL BETTING PANELS ROW */}
          <div className="spribe-dual-panels">
            {/* Panel 1 */}
            <SpribeBetPanel
              panelIndex={1}
              amount={betAmount1}
              setAmount={setBetAmount1}
              gamePhase={game.phase}
              myBet={game.myBets?.[1] || (game.myBet?.panelIndex === 1 ? game.myBet : null)}
              smoothMultiplier={smoothMultiplier}
              onPlaceBet={() => handlePlaceBet(betAmount1, 1)}
              onCashOut={() => handleCashOut(1)}
              isAuthenticated={isAuthenticated}
            />

            {/* Panel 2 */}
            {showPanel2 ? (
              <SpribeBetPanel
                panelIndex={2}
                amount={betAmount2}
                setAmount={setBetAmount2}
                gamePhase={game.phase}
                myBet={game.myBets?.[2] || (game.myBet?.panelIndex === 2 ? game.myBet : null)}
                smoothMultiplier={smoothMultiplier}
                onPlaceBet={() => handlePlaceBet(betAmount2, 2)}
                onCashOut={() => handleCashOut(2)}
                isAuthenticated={isAuthenticated}
                canClose={true}
                onClose={() => setShowPanel2(false)}
              />
            ) : (
              <div className="spribe-add-panel-card">
                <button
                  type="button"
                  className="spribe-add-panel-btn"
                  onClick={() => setShowPanel2(true)}
                >
                  <span className="add-icon">＋</span>
                  <span>Add Second Bet Panel</span>
                </button>
              </div>
            )}
          </div>

          {/* MOBILE FEED (Rendered under panels only on mobile viewports) */}
          <div className="spribe-mobile-feed">
            <LiveBetsFeed {...feed} />
          </div>
        </section>
      </main>

      {/* History Modal if requested via '•••' */}
      {showHistoryModal && (
        <div className="spribe-modal-overlay" onClick={() => setShowHistoryModal(false)}>
          <div className="spribe-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Round History</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowHistoryModal(false)}
              >
                ✕
              </button>
            </div>
            <div className="modal-history-grid">
              {displayHistory.map((h, i) => (
                <div key={i} className={`history-grid-item ${getPillCategory(h.crashPoint)}`}>
                  <span className="item-multiplier">{h.crashPoint}x</span>
                  <span className="item-round">Round #{h.roundId ? String(h.roundId).slice(-4) : i + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <AuthPromptModal open={showAuthPrompt} onClose={() => setShowAuthPrompt(false)} />
    </div>
  );
}
