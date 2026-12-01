import planePng from '../images/plane.png';

/**
 * The Aviator Plane matching user's custom design screenshot.
 * The tail-bottom of the plane sits at (0, 0) and climbs along the tangent.
 */
export function FlightPlane({ customStyle = {} }) {
  return (
    <g id="spribe-flying-plane" className="aviator-plane" style={customStyle}>
      <g className="aviator-plane-body">
        {/* Plane image placed so the tail tip directly touches the curve apex (0, 0) */}
        <image
          id="spribe-plane-img"
          href={planePng}
          x="-1"
          y="-52"
          width="112"
          height="69.3"
          preserveAspectRatio="xMidYMid meet"
          className="aviator-plane-img"
        />
      </g>
    </g>
  );
}
