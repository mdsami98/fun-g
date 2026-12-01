import { useState, useMemo } from 'react';

const TABS = [
  { key: 'all', label: 'All Bets' },
  { key: 'previous', label: 'Previous' },
  { key: 'top', label: 'Top' },
];

const TOP_SORTS = [
  { key: 'win', label: 'Win' },
  { key: 'x', label: 'X' },
];

// Spribe colorful avatar placeholders
const AVATAR_COLORS = [
  '#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#22d3ee', '#818cf8', '#c084fc', '#f472b6'
];

function Avatar({ handle }) {
  const char = (handle || 'U').charAt(0).toUpperCase();
  const colorIndex = (handle ? handle.charCodeAt(0) + handle.length : 0) % AVATAR_COLORS.length;
  const bg = AVATAR_COLORS[colorIndex];

  return (
    <span className="spribe-feed-avatar" style={{ backgroundColor: bg }} aria-hidden="true">
      {char}
    </span>
  );
}

export function LiveBetsFeed({
  allBets = [],
  previousBets = [],
  previousCrashPoint,
  previousStats,
  topBets = [],
  stats = { revealedCount: 0, totalCount: 0, totalWin: '0.00' },
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [topSort, setTopSort] = useState('win');

  const sortedTopBets = useMemo(
    () =>
      [...topBets].sort((a, b) =>
        topSort === 'x'
          ? Number(b.cashOutMultiplier) - Number(a.cashOutMultiplier)
          : Number(b.payout) - Number(a.payout),
      ),
    [topBets, topSort],
  );

  // Dynamic sort: User first, then most recent / highest cashouts at the top, then waiting bets
  const sortedAllBets = useMemo(() => {
    return [...allBets].sort((a, b) => {
      if (a.isYou) return -1;
      if (b.isYou) return 1;

      const aCashed = a.cashOutMultiplier !== null && Number(a.cashOutMultiplier) > 0;
      const bCashed = b.cashOutMultiplier !== null && Number(b.cashOutMultiplier) > 0;

      if (aCashed && !bCashed) return -1;
      if (!aCashed && bCashed) return 1;

      if (aCashed && bCashed) {
        return Number(b.cashOutMultiplier) - Number(a.cashOutMultiplier);
      }

      return 0;
    });
  }, [allBets]);

  const sortedPrevBets = useMemo(() => {
    return [...previousBets].sort((a, b) => {
      if (a.isYou) return -1;
      if (b.isYou) return 1;

      const aCashed = a.cashOutMultiplier !== null && Number(a.cashOutMultiplier) > 0;
      const bCashed = b.cashOutMultiplier !== null && Number(b.cashOutMultiplier) > 0;

      if (aCashed && !bCashed) return -1;
      if (!aCashed && bCashed) return 1;

      if (aCashed && bCashed) {
        return Number(b.cashOutMultiplier) - Number(a.cashOutMultiplier);
      }

      return 0;
    });
  }, [previousBets]);

  const rows = activeTab === 'all' ? sortedAllBets : activeTab === 'previous' ? sortedPrevBets : sortedTopBets;
  const currentTotal = activeTab === 'previous' && previousStats ? previousStats.totalCount : stats.totalCount;
  const currentRevealed = activeTab === 'previous' && previousStats ? previousStats.revealedCount : stats.revealedCount;
  const currentWin = activeTab === 'previous' && previousStats ? previousStats.totalWin : stats.totalWin;

  return (
    <div className="spribe-bets-sidebar">
      {/* Top Segmented Tabs */}
      <div className="spribe-feed-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`spribe-feed-tab${activeTab === tab.key ? ' active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Summary Header */}
      {activeTab === 'previous' ? (
        <div className="spribe-feed-summary-previous">
          <span className="summary-prev-label">ROUND RESULT</span>
          <span className="summary-prev-val">{previousCrashPoint ? `${previousCrashPoint}x` : '—'}</span>
        </div>
      ) : activeTab === 'top' ? (
        <div className="spribe-feed-sort-row">
          <span className="sort-hint">Filter:</span>
          {TOP_SORTS.map((sort) => (
            <button
              key={sort.key}
              type="button"
              className={`spribe-sort-pill${topSort === sort.key ? ' active' : ''}`}
              onClick={() => setTopSort(sort.key)}
            >
              {sort.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="spribe-feed-summary-bar">
          <div className="summary-left">
            <div className="summary-avatar-cluster">
              {(rows.length >= 3 ? rows.slice(0, 3) : [{ handle: 'R' }, { handle: 'S' }, { handle: 'M' }]).map((player, idx) => {
                const handle = player?.handle || (idx === 0 ? 'R' : idx === 1 ? 'S' : 'M');
                const char = handle.charAt(0).toUpperCase();
                const colorIndex = (handle.charCodeAt(0) + idx * 3) % AVATAR_COLORS.length;
                const bg = AVATAR_COLORS[colorIndex];
                return (
                  <span
                    key={player?.id || idx}
                    className="cluster-avatar"
                    style={{ backgroundColor: bg }}
                    aria-hidden="true"
                  >
                    {char}
                  </span>
                );
              })}
            </div>
            <div className="summary-count-block" title="Total Bets / Cashed Out" aria-label="Total bets / Cashed out">
              <span className="summary-count-num">
                {Number(currentTotal).toLocaleString()} / {Number(currentRevealed).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="summary-right">
            <div className="summary-total-win">
              {Number(currentWin || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="summary-total-label">TOTAL WIN BDT</div>
          </div>
        </div>
      )}

      {/* Table Headers */}
      <div className="spribe-table-header">
        <span className="col-player">Player</span>
        <span className="col-bet">Bet BDT</span>
        <span className="col-x">X</span>
        <span className="col-win">Win BDT</span>
      </div>

      {/* Bets Rows List */}
      <div className="spribe-table-body">
        {rows.length === 0 ? (
          <div className="spribe-table-empty">
            {activeTab === 'all'
              ? 'Waiting for players to place bets…'
              : activeTab === 'previous'
                ? 'No bets in previous round'
                : 'No top wins recorded yet'}
          </div>
        ) : (
          rows.map((bet) => {
            const hasWon = bet.cashOutMultiplier !== null && Number(bet.cashOutMultiplier) > 0;
            return (
              <div
                key={bet.id}
                className={`spribe-bet-row${hasWon ? ' is-win' : ''}${bet.isYou ? ' is-you' : ''}`}
              >
                <div className="col-player">
                  <Avatar handle={bet.handle} />
                  <span className="player-handle">{bet.handle}</span>
                </div>
                <div className="col-bet">
                  {Number(bet.amount).toFixed(2)}
                </div>
                <div className="col-x">
                  {bet.cashOutMultiplier ? (
                    <span className="multiplier-pill">{Number(bet.cashOutMultiplier).toFixed(2)}x</span>
                  ) : (
                    <span className="muted-dash">—</span>
                  )}
                </div>
                <div className="col-win">
                  {bet.payout && Number(bet.payout) > 0 ? (
                    <span className="win-amount">{Number(bet.payout).toFixed(2)}</span>
                  ) : (
                    <span className="muted-dash">—</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Branding matching Spribe */}
      <div className="spribe-feed-footer">
        <div className="provably-fair">
          <span className="shield-icon">🛡️</span>
          <span>Provably Fair Game</span>
        </div>
        <div className="powered-by">
          Powered by <strong>SPRIBE</strong>
        </div>
      </div>
    </div>
  );
}
