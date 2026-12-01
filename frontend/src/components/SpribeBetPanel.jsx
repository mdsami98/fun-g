import { useEffect, useState } from 'react';

const QUICK_AMOUNTS = [100, 200, 500, 10000];

export function SpribeBetPanel({
  panelIndex = 1,
  amount = 10,
  setAmount,
  gamePhase,
  myBet,
  smoothMultiplier,
  onPlaceBet,
  onCashOut,
  isAuthenticated,
  canClose = false,
  onClose,
  disabled = false,
}) {
  const [tab, setTab] = useState('bet'); // 'bet' | 'auto'
  const [autoCashOutEnabled, setAutoCashOutEnabled] = useState(false);
  const [autoCashOutVal, setAutoCashOutVal] = useState('2.00');

  const handleStep = (delta) => {
    setAmount((prev) => {
      const cur = Number(prev) || 10;
      const next = Math.max(1, Math.round((cur + delta) * 100) / 100);
      return next;
    });
  };

  const handleQuickSelect = (val) => {
    setAmount(val);
  };

  const isPending = myBet && myBet.status === 'pending';
  const isCashedOut = myBet && myBet.status === 'cashed_out';
  const isLost = myBet && myBet.status === 'lost';

  const canBet = isAuthenticated && gamePhase === 'betting' && !myBet && !disabled;
  const canCashOut = isAuthenticated && gamePhase === 'running' && isPending;

  // Auto Cash Out trigger
  useEffect(() => {
    if (!autoCashOutEnabled || !isPending || gamePhase !== 'running') return;
    const target = Number(autoCashOutVal);
    const current = Number(smoothMultiplier);
    if (target && current >= target) {
      onCashOut?.();
    }
  }, [autoCashOutEnabled, autoCashOutVal, isPending, gamePhase, smoothMultiplier, onCashOut]);

  const currentPayout = isPending
    ? (Number(myBet.amount) * Number(smoothMultiplier || 1)).toFixed(2)
    : null;

  return (
    <div className="spribe-bet-card">
      {/* Top Controls: Bet / Auto Tab + (Optional Collapse Icon) */}
      <div className="spribe-panel-top">
        <div className="spribe-mode-switch">
          <button
            type="button"
            className={`mode-btn${tab === 'bet' ? ' active' : ''}`}
            onClick={() => setTab('bet')}
          >
            Bet
          </button>
          <button
            type="button"
            className={`mode-btn${tab === 'auto' ? ' active' : ''}`}
            onClick={() => setTab('auto')}
          >
            Auto
          </button>
        </div>

        {canClose && (
          <button
            type="button"
            className="spribe-panel-close-btn"
            onClick={onClose}
            title="Remove second bet panel"
            aria-label="Remove second bet panel"
          >
            <span className="minus-icon">⊖</span>
          </button>
        )}
      </div>

      {/* Main Controls Row: Left controls (Amount + Chips) | Right Action Button */}
      <div className="spribe-panel-main">
        {/* Left Column */}
        <div className="spribe-controls-col">
          {/* Amount Stepper [-] 10.00 [+] */}
          <div className="spribe-stepper-box">
            <button
              type="button"
              className="stepper-btn minus"
              onClick={() => handleStep(-1)}
              disabled={isPending || gamePhase === 'running'}
            >
              −
            </button>
            <input
              type="number"
              inputMode="decimal"
              className="stepper-input"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              disabled={isPending || gamePhase === 'running'}
            />
            <button
              type="button"
              className="stepper-btn plus"
              onClick={() => handleStep(1)}
              disabled={isPending || gamePhase === 'running'}
            >
              +
            </button>
          </div>

          {/* Quick Bet Chips Grid (2x2) */}
          <div className="spribe-chips-grid">
            {QUICK_AMOUNTS.map((val) => (
              <button
                key={val}
                type="button"
                className={`spribe-chip-btn${Number(amount) === val ? ' active' : ''}`}
                onClick={() => handleQuickSelect(val)}
                disabled={isPending || gamePhase === 'running'}
              >
                {val.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Giant Green/Orange Action Button */}
        <div className="spribe-action-col">
          {canCashOut ? (
            <button
              type="button"
              className="spribe-action-btn cashout"
              onClick={onCashOut}
            >
              <span className="btn-label-sm">CASH OUT</span>
              <span className="btn-val-lg">{currentPayout} BDT</span>
            </button>
          ) : isPending ? (
            <button
              type="button"
              className="spribe-action-btn waiting"
              disabled
            >
              <span className="btn-label-sm">BET PLACED</span>
              <span className="btn-val-lg">{Number(myBet.amount).toFixed(2)} BDT</span>
            </button>
          ) : isCashedOut ? (
            <button
              type="button"
              className="spribe-action-btn cashed"
              disabled
            >
              <span className="btn-label-sm">WON</span>
              <span className="btn-val-lg">{Number(myBet.payout).toFixed(2)} BDT</span>
            </button>
          ) : isLost ? (
            <button
              type="button"
              className="spribe-action-btn lost"
              disabled
            >
              <span className="btn-label-sm">WAIT FOR</span>
              <span className="btn-val-lg">NEXT ROUND</span>
            </button>
          ) : (
            <button
              type="button"
              className={`spribe-action-btn bet${canBet ? ' ready' : ' disabled'}`}
              onClick={onPlaceBet}
              disabled={!canBet}
            >
              <span className="btn-label-sm">
                {!isAuthenticated
                  ? 'LOGIN'
                  : gamePhase === 'running'
                    ? 'WAITING'
                    : 'BET'}
              </span>
              <span className="btn-val-lg">{Number(amount || 0).toFixed(2)} BDT</span>
            </button>
          )}
        </div>
      </div>

      {/* Auto Settings Drawer if Auto Tab is selected */}
      {tab === 'auto' && (
        <div className="spribe-auto-drawer">
          <div className="auto-toggle-row">
            <label className="auto-label">Auto Cash Out</label>
            <input
              type="checkbox"
              checked={autoCashOutEnabled}
              onChange={(e) => setAutoCashOutEnabled(e.target.checked)}
              className="auto-checkbox"
            />
            {autoCashOutEnabled && (
              <div className="auto-multiplier-box">
                <input
                  type="number"
                  step="0.1"
                  min="1.01"
                  value={autoCashOutVal}
                  onChange={(e) => setAutoCashOutVal(e.target.value)}
                  className="auto-multiplier-input"
                />
                <span className="auto-x">X</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
