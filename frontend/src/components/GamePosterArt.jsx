/**
 * Authentic 3D Casino Poster Artworks
 * Renders high-fidelity, vibrant SVG artwork tailored for top casino games
 * matching the reference screenshot aesthetics (Aviator, Super Ace, Crazy Time, etc.)
 */
export function GamePosterArt({ game }) {
  const key = game.key;

  switch (key) {
    case 'aviator':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="av-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="50%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>
            <linearGradient id="av-jet" x1="0%" y1="0%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="40%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
            <linearGradient id="av-fire" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
            <filter id="av-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <rect width="200" height="200" fill="url(#av-bg)" />
          {/* Radial radar grid rings */}
          <circle cx="100" cy="100" r="75" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="100" cy="100" r="45" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
          {/* Red flight trajectory arc */}
          <path d="M 20 170 Q 70 150 110 95 T 175 40" fill="none" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" filter="url(#av-glow)" />
          {/* Jet thruster trail flame */}
          <polygon points="120,85 70,125 105,100" fill="url(#av-fire)" opacity="0.9" filter="url(#av-glow)" />
          {/* Supersonic red propeller plane */}
          <g transform="translate(130, 50) rotate(-35) scale(1.15)">
            {/* Plane body */}
            <path d="M -35,0 L 25,-4 Q 38,0 25,4 L -35,0 Z" fill="url(#av-jet)" />
            {/* Wings */}
            <path d="M -5,-25 L 10,-4 L -8,0 L -18,-22 Z" fill="#b91c1c" />
            <path d="M -5,25 L 10,4 L -8,0 L -18,22 Z" fill="#991b1b" />
            {/* Tail */}
            <polygon points="-30,-12 -22,-2 -32,-1" fill="#ef4444" />
            {/* Cockpit glass */}
            <ellipse cx="8" cy="-1" rx="9" ry="3.5" fill="#e0f2fe" opacity="0.9" />
            {/* Propeller front spinner */}
            <ellipse cx="30" cy="0" rx="3" ry="9" fill="#ffd700" />
          </g>
          {/* Multiplier pill HUD */}
          <g transform="translate(25, 25)">
            <rect width="68" height="22" rx="11" fill="rgba(0,0,0,0.6)" stroke="#ef4444" strokeWidth="1.5" />
            <text x="34" y="15" fill="#fef08a" fontSize="11" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
              100.00x
            </text>
          </g>
        </svg>
      );

    case 'super-ace':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sa-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#064e3b" />
              <stop offset="60%" stopColor="#047857" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
            <linearGradient id="sa-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#854d0e" />
            </linearGradient>
            <filter id="sa-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.7" />
            </filter>
          </defs>
          <rect width="200" height="200" fill="url(#sa-bg)" />
          {/* Golden ray rays in background */}
          <g opacity="0.15" fill="none" stroke="#fef08a" strokeWidth="1">
            <line x1="100" y1="100" x2="0" y2="0" />
            <line x1="100" y1="100" x2="200" y2="0" />
            <line x1="100" y1="100" x2="0" y2="200" />
            <line x1="100" y1="100" x2="200" y2="200" />
            <circle cx="100" cy="100" r="60" />
          </g>
          {/* Card 1: Red Ace */}
          <g transform="translate(60, 45) rotate(-16)" filter="url(#sa-shadow)">
            <rect width="65" height="95" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <text x="10" y="22" fill="#dc2626" fontSize="16" fontWeight="900" fontFamily="sans-serif">A</text>
            <path d="M 32 40 C 32 30, 20 28, 20 40 C 20 52, 32 60, 32 65 C 32 60, 44 52, 44 40 C 44 28, 32 30, 32 40 Z" fill="#dc2626" />
          </g>
          {/* Card 2: Golden Ace of Spades (Center) */}
          <g transform="translate(85, 35) rotate(12)" filter="url(#sa-shadow)">
            <rect width="70" height="100" rx="7" fill="url(#sa-gold)" stroke="#fef08a" strokeWidth="2.5" />
            <rect x="5" y="5" width="60" height="90" rx="4" fill="#0f172a" />
            <text x="14" y="24" fill="#fef08a" fontSize="17" fontWeight="900" fontFamily="sans-serif">A</text>
            {/* Spade symbol */}
            <path d="M 35 40 C 35 48, 22 55, 22 62 C 22 68, 29 70, 34 68 L 33 76 L 37 76 L 36 68 C 41 70, 48 68, 48 62 C 48 55, 35 48, 35 40 Z" fill="url(#sa-gold)" />
          </g>
          {/* Golden crown at top */}
          <path d="M 75 35 L 85 45 L 100 28 L 115 45 L 125 35 L 120 52 L 80 52 Z" fill="url(#sa-gold)" filter="url(#sa-shadow)" />
          {/* Floating gold coins */}
          <circle cx="45" cy="145" r="14" fill="url(#sa-gold)" stroke="#fff" strokeWidth="1" />
          <text x="45" y="150" fill="#78350f" fontSize="13" fontWeight="900" textAnchor="middle">$</text>
          <circle cx="155" cy="140" r="16" fill="url(#sa-gold)" stroke="#fff" strokeWidth="1" />
          <text x="155" y="146" fill="#78350f" fontSize="15" fontWeight="900" textAnchor="middle">★</text>
        </svg>
      );

    case 'money-coming':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="mc-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#713f12" />
              <stop offset="50%" stopColor="#ca8a04" />
              <stop offset="100%" stopColor="#451a03" />
            </linearGradient>
            <linearGradient id="mc-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#mc-bg)" />
          {/* Starburst rays */}
          <g opacity="0.25" fill="#fef08a">
            <polygon points="100,100 0,60 0,80" />
            <polygon points="100,100 0,120 0,140" />
            <polygon points="100,100 200,60 200,80" />
            <polygon points="100,100 200,120 200,140" />
            <polygon points="100,100 60,0 80,0" />
            <polygon points="100,100 120,0 140,0" />
          </g>
          {/* Golden Vault / Slot Machine Frame */}
          <rect x="25" y="45" width="150" height="95" rx="12" fill="#18181b" stroke="url(#mc-gold)" strokeWidth="4" />
          {/* 3 Slot Reels */}
          <rect x="36" y="55" width="38" height="75" rx="6" fill="#27272a" stroke="#ca8a04" strokeWidth="1.5" />
          <text x="55" y="103" fill="#ef4444" fontSize="22" fontWeight="900" textAnchor="middle">10x</text>
          <rect x="81" y="55" width="38" height="75" rx="6" fill="#27272a" stroke="#ca8a04" strokeWidth="1.5" />
          <text x="100" y="104" fill="#22c55e" fontSize="22" fontWeight="900" textAnchor="middle">50x</text>
          <rect x="126" y="55" width="38" height="75" rx="6" fill="#27272a" stroke="#ca8a04" strokeWidth="1.5" />
          <text x="145" y="105" fill="#fbbf24" fontSize="20" fontWeight="900" textAnchor="middle">500x</text>
          {/* Cash & Gold Coins Heap at bottom */}
          <ellipse cx="100" cy="155" rx="75" ry="25" fill="#09090b" opacity="0.6" />
          <rect x="50" y="145" width="40" height="18" rx="3" fill="#15803d" stroke="#86efac" strokeWidth="1" />
          <text x="70" y="158" fill="#fff" fontSize="10" fontWeight="800" textAnchor="middle">৳৳৳</text>
          <circle cx="125" cy="152" r="14" fill="url(#mc-gold)" stroke="#fff" strokeWidth="1" />
          <text x="125" y="157" fill="#713f12" fontSize="12" fontWeight="900" textAnchor="middle">💰</text>
        </svg>
      );

    case 'crazy-time':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ct-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4c1d95" />
              <stop offset="50%" stopColor="#701a75" />
              <stop offset="100%" stopColor="#2e1065" />
            </linearGradient>
            <linearGradient id="ct-wheel-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffd700" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#ct-bg)" />
          {/* Sparkling disco star bursts */}
          <circle cx="100" cy="95" r="78" fill="url(#ct-wheel-gold)" />
          <circle cx="100" cy="95" r="70" fill="#09090b" />
          {/* Wheel colorful pie slices */}
          <g transform="translate(100, 95)">
            <path d="M 0 0 L 0 -68 A 68 68 0 0 1 48 -48 Z" fill="#ef4444" />
            <path d="M 0 0 L 48 -48 A 68 68 0 0 1 68 0 Z" fill="#3b82f6" />
            <path d="M 0 0 L 68 0 A 68 68 0 0 1 48 48 Z" fill="#eab308" />
            <path d="M 0 0 L 48 48 A 68 68 0 0 1 0 68 Z" fill="#10b981" />
            <path d="M 0 0 L 0 68 A 68 68 0 0 1 -48 48 Z" fill="#ec4899" />
            <path d="M 0 0 L -48 48 A 68 68 0 0 1 -68 0 Z" fill="#8b5cf6" />
            <path d="M 0 0 L -68 0 A 68 68 0 0 1 -48 -48 Z" fill="#f97316" />
            <path d="M 0 0 L -48 -48 A 68 68 0 0 1 0 -68 Z" fill="#06b6d4" />
            {/* Center wheel gold hub */}
            <circle cx="0" cy="0" r="22" fill="url(#ct-wheel-gold)" stroke="#fff" strokeWidth="2" />
            <text x="0" y="5" fill="#4c1d95" fontSize="13" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
              LIVE
            </text>
          </g>
          {/* Top golden pointer flapper */}
          <polygon points="100,18 92,38 108,38" fill="#ffd700" stroke="#78350f" strokeWidth="1.5" />
          {/* Confetti specs */}
          <circle cx="35" cy="35" r="3" fill="#f43f5e" />
          <circle cx="165" cy="40" r="3.5" fill="#38bdf8" />
          <circle cx="170" cy="155" r="3" fill="#facc15" />
          <circle cx="30" cy="160" r="3" fill="#a855f7" />
        </svg>
      );

    case 'boxing-king':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="bk-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#18181b" />
            </linearGradient>
            <linearGradient id="bk-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#bk-bg)" />
          {/* Ring ropes in perspective */}
          <line x1="10" y1="60" x2="190" y2="60" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
          <line x1="10" y1="90" x2="190" y2="90" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
          <line x1="10" y1="120" x2="190" y2="120" stroke="rgba(255,255,255,0.2)" strokeWidth="3" />
          {/* Golden Boxing Gloves colliding */}
          <g transform="translate(68, 85) rotate(-20)">
            <ellipse cx="0" cy="0" rx="28" ry="24" fill="#dc2626" stroke="#fef08a" strokeWidth="2.5" />
            <path d="M 12 -12 Q 22 -4 16 12 L 0 10 Z" fill="#ef4444" />
            <rect x="-26" y="16" width="34" height="14" rx="4" fill="#f8fafc" stroke="#dc2626" strokeWidth="1.5" />
          </g>
          <g transform="translate(132, 75) rotate(25)">
            <ellipse cx="0" cy="0" rx="28" ry="24" fill="url(#bk-gold)" stroke="#ffffff" strokeWidth="2.5" />
            <path d="M -12 -12 Q -22 -4 -16 12 L 0 10 Z" fill="#eab308" />
            <rect x="-8" y="16" width="34" height="14" rx="4" fill="#18181b" stroke="#eab308" strokeWidth="1.5" />
          </g>
          {/* Impact sparks */}
          <polygon points="100,60 104,75 120,78 106,85 110,102 98,90 85,98 92,84 78,76 94,74" fill="#fde047" />
          {/* Championship Belt banner */}
          <g transform="translate(45, 145)">
            <rect width="110" height="28" rx="6" fill="#09090b" stroke="url(#bk-gold)" strokeWidth="2" />
            <text x="55" y="19" fill="#fde047" fontSize="12" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
              CHAMPION
            </text>
          </g>
        </svg>
      );

    case 'crazy777':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="c7-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#042f2e" />
              <stop offset="50%" stopColor="#115e59" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="c7-neon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="40%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#c7-bg)" />
          {/* Fire flames behind 777 */}
          <path d="M 40 160 Q 60 70 80 120 Q 100 40 120 120 Q 140 70 160 160 Z" fill="rgba(239, 68, 68, 0.3)" />
          <path d="M 55 160 Q 80 85 100 130 Q 120 85 145 160 Z" fill="rgba(249, 115, 22, 0.4)" />
          {/* Triple 777 Neon Letters */}
          <g transform="translate(100, 105)">
            {/* 7 Left */}
            <text x="-48" y="15" fill="#f87171" fontSize="62" fontWeight="900" fontFamily="impact, sans-serif" opacity="0.8">7</text>
            <text x="-48" y="15" fill="url(#c7-neon)" fontSize="60" fontWeight="900" fontFamily="impact, sans-serif">7</text>
            {/* 7 Center (Large) */}
            <text x="0" y="20" fill="#facc15" fontSize="82" fontWeight="900" fontFamily="impact, sans-serif" textAnchor="middle" opacity="0.9">7</text>
            <text x="0" y="20" fill="url(#c7-neon)" fontSize="80" fontWeight="900" fontFamily="impact, sans-serif" textAnchor="middle">7</text>
            {/* 7 Right */}
            <text x="48" y="15" fill="#f87171" fontSize="62" fontWeight="900" fontFamily="impact, sans-serif" textAnchor="end" opacity="0.8">7</text>
            <text x="48" y="15" fill="url(#c7-neon)" fontSize="60" fontWeight="900" fontFamily="impact, sans-serif" textAnchor="end">7</text>
          </g>
          {/* Retro Neon Frame Border */}
          <rect x="20" y="25" width="160" height="150" rx="14" fill="none" stroke="#2dd4bf" strokeWidth="2.5" strokeDasharray="8 6" />
        </svg>
      );

    case 'mines':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="mi-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="60%" stopColor="#312e81" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="mi-star" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
            <filter id="mi-glow">
              <feGaussianBlur stdDeviation="5" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="200" height="200" fill="url(#mi-bg)" />
          {/* Glowing Golden Diamond Star (Left) */}
          <g transform="translate(65, 80) scale(1.1)" filter="url(#mi-glow)">
            <polygon points="0,-35 9,-10 35,-10 14,8 22,32 0,16 -22,32 -14,8 -35,-10 -9,-10" fill="url(#mi-star)" stroke="#fff" strokeWidth="1.5" />
          </g>
          {/* Spiked Naval Mine (Right) */}
          <g transform="translate(140, 110)">
            <circle cx="0" cy="0" r="30" fill="#18181b" stroke="#64748b" strokeWidth="3" />
            {/* Spikes */}
            <line x1="0" y1="-30" x2="0" y2="-45" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            <line x1="30" y1="0" x2="45" y2="0" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            <line x1="0" y1="30" x2="0" y2="45" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            <line x1="-30" y1="0" x2="-45" y2="0" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            <line x1="21" y1="21" x2="33" y2="33" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="-21" y1="-21" x2="-33" y2="-33" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
            {/* Red flashing warning light in center */}
            <circle cx="0" cy="0" r="8" fill="#ef4444" filter="url(#mi-glow)" />
          </g>
        </svg>
      );

    case 'plinko':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="pl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#020617" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#pl-bg)" />
          {/* Pyramid Pegs */}
          <g fill="#94a3b8">
            <circle cx="100" cy="35" r="3.5" />
            <circle cx="85" cy="55" r="3.5" /><circle cx="115" cy="55" r="3.5" />
            <circle cx="70" cy="75" r="3.5" /><circle cx="100" cy="75" r="3.5" /><circle cx="130" cy="75" r="3.5" />
            <circle cx="55" cy="95" r="3.5" /><circle cx="85" cy="95" r="3.5" /><circle cx="115" cy="95" r="3.5" /><circle cx="145" cy="95" r="3.5" />
            <circle cx="40" cy="115" r="3.5" /><circle cx="70" cy="115" r="3.5" /><circle cx="100" cy="115" r="3.5" /><circle cx="130" cy="115" r="3.5" /><circle cx="160" cy="115" r="3.5" />
          </g>
          {/* Bouncing Golden Balls with light glow */}
          <circle cx="95" cy="65" r="8" fill="#fde047" stroke="#fff" strokeWidth="1.5" />
          <circle cx="125" cy="105" r="7.5" fill="#f97316" stroke="#fff" strokeWidth="1.5" />
          {/* Bottom Multiplier Buckets */}
          <g transform="translate(25, 145)">
            <rect x="0" y="0" width="26" height="22" rx="4" fill="#dc2626" />
            <text x="13" y="15" fill="#fff" fontSize="9" fontWeight="800" textAnchor="middle">100x</text>
            <rect x="31" y="0" width="26" height="22" rx="4" fill="#ea580c" />
            <text x="44" y="15" fill="#fff" fontSize="9" fontWeight="800" textAnchor="middle">18x</text>
            <rect x="62" y="0" width="26" height="22" rx="4" fill="#16a34a" />
            <text x="75" y="15" fill="#fff" fontSize="9" fontWeight="800" textAnchor="middle">1.2x</text>
            <rect x="93" y="0" width="26" height="22" rx="4" fill="#ea580c" />
            <text x="106" y="15" fill="#fff" fontSize="9" fontWeight="800" textAnchor="middle">18x</text>
            <rect x="124" y="0" width="26" height="22" rx="4" fill="#dc2626" />
            <text x="137" y="15" fill="#fff" fontSize="9" fontWeight="800" textAnchor="middle">100x</text>
          </g>
        </svg>
      );

    case 'teenpatti':
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="tp-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4a044e" />
              <stop offset="60%" stopColor="#701a75" />
              <stop offset="100%" stopColor="#2e1065" />
            </linearGradient>
            <linearGradient id="tp-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#tp-bg)" />
          {/* Fan of 3 Cards */}
          <g transform="translate(60, 50) rotate(-22)">
            <rect width="55" height="85" rx="5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
            <text x="8" y="20" fill="#dc2626" fontSize="14" fontWeight="900">K</text>
            <text x="27" y="52" fill="#dc2626" fontSize="24" textAnchor="middle">♥</text>
          </g>
          <g transform="translate(85, 40) rotate(0)">
            <rect width="55" height="85" rx="5" fill="#f8fafc" stroke="url(#tp-gold)" strokeWidth="2.5" />
            <text x="8" y="20" fill="#dc2626" fontSize="14" fontWeight="900">A</text>
            <text x="27" y="52" fill="#dc2626" fontSize="26" textAnchor="middle">♦</text>
          </g>
          <g transform="translate(110, 50) rotate(22)">
            <rect width="55" height="85" rx="5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="2" />
            <text x="8" y="20" fill="#09090b" fontSize="14" fontWeight="900">Q</text>
            <text x="27" y="52" fill="#09090b" fontSize="24" textAnchor="middle">♠</text>
          </g>
          {/* Glowing casino chip stacks at front */}
          <ellipse cx="70" cy="155" rx="22" ry="10" fill="#dc2626" stroke="#fef08a" strokeWidth="1.5" />
          <ellipse cx="70" cy="148" rx="22" ry="10" fill="#dc2626" stroke="#fef08a" strokeWidth="1.5" />
          <ellipse cx="130" cy="155" rx="22" ry="10" fill="#2563eb" stroke="#fef08a" strokeWidth="1.5" />
          <ellipse cx="130" cy="148" rx="22" ry="10" fill="#2563eb" stroke="#fef08a" strokeWidth="1.5" />
        </svg>
      );

    default:
      // High-grade fallback with geometric luxury casino pattern
      const hue = (game.name.length * 37) % 360;
      return (
        <svg viewBox="0 0 200 200" className="poster-art-svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id={`def-bg-${key}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={`hsl(${hue}, 65%, 22%)`} />
              <stop offset="60%" stopColor={`hsl(${(hue + 40) % 360}, 75%, 28%)`} />
              <stop offset="100%" stopColor="#051017" />
            </linearGradient>
            <linearGradient id={`def-gold-${key}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffd700" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill={`url(#def-bg-${key})`} />
          {/* Diamond overlay pattern */}
          <g opacity="0.1" stroke="#fff" strokeWidth="1" fill="none">
            <polygon points="100,20 180,100 100,180 20,100" />
            <polygon points="100,45 155,100 100,155 45,100" />
          </g>
          {/* Central 3D Crown / Badge Embelm */}
          <circle cx="100" cy="90" r="42" fill="rgba(0,0,0,0.4)" stroke={`url(#def-gold-${key})`} strokeWidth="3" />
          <polygon points="100,62 110,78 128,80 114,94 118,112 100,102 82,112 86,94 72,80 90,78" fill={`url(#def-gold-${key})`} />
          {/* Provider pill tag */}
          <g transform="translate(60, 142)">
            <rect width="80" height="20" rx="10" fill="rgba(0,0,0,0.6)" stroke={`url(#def-gold-${key})`} strokeWidth="1" />
            <text x="40" y="14" fill="#fef08a" fontSize="10" fontWeight="900" fontFamily="sans-serif" textAnchor="middle">
              {game.provider}
            </text>
          </g>
        </svg>
      );
  }
}
