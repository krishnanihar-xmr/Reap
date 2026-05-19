import { describe, it, expect } from 'vitest';
import { latLonToPlane } from '../geo';

describe('latLonToPlane', () => {
  it('maps (0, 0) to the origin', () => {
    expect(latLonToPlane(0, 0)).toEqual([0, 0, 0]);
  });
  it('maps the east-most lon to +x and west to -x', () => {
    const [xe] = latLonToPlane(0, 180);
    const [xw] = latLonToPlane(0, -180);
    expect(xe).toBeGreaterThan(0);
    expect(xw).toBeLessThan(0);
    expect(xe).toBeCloseTo(-xw, 5);
  });
  it('north latitudes map to negative z (toward camera in 3D)', () => {
    const [, , zN] = latLonToPlane(60, 0);
    const [, , zS] = latLonToPlane(-60, 0);
    expect(zN).toBeLessThan(0);
    expect(zS).toBeGreaterThan(0);
  });
});
