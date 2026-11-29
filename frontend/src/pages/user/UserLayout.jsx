import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { AuthPromptModal } from '../../components/AuthPromptModal';
import { AppDownloadHeader } from '../../components/AppDownloadHeader';
import { SideDrawerMenu } from '../../components/SideDrawerMenu';
import { ReferralPromoModal } from '../../components/ReferralPromoModal';
import { NotificationBell } from '../../components/NotificationBell';
import { LuckySpinModal } from '../../components/LuckySpinModal';
import { UserSupportChatModal } from '../../components/UserSupportChatModal';
import { RedeemPromoModal } from '../../components/RedeemPromoModal';
import { Icon } from '../../components/Icon';


import '../../styles/userTheme.css';


/* Bottom nav: 5 top-level destinations, each icon + label (fill weight).
   The `center` item renders as the solid primary pill. */
const NAV_ITEMS = [
  { to: '/', label: 'হোম', icon: 'house', end: true, requiresAuth: false },
  { to: '/activity', label: 'অ্যাক্টিভিটি', icon: 'clock-counter-clockwise', requiresAuth: true },
  { to: '/referrals', label: 'আমন্ত্রণ', icon: 'share-network', requiresAuth: true, center: true, pulse: true },
  { to: '/wallet', label: 'Wallet', icon: 'wallet', requiresAuth: true },
  { to: '/account', label: 'Account', icon: 'user', requiresAuth: true },
];

function NavContent({ item }) {
  return (
    <>
      {item.center ? (
        <span className={`u-nav-center-btn${item.pulse ? ' u-nav-pulse' : ''}`}>
          <Icon name={item.icon} weight="fill" size={24} />
        </span>
      ) : (
        <span className="u-nav-icon">
          <Icon name={item.icon} weight="fill" size={24} />
        </span>
      )}
      <span className="u-nav-label">{item.label}</span>
    </>
  );
}

