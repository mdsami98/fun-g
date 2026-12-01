/* ============================================================
   AVIATOR FLIGHT PATH — geometry only, no React, no styling.

   Everything here works in PIXELS, not in a stretched viewBox. The
   canvas SVG used to be drawn with preserveAspectRatio="none", which
   scales x and y by different factors; that is fine for a plain stroke
   but wrong the moment the shape needs perpendicular offsets — a
   tapered ribbon would come out skewed, and its thickness would change
   with the canvas aspect. Working in pixels keeps the ribbon's width
   true and lets the arrowhead share the same coordinate space, which
   is what keeps the two visually welded together.
   ============================================================ */

/* Saturation caps for the arrow / plane tip, as a % of the canvas.
   The plane climbs into the cruising zone (~78% across, ~58% high)
   and stays within safe viewport boundaries even at 100x+ */
const X_MAX = 78;
const Y_MAX = 58;
const KX = 0.90;
const KY = 0.62;

/* Bézier control point placement, as a fraction of the span from the
   origin to the tip. Sweeps smoothly up like Spribe reference. */
const CTRL_X = 0.56;
const CTRL_Y = 0.12;

/* Ribbon width: slightly more pronounced like the crisp red border line */
const HALF_W_START = 1.0;
const HALF_W_END = 3.5;
const TAPER_EXP = 1.1;

/* Arrowhead, in px, measured from the curve's end point along the
   tangent. The end point sits on the arrow's BACK EDGE, not at its
   centre: the head extends forward along the curve (a safe direction,
   into open box) and only its barbs reach sideways. Straddling the end
   point instead would hang the rear barbs behind and below it, which is
   what pokes through the floor when the arrow is parked at the corner. */
const ARROW_LEN = 17;
const ARROW_WING = 10.5;
const ARROW_NOTCH = 4.5;

/* The curve STARTS AT THE CORNER. Only a hair of inset, to keep the
   ribbon's own width from bleeding through the canvas's rounded edge. */
const ORIGIN_INSET = 2;

/* The arrowhead is drawn AROUND the curve's end point, so parking the tip
   on the origin would push its barbs outside the box. Rather than moving
   the origin (which visibly detaches the tail from the corner), the TIP
   gets a floor: at 1.00x it already sits ARROW_CLEARANCE along the curve,
   leaving a short stub of tail behind it — exactly how the reference
   looks at x1.00. The tail still starts at 0,0. */
/* With the back edge on the end point, the furthest the head reaches
   away from the curve is one wing. Clearing that on each axis is enough
   to keep the parked arrow inside the corner. */
const ARROW_CLEARANCE = ARROW_WING + 1.5;

const SAMPLES = 56;

/** Axis progress at an elapsed-parameter t (t = multiplier - 1). */
function progressAt(t) {
  return { fx: 1 - Math.exp(-KX * t), fy: 1 - Math.exp(-KY * t) };
}

/** Progress along each axis for a given multiplier. 1.00x → 0. */
export function flightProgress(multiplier) {
  return progressAt(Math.max(0, Number(multiplier || 1) - 1));
}

/**
 * Head start: the t at which the tip is ARROW_CLEARANCE px from the
 * origin. Distance grows monotonically in t, so a plain bisection is
 * exact enough and costs ~30 exp() calls per frame.
 */
