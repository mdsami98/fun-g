import { useEffect, useRef, useState } from 'react';
import '../styles/gameMenu.css';

const ICONS = {
  sound: <path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z" />,
  music: <path d="M12 3v10.6A4 4 0 1 0 14 17V7h4V3h-6z" />,
  animation: (
    <path d="M9.5 4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 2a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm5 4.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z" opacity=".9" />
  ),
  star: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.4 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />,
  history: <path d="M12 4a8 8 0 1 1-7.7 10h2.1A6 6 0 1 0 6 9.5L8.5 12H3V6.5l1.9 1.9A8 8 0 0 1 12 4zm-1 4h1.8v4.2l3 1.8-.9 1.5L11 13V8z" />,
  limits: <path d="M3 6h18v12H3V6zm2 2v8h14V8H5zm7 1a3 3 0 1 1 0 6 3 3 0 0 1 0-6z" />,
  help: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm-1 10h2v2h-2v-2zm1-7a3 3 0 0 1 1 5.8V14h-2v-1.6l.8-.4A1.2 1.2 0 1 0 10.8 10H9a3 3 0 0 1 3-2z" />,
  rules: <path d="M6 3h8l5 5v13H6V3zm7 1.5V9h4.5L13 4.5zM8 12h8v1.6H8V12zm0 3.4h8V17H8v-1.6z" />,
  shield: <path d="M12 3l8 3v6c0 4.6-3.2 8.3-8 9.5C7.2 20.3 4 16.6 4 12V6l8-3zm0 2.1L6 7.4V12c0 3.6 2.4 6.6 6 7.6 3.6-1 6-4 6-7.6V7.4l-6-2.3zm-1 9.4l-2.5-2.5 1.4-1.4 1.1 1.1 3.1-3.1 1.4 1.4L11 14.5z" />,
  avatar: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 0 1 5.4 11.4A7 7 0 0 0 6.6 16.4 7 7 0 0 1 12 5zm0 2.5a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z" />,
};

function MenuIcon({ name }) {
  return (
    <svg className="gm-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`gm-toggle${checked ? ' on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className="gm-toggle-knob" />
    </button>
  );
}

const LINKS = [
  { key: 'free-bets', icon: 'star', label: 'Free Bets' },
  { key: 'bet-history', icon: 'history', label: 'My Bet History' },
  { key: 'limits', icon: 'limits', label: 'Game Limits' },
  { key: 'how-to-play', icon: 'help', label: 'How To Play' },
  { key: 'rules', icon: 'rules', label: 'Game Rules' },
  { key: 'fair', icon: 'shield', label: 'Provably Fair Settings' },
];

/** Dropdown opened by the hamburger icon. UI only for now. */
export function GameMenuPopup({ open, onClose, username = 'User', onSelect }) {
  const [sound, setSound] = useState(true);
  const [music, setMusic] = useState(true);
  const [animation, setAnimation] = useState(true);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (e) => {
      if (ref.current?.contains(e.target)) return;
      if (e.target.closest?.('.spribe-menu-btn')) return;
      onClose();
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="gm-popup" ref={ref} role="menu">
      <div className="gm-header">
        <div className="gm-user">
          <span className="gm-avatar">{String(username).charAt(0).toUpperCase()}</span>
          <span className="gm-username">{username}</span>
        </div>
        <button type="button" className="gm-change-avatar">
          <MenuIcon name="avatar" />
          <span>
            Change
            <br />
            Avatar
          </span>
        </button>
      </div>

      <div className="gm-section">
        <div className="gm-row">
          <MenuIcon name="sound" />
          <span className="gm-label">Sound</span>
          <Toggle checked={sound} onChange={setSound} label="Sound" />
        </div>
        <div className="gm-row">
          <MenuIcon name="music" />
          <span className="gm-label">Music</span>
          <Toggle checked={music} onChange={setMusic} label="Music" />
        </div>
        <div className="gm-row">
          <MenuIcon name="animation" />
          <span className="gm-label">Animation</span>
          <Toggle checked={animation} onChange={setAnimation} label="Animation" />
        </div>
      </div>

      <div className="gm-links">
        {LINKS.map((item) => (
          <button
            key={item.key}
            type="button"
            className="gm-row gm-link"
            onClick={() => {
              onSelect?.(item.key);
              onClose();
            }}
          >
            <MenuIcon name={item.icon} />
            <span className="gm-label">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
