import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/** A keycap: a rounded block whose top is narrower than its foot. */
export function createKeyGeometry(width: number, height: number, depth: number, taper = 0.8) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 5, Math.min(width, height, depth) * 0.2);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) {
    const lift = position.getY(index) / height + 0.5;
    const scale = 1 - (1 - taper) * lift;
    position.setX(index, position.getX(index) * scale);
    position.setZ(index, position.getZ(index) * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}
