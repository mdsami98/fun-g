import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FlightPlane } from '../../components/FlightPlane';
import { AviatorStartupScreen } from '../../components/AviatorStartupScreen';
import { SpribeBetPanel } from '../../components/SpribeBetPanel';
import { buildFlightPath } from '../user/flightPath';
import aviatorTextLogo from '../../images/aviator_text_logo.png';
import '../../styles/aviatorTheme.css';
import '../../styles/aviatorDevPreview.css';

const DEFAULT_HISTORY = [
  { roundId: 'h1', crashPoint: '24.81' },
  { roundId: 'h2', crashPoint: '1.39' },
  { roundId: 'h3', crashPoint: '7.20' },
  { roundId: 'h4', crashPoint: '1.08' },
  { roundId: 'h5', crashPoint: '12.45' },
  { roundId: 'h6', crashPoint: '1.92' },
  { roundId: 'h7', crashPoint: '87.19' },
  { roundId: 'h8', crashPoint: '3.37' },
  { roundId: 'h9', crashPoint: '4.31' },
  { roundId: 'h10', crashPoint: '1.14' },
];

function getPillCategory(crashPoint) {
  const value = Number(crashPoint);
  if (value >= 10) return 'mega-pink';
  if (value >= 2) return 'mid-purple';
  return 'low-blue';
}

