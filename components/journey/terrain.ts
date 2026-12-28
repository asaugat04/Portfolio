import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, MathUtils, Vector3 } from "three";
import { SimplexNoise } from "three/examples/jsm/math/SimplexNoise.js";

/** The same mountain on every visit. */
export function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const simplex = new SimplexNoise({ random: createRandom(11) });
export const islandRadius = 3.05;
const summitHeight = 2.95;

const path = new CatmullRomCurve3(
  [[-1.75, 1.8], [0.15, 2.02], [1.4, 1.35], [0.15, 1.2], [-0.95, 0.85], [-0.1, 0.72], [0.62, 0.5], [0.32, 0.32], [0, 0.16]].map(([x, z]) => new Vector3(x, 0, z)),
);
const pathPoints = path.getSpacedPoints(200);

export const distanceToTrail = (x: number, z: number) => Math.sqrt(pathPoints.reduce((least, point) => Math.min(least, (point.x - x) ** 2 + (point.z - z) ** 2), Infinity));

const peak = (x: number, z: number, centreX: number, centreZ: number, height: number, width: number) =>
  height * Math.max(0, 1 - Math.hypot(x - centreX, z - centreZ) / width) ** 1.15;

export function heightAt(x: number, z: number) {
  const height = Math.max(Math.min(summitHeight, peak(x, z, 0, 0, 3.35, 2.95)), peak(x, z, -1.5, -1.15, 2.35, 1.75), peak(x, z, 1.55, -0.95, 1.95, 1.6));
  const ridges = (1 - Math.abs(simplex.noise(x * 1.15, z * 1.15)) - 0.62) * 0.75 + simplex.noise(x * 3.1, z * 3.1) * 0.13;
  // The trail stays smooth, so nobody walks through a rock.
  const roughness = MathUtils.smoothstep(distanceToTrail(x, z), 0.16, 0.6);
  const shore = 1 - MathUtils.smoothstep(Math.hypot(x, z), islandRadius - 0.75, islandRadius);
  return Math.max(0.04, 0.14 + (height + ridges * roughness * Math.min(1, 0.25 + height * 0.45)) * shore);
}

/** A point on the trail, from 0 at the foot to 1 on the summit. */
const trailPoints = pathPoints.map(({ x, z }) => new Vector3(x, heightAt(x, z) + 0.03, z));
export function trailAt(place: number, target = new Vector3()) {
  const exact = MathUtils.clamp(place, 0, 1) * (trailPoints.length - 1);
  const index = Math.min(Math.floor(exact), trailPoints.length - 2);
  return target.lerpVectors(trailPoints[index], trailPoints[index + 1], exact - index);
}

/** The place on the trail that a point on the ground is closest to. */
export function nearestPlace(measure: (point: Vector3) => number) {
  let best = 0;
  let least = Infinity;
  trailPoints.forEach((point, index) => {
    const distance = measure(point);
    if (distance < least) [least, best] = [distance, index / (trailPoints.length - 1)];
  });
  return best;
}

/** A round island of flat facets, with a rocky underside. */
export function createIsland() {
  const rings = 44;
  const slices = 120;
  const underside = [[islandRadius * 0.99, -0.16], [islandRadius * 0.86, -0.42], [islandRadius * 0.55, -0.72], [0, -0.9]];
  const random = createRandom(5);
  const at = (ring: number, slice: number) => {
    const angle = ((slice % slices) / slices) * Math.PI * 2;
    if (ring > rings) {
      const [radius, y] = underside[ring - rings - 1];
      const jag = 1 + simplex.noise(Math.cos(angle) * 2.4 + ring, Math.sin(angle) * 2.4) * 0.09;
      return new Vector3(Math.cos(angle) * radius * jag, y * jag, Math.sin(angle) * radius * jag);
    }
    const radius = (ring / rings) * islandRadius;
    const turn = angle + (ring % 2) * (Math.PI / slices);
    const x = Math.cos(turn) * radius;
    const z = Math.sin(turn) * radius;
    return new Vector3(x, heightAt(x, z), z);
  };

  const points: Vector3[][] = Array.from({ length: rings + underside.length + 1 }, (_, ring) => Array.from({ length: slices + 1 }, (_, slice) => at(ring, slice)));
  const positions: number[] = [];
  const colors: number[] = [];
  const color = new Color();
  const snowColor = new Color("#e2e2e2");
  const normal = new Vector3();
  const addFacet = (a: Vector3, b: Vector3, c: Vector3) => {
    normal.crossVectors(b.clone().sub(a), c.clone().sub(a));
    if (normal.lengthSq() < 1e-12) return;
    normal.normalize();
    const x = (a.x + b.x + c.x) / 3;
    const y = (a.y + b.y + c.y) / 3;
    const z = (a.z + b.z + c.z) / 3;
    // Snow lies high on the main peak and slides off steep rock.
    const snowLine = 1.62 + simplex.noise(x * 1.8, z * 1.8) * 0.32;
    const snow = MathUtils.smoothstep(y, snowLine - 0.12, snowLine + 0.2) * MathUtils.smoothstep(normal.y, 0.22, 0.42) * (1 - MathUtils.smoothstep(Math.hypot(x, z), 1.1, 1.45));
    color.set(y > 1 ? "#626262" : y > 0.02 ? "#4a4a4a" : "#333333").lerp(snowColor, snow);
    color.multiplyScalar(0.93 + random() * 0.14);
    for (const point of [a, b, c]) {
      positions.push(point.x, point.y, point.z);
      colors.push(color.r, color.g, color.b);
    }
  };
  for (let ring = 0; ring < points.length - 1; ring++) {
    for (let slice = 0; slice < slices; slice++) {
      const [a, b, c, d] = [points[ring][slice], points[ring][slice + 1], points[ring + 1][slice], points[ring + 1][slice + 1]];
      addFacet(a, b, c);
      addFacet(b, d, c);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(colors), 3));
  geometry.computeVertexNormals();
  return geometry;
}
