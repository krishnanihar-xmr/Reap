export const PLANE_WIDTH = 200;
export const PLANE_DEPTH = 120;

export function latLonToPlane(lat: number, lon: number, y = 0): [number, number, number] {
  const x = (lon / 180) * (PLANE_WIDTH / 2);
  const z = -(lat / 90) * (PLANE_DEPTH / 2);
  // Normalize -0 to +0 so callers get predictable equality semantics.
  return [x + 0, y + 0, z + 0];
}