export function AviatorDevPreview() {
  // Preset selector
  const [activePreset, setActivePreset] = useState('low-swoop'); // 'waiting' | 'low-swoop' | 'high-crest' | 'crashed' | 'live'
  
  // Controls state
  const [phase, setPhase] = useState('running'); // 'betting' | 'running' | 'crashed'
  const [multiplier, setMultiplier] = useState(24.81);
  const [flightTime, setFlightTime] = useState(5.75); // 5.75s = low swoop trough
  const [waitProgress, setWaitProgress] = useState(65);
  const [showWinToast, setShowWinToast] = useState(false);
  const [betState1, setBetState1] = useState('active'); // 'idle' | 'active' | 'cashed'
  const [betAmount1, setBetAmount1] = useState(100);
  const [betAmount2, setBetAmount2] = useState(50);
  const [showPanel2, setShowPanel2] = useState(true);

  // Plane Custom Inspection & CSS Tweaker State
  const [planeRot, setPlaneRot] = useState(0); // custom rotation delta in degrees
  const [planeOffsetX, setPlaneOffsetX] = useState(0); // custom X offset in px
  const [planeOffsetY, setPlaneOffsetY] = useState(0); // custom Y offset in px
  const [planeScale, setPlaneScale] = useState(1); // custom scale
  const [isFrozen, setIsFrozen] = useState(false); // freeze live motion
  const [copiedCss, setCopiedCss] = useState(false);

  // Live simulation timer
  useEffect(() => {
    if (activePreset !== 'live' || isFrozen) return;

    let animId;
    let start = performance.now() - flightTime * 1000;
    setPhase('running');

    const loop = (now) => {
      const elapsed = (now - start) / 1000;
      setFlightTime(elapsed);
      const m = 1.0 + 0.05 * elapsed + 0.022 * elapsed * elapsed;
      setMultiplier(Number(m.toFixed(2)));

      // Auto loop after 40 seconds
      if (elapsed > 35) {
        setPhase('crashed');
        setTimeout(() => {
          start = performance.now();
          setPhase('running');
        }, 3000);
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [activePreset]);

  // Preset switchers
  const applyPreset = (presetKey) => {
    setActivePreset(presetKey);
    setShowWinToast(false);

    if (presetKey === 'waiting') {
      setPhase('betting');
      setMultiplier(1.00);
      setWaitProgress(60);
      setBetState1('idle');
    } else if (presetKey === 'low-swoop') {
      setPhase('running');
      setMultiplier(24.81);
      setFlightTime(5.75); // trough of swoop (16% altitude)
      setBetState1('active');
    } else if (presetKey === 'high-crest') {
      setPhase('running');
      setMultiplier(14.50);
      setFlightTime(3.60); // crest of wave (56% altitude)
      setBetState1('active');
    } else if (presetKey === 'crashed') {
      setPhase('crashed');
      setMultiplier(4.28);
      setFlightTime(8.2);
      setBetState1('idle');
    } else if (presetKey === 'win-toast') {
      setPhase('running');
      setMultiplier(24.81);
      setFlightTime(5.75);
      setShowWinToast(true);
      setBetState1('cashed');
    }
  };

  // Canvas measurement
  const canvasRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState({ w: 860, h: 420 });

  useLayoutEffect(() => {
    const el = canvasRef.current;
    if (!el) return undefined;
    const measure = () => setCanvasSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute flight curve
  const path = useMemo(() => {
    if (phase === 'betting') return null;
    return buildFlightPath(multiplier, canvasSize.w, canvasSize.h, flightTime);
  }, [multiplier, canvasSize, flightTime, phase]);

  const planeTransform = useMemo(() => {
    if (!path) return '';
    const size = Math.min(78, Math.max(46, canvasSize.w * 0.17));
    // Compensate for the ~14deg upward pitch built into plane.png artwork
    const dynamicTilt = (path.angle ?? 6) - 14;
    return `translate(${path.tip.x.toFixed(2)} ${path.tip.y.toFixed(2)}) rotate(${(-dynamicTilt).toFixed(2)}) scale(${(size / 100).toFixed(3)})`;
  }, [path, canvasSize.w]);

  // Console helper for live inspect & tweaks in DevTools
  useEffect(() => {
    window.__AVIATOR_PLANE__ = {
      setRotate: (deg) => setPlaneRot(Number(deg)),
      setOffset: (x, y) => {
        if (x !== undefined) setPlaneOffsetX(Number(x));
        if (y !== undefined) setPlaneOffsetY(Number(y));
      },
      setScale: (s) => setPlaneScale(Number(s)),
      freeze: (f = true) => setIsFrozen(Boolean(f)),
      reset: () => {
        setPlaneRot(0);
        setPlaneOffsetX(0);
        setPlaneOffsetY(0);
        setPlaneScale(1);
      },
      getCss: () => ({
        '--plane-custom-rot': `${planeRot}deg`,
        '--plane-custom-x': `${planeOffsetX}px`,
        '--plane-custom-y': `${planeOffsetY}px`,
        '--plane-custom-scale': planeScale,
      }),
    };
    return () => {
      delete window.__AVIATOR_PLANE__;
    };
  }, [planeRot, planeOffsetX, planeOffsetY, planeScale]);

  const handleCopyCss = () => {
    const cssText = `#spribe-flying-plane {\n  --plane-custom-rot: ${planeRot}deg;\n  --plane-custom-x: ${planeOffsetX}px;\n  --plane-custom-y: ${planeOffsetY}px;\n  --plane-custom-scale: ${planeScale};\n}`;
    navigator.clipboard?.writeText(cssText);
    setCopiedCss(true);
    setTimeout(() => setCopiedCss(false), 2000);
  };

  // Mock bet objects for panels
  const myBet1 = useMemo(() => {
    if (betState1 === 'idle') return null;
    if (betState1 === 'active') {
      return {
        id: 'mock-1',
        amount: betAmount1,
        panelIndex: 1,
        status: 'pending',
      };
    }
    return {
      id: 'mock-1',
      amount: betAmount1,
      panelIndex: 1,
      status: 'cashed_out',
      multiplier: multiplier,
      payout: (betAmount1 * multiplier).toFixed(2),
    };
  }, [betState1, betAmount1, multiplier]);

  // Simulated dynamic round stats (range 1500 to 5000 bets)
  const previewTotalCount = 2840;
  const m = Math.max(1, multiplier);
  const previewProgress = m <= 1.05 ? 0 : Math.min(0.94, Math.log10(m) / (Math.log10(m) + 0.85));
  const previewRevealedCount = phase === 'betting' ? 0 : Math.floor(previewTotalCount * previewProgress);
  const previewTotalWin = phase === 'betting' ? 0 : previewRevealedCount * (160 + 130 * Math.pow(m, 0.65));

  return (
    <div className="aviator-preview-page">
      {/* ═══ TOP DEV TOOLBAR ═══ */}
      <header className="aviator-dev-toolbar">
        <div className="dev-toolbar-title-row">
          <div className="dev-title-badge">
            <h1>🛠️ Aviator Static Design Preview & Inspector</h1>
            <span className="dev-badge-tag">Dev Sandbox</span>
          </div>
          <p className="dev-instruction-note">
            💡 Right click any element & choose <code>Inspect</code> to inspect styles. Tweak values below live!
          </p>
        </div>

        {/* Preset Buttons */}
        <div className="dev-presets-row">
          <button
            type="button"
            className={`dev-preset-btn ${activePreset === 'low-swoop' ? 'active' : ''}`}
            onClick={() => applyPreset('low-swoop')}
          >
            📉 1. Low Swoop (24.81x Reference)
          </button>

          <button
            type="button"
            className={`dev-preset-btn ${activePreset === 'high-crest' ? 'active' : ''}`}
            onClick={() => applyPreset('high-crest')}
          >
            📈 2. High Crest (Arch)
          </button>

          <button
            type="button"
            className={`dev-preset-btn ${activePreset === 'waiting' ? 'active' : ''}`}
            onClick={() => applyPreset('waiting')}
          >
            ⏱️ 3. Waiting Stage (UFC + Progress)
          </button>

          <button
            type="button"
            className={`dev-preset-btn ${activePreset === 'crashed' ? 'active' : ''}`}
            onClick={() => applyPreset('crashed')}
          >
            💥 4. Crashed (Flew Away)
          </button>

          <button
            type="button"
            className={`dev-preset-btn ${activePreset === 'win-toast' ? 'active' : ''}`}
            onClick={() => applyPreset('win-toast')}
          >
            🏆 5. Cashout Win Toast
          </button>

          <button
            type="button"
            className={`dev-preset-btn ${activePreset === 'live' ? 'active' : ''}`}
            onClick={() => applyPreset('live')}
          >
            🎮 6. Live Sim Loop
          </button>

          <Link to="/aviator/crash" className="dev-preset-btn" style={{ marginLeft: 'auto', background: '#374151' }}>
            🚀 Open Real Game →
          </Link>
        </div>

        {/* Live Tweaker Sliders */}
        <div className="dev-sliders-row">
          {/* Phase selector */}
          <div className="dev-slider-group">
            <label>Phase:</label>
            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value)}
              style={{ background: '#1e2026', color: '#fff', border: '1px solid #374151', borderRadius: '4px', padding: '4px 8px' }}
            >
              <option value="betting">betting (Waiting)</option>
              <option value="running">running (Flying)</option>
              <option value="crashed">crashed (Flew Away)</option>
            </select>
          </div>

          {/* Multiplier Slider */}
          <div className="dev-slider-group">
            <label>Multiplier:</label>
            <input
              type="range"
              min="1.00"
              max="100.00"
              step="0.05"
              value={multiplier}
              onChange={(e) => {
                setMultiplier(Number(e.target.value));
                if (phase === 'betting') setPhase('running');
              }}
            />
            <span className="dev-slider-val">{Number(multiplier).toFixed(2)}x</span>
          </div>

          {/* Flight Time / Swoop Oscillator */}
          {phase === 'running' && (
            <div className="dev-slider-group">
              <label>Swoop Time (Wave):</label>
              <input
                type="range"
                min="0"
                max="25"
                step="0.1"
                value={flightTime}
                onChange={(e) => setFlightTime(Number(e.target.value))}
              />
              <span className="dev-slider-val">{flightTime.toFixed(1)}s</span>
            </div>
          )}

          {/* Waiting Progress Slider */}
          {phase === 'betting' && (
            <div className="dev-slider-group">
              <label>Wait Progress:</label>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={waitProgress}
                onChange={(e) => setWaitProgress(Number(e.target.value))}
              />
              <span className="dev-slider-val">{waitProgress}%</span>
            </div>
          )}

          {/* Panel 1 State */}
          <div className="dev-slider-group">
            <label>Panel 1:</label>
            <select
              value={betState1}
              onChange={(e) => setBetState1(e.target.value)}
              style={{ background: '#1e2026', color: '#fff', border: '1px solid #374151', borderRadius: '4px', padding: '4px 8px' }}
            >
              <option value="idle">Idle (Place Bet)</option>
              <option value="active">Active (Cashout Ready)</option>
              <option value="cashed">Cashed Out</option>
            </select>
          </div>
        </div>

        {/* ═══ PLANE INSPECTOR & LIVE CSS TUNER ═══ */}
        <div className="dev-plane-inspector-row">
          <div className="dev-inspector-header">
            <span className="dev-inspector-tag">✈️ Plane Inspector</span>
            <span className="dev-inspector-sub">
              Inspect <code>#spribe-flying-plane</code> in DevTools or use sliders / console helper <code>__AVIATOR_PLANE__</code>:
            </span>
          </div>

          <div className="dev-inspector-controls">
            <div className="dev-slider-group">
              <label>Rotate (rot):</label>
              <input
                type="range"
                min="-40"
                max="40"
                step="1"
                value={planeRot}
                onChange={(e) => setPlaneRot(Number(e.target.value))}
              />
              <span className="dev-slider-val">{planeRot > 0 ? `+${planeRot}` : planeRot}°</span>
            </div>

            <div className="dev-slider-group">
              <label>Offset X:</label>
              <input
                type="range"
                min="-60"
                max="60"
                step="1"
                value={planeOffsetX}
                onChange={(e) => setPlaneOffsetX(Number(e.target.value))}
              />
              <span className="dev-slider-val">{planeOffsetX > 0 ? `+${planeOffsetX}` : planeOffsetX}px</span>
            </div>

            <div className="dev-slider-group">
              <label>Offset Y:</label>
              <input
                type="range"
                min="-60"
                max="60"
                step="1"
                value={planeOffsetY}
                onChange={(e) => setPlaneOffsetY(Number(e.target.value))}
              />
              <span className="dev-slider-val">{planeOffsetY > 0 ? `+${planeOffsetY}` : planeOffsetY}px</span>
            </div>

            <div className="dev-slider-group">
              <label>Scale:</label>
              <input
                type="range"
                min="0.5"
                max="1.8"
                step="0.05"
                value={planeScale}
                onChange={(e) => setPlaneScale(Number(e.target.value))}
              />
              <span className="dev-slider-val">{planeScale.toFixed(2)}x</span>
            </div>

            <button
              type="button"
              className={`dev-freeze-btn ${isFrozen ? 'frozen' : ''}`}
              onClick={() => setIsFrozen((v) => !v)}
              title="Pause or resume motion to inspect in DevTools easily"
            >
              {isFrozen ? '▶️ Resume Motion' : '⏸️ Freeze Motion'}
            </button>

            <button
              type="button"
              className="dev-copy-css-btn"
              onClick={handleCopyCss}
              title="Copy the calibrated CSS variables"
            >
              {copiedCss ? '✅ Copied CSS!' : '📋 Copy CSS'}
            </button>

            {(planeRot !== 0 || planeOffsetX !== 0 || planeOffsetY !== 0 || planeScale !== 1) && (
              <button
                type="button"
                className="dev-reset-btn"
                onClick={() => {
                  setPlaneRot(0);
                  setPlaneOffsetX(0);
                  setPlaneOffsetY(0);
                  setPlaneScale(1);
                }}
              >
                🔄 Reset
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ═══ STATIC GAME WORKSPACE ═══ */}
      <div className="aviator-preview-stage-wrap">
        <div className="spribe-aviator-root" style={{ minHeight: 'auto', borderRadius: '12px', border: '1px solid #222' }}>
          {/* Top Navbar */}
          <header className="spribe-topbar">
            <div className="topbar-left">
              <span className="spribe-logo">
                <img src={aviatorTextLogo} alt="Aviator" className="spribe-logo-img" />
              </span>
            </div>

            <div className="topbar-right">
              <div className="spribe-balance-display">
                <span className="balance-val">5,420.50</span>
                <span className="balance-currency">BDT</span>
              </div>
              <button type="button" className="spribe-menu-btn" aria-label="Menu">
                <span className="menu-bar" />
                <span className="menu-bar" />
              </button>
            </div>
          </header>

          {/* Main Layout Grid */}
          <main className="spribe-main-layout">
            {/* Desktop Left Sidebar: Bets Feed */}
            <aside className="spribe-desktop-sidebar">
              <div className="spribe-feed-card">
                <div className="spribe-feed-tabs">
                  <button type="button" className="feed-tab active">All Bets</button>
                  <button type="button" className="feed-tab">My Bets</button>
                  <button type="button" className="feed-tab">Top</button>
                </div>
                <div className="spribe-feed-summary-bar">
                  <div className="summary-left">
                    <div className="summary-avatar-cluster">
                      <span className="cluster-avatar" style={{ backgroundColor: '#f87171' }}>R</span>
                      <span className="cluster-avatar" style={{ backgroundColor: '#34d399' }}>S</span>
                      <span className="cluster-avatar" style={{ backgroundColor: '#818cf8' }}>M</span>
                    </div>
                    <div className="summary-count-block" title="Total Bets / Cashed Out" aria-label="Total bets / Cashed out">
                      <span className="summary-count-num">
                        {previewTotalCount.toLocaleString()} / {previewRevealedCount.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="summary-right">
                    <div className="summary-total-win">
                      {previewTotalWin.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                    <div className="summary-total-label">TOTAL WIN BDT</div>
                  </div>
                </div>
                <div className="spribe-bets-scroll">
                  {[
                    { user: 'Rah***', bet: 500, mult: 2.15, cash: 1075 },
                    { user: 'Suj***', bet: 1200, mult: 1.80, cash: 2160 },
                    { user: 'Kam***', bet: 250, mult: null, cash: null },
                    { user: 'Tan***', bet: 2000, mult: 3.40, cash: 6800 },
                    { user: 'Mon***', bet: 100, mult: null, cash: null },
                    { user: 'Far***', bet: 850, mult: 24.81, cash: 21088.5 },
                  ].map((row, i) => (
                    <div key={i} className={`spribe-bet-row ${row.cash ? 'cashed' : ''}`}>
                      <span className="bet-user">👤 {row.user}</span>
                      <span className="bet-amt">{row.bet.toFixed(2)}</span>
                      <span className="bet-mult">{row.mult ? `${row.mult}x` : '-'}</span>
                      <span className="bet-cash">{row.cash ? row.cash.toFixed(2) : '-'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* Right Column: Flight Canvas & Panels */}
            <section className="spribe-game-stage-container">
              {/* History Bar */}
              <div className="spribe-history-bar">
                <div className="history-pills-scroll">
                  {DEFAULT_HISTORY.map((h) => {
                    const cat = getPillCategory(h.crashPoint);
                    return (
                      <span key={h.roundId} className={`spribe-pill ${cat}`}>
                        {h.crashPoint}x
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Game Stage Canvas */}
              <div className={`spribe-canvas-stage ${phase}`} ref={canvasRef} style={{ minHeight: '380px' }}>
                <div className="spribe-canvas-rays" />

                {/* Win Toast Notification (if active) */}
                {showWinToast && (
                  <div className="spribe-win-toast">
                    <span>🎉</span>
                    <span>YOU CASHED OUT AT {multiplier}x! WON ৳{(betAmount1 * multiplier).toFixed(2)}</span>
                  </div>
                )}

                {/* Waiting / Betting Stage */}
                {phase === 'betting' && (
                  <AviatorStartupScreen
                    mode="embedded"
                    progress={waitProgress}
                  />
                )}

                {/* In-Flight Multiplier Curve */}
                {path && phase !== 'betting' && (
                  <svg
                    className="spribe-svg-curve"
                    viewBox={`0 0 ${canvasSize.w} ${canvasSize.h}`}
                    width={canvasSize.w}
                    height={canvasSize.h}
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id="spribeAreaGradPreview" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e5133a" stopOpacity="0.8" />
                        <stop offset="50%" stopColor="#b91c1c" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0.05" />
                      </linearGradient>
                      <filter id="spribeLineGlowPreview" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>

                    {phase !== 'crashed' && (
                      <>
                        <path d={path.areaD} fill="url(#spribeAreaGradPreview)" />
                        <path
                          d={path.curveD}
                          fill="none"
                          stroke="#ff1a49"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          filter="url(#spribeLineGlowPreview)"
                        />
                      </>
                    )}

                    <g className={phase === 'crashed' ? 'plane-flew-away' : ''} transform={planeTransform}>
                      <FlightPlane
                        customStyle={{
                          '--plane-custom-rot': `${planeRot}deg`,
                          '--plane-custom-x': `${planeOffsetX}px`,
                          '--plane-custom-y': `${planeOffsetY}px`,
                          '--plane-custom-scale': planeScale,
                        }}
                      />
                    </g>
                  </svg>
                )}

                {/* Centered Huge Multiplier */}
                {phase !== 'betting' && (
                  <div className={`spribe-stage-multiplier ${phase === 'crashed' ? 'crashed' : ''}`}>
                    {phase === 'crashed' && <div className="spribe-flew-away-text">FLEW AWAY!</div>}
                    <div className="spribe-multiplier-num">
                      {phase === 'crashed' ? `${multiplier}x` : `${Number(multiplier).toFixed(2)}x`}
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
                  <span className="watchers-count-text">{previewTotalCount.toLocaleString()}</span>
                </div>
              </div>

              {/* Dual Betting Panels Row */}
              <div className="spribe-dual-panels">
                {/* Panel 1 */}
                <SpribeBetPanel
                  panelIndex={1}
                  amount={betAmount1}
                  setAmount={setBetAmount1}
                  gamePhase={phase}
                  myBet={myBet1}
                  smoothMultiplier={Number(multiplier).toFixed(2)}
                  onPlaceBet={() => setBetState1('active')}
                  onCashOut={() => {
                    setBetState1('cashed');
                    setShowWinToast(true);
                  }}
                  isAuthenticated={true}
                />

                {/* Panel 2 */}
                {showPanel2 ? (
                  <SpribeBetPanel
                    panelIndex={2}
                    amount={betAmount2}
                    setAmount={setBetAmount2}
                    gamePhase={phase}
                    myBet={null}
                    smoothMultiplier={Number(multiplier).toFixed(2)}
                    onPlaceBet={() => {}}
                    onCashOut={() => {}}
                    isAuthenticated={true}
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
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
