export function MarqueeNotice() {
  // Temporarily hidden per user request
  return null;

  const noticeText =
    '🎉 CKASH WIN SPECIAL OFFER — Get 100% BONUS on your First Deposit! 💰 Refer a Friend & Get ৳500 Referral Bonus! 🎁 Join • Play • Refer • Enjoy More Rewards!';

  return (
    <div
      className="lobby-marquee-bar"
      style={{
        padding: '0 10px',
        marginTop: '8px',
        marginBottom: '4px',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <div
        className="flex items-center flex-1 min-w-0"
        style={{
          padding: '7px 10px',
          background: 'linear-gradient(90deg, rgb(11, 59, 54) 0%, rgb(14, 74, 68) 50%, rgb(11, 59, 54) 100%)',
          borderRadius: '8px',
          border: '1px solid rgba(46, 213, 115, 0.25)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <span style={{ fontSize: '15px', flexShrink: 0 }}>📢</span>
        <div className="overflow-hidden flex-1 marquee-track-container" style={{ overflow: 'hidden', flex: 1 }}>
          <div className="whitespace-nowrap animate-marquee marquee-track">
            <span
              className="text-[11px] font-bold marquee-content"
              style={{ color: 'rgb(255, 233, 168)', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap' }}
            >
              {noticeText}
            </span>
          </div>
        </div>
      </div>

      <a
        href="/ckash-gaming.apk"
        download="ckash-gaming.apk"
        title="Download APP"
        className="shrink-0 active:scale-90 transition-transform"
        style={{
          background: 'linear-gradient(135deg, #0e4b44, #082925)',
          border: '1px solid rgba(46, 213, 115, 0.4)',
          borderRadius: '8px',
          padding: '5px 7px',
          cursor: 'pointer',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: '3px',
          flexShrink: 0,
        }}
        onClick={(e) => {
          if (!e.currentTarget.getAttribute('href')?.endsWith('.apk')) {
            e.preventDefault();
            alert('অফিশিয়াল অ্যাপ ডাউনলোড শীঘ্রই শুরু হবে!');
          }
        }}
      >
        <span style={{ fontSize: '14px' }}>📲</span>
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#4ade80' }}>APP</span>
      </a>
    </div>
  );
}

