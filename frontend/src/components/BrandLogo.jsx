import iconLogo from '../images/tk_icon_logo.png';
import textLogo from '../images/tk_text_logo.png';

export function BrandLogo({
  showIcon = true,
  showText = true,
  iconHeight = 32,
  textHeight = 22,
  className = '',
  style = {},
}) {
  return (
    <div
      className={`brand-logo-container flex items-center ${className}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        userSelect: 'none',
        ...style,
      }}
    >
      {showIcon && (
        <img
          src={iconLogo}
          alt="TK"
          className="brand-icon-logo shrink-0"
          style={{
            height: typeof iconHeight === 'number' ? `${iconHeight}px` : iconHeight,
            width: 'auto',
            objectFit: 'contain',
            filter: 'drop-shadow(0 2px 6px rgba(0, 0, 0, 0.4))',
          }}
        />
      )}
      {showText && (
        <img
          src={textLogo}
          alt="TKWIN09"
          className="brand-text-logo shrink-0"
          style={{
            height: typeof textHeight === 'number' ? `${textHeight}px` : textHeight,
            width: 'auto',
            objectFit: 'contain',
            filter: 'drop-shadow(0 2px 5px rgba(0, 0, 0, 0.5))',
          }}
        />
      )}
    </div>
  );
}

export default BrandLogo;
