import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GAMES, PROVIDERS_CATALOG } from '../../data/games';
import { LobbyBannerSlider } from '../../components/LobbyBannerSlider';
import { MarqueeNotice } from '../../components/MarqueeNotice';
import { SuperWinJackpot } from '../../components/SuperWinJackpot';
import { LiveWinnersTicker } from '../../components/LiveWinnersTicker';
import { GameCard } from '../../components/GameCard';
import { ProviderSection } from '../../components/ProviderSection';
import { HomeReloadPopup } from '../../components/HomeReloadPopup';
import '../../styles/home.css';

const FIVE_CATEGORIES = [
  { key: 'popular', label: 'জনপ্রিয়', emoji: '🔥' },
  { key: 'slot', label: 'স্লট', emoji: '🎰' },
  { key: 'live', label: 'লাইভ', emoji: '🎥' },
  { key: 'crash', label: 'ক্র্যাশ', emoji: '✈️' },
  { key: 'sports', label: 'স্পোর্টস', emoji: '⚽' },
];

export function Home() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('popular');

  // Categorized games
  const popularGames = useMemo(() => GAMES.filter((g) => g.popular), []);
  const slotGames = useMemo(() => GAMES.filter((g) => g.cat === 'slot'), []);
  const liveGames = useMemo(() => GAMES.filter((g) => g.cat === 'live'), []);
  const crashGames = useMemo(() => GAMES.filter((g) => g.cat === 'crash'), []);
  const sportsGames = useMemo(() => GAMES.filter((g) => g.cat === 'sports'), []);

  const singleCategoryGames = useMemo(() => {
    if (activeCategory === 'popular' || activeCategory === 'all') return popularGames;
    return GAMES.filter((g) => g.cat === activeCategory);
  }, [activeCategory, popularGames]);

  const handleOpenGame = (game) => {
    if (!game) return;
    const resolved =
      game.to || game.url || game.link
        ? game
        : GAMES.find(
            (g) =>
              (game.key && g.key === game.key) ||
              (game.name && g.name.toLowerCase() === game.name.toLowerCase()),
          ) || game;

    if (resolved.to) {
      navigate(resolved.to);
    } else if (resolved.url || resolved.link) {
      const target = resolved.url || resolved.link;
      if (target.startsWith('http://') || target.startsWith('https://')) {
        window.location.href = target;
      } else {
        navigate(target);
      }
    }
    // If no link exists, simply do nothing (no modal)
  };

  const isMultiSectionLobby = activeCategory === 'popular' || activeCategory === 'all';

  return (
    <div
      className="w-full min-h-screen pb-20 home-casino-layout"
      style={{
        background: 'linear-gradient(rgb(10, 46, 59) 0%, rgb(6, 33, 43) 55%, rgb(4, 24, 32) 100%)',
        minHeight: '100vh',
        paddingBottom: '80px',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      <HomeReloadPopup />
      {/* 1. Hero Promo Carousel (354 / 132 aspect ratio) */}
      <LobbyBannerSlider />

      {/* 2. Scrolling Marquee Notice */}
      <MarqueeNotice />

      {/* 3. Super Win Jackpot Counter with 3D Flip Tiles */}
      <SuperWinJackpot />

      {/* 4. Dual Quick Actions (Deposit / Withdraw) */}
      <div
        className="grid grid-cols-2 gap-2"
        style={{
          padding: '8px 10px 0px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '8px',
          width: '100%',
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      >
        <button
          type="button"
          className="flex items-center justify-center gap-1.5 rounded-lg py-2 active:scale-95 transition-transform"
          style={{
            background: 'linear-gradient(rgb(14, 46, 42), rgb(10, 32, 29))',
            border: '1px solid rgba(80, 242, 193, 0.55)',
            boxShadow: 'rgba(0, 0, 0, 0.4) 0px 2px 8px',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
          onClick={() => navigate('/wallet')}
        >
          <span style={{ fontSize: '16px' }}>💳</span>
          <span
            className="text-[12px] font-bold"
            style={{ color: 'rgb(80, 242, 193)', fontSize: '12px', fontWeight: 700 }}
          >
            ডিপোজিট
          </span>
        </button>
        <button
          type="button"
          className="flex items-center justify-center gap-1.5 rounded-lg py-2 active:scale-95 transition-transform"
          style={{
            background: 'linear-gradient(rgb(14, 46, 42), rgb(10, 32, 29))',
            border: '1px solid rgba(80, 242, 193, 0.55)',
            boxShadow: 'rgba(0, 0, 0, 0.4) 0px 2px 8px',
            padding: '8px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            cursor: 'pointer',
          }}
          onClick={() => navigate('/wallet')}
        >
          <span style={{ fontSize: '16px' }}>🏧</span>
          <span
            className="text-[12px] font-bold"
            style={{ color: 'rgb(80, 242, 193)', fontSize: '12px', fontWeight: 700 }}
          >
            উত্তোলন
          </span>
        </button>
      </div>

      {/* 5. 5-Category Navigation Bar (Matching User HTML: জনপ্রিয়, স্লট, লাইভ, ক্র্যাশ, স্পোর্টস) */}
      <div style={{ marginTop: '8px', width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
        <div
          className="grid grid-cols-5"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, 1fr)',
            gap: '6px',
            padding: '0px 10px',
            width: '100%',
            maxWidth: '100%',
            boxSizing: 'border-box',
          }}
        >
          {FIVE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                className="relative overflow-hidden flex flex-col items-center justify-center w-full active:scale-95 transition-all"
                style={{
                  height: '58px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                  borderRadius: '8px',
                  background: 'rgb(13, 38, 35)',
                  border: isActive
                    ? '1px solid rgb(248, 193, 21)'
                    : '1px solid rgba(255, 255, 255, 0.06)',
                  boxShadow: 'rgba(0, 0, 0, 0.35) 0px 2px 6px',
                  cursor: 'pointer',
                  position: 'relative',
                }}
                onClick={() => setActiveCategory(cat.key)}
              >
                {isActive && <span className="animate-shimmer pointer-events-none" />}
                <span style={{ fontSize: '20px', lineHeight: 1 }}>{cat.emoji}</span>
                <span
                  className="leading-none"
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'rgb(255, 255, 255)',
                    lineHeight: 1,
                  }}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6. Green Gradient Divider Line */}
      <div
        style={{
          height: '1px',
          background:
            'linear-gradient(90deg, rgba(29, 158, 82, 0), rgb(29, 158, 82) 50%, rgba(29, 158, 82, 0))',
          margin: '8px 10px',
          maxWidth: 'calc(100% - 20px)',
          boxSizing: 'border-box',
        }}
      />

      {/* ═══ IF A SPECIFIC CATEGORY TAB IS CLICKED (SLOT, LIVE, CRASH, SPORTS) ═══ */}
      {!isMultiSectionLobby ? (
        <div style={{ padding: '0px 10px' }}>
          <div
            className="flex items-center justify-between mb-2"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md"
              style={{
                background: 'linear-gradient(90deg, rgb(29, 158, 82), rgb(11, 107, 58))',
                boxShadow: 'rgba(29, 158, 82, 0.35) 0px 2px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '5px 12px',
                borderRadius: '6px',
              }}
            >
              <span style={{ fontSize: '12px' }}>
                {FIVE_CATEGORIES.find((c) => c.key === activeCategory)?.emoji || '🎮'}
              </span>
              <span style={{ fontSize: '11px', fontWeight: 900, color: '#ffffff' }}>
                {FIVE_CATEGORIES.find((c) => c.key === activeCategory)?.label || ''} গেমস
              </span>
            </div>
            <button
              type="button"
              style={{
                background: 'transparent',
                border: 'none',
                fontSize: '11px',
                fontWeight: 700,
                color: '#38bdf8',
                cursor: 'pointer',
              }}
              onClick={() => setActiveCategory('popular')}
            >
              সব দেখুন ›
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-2 lobby-games-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
            }}
          >
            {singleCategoryGames.map((game) => (
              <GameCard key={game.key} game={game} onOpen={handleOpenGame} />
            ))}
          </div>
        </div>
      ) : (
        /* ═══ CONTINUOUS MULTI-SECTION LOBBY (MATCHING MOBILE CASINO APPS 100%) ═══ */
        <div
          className="space-y-4"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            width: '100%',
            maxWidth: '100%',
            overflowX: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* Section 1: 🔥 জনপ্রিয় গেমস (3-Column Grid of Popular Games) */}
          <div className="mt-2" style={{ padding: '0px 10px' }}>
            <div
              className="flex items-center justify-between mb-2"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '8px',
              }}
            >
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md"
                style={{
                  background: 'linear-gradient(90deg, rgb(29, 158, 82), rgb(11, 107, 58))',
                  boxShadow: 'rgba(29, 158, 82, 0.35) 0px 2px 8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 10px',
                  borderRadius: '6px',
                }}
              >
                <span style={{ fontSize: '12px' }}>🔥</span>
                <span style={{ fontSize: '11px', fontWeight: 900, color: '#ffffff' }}>
                  জনপ্রিয় গেমস
                </span>
              </div>
              <button
                type="button"
                className="text-[10px] font-bold active:scale-95 transition-all"
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '10px',
                  fontWeight: 700,
                  color: 'rgb(154, 184, 178)',
                  cursor: 'pointer',
                }}
                onClick={() => navigate('/games')}
              >
                আরো দেখুন ›
              </button>
            </div>

            <div
              className="grid grid-cols-3 gap-2 lobby-games-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
              }}
            >
              {popularGames.slice(0, 12).map((game) => (
                <GameCard key={game.key} game={game} onOpen={handleOpenGame} />
              ))}
            </div>
          </div>

          {/* Section 2: ✈️ ক্র্যাশ গেমস (3-Column Grid) */}
          {crashGames.length > 0 && (
            <div style={{ padding: '0px 10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <div
                  style={{
                    background: 'linear-gradient(90deg, #dc2626, #991b1b)',
                    boxShadow: 'rgba(220, 38, 38, 0.35) 0px 2px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '6px',
                  }}
                >
                  <span style={{ fontSize: '12px' }}>✈️</span>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#ffffff' }}>
                    ক্র্যাশ গেমস
                  </span>
                </div>
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: 'rgb(154, 184, 178)',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setActiveCategory('crash');
                  }}
                >
                  আরো দেখুন ›
                </button>
              </div>

              <div
                className="grid grid-cols-3 gap-2 lobby-games-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                }}
              >
                {crashGames.slice(0, 6).map((game) => (
                  <GameCard key={game.key} game={game} onOpen={handleOpenGame} />
                ))}
              </div>
            </div>
          )}

          {/* Section 3: 🎰 স্লট গেমস (3-Column Grid) */}
          {slotGames.length > 0 && (
            <div style={{ padding: '0px 10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <div
                  style={{
                    background: 'linear-gradient(90deg, #d97706, #92400e)',
                    boxShadow: 'rgba(217, 119, 6, 0.35) 0px 2px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '6px',
                  }}
                >
                  <span style={{ fontSize: '12px' }}>🎰</span>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#ffffff' }}>
                    স্লট গেমস
                  </span>
                </div>
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: 'rgb(154, 184, 178)',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setActiveCategory('slot');
                  }}
                >
                  আরো দেখুন ›
                </button>
              </div>

              <div
                className="grid grid-cols-3 gap-2 lobby-games-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                }}
              >
                {slotGames.slice(0, 6).map((game) => (
                  <GameCard key={game.key} game={game} onOpen={handleOpenGame} />
                ))}
              </div>
            </div>
          )}

          {/* Section 4: 🎥 লাইভ ক্যাসিনো (3-Column Grid) */}
          {liveGames.length > 0 && (
            <div style={{ padding: '0px 10px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <div
                  style={{
                    background: 'linear-gradient(90deg, #2563eb, #1e40af)',
                    boxShadow: 'rgba(37, 99, 235, 0.35) 0px 2px 8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '6px',
                  }}
                >
                  <span style={{ fontSize: '12px' }}>🎥</span>
                  <span style={{ fontSize: '11px', fontWeight: 900, color: '#ffffff' }}>
                    লাইভ ক্যাসিনো
                  </span>
                </div>
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '10px',
                    fontWeight: 700,
                    color: 'rgb(154, 184, 178)',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setActiveCategory('live');
                  }}
                >
                  আরো দেখুন ›
                </button>
              </div>

              <div
                className="grid grid-cols-3 gap-2 lobby-games-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '8px',
                }}
              >
                {liveGames.slice(0, 6).map((game) => (
                  <GameCard key={game.key} game={game} onOpen={handleOpenGame} />
                ))}
              </div>
            </div>
          )}

          {/* Section 5: Top Featured Provider Carousels (JILI & Spribe) */}
          {PROVIDERS_CATALOG?.JILI && (
            <ProviderSection
              providerName="JILI"
              providerData={PROVIDERS_CATALOG.JILI}
              onOpenGame={handleOpenGame}
              onViewAll={(p) => navigate(`/games?q=${encodeURIComponent(p)}`)}
            />
          )}

          {PROVIDERS_CATALOG?.Spribe && (
            <ProviderSection
              providerName="Spribe"
              providerData={PROVIDERS_CATALOG.Spribe}
              onOpenGame={handleOpenGame}
              onViewAll={(p) => navigate(`/games?q=${encodeURIComponent(p)}`)}
            />
          )}

          {/* Section 6: Live Recent Big Winners Ticker */}
          <div style={{ padding: '0 10px' }}>
            <LiveWinnersTicker />
          </div>

          {/* Section 7: Official Game Providers Bar */}
          <div
            style={{
              padding: '0 10px',
              marginBottom: '10px',
              width: '100%',
              maxWidth: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
              overflowX: 'hidden',
            }}
          >
            <div
              className="lobby-providers-section"
              style={{
                width: '100%',
                maxWidth: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div
                className="providers-title"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span>অফিসিয়াল গেম প্রোভাইডার্স</span>
                <span style={{ fontSize: '10px', color: '#38bdf8' }}>VERIFIED PARTNERS</span>
              </div>
              <div
                className="providers-list-scroll no-scrollbar"
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  display: 'flex',
                  gap: '8px',
                  overflowX: 'auto',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                {[
                  { name: 'Spribe', badge: 'PRO' },
                  { name: 'JILI', badge: 'HOT' },
                  { name: 'Evolution', badge: 'LIVE' },
                  { name: 'PG Soft', badge: '3D' },
                  { name: 'Pragmatic', badge: 'TOP' },
                  { name: 'Ezugi', badge: 'LIVE' },
                  { name: 'SmartSoft', badge: 'VIP' },
                  { name: 'JDB', badge: 'SLOT' },
                  { name: 'Fa Chai', badge: 'SLOT' },
                ].map((prov) => (
                  <button
                    key={prov.name}
                    type="button"
                    className="provider-badge-card"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: '#082630',
                      border: '1px solid #144957',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                    onClick={() => navigate(`/games?q=${encodeURIComponent(prov.name)}`)}
                  >
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: '#f8fafc',
                      }}
                    >
                      {prov.name}
                    </span>
                    <span
                      style={{
                        fontSize: '8px',
                        fontWeight: 900,
                        padding: '1px 4px',
                        borderRadius: '3px',
                        background: 'rgba(56, 189, 248, 0.2)',
                        color: '#38bdf8',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                      }}
                    >
                      {prov.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
