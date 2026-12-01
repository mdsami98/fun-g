import { useEffect, useState } from 'react';

const INITIAL_WINNERS = [
  { id: 1, phone: '+88017***42', game: 'Aviator', amount: 14250, time: 'এইমাত্র' },
  { id: 2, phone: '+88019***18', game: 'Super Ace', amount: 8900, time: '১ মিনিট আগে' },
  { id: 3, phone: '+88018***77', game: 'Crazy Time', amount: 52400, time: '২ মিনিট আগে' },
  { id: 4, phone: '+88013***90', game: 'Money Coming', amount: 6500, time: '৩ মিনিট আগে' },
  { id: 5, phone: '+88016***55', game: 'Aviator', amount: 28100, time: '৪ মিনিট আগে' },
  { id: 6, phone: '+88017***83', game: 'Crazy777', amount: 11200, time: '৫ মিনিট আগে' },
];

const RANDOM_GAMES = ['Aviator', 'Super Ace', 'Crazy Time', 'Money Coming', 'Boxing King', 'Mines'];

export function LiveWinnersTicker() {
  const [winners, setWinners] = useState(INITIAL_WINNERS);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time live winner additions
      const randomPrefix = ['+88017', '+88019', '+88018', '+88013', '+88016'][Math.floor(Math.random() * 5)];
      const randomDigits = Math.floor(10 + Math.random() * 90);
      const randomGame = RANDOM_GAMES[Math.floor(Math.random() * RANDOM_GAMES.length)];
      const randomAmount = Math.floor(Math.random() * 45000 + 3500);

      const newWinner = {
        id: Date.now(),
        phone: `${randomPrefix}***${randomDigits}`,
        game: randomGame,
        amount: randomAmount,
        time: 'এইমাত্র',
      };

      setWinners((prev) => [newWinner, ...prev.slice(0, 5)]);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="live-winners-card">
      <div className="live-winners-header">
        <div className="live-winners-title">
          <span className="live-pulse-indicator" />
          <span>🏆 লাইভ উইনার্স (Recent Big Wins)</span>
        </div>
        <span className="live-badge">LIVE 24/7</span>
      </div>

      <div className="live-winners-list">
        {winners.map((winner) => (
          <div key={winner.id} className="live-winner-row">
            <div className="winner-user-col">
              <span className="winner-avatar">👤</span>
              <span className="winner-phone">{winner.phone}</span>
            </div>
            <div className="winner-game-col">
              <span className="winner-game-badge">{winner.game}</span>
            </div>
            <div className="winner-amount-col">
              <span className="winner-amount">+৳ {winner.amount.toLocaleString('en-US')}.০০</span>
              <span className="winner-time">{winner.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
