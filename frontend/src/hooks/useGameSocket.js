import { useCallback, useEffect, useRef, useState } from 'react';
import { createGameSocket } from '../api/socket';

const INITIAL_STATE = {
  connected: false,
  phase: null,
  roundId: null,
  bettingClosesAt: null,
  startedAt: null,
  multiplier: '1.00',
  crashPoint: null,
  history: [],
  myBet: null,
  myBets: { 1: null, 2: null },
  balance: null,
};

export function useGameSocket(accessToken) {
  const [state, setState] = useState(INITIAL_STATE);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = createGameSocket(accessToken);
    socketRef.current = socket;

    socket.on('connect', () => setState((s) => ({ ...s, connected: true })));
    socket.on('disconnect', () => setState((s) => ({ ...s, connected: false })));

    socket.on('game:snapshot', (snapshot) => {
      setState((s) => ({
        ...s,
        connected: true,
        phase: snapshot.round?.status ?? null,
        roundId: snapshot.round?.id ?? null,
        bettingClosesAt: snapshot.bettingClosesAt,
        startedAt: snapshot.startedAt,
        multiplier: snapshot.currentMultiplier,
        crashPoint: snapshot.round?.crashPoint ?? null,
        history: snapshot.history ?? [],
        myBet: snapshot.myBet,
        myBets: snapshot.myBets || { 1: snapshot.myBet, 2: null },
        balance: snapshot.balance,
      }));
    });

    socket.on('game:betting_opened', ({ roundId, bettingClosesAt }) => {
      setState((s) => ({
        ...s,
        phase: 'betting',
        roundId,
        bettingClosesAt,
        startedAt: null,
        multiplier: '1.00',
        crashPoint: null,
        myBet: null,
        myBets: { 1: null, 2: null },
      }));
    });

    socket.on('game:round_started', ({ roundId, startedAt }) => {
      setState((s) => (s.roundId === roundId ? { ...s, phase: 'running', startedAt } : s));
    });

    socket.on('game:tick', ({ roundId, multiplier }) => {
      setState((s) => (s.roundId === roundId ? { ...s, multiplier } : s));
    });

    socket.on('game:round_crashed', ({ roundId, crashPoint, crashedAt }) => {
      setState((s) => {
        if (s.roundId !== roundId) return s;
        const myBets = { ...s.myBets };
        Object.keys(myBets).forEach((k) => {
          if (myBets[k] && myBets[k].status === 'pending') {
            myBets[k] = { ...myBets[k], status: 'lost' };
          }
        });
        const myBet =
          s.myBet && s.myBet.status === 'pending' ? { ...s.myBet, status: 'lost' } : s.myBet;
        return {
          ...s,
          phase: 'crashed',
          crashPoint,
          multiplier: crashPoint,
          myBet,
          myBets,
          history: [{ roundId, crashPoint, crashedAt }, ...s.history].slice(0, 20),
        };
      });
    });

    socket.on('game:balance_update', ({ balance }) => {
      setState((s) => ({ ...s, balance }));
    });

    let timer = null;
    let fallbackTimer = null;

    const connectSocket = () => {
      if (socketRef.current && !socketRef.current.connected) {
        socket.connect();
      }
    };

    if (typeof document !== 'undefined' && document.readyState === 'complete') {
      timer = setTimeout(connectSocket, 60);
    } else if (typeof window !== 'undefined') {
      window.addEventListener('load', connectSocket, { once: true });
      fallbackTimer = setTimeout(connectSocket, 400);
    } else {
      socket.connect();
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
      if (typeof window !== 'undefined') {
        window.removeEventListener('load', connectSocket);
      }
      socket.disconnect();
      socketRef.current = null;
    };
  }, [accessToken]);

  const placeBet = useCallback((amount, panelIndex = 1) => {
    return new Promise((resolve) => {
      const socket = socketRef.current;
      if (!socket) return resolve({ ok: false, reason: 'NOT_CONNECTED' });
      socket.emit('placeBet', { amount, panelIndex }, (ack) => {
        if (ack?.ok) {
          setState((s) => ({
            ...s,
            myBet: ack.bet,
            myBets: { ...s.myBets, [panelIndex]: ack.bet },
            balance: ack.balance,
          }));
        }
        resolve(ack);
      });
    });
  }, []);

  const cashOut = useCallback((panelIndex = 1) => {
    return new Promise((resolve) => {
      const socket = socketRef.current;
      if (!socket) return resolve({ ok: false, reason: 'NOT_CONNECTED' });
      socket.emit('cashOut', { panelIndex }, (ack) => {
        if (ack?.ok) {
          setState((s) => {
            const pIdx = ack.panelIndex || panelIndex || 1;
            const targetBet = s.myBets?.[pIdx] || s.myBet;
            const updated = targetBet
              ? {
                  ...targetBet,
                  status: 'cashed_out',
                  cashOutMultiplier: ack.cashOutMultiplier,
                  payout: ack.payout,
                }
              : null;
            return {
              ...s,
              myBet: updated || s.myBet,
              myBets: { ...s.myBets, [pIdx]: updated },
              balance: ack.balance,
            };
          });
        }
        resolve(ack);
      });
    });
  }, []);

  return { ...state, placeBet, cashOut };
}
