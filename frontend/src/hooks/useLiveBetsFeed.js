import { useEffect, useRef, useState } from 'react';

const AVATARS = ['😎', '🧑‍🦱', '👩‍🦰', '🧔', '👨‍🦲', '👩‍🦳', '🕶️', '👨‍🚀', '👩‍🎤', '🧑‍💼', '👨‍🎨', '👩‍🚀'];
const HANDLE_PREFIXES = ['u', 'P', 'x', 'A', 'k', 'R', 'J', 'M', 'S', 'D'];
const DUMMY_COUNT = 30;
const MAX_TARGET_MULTIPLIER = 50;
const BETTING_COUNT_START = 500;
const DEFAULT_BETTING_MS = 7000;

function randomHandle() {
  const prefix = HANDLE_PREFIXES[Math.floor(Math.random() * HANDLE_PREFIXES.length)];
  const digit = Math.floor(Math.random() * 10);
  return `${prefix}***${digit}`;
}

function randomAvatar() {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}

// Solid, standard casino bet amounts in BDT (no strange amounts like 780, 810, 730, 110, 450)
const SOLID_BET_AMOUNTS = [
  50, 50, 50,
  100, 100, 100, 100,
  150,
  200, 200, 200,
  250,
  300, 300,
  350, 350,
  500, 500, 500,
  700, 700,
  750, 750,
  1000, 1000,
  1500,
  2000,
  2500,
  3000,
  5000,
];

function randomBetAmount() {
  return SOLID_BET_AMOUNTS[Math.floor(Math.random() * SOLID_BET_AMOUNTS.length)];
}

// Curated tiered targets spanning low to ultra-high multipliers so players cash out
// at all flight stages (including 15x, 23x, 25x, 28x, 35x+)
const DUMMY_TIER_TARGETS = [
  // Low tier (1.15x - 1.95x) - 8 players
  [1.15, 1.95, 8],
  // Sweet spot tier (2.05x - 4.80x) - 9 players
  [2.05, 4.80, 9],
  // Golden mid tier (5.10x - 9.80x) - 6 players
  [5.10, 9.80, 6],
  // High tier (10.50x - 24.50x) - 4 players (e.g. 14x, 18x, 23.4x)
  [10.50, 24.50, 4],
  // Mega tier (25.00x - 48.00x) - 3 players (e.g. 25.8x, 28.5x, 38x)
  [25.00, 48.00, 3],
];

function generateDummies() {
  const dummyList = [];
  let index = 0;

  for (const [min, max, count] of DUMMY_TIER_TARGETS) {
    const step = count > 1 ? (max - min) / (count - 1) : 0;
    for (let i = 0; i < count; i++) {
      const jitter = (Math.random() - 0.5) * (step * 0.4);
      const targetVal = Math.max(1.12, Math.round((min + i * step + jitter) * 100) / 100);

      dummyList.push({
        id: `dummy-${index}-${Math.random().toString(36).slice(2, 7)}`,
        isYou: false,
        handle: randomHandle(),
        avatar: randomAvatar(),
        amount: randomBetAmount(),
        target: targetVal,
        cashOutMultiplier: null,
        payout: null,
      });
      index++;
    }
  }

  return dummyList;
}

const YOU_AVATAR = '🧑';
const SESSION_TOP_CAP = 50;
const MIN_ROUND_BETS = 1450;
const MAX_ROUND_BETS = 4950;
const MIN_TOTAL_WIN_BDT = 250000;
const MAX_TOTAL_WIN_BDT = 950000;

function generateRoundConfig() {
  const totalCount = Math.floor(MIN_ROUND_BETS + Math.random() * (MAX_ROUND_BETS - MIN_ROUND_BETS + 1));
  const maxWinCap = Math.floor(MIN_TOTAL_WIN_BDT + Math.random() * (MAX_TOTAL_WIN_BDT - MIN_TOTAL_WIN_BDT + 1));
  return { totalCount, maxWinCap };
}

function computeRoundLiveStats(multiplier, totalCount) {
  const m = Math.max(1, Number(multiplier || 1));
  if (m <= 1.05) {
    return {
      revealedCount: 0,
      totalWin: '0.00',
    };
  }

  // Smooth withdrawal progress that climbs steadily without early caps
  const progress = Math.min(0.94, Math.log10(m) / (Math.log10(m) + 0.85));
  const revealedCount = Math.min(totalCount - 2, Math.max(1, Math.floor(totalCount * progress)));

  // Continuous payout growth: every fractional increase in multiplier raises total win
  const avgWinPerCashed = 160 + 130 * Math.pow(m, 0.65);
  const totalWinVal = revealedCount * avgWinPerCashed;

  return {
    revealedCount,
    totalWin: totalWinVal.toFixed(2),
  };
}

