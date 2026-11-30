import { useEffect, useRef, useState } from 'react';

const AVATARS = ['😎', '🧑‍🦱', '👩‍🦰', '🧔', '👨‍🦲', '👩‍🦳', '🕶️', '👨‍🚀', '👩‍🎤', '🧑‍💼', '👨‍🎨', '👩‍🚀'];
const HANDLE_PREFIXES = ['u', 'P', 'x', 'A', 'k', 'R', 'J', 'M', 'S', 'D'];
const DUMMY_COUNT = 30;
const MAX_TARGET_MULTIPLIER = 50;

function randomHandle() {
  const prefix = HANDLE_PREFIXES[Math.floor(Math.random() * HANDLE_PREFIXES.length)];
  const digit = Math.floor(Math.random() * 10);
  return `${prefix}***${digit}`;
}

function randomAvatar() {
  return AVATARS[Math.floor(Math.random() * AVATARS.length)];
}

function randomBetAmount() {
  const skewed = Math.random() * Math.random() * 2000;
  return Math.max(10, Math.round(skewed / 10) * 10);
}

function randomTargetMultiplier() {
  const r = Math.random();
  const target = Math.floor(100 / (1 - r)) / 100;
  return Math.min(target, MAX_TARGET_MULTIPLIER);
}

function generateDummies() {
  return Array.from({ length: DUMMY_COUNT }, (_, i) => ({
    id: `dummy-${i}-${Math.random().toString(36).slice(2, 7)}`,
    isYou: false,
    handle: randomHandle(),
    avatar: randomAvatar(),
    amount: randomBetAmount(),
    target: randomTargetMultiplier(),
    cashOutMultiplier: null,
    payout: null,
  }));
}

const YOU_AVATAR = '🧑';
const SESSION_TOP_CAP = 50;
const MIN_ROUND_BETS = 35;
const MAX_ROUND_BETS = 85;
const MAX_TOTAL_WIN_BDT = 85000;

function generateRoundConfig() {
  const totalCount = Math.floor(MIN_ROUND_BETS + Math.random() * (MAX_ROUND_BETS - MIN_ROUND_BETS + 1));
  const maxWinCap = Math.floor(25000 + Math.random() * (MAX_TOTAL_WIN_BDT - 25000 + 1));
  return { totalCount, maxWinCap };
}

export function useLiveBetsFeed(game) {
  const [allBets, setAllBets] = useState(() => generateDummies());
  const [previousBets, setPreviousBets] = useState([]);
  const [previousCrashPoint, setPreviousCrashPoint] = useState(null);
  const [sessionTopBets, setSessionTopBets] = useState([]);
  const [roundConfig, setRoundConfig] = useState(() => generateRoundConfig());
  const [previousRoundStats, setPreviousRoundStats] = useState(() => {
    const prevTotal = Math.floor(45 + Math.random() * 30);
    const prevRevealed = Math.floor(prevTotal * (0.65 + Math.random() * 0.22));
    const prevWin = Math.floor(18000 + Math.random() * 25000);
    return {
      revealedCount: prevRevealed,
      totalCount: prevTotal,
      totalWin: prevWin.toFixed(2),
    };
  });
  const [frozenStats, setFrozenStats] = useState(null);

  const lastRoundIdRef = useRef(game.roundId);
  const lastPhaseRef = useRef(game.phase);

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
      const ratio = Math.min(0.98, 1 - Math.exp(-0.72 * (m - 1)));
      const finalRevealed = Math.min(roundConfig.totalCount, Math.floor(roundConfig.totalCount * ratio));
      const finalWinVal = Math.min(MAX_TOTAL_WIN_BDT, roundConfig.maxWinCap * (finalRevealed / roundConfig.totalCount));
      const snap = {
        revealedCount: finalRevealed,
        totalCount: roundConfig.totalCount,
        totalWin: finalWinVal.toFixed(2),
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
    const m = Math.max(1, Number(game.multiplier || 1));
    const ratio = Math.min(0.98, 1 - Math.exp(-0.72 * (m - 1)));
    liveRevealedCount = Math.min(roundConfig.totalCount, Math.floor(roundConfig.totalCount * ratio));
    const winVal = Math.min(MAX_TOTAL_WIN_BDT, roundConfig.maxWinCap * (liveRevealedCount / roundConfig.totalCount));
    liveTotalWin = winVal.toFixed(2);
  } else if (game.phase === 'betting') {
    liveRevealedCount = 0;
    liveTotalWin = '0.00';
  }

  return {
    allBets,
    previousBets,
    previousCrashPoint,
    previousStats: previousRoundStats,
    topBets: sessionTopBets,
    stats: {
      revealedCount: liveRevealedCount,
      totalCount: roundConfig.totalCount,
      totalWin: liveTotalWin,
    },
  };
}
