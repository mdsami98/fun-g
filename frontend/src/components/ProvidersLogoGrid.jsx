import '../styles/providerLogos.css';

/**
 * Drop real logo files into src/images/providers/ named after the slug
 * (e.g. jili.png, pg-soft.svg, spribe.png). Any provider without a file
 * falls back to its name rendered as a text wordmark.
 */
const logoFiles = import.meta.glob('../images/providers/*.{png,jpg,jpeg,svg,webp}', {
  eager: true,
  import: 'default',
});

const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const logoBySlug = Object.fromEntries(
  Object.entries(logoFiles).map(([path, url]) => [
    path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase(),
    url,
  ]),
);

export const OFFICIAL_PROVIDERS = [
  'Ameba', 'TPG', 'Pragmatic Play', 'Caleta', 'Microgaming', 'NetEnt',
  'JDB', 'GamePlay', 'Booming Games', 'PG Soft', 'Mega', 'Joker',
  'JILI', 'Fa Chai', 'Spadegaming', 'AskMeSlot', 'FTG', 'KA Gaming',
  'BNG', 'Playstar', 'Yellow Bat', 'First Person', 'Big Time Gaming', 'Nolimit City',
  'Red Tiger', 'Spribe', 'BT Gaming', 'Gemini', 'AvatarUX', 'Relax Gaming',
  'Hacksaw Gaming', 'SmartSoft', 'Naga Games', 'Yggdrasil', 'Fast Spin', 'NextSpin',
  'Live22', 'Octoplay', 'Amigo Gaming', 'BGaming', 'VA Gaming', 'Pascal Gaming',
  'SG Games', 'EGT Digital', 'Maha Gaming', 'Balson Games', 'Evoplay', 'Mazdan',
  'King Midas', 'Playtech', 'Aviatrix', 'iNOUT', 'Megawin', 'AA Gaming',
  'Ideal Gaming', 'Hooray Gaming', 'Funky Games', 'SA Gaming', 'Sexy', 'Evolution',
  'Ezugi', 'BTi', 'Lucky', 'FB Sports', 'TF Gaming', 'SV388', 'TC Gaming',
];

/** Full "all providers" logo grid shown at the bottom of the home page. */
export function ProvidersLogoGrid() {
  return (
    <div className="pl-section">
      <div className="pl-title">
        <span>অফিসিয়াল গেম প্রোভাইডার্স</span>
        <span className="pl-sub">VERIFIED PARTNERS</span>
      </div>
      <div className="pl-grid">
        {OFFICIAL_PROVIDERS.map((name) => {
          const logo = logoBySlug[slugify(name)];
          return (
            <div key={name} className="pl-item" aria-label={name}>
              {logo ? (
                <img src={logo} alt={name} className="pl-logo" loading="lazy" />
              ) : (
                <span className="pl-wordmark">{name}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
