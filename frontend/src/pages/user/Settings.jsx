import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../../components/Icon';
import { UserSupportChatModal } from '../../components/UserSupportChatModal';
import '../../styles/accountPage.css';

/* Member-center grid. `to` = working route; `action` = modal/handler; no `to` = placeholder */
const MEMBER_ITEMS = [
  { label: 'পুরস্কার সেন্টার', icon: 'trophy', to: '/vip', badge: 2 },
  { label: 'বেটিং রেকর্ড', icon: 'clock-counter-clockwise', to: '/activity' },
  { label: 'লাভ এবং লস', icon: 'receipt', to: '/activity' },
  { label: 'জমা রেকর্ড', icon: 'coins', to: '/wallet' },
  { label: 'উত্তোলন রেকর্ড', icon: 'wallet', to: '/wallet' },
  { label: 'অ্যাকাউন্ট রেকর্ড', icon: 'cards', to: '/activity' },
  { label: 'আমার অ্যাকাউন্ট', icon: 'user-circle' },
  { label: 'সুরক্ষা কেন্দ্র', icon: 'lock-key' },
  { label: 'বন্ধুদের আমন্ত্রণ', icon: 'users', to: '/referrals' },
  { label: 'রিবেট', icon: 'coin', to: '/vip' },
  { label: 'মিশন', icon: 'gift', to: '/referrals' },
  { label: 'অভ্যন্তরীণ বার্তা', icon: 'bell', to: '/activity' },
  { label: 'পরামর্শ', icon: 'info' },
  { label: 'অ্যাপ', icon: 'desktop' },
  { label: 'কাস্টমার সার্ভিস', icon: 'broadcast', action: 'support' },
  { label: 'সহায়তা কেন্দ্র', icon: 'warning-circle', action: 'support' },
];

export function Settings() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [showBalance, setShowBalance] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  const handleRefresh = async () => {
    setSpinning(true);
    await refreshUser?.();
    setTimeout(() => setSpinning(false), 500);
  };

  const balance = Number(user.balance || 0).toFixed(2);
  const initial = (user.name || 'U').charAt(0).toUpperCase();

  return (
    <div className="acc-page">
      <div className="acc-topbar">
        <button type="button" className="acc-back" onClick={() => navigate(-1)} aria-label="Back">
          <Icon name="caret-left" size={22} />
        </button>
        <h1>আমার অ্যাকাউন্ট</h1>
      </div>

      <section className="acc-card">
        <div className="acc-card-medal" aria-hidden="true">
          <Icon name="crown" weight="fill" size={44} />
        </div>

        <div className="acc-card-head">
          <div className="acc-avatar">{initial}</div>
          <div className="acc-card-info">
            <span className="acc-vip">
              <Icon name="crown" weight="fill" size={12} /> VIP1
            </span>
            <div className="acc-name">{user.name}</div>
            <div className="acc-sub">Phone: {user.phone}</div>
            <div className="acc-sub">Status: {user.isActive ? 'Active' : 'Inactive'}</div>
          </div>
        </div>

        <div className="acc-balance-row">
          <div className="acc-balance">
            <span className="acc-balance-text">
              <span style={{ visibility: showBalance ? 'visible' : 'hidden' }}>{balance}</span>
              {!showBalance && <span className="acc-balance-mask">••••</span>}
            </span>
            <button
              type="button"
              className="acc-icon-btn"
              onClick={() => setShowBalance((v) => !v)}
              aria-label="Toggle balance"
            >
              <Icon name={showBalance ? 'eye' : 'eye-slash'} size={20} />
            </button>
          </div>
          <button
            type="button"
            className={`acc-icon-btn${spinning ? ' spin' : ''}`}
            onClick={handleRefresh}
            aria-label="Refresh balance"
          >
            <Icon name="clock-counter-clockwise" size={22} />
          </button>
        </div>

        <div className="acc-actions">
          <Link to="/wallet" className="acc-pill">জমা দিন</Link>
          <Link to="/wallet" className="acc-pill">উত্তোলন</Link>
          <Link to="/wallet" className="acc-pill">আমার কার্ড</Link>
        </div>
      </section>

      <div className="acc-section-title">
        <span>সদস্য সেন্টার</span>
      </div>

      <div className="acc-grid">
        {MEMBER_ITEMS.map((item) => {
          const inner = (
            <>
              <span className="acc-grid-icon">
                <Icon name={item.icon} weight="bold" size={28} />
                {item.badge ? <i className="acc-badge">{item.badge}</i> : null}
              </span>
              <span className="acc-grid-label">{item.label}</span>
            </>
          );
          if (item.to) {
            return (
              <Link key={item.label} to={item.to} className="acc-grid-item">
                {inner}
              </Link>
            );
          }
          return (
            <button
              key={item.label}
              type="button"
              className="acc-grid-item"
              onClick={() => {
                if (item.action === 'support') {
                  setSupportOpen(true);
                }
              }}
            >
              {inner}
            </button>
          );
        })}
      </div>

      <button className="u-logout-btn" type="button" onClick={logout}>
        <Icon name="sign-out" size={20} />
        Log out
      </button>

      {/* Customer Support Modal */}
      <UserSupportChatModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
      />
    </div>
  );
}
