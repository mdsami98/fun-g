import { useState } from 'react';

export function AppDownloadHeader() {
  // Temporarily hidden per user request
  return null;

  const [dismissed, setDismissed] = useState(false);
  const isInsideNativeApp = typeof window !== 'undefined' && Boolean(window.ReactNativeWebView);

  if (dismissed || isInsideNativeApp) return null;

  return (
    <div
      className="relative flex items-center gap-2 px-2 overflow-hidden app-download-topbar"
      style={{
        height: '46px',
        background: 'linear-gradient(90deg, rgb(26, 33, 43) 0%, rgb(35, 44, 56) 50%, rgb(26, 33, 43) 100%)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <span className="animate-shimmer pointer-events-none" />
      <span
        className="rounded-full overflow-hidden shrink-0"
        style={{
          width: '32px',
          height: '32px',
          border: '1.5px solid rgb(255, 255, 255)',
          boxShadow: 'rgba(255, 255, 255, 0.6) 0px 0px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
        }}
      >
        <span style={{ fontSize: '16px' }}>👑</span>
      </span>

      <div className="flex-1 min-w-0 leading-tight">
        <div
          className="font-black tracking-wide"
          style={{
            fontSize: '12px',
            color: 'rgb(255, 255, 255)',
            textShadow: 'rgba(0, 0, 0, 0.8) 0px 1px 3px',
            fontWeight: 800,
          }}
        >
          APP UP TO{' '}
          <span style={{ color: 'rgb(255, 224, 102)' }}>
            ৳888<span className="animate-arrow-nudge">&gt;&gt;&gt;</span>
          </span>
        </div>
        <div
          className="font-black tracking-widest"
          style={{
            fontSize: '10px',
            color: 'rgb(255, 255, 255)',
            lineHeight: 1.2,
            textShadow: 'rgba(0, 0, 0, 0.8) 0px 1px 2px',
            letterSpacing: '1px',
          }}
        >
          ★★★★★
        </div>
      </div>

      <a
        href="/ckash-gaming.apk"
        download="ckash-gaming.apk"
        className="font-black active:scale-95 transition-transform shrink-0"
        style={{
          fontSize: '12px',
          fontWeight: 900,
          color: 'rgb(58, 37, 0)',
          background: 'linear-gradient(rgb(255, 224, 102) 0%, rgb(248, 193, 21) 55%, rgb(216, 154, 0) 100%)',
          borderRadius: '20px',
          padding: '7px 16px',
          boxShadow: 'rgba(248, 193, 21, 0.5) 0px 2px 10px, rgba(255, 255, 255, 0.6) 0px 1px 2px inset',
          textDecoration: 'none',
          whiteSpace: 'nowrap',
        }}
        onClick={(e) => {
          if (!e.currentTarget.getAttribute('href')?.endsWith('.apk')) {
            e.preventDefault();
            alert('অফিশিয়াল অ্যান্ড্রয়েড অ্যাপ ডাউনলোড প্রস্তুত হচ্ছে!');
          }
        }}
      >
        ডাউনলোড করুন
      </a>

      <button
        type="button"
        className="rounded-full flex items-center justify-center shrink-0 active:scale-90"
        style={{
          width: '24px',
          height: '24px',
          background: 'rgba(255, 255, 255, 0.15)',
          border: 'none',
          borderRadius: '50%',
          cursor: 'pointer',
          padding: 0,
        }}
        onClick={() => setDismissed(true)}
        aria-label="Close download bar"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      </button>
    </div>
  );
}