function headStart(spanX, spanY) {
  /* Clearance is needed on EACH axis independently, not as a straight-line
     distance: the curve leaves the origin at a shallow angle, so travelling
     far enough diagonally still leaves the arrow only a few px above the
     floor. Gate on the slower axis. */
  const distAt = (t) => {
    const { fx, fy } = progressAt(t);
    return Math.min(spanX * fx, spanY * fy);
  };
  let lo = 0;
  let hi = 1;
  while (distAt(hi) < ARROW_CLEARANCE && hi < 64) hi *= 2;
  for (let i = 0; i < 30; i += 1) {
    const mid = (lo + hi) / 2;
    if (distAt(mid) < ARROW_CLEARANCE) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Tip position as a % of the box, bottom-left origin. Exported for tests. */
export function flightPoint(multiplier) {
  const { fx, fy } = flightProgress(multiplier);
  return { x: X_MAX * fx, y: Y_MAX * fy };
}

function quadAt(o, c, p, t) {
  const u = 1 - t;
  return {
    x: u * u * o.x + 2 * u * t * c.x + t * t * p.x,
    y: u * u * o.y + 2 * u * t * c.y + t * t * p.y,
  };
}

function quadTangent(o, c, p, t) {
  const u = 1 - t;
  return {
    x: 2 * u * (c.x - o.x) + 2 * t * (p.x - c.x),
    y: 2 * u * (c.y - o.y) + 2 * t * (p.y - c.y),
  };
}

function normalize(v, fallback) {
  const len = Math.hypot(v.x, v.y);
  if (len < 1e-6) return fallback ?? { x: 1, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

/* At 1.00x the tip sits exactly on the origin, so the Bézier is
   degenerate and its tangent is the zero vector — normalising that would
   collapse every arrow vertex onto a point and the arrow would vanish.
   The fix is not "point it level": that snaps ~23 degrees the instant the
   round starts. Use the direction the curve is ABOUT to take, i.e. the
   limit of the tangent as t → 0+, so the takeoff angle is continuous.
   Derived from the same constants the curve itself uses. */
function takeoffDir(w, h, origin) {
  return normalize({
    x: (w - origin.x) * X_MAX * KX * (1 - CTRL_X),
    y: -origin.y * Y_MAX * KY * (1 - CTRL_Y),
  });
}

const fmt = (n) => (Math.round(n * 100) / 100).toFixed(2);

/**
 * Build the full path for one frame.
 *
 * @param {number} multiplier current (or crash) multiplier
 * @param {number} w canvas width in px
 * @param {number} h canvas height in px
 * @param {number} [elapsedSec=0] elapsed seconds since takeoff for smooth floating wave
 * @returns {{ribbonD:string, curveD:string, areaD:string, arrowD:string, tip:{x:number,y:number}, angle:number}|null}
 */
export function buildFlightPath(multiplier, w, h, elapsedSec = 0) {
  if (!w || !h) return null;

  const tRaw = Math.max(0, Number(multiplier || 1) - 1);

  // SVG space: y grows downward, so the origin is at the BOTTOM left.
  const origin = { x: ORIGIN_INSET, y: h - ORIGIN_INSET };

  // Full travel available to the tip on each axis.
  const spanX = ((w - origin.x) * X_MAX) / 100;
  const spanY = (origin.y * Y_MAX) / 100;

  /* The parked arrow must clear the corner, but pushing each axis out by
     an equal amount lands the tip OFF the natural curve — it starts at a
     steep angle and then rocks back as the round begins. Instead, shift
     the whole thing forward in TIME: find the head start t0 at which the
     tip is already ARROW_CLEARANCE from the origin, and add it to every
     later t. The tip then never leaves its own locus, so the takeoff
     angle is the curve's real angle there and only ever increases. */
  const t0 = headStart(spanX, spanY);
  const shifted = progressAt(tRaw + t0);

  // Elapsed flight time: used for continuous cruising wave undulation
  const tSec = typeof elapsedSec === 'number' && elapsedSec > 0
    ? elapsedSec
    : Math.sqrt(Math.max(0, (Number(multiplier || 1) - 1) / 0.022));

  // Floating wave activates smoothly as multiplier approaches cruising altitude (~1.30x - 2.00x)
  const waveWeight = Math.min(1, Math.max(0, (Number(multiplier || 1) - 1.30) / 0.70));

  // Natural wide cruising altitude swoop:
  // Base cruising altitude is ~36% of canvas height above the floor
  const midAlt = h * 0.36;
  // High-to-low altitude swing: ~18% of canvas height (swings between ~18% and ~54% of canvas height)
  const altAmp = h * 0.18;
  // Wave phase: cycle period is ~4.4 seconds (smooth climb -> crest -> swoop down -> trough)
  const wavePhase = (tSec - 1.8) * 1.35;
  const cruiseAlt = midAlt + altAmp * Math.sin(wavePhase);

  // Takeoff climb altitude: tied to forward horizontal travel (shifted.fx)
  // This ensures the plane accelerates down the runway forward before climbing,
  // keeping the initial takeoff climb angle at a gentle, realistic ~12°-18° (never 50°)!
  const takeoffAlt = 18 + (midAlt - 18) * Math.pow(shifted.fx, 1.4);
  const currentAlt = (1 - waveWeight) * takeoffAlt + waveWeight * cruiseAlt;

  // Horizontal position: climbs rightwards to ~80% across the canvas
  const maxX = Math.min(w - 75, (w - origin.x) * 0.80);
  const waveBreathX = Math.cos(wavePhase) * (w * 0.015) * waveWeight;
  const rawTipX = origin.x + maxX * shifted.fx + waveBreathX;
  const rawTipY = origin.y - currentAlt;

  // Constrain tip safely inside canvas margins so the plane NEVER flies out of bounds
  const tip = {
    x: Math.min(w - 75, Math.max(origin.x + 25, rawTipX)),
    y: Math.min(origin.y - 18, Math.max(45, rawTipY)),
  };

  // Dynamic control point: creates a natural, sweeping parabolic Bézier curve
  const control = {
    x: origin.x + (tip.x - origin.x) * 0.50,
    y: origin.y - (origin.y - tip.y) * 0.28,
  };

  const fallbackDirForRibbon = takeoffDir(w, h, origin);

  // Walk the curve once, collecting both offset edges of the ribbon.
  const top = [];
  const bottom = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = i / SAMPLES;
    const point = quadAt(origin, control, tip, t);
    const dir = normalize(quadTangent(origin, control, tip, t), fallbackDirForRibbon);
    const normal = { x: -dir.y, y: dir.x };
    const halfW = HALF_W_START + (HALF_W_END - HALF_W_START) * Math.pow(t, TAPER_EXP);
    top.push({ x: point.x + normal.x * halfW, y: point.y + normal.y * halfW });
    bottom.push({ x: point.x - normal.x * halfW, y: point.y - normal.y * halfW });
  }

  // Ribbon: out along one edge, back along the other.
  let ribbonD = `M ${fmt(top[0].x)} ${fmt(top[0].y)}`;
  for (let i = 1; i < top.length; i += 1) ribbonD += ` L ${fmt(top[i].x)} ${fmt(top[i].y)}`;
  for (let i = bottom.length - 1; i >= 0; i -= 1) {
    ribbonD += ` L ${fmt(bottom[i].x)} ${fmt(bottom[i].y)}`;
  }

  // Single continuous top edge line of the curve for crisp rendering (seamlessly connected to plane tail)
  let curveD = `M ${fmt(origin.x)} ${fmt(origin.y)}`;
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = i / SAMPLES;
    const pt = quadAt(origin, control, tip, t);
    curveD += ` L ${fmt(pt.x)} ${fmt(pt.y)}`;
  }

  // Translucent area between the curve and the floor. It starts at the
  // canvas's bottom-left corner (0, h), follows the bottom floor, sweeps up
  // along the curve to tip, and drops vertically straight down to the floor at (tip.x, h).
  const areaD =
    `M 0 ${fmt(h)}` +
    ` L ${fmt(origin.x)} ${fmt(origin.y)}` +
    ` Q ${fmt(control.x)} ${fmt(control.y)} ${fmt(tip.x)} ${fmt(tip.y)}` +
    ` L ${fmt(tip.x)} ${fmt(h)} Z`;

  // Arrowhead, built in the tangent frame so it always rides the curve.
  const fallbackDir = takeoffDir(w, h, origin);
  const dir = normalize(quadTangent(origin, control, tip, 1), fallbackDir);
  const normal = { x: -dir.y, y: dir.x };
  const at = (along, across) => ({
    x: tip.x + dir.x * along + normal.x * across,
    y: tip.y + dir.y * along + normal.y * across,
  });
  const nose = at(ARROW_LEN, 0);
  const wingA = at(0, ARROW_WING);
  const notch = at(ARROW_NOTCH, 0);
  const wingB = at(0, -ARROW_WING);
  const arrowD =
    `M ${fmt(nose.x)} ${fmt(nose.y)}` +
    ` L ${fmt(wingA.x)} ${fmt(wingA.y)}` +
    ` L ${fmt(notch.x)} ${fmt(notch.y)}` +
    ` L ${fmt(wingB.x)} ${fmt(wingB.y)} Z`;

  // Dynamic pitch tilt matching aerodynamic flight physics:
  // Base level pitch is ~5.5°
  // When climbing / cresting (cos(wavePhase) > 0), nose tilts gently up (+8° to +10°)
  // When swooping down (cos(wavePhase) < 0), nose flattens out (+2° to +4°)
  // During initial takeoff, nose stays steady at ~5.5°
  const climbRate = Math.cos(wavePhase);
  const visualPitch = Math.max(2, Math.min(10.5, 5.5 + climbRate * 4.0 * waveWeight));
  const angle = visualPitch;

  return { ribbonD, curveD, areaD, arrowD, tip, angle };
}

export const FLIGHT_LIMITS = { X_MAX, Y_MAX, ARROW_LEN, ARROW_WING };