export function UserLayout() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const { isAuthenticated, user } = useAuth();
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [spinModalOpen, setSpinModalOpen] = useState(false);
  const [supportChatOpen, setSupportChatOpen] = useState(false);
  const [promoModalOpen, setPromoModalOpen] = useState(false);



  return (
    <div className="user-shell">
      <a className="u-skip-link" href="#main">
        Skip to content
      </a>

      <div className="user-shell-inner">
        {/* Top App Download Notice */}
        <AppDownloadHeader />

        {/* Main Header matching CkasH reference */}
        <header
          className="w-full u-app-header"
          style={{
            height: '52px',
            background: 'linear-gradient(rgb(11, 46, 59) 0%, rgb(6, 33, 43) 100%)',
            borderBottom: '1px solid rgba(248, 193, 21, 0.14)',
          }}
        >
          <div className="flex items-center gap-2 header-left-cluster">
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center active:scale-90 header-drawer-toggle"
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#7AE2A8"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </button>

            <Link
              to="/"
              className="truncate"
              style={{
                maxWidth: '150px',
                textDecoration: 'none',
                filter:
                  'drop-shadow(rgb(109, 74, 0) 0px 1px 0px) drop-shadow(rgb(61, 38, 0) 0px 2px 0px) drop-shadow(rgba(0, 0, 0, 0.6) 0px 3px 4px)',
              }}
              aria-label="CkasH — home"
            >
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: '"Trajan Pro", Cinzel, "Palatino Linotype", Palatino, Georgia, serif',
                  fontWeight: 700,
                  fontSize: '22px',
                  letterSpacing: '1px',
                  lineHeight: 1.1,
                  background:
                    'linear-gradient(rgb(255, 251, 232) 0%, rgb(255, 237, 174) 20%, rgb(249, 205, 69) 42%, rgb(181, 126, 16) 58%, rgb(255, 223, 125) 78%, rgb(122, 77, 0) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Ck
              </span>
              <span
                style={{
                  display: 'inline-block',
                  fontFamily: '"Trajan Pro", Cinzel, "Palatino Linotype", Palatino, Georgia, serif',
                  fontWeight: 700,
                  fontSize: '22px',
                  letterSpacing: '1px',
                  lineHeight: 1.1,
                  background:
                    'linear-gradient(rgb(255, 251, 232) 0%, rgb(255, 237, 174) 20%, rgb(249, 205, 69) 42%, rgb(181, 126, 16) 58%, rgb(255, 223, 125) 78%, rgb(122, 77, 0) 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                asH
              </span>
            </Link>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 header-right-cluster">
              <button
                type="button"
                className="header-spin-btn"
                onClick={() => setSpinModalOpen(true)}
                title="লাকি স্পিন হুইল"
                aria-label="Open Lucky Spin Wheel"
              >
                🎡
              </button>
              <NotificationBell />
              <Link
                to="/wallet"
                className="text-[11px] font-bold px-2.5 py-1.5 rounded-full relative overflow-hidden"
                style={{
                  background: 'rgba(0, 0, 0, 0.45)',
                  color: 'rgb(248, 193, 21)',
                  border: '1px solid rgba(248, 193, 21, 0.35)',
                  minWidth: '60px',
                  textAlign: 'center',
                  textDecoration: 'none',
                  display: 'inline-block',
                }}
              >
                <span className="animate-shimmer pointer-events-none" />
                ৳{user?.balance ? parseFloat(user.balance).toLocaleString() : '0'}
              </Link>
              <Link
                to="/account"
                className="w-8 h-8 rounded-full overflow-hidden active:scale-95 transition-transform relative"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1.5px solid rgba(248, 193, 21, 0.6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#0e3a47',
                  color: '#fbbf24',
                  fontWeight: 800,
                  fontSize: '13px',
                  textDecoration: 'none',
                }}
                aria-label="User account"
              >
                <span>{user?.name ? user.name.charAt(0).toUpperCase() : '👤'}</span>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 u-header-actions">
              <Link
                to="/login"
                className="text-[11px] font-bold px-3 py-1.5 rounded-lg text-white"
                style={{
                  border: '1px solid rgba(248, 193, 21, 0.5)',
                  color: '#f8c115',
                  textDecoration: 'none',
                  fontSize: '12px',
                  fontWeight: 700,
                }}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="text-[11px] font-bold px-3 py-1.5 rounded-lg"
                style={{
                  background: 'linear-gradient(rgb(255, 90, 90), rgb(200, 29, 0))',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontSize: '12px',
                  fontWeight: 800,
                  boxShadow: '0 2px 6px rgba(200, 29, 0, 0.4)',
                }}
              >
                Register
              </Link>
            </div>
          )}
        </header>

        <main className={`user-content ${isHome ? 'u-content-flush' : ''}`} id="main" tabIndex={-1}>
          <Outlet />
        </main>

        {isAuthenticated && (
          <button
            type="button"
            className="floating-spin-btn"
            onClick={() => setSpinModalOpen(true)}
            aria-label="Open Lucky Spin"
          >
            <span>🎡</span>
            <span>লাকি স্পিন</span>
          </button>
        )}

        <nav className="u-bottom-nav" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const className = `u-nav-link${item.center ? ' center' : ''}`;

            return item.requiresAuth && !isAuthenticated ? (
              <button
                key={item.to}
                type="button"
                className={className}
                onClick={() => setShowAuthPrompt(true)}
              >
                <NavContent item={item} />
              </button>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `${className}${isActive ? ' active' : ''}`}
              >
                <NavContent item={item} />
              </NavLink>
            );
          })}
        </nav>
      </div>

      <AuthPromptModal open={showAuthPrompt} onClose={() => setShowAuthPrompt(false)} />
      <SideDrawerMenu
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onOpenSpin={() => setSpinModalOpen(true)}
        onOpenSupport={() => setSupportChatOpen(true)}
        onOpenPromo={() => setPromoModalOpen(true)}
      />
      <ReferralPromoModal />
      <LuckySpinModal isOpen={spinModalOpen} onClose={() => setSpinModalOpen(false)} />
      <UserSupportChatModal isOpen={supportChatOpen} onClose={() => setSupportChatOpen(false)} />
      <RedeemPromoModal isOpen={promoModalOpen} onClose={() => setPromoModalOpen(false)} />
    </div>
  );
}