export function useLiveBetsFeed(game) {
  const [allBets, setAllBets] = useState(() => generateDummies());
  const [previousBets, setPreviousBets] = useState([]);
  const [previousCrashPoint, setPreviousCrashPoint] = useState(null);
  const [sessionTopBets, setSessionTopBets] = useState([]);
  const [roundConfig, setRoundConfig] = useState(() => generateRoundConfig());
  const [previousRoundStats, setPreviousRoundStats] = useState(() => {
    const prevTotal = Math.floor(1500 + Math.random() * 2500);
    const prevRevealed = Math.floor(prevTotal * (0.65 + Math.random() * 0.22));
    const prevWin = Math.floor(250000 + Math.random() * 350000);
    return {
      revealedCount: prevRevealed,
      totalCount: prevTotal,
      totalWin: prevWin.toFixed(2),
    };
  });
  const [frozenStats, setFrozenStats] = useState(null);

  const lastRoundIdRef = useRef(game.roundId);
  const lastPhaseRef = useRef(game.phase);

  // Betting window used to animate the bet counter (start -> betting closes)
  const [bettingNow, setBettingNow] = useState(() => Date.now());
  const [bettingWindow, setBettingWindow] = useState(() => ({
    start: Date.now(),
    end: Date.now() + DEFAULT_BETTING_MS,
  }));

  useEffect(() => {
    if (game.phase !== 'betting') return undefined;
    const start = Date.now();
    const closes = game.bettingClosesAt ? new Date(game.bettingClosesAt).getTime() : NaN;
    const end = Number.isFinite(closes) && closes > start ? closes : start + DEFAULT_BETTING_MS;
    setBettingWindow({ start, end });
    setBettingNow(start);
    const timer = setInterval(() => setBettingNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, [game.phase, game.roundId, game.bettingClosesAt]);

  // 1. New round -> fresh dummy pool and fresh round configuration
  useEffect(() => {
    if (game.roundId && game.roundId !== lastRoundIdRef.current) {
      lastRoundIdRef.current = game.roundId;
      setAllBets(generateDummies());
      setRoundConfig(generateRoundConfig());
      setFrozenStats(null);
    }
  }, [game.roundId]);

  // 2. Reveal dummy cash-outs as the live multiplier climbs
  useEffect(() => {
    if (game.phase !== 'running') return;
    const multiplier = Number(game.multiplier);
    if (!Number.isFinite(multiplier)) return;

    setAllBets((bets) =>
      bets.map((bet) => {
        if (bet.isYou || bet.cashOutMultiplier !== null) return bet;
        if (bet.target > multiplier) return bet;
        return {
          ...bet,
          cashOutMultiplier: bet.target.toFixed(2),
          payout: (bet.amount * bet.target).toFixed(2),
        };
      }),
    );
  }, [game.multiplier, game.phase]);

  // 3. Merge the real logged-in user's own bet as a "You" entry
  useEffect(() => {
    setAllBets((bets) => {
      const withoutYou = bets.filter((b) => !b.isYou);
      if (!game.myBet) {
        return withoutYou.length === bets.length ? bets : withoutYou;
      }
      const youEntry = {
        id: 'you',
        isYou: true,
        handle: 'You',
        avatar: YOU_AVATAR,
        amount: Number(game.myBet.amount),
        target: null,
        cashOutMultiplier: game.myBet.status === 'cashed_out' ? game.myBet.cashOutMultiplier : null,
        payout: game.myBet.status === 'cashed_out' ? game.myBet.payout : null,
      };
      return [youEntry, ...withoutYou];
    });
  }, [game.myBet]);

  // 4. Freeze final round list and stats when round crashes
  useEffect(() => {
    if (game.phase === 'crashed' && lastPhaseRef.current !== 'crashed') {
      setPreviousBets(allBets);
      setPreviousCrashPoint(game.crashPoint);

      const m = Math.max(1, Number(game.crashPoint ?? game.multiplier ?? 1));
      const stats = computeRoundLiveStats(m, roundConfig.totalCount);
      const snap = {
        revealedCount: stats.revealedCount,
        totalCount: roundConfig.totalCount,
        totalWin: stats.totalWin,
      };
      setFrozenStats(snap);
      setPreviousRoundStats(snap);

      const roundMax = game.crashPoint;
      const winners = allBets
        .filter((b) => b.cashOutMultiplier !== null)
        .map((b) => ({ ...b, id: `${b.id}-${game.roundId}`, roundMax }));

      if (winners.length > 0) {
        setSessionTopBets((prev) =>
          [...prev, ...winners].sort((a, b) => Number(b.payout) - Number(a.payout)).slice(0, SESSION_TOP_CAP),
        );
      }
    } else if (game.phase === 'betting') {
      setFrozenStats(null);
    }
    lastPhaseRef.current = game.phase;
  }, [game.phase, allBets, game.crashPoint, game.roundId, roundConfig]);

  // Calculate live revealed count and total win BDT
  let liveRevealedCount = 0;
  let liveTotalWin = '0.00';

  if (frozenStats) {
    liveRevealedCount = frozenStats.revealedCount;
    liveTotalWin = frozenStats.totalWin;
  } else if (game.phase === 'running') {
    const stats = computeRoundLiveStats(game.multiplier, roundConfig.totalCount);
    liveRevealedCount = stats.revealedCount;
    liveTotalWin = stats.totalWin;
  } else if (game.phase === 'betting') {
    liveRevealedCount = 0;
    liveTotalWin = '0.00';
  }

  // During the betting phase, count the total up from BETTING_COUNT_START and
  // land exactly on the round total right when betting closes.
  let displayTotalCount = roundConfig.totalCount;
  if (game.phase === 'betting' && !frozenStats) {
    const end = bettingWindow.end;
    const duration = Math.max(1, end - bettingWindow.start);
    const progress = Math.min(1, Math.max(0, (bettingNow - bettingWindow.start) / duration));
    const eased = 1 - Math.pow(1 - progress, 2);
    const from = Math.min(BETTING_COUNT_START, roundConfig.totalCount);
    displayTotalCount = Math.floor(from + (roundConfig.totalCount - from) * eased);
  } else if (game.phase === 'running' || frozenStats) {
    // While the plane flies (and after the crash) the left counter shows the bets
    // still riding, so it drops each time someone cashes out.
    displayTotalCount = Math.max(0, roundConfig.totalCount - liveRevealedCount);
  }

  return {
    allBets,
    previousBets,
    previousCrashPoint,
    previousStats: previousRoundStats,
    topBets: sessionTopBets,
    stats: {
      revealedCount: liveRevealedCount,
      totalCount: displayTotalCount,
      totalWin: liveTotalWin,
    },
  };
}
