import React, { useEffect, useState } from 'react';
import ufcLogoPng from '../images/Logo-UFC.png';
import aviatorLogoPng from '../images/aviator_logo.png';
import '../styles/aviatorStartupScreen.css';

export function AviatorStartupScreen({
  mode = 'fullscreen', // 'fullscreen' or 'embedded'
  progress, // Optional controlled direct progress: 0 to 100
  targetTime, // Timestamp when countdown reaches 100% (takeoff)
  duration = 7000, // Total countdown window in ms
  onComplete,
}) {
  const [internalProgress, setInternalProgress] = useState(() => {
    if (progress !== undefined) return progress;
    if (targetTime && duration) {
      const now = Date.now();
      const rem = targetTime - now;
      if (rem > 50 && rem <= duration + 3000) {
        return Math.min(100, Math.max(0, (rem / duration) * 100));
      }
      return 100;
    }
    return 100;
  });
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Live countdown animation for embedded mode (drains from 100% down to 0%)
  useEffect(() => {
    if (progress !== undefined) {
      setInternalProgress(progress);
      return undefined;
    }

    if (targetTime && duration) {
      const now = Date.now();
      let remaining = targetTime - now;
      // Clock skew guard: if remaining is <= 50ms or > duration + 3000ms, use full duration
      if (remaining <= 50 || remaining > duration + 3000) {
        remaining = duration;
      }

      // Start from current remaining percentage (100% down to 0%)
      const startPct = Math.max(0, Math.min(100, (remaining / duration) * 100));
      setInternalProgress(startPct);

      const startTime = performance.now();
      let animId;

      const tick = (currentTime) => {
        const elapsed = currentTime - startTime;
        // Drains smoothly from right to left (100% down to 0%)
        const currentPct = Math.max(0, startPct - (elapsed / remaining) * startPct);
        setInternalProgress(currentPct);

        if (currentPct > 0) {
          animId = requestAnimationFrame(tick);
        }
      };

      animId = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(animId);
    }
    return undefined;
  }, [targetTime, duration, progress]);

  // Fullscreen splash mode animation (drains from 100% down to 0% over 2.2s)
  useEffect(() => {
    if (mode !== 'fullscreen' || progress !== undefined || targetTime) return undefined;

    let start = performance.now();
    const durationMs = 2200;

    const frame = (now) => {
      const elapsed = now - start;
      const pct = Math.max(0, 100 - (elapsed / durationMs) * 100);
      setInternalProgress(pct);

      if (pct > 0) {
        requestAnimationFrame(frame);
      } else {
        setIsFadingOut(true);
        setTimeout(() => {
          onComplete?.();
        }, 450);
      }
    };

    const animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [mode, progress, targetTime, onComplete]);

  const activeProgress = progress !== undefined ? progress : internalProgress;

  return (
    <div
      className={`spribe-startup-screen ${mode} ${isFadingOut ? 'fade-out' : ''}`}
      aria-live="polite"
    >
      {/* Sunburst Conic Ray Backdrop */}
      <div className="spribe-startup-rays" aria-hidden="true" />

      <div className="spribe-startup-content">
        {/* ═══ TOP BRANDING: UFC | AVIATOR ═══ */}
        <div className="spribe-startup-top-brand">
          <div className="spribe-ufc-aviator-lockup">
            {/* Authentic UFC Official Logo PNG */}
            <div className="spribe-ufc-badge" aria-label="UFC">
              <img
                src={ufcLogoPng}
                alt="UFC Logo"
                className="ufc-logo-png-img"
              />
            </div>

            {/* Vertical Separator Divider */}
            <div className="spribe-startup-divider" />

            {/* Official Aviator Logo PNG (Plane + Wordmark) */}
            <div className="spribe-aviator-badge" aria-label="Aviator">
              <img
                src={aviatorLogoPng}
                alt="Aviator Logo"
                className="aviator-logo-png-img"
              />
            </div>
          </div>

          {/* OFFICIAL PARTNERS */}
          <div className="spribe-official-partners-text">
            OFFICIAL PARTNERS
          </div>
        </div>

        {/* ═══ MIDDLE: RED LOADING BAR ═══ */}
        <div className="spribe-startup-progress-wrap">
          <div
            className="spribe-startup-progress-track"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(activeProgress)}
          >
            <div
              className="spribe-startup-progress-fill"
              style={{ width: `${Math.max(0, Math.min(100, activeProgress))}%` }}
            />
          </div>
        </div>

        {/* ═══ BOTTOM: SPRIBE OFFICIAL GAME BADGE ═══ */}
        <div className="spribe-official-game-card">
          {/* Header: Dot Vortex + SPRIBE */}
          <div className="spribe-card-header">
            <div className="spribe-vortex-icon" aria-hidden="true">
              <svg viewBox="0 0 36 36" className="vortex-svg">
                {/* Spiral dot matrix pattern */}
                <circle cx="18" cy="18" r="2.2" fill="#fff" opacity="0.9" />
                {/* Ring 1 */}
                <circle cx="23" cy="18" r="1.6" fill="#fff" opacity="0.85" />
                <circle cx="21.5" cy="22" r="1.6" fill="#fff" opacity="0.8" />
                <circle cx="18" cy="23.5" r="1.6" fill="#fff" opacity="0.75" />
                <circle cx="14.5" cy="22" r="1.6" fill="#fff" opacity="0.7" />
                <circle cx="13" cy="18" r="1.6" fill="#fff" opacity="0.65" />
                <circle cx="14.5" cy="14" r="1.6" fill="#fff" opacity="0.6" />
                <circle cx="18" cy="12.5" r="1.6" fill="#fff" opacity="0.55" />
                <circle cx="21.5" cy="14" r="1.6" fill="#fff" opacity="0.5" />
                {/* Ring 2 */}
                <circle cx="27" cy="18" r="1.4" fill="#fff" opacity="0.9" />
                <circle cx="25" cy="24" r="1.4" fill="#fff" opacity="0.8" />
                <circle cx="18" cy="27" r="1.4" fill="#fff" opacity="0.75" />
                <circle cx="11" cy="24" r="1.4" fill="#fff" opacity="0.7" />
                <circle cx="9" cy="18" r="1.4" fill="#fff" opacity="0.6" />
                <circle cx="11" cy="12" r="1.4" fill="#fff" opacity="0.5" />
                <circle cx="18" cy="9" r="1.4" fill="#fff" opacity="0.45" />
                <circle cx="25" cy="12" r="1.4" fill="#fff" opacity="0.4" />
                {/* Ring 3 */}
                <circle cx="32" cy="18" r="1.2" fill="#fff" opacity="0.85" />
                <circle cx="28" cy="28" r="1.2" fill="#fff" opacity="0.75" />
                <circle cx="18" cy="32" r="1.2" fill="#fff" opacity="0.65" />
                <circle cx="8" cy="28" r="1.2" fill="#fff" opacity="0.55" />
                <circle cx="4" cy="18" r="1.2" fill="#fff" opacity="0.5" />
                <circle cx="8" cy="8" r="1.2" fill="#fff" opacity="0.4" />
                <circle cx="18" cy="4" r="1.2" fill="#fff" opacity="0.35" />
                <circle cx="28" cy="8" r="1.2" fill="#fff" opacity="0.3" />
              </svg>
            </div>
            <span className="spribe-brand-name">SPRIBE</span>
          </div>

          {/* Pill: Official Game ✓ */}
          <div className="spribe-pill-badge">
            <span className="pill-text">Official Game</span>
            <span className="pill-check-circle" aria-label="Verified">✓</span>
          </div>

          {/* Since 2018 */}
          <div className="spribe-since-text">Since 2018</div>
        </div>
      </div>
    </div>
  );
}
