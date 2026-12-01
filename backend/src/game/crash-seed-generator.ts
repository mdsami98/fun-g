export const CRASH_SEED_COUNT = 1000;

/** Maps a uniform value r in [0, 1) to a crash point using the house-edge curve. */
export function crashPointFromUniform(
  r: number,
  houseEdge: number,
  maxMultiplier: number,
): number {
  const raw =
    r < houseEdge ? 1.0 : Math.floor((100 * (1 - houseEdge)) / (1 - r)) / 100;
  return Math.min(Math.max(raw, 1.0), maxMultiplier);
}

/**
 * Builds a balanced crash-score pool tailored for engaging Aviator gameplay:
 * - Low crash (1.05x - 1.95x): ~12% (120 rows) - low frequency so 1.xx doesn't dominate
 * - Sweet spot (2.00x - 4.95x): ~45% (450 rows) - regular steady wins
 * - Mid high (5.00x - 9.95x): ~25% (250 rows) - frequent 5x, 6x, 9x
 * - High flyer (10.00x - 24.50x): ~13% (130 rows) - frequent 10x, 14x, 15x, 23x
 * - Mega (25.00x - maxMultiplier): ~5% (50 rows) - big excitement rounds
 */
export function generateCrashScores(
  houseEdge?: number,
  maxMultiplier = 1000,
  count = CRASH_SEED_COUNT,
): number[] {
  const ratio = count / CRASH_SEED_COUNT;
  const count1 = Math.round(120 * ratio); // ~12%
  const count2 = Math.round(450 * ratio); // ~45%
  const count3 = Math.round(250 * ratio); // ~25%
  const count4 = Math.round(130 * ratio); // ~13%
  const count5 = count - (count1 + count2 + count3 + count4); // ~5%

  const scores: number[] = [];

  const addTier = (min: number, max: number, tierCount: number) => {
    if (tierCount <= 0) return;
    if (tierCount === 1) {
      scores.push(Math.round(((min + max) / 2) * 100) / 100);
      return;
    }
    const step = (max - min) / (tierCount - 1);
    for (let i = 0; i < tierCount; i++) {
      const val = min + i * step;
      scores.push(Math.min(maxMultiplier, Math.round(val * 100) / 100));
    }
  };

  addTier(1.05, 1.95, count1);
  addTier(2.00, 4.95, count2);
  addTier(5.00, 9.95, count3);
  addTier(10.00, 24.50, count4);
  addTier(25.00, Math.min(maxMultiplier, 100), count5);

  return scores;
}

/**
 * Average return per 1 unit staked for a player who always cashes out at
 * `target`, if rounds are drawn uniformly from `scores`. A cash-out at
 * `target` only wins when the round crashes above it.
 */
export function returnAtTarget(scores: number[], target: number): number {
  const wins = scores.filter((s) => s > target).length;
  return (target * wins) / scores.length;
}

/**
 * Best return any always-cash-out-at-X strategy can get from `scores`.
 * The best targets sit just below a score, so only those are checked.
 * The multiplier starts at 1.00x, so no target can be lower than that.
 */
export function bestReturnAtAnyTarget(scores: number[]): number {
  const targets = [...new Set(scores)]
    .filter((s) => s > 1)
    .map((s) => Math.max(1, s - 1e-9));
  return Math.max(...targets.map((t) => returnAtTarget(scores, t)));
}
