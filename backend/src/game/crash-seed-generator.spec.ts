import {
  CRASH_SEED_COUNT,
  bestReturnAtAnyTarget,
  crashPointFromUniform,
  generateCrashScores,
  returnAtTarget,
} from './crash-seed-generator';

describe('crash seed generator', () => {
  const houseEdge = 0.03;
  const maxMultiplier = 1000;

  it('maps uniform values to crash points correctly', () => {
    expect(crashPointFromUniform(0, houseEdge, maxMultiplier)).toBe(1);
    expect(crashPointFromUniform(0.029, houseEdge, maxMultiplier)).toBe(1);
    expect(crashPointFromUniform(0.5, houseEdge, maxMultiplier)).toBe(1.94);
  });

  it('caps at maxMultiplier', () => {
    expect(crashPointFromUniform(0.999999, houseEdge, maxMultiplier)).toBe(
      maxMultiplier,
    );
    expect(Math.max(...generateCrashScores(houseEdge, 50))).toBeLessThanOrEqual(50);
  });

  it('builds 1000 scores within [1, maxMultiplier]', () => {
    const scores = generateCrashScores(houseEdge, maxMultiplier);
    expect(scores).toHaveLength(CRASH_SEED_COUNT);
    expect(Math.min(...scores)).toBeGreaterThanOrEqual(1);
    expect(Math.max(...scores)).toBeLessThanOrEqual(maxMultiplier);
  });

  it('is deterministic', () => {
    expect(generateCrashScores(houseEdge, maxMultiplier)).toEqual(
      generateCrashScores(houseEdge, maxMultiplier),
    );
  });

  it('keeps 1.xx crash scores low (~10% to 15%)', () => {
    const scores = generateCrashScores(houseEdge, maxMultiplier);
    const lowCount = scores.filter((s) => s < 2.0).length;
    const lowPercentage = (lowCount / scores.length) * 100;
    expect(lowPercentage).toBeGreaterThanOrEqual(10);
    expect(lowPercentage).toBeLessThanOrEqual(15);
  });

  it('ensures abundant mid and high multipliers (5x+, 10x+)', () => {
    const scores = generateCrashScores(houseEdge, maxMultiplier);
    const midOrHigher = scores.filter((s) => s >= 5.0).length;
    const highOrHigher = scores.filter((s) => s >= 10.0).length;

    // Scores >= 5x should be around 40%+ (Tier 3 + Tier 4 + Tier 5 = 25% + 13% + 5% = 43%)
    expect(midOrHigher / scores.length).toBeGreaterThan(0.35);

    // Scores >= 10x should be around 15%+ (Tier 4 + Tier 5 = 13% + 5% = 18%)
    expect(highOrHigher / scores.length).toBeGreaterThan(0.15);
  });
});
