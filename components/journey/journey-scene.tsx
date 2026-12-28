"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { createContext, use, useEffect, useMemo, useRef, type RefObject } from "react";
import {
  AdditiveBlending, CanvasTexture, Color, DoubleSide, ExtrudeGeometry, MathUtils, Matrix4, Object3D, PlaneGeometry, Quaternion, Shape, SRGBColorSpace, Vector3,
  type AmbientLight, type DirectionalLight, type Group, type HemisphereLight, type InstancedMesh, type MeshStandardMaterial, type Ray, type SpriteMaterial,
} from "three";
import { siteConfig } from "@/config/site";
import type { Stop } from "@/lib/journey/build";
import type { Theme } from "@/lib/theme/use-theme";
import { createIsland, createRandom, distanceToTrail, heightAt, nearestPlace, trailAt } from "./terrain";

export type SceneProps = {
  stops: Stop[];
  /** The stop the climber is at or walking to. */
  stop: number;
  /** One job on the summit, or null for all of them. */
  chosen: number | null;
  theme: Theme;
  still: boolean;
  /** The words beside the climber. The scene moves them, React fills them in. */
  labelRef: RefObject<HTMLDivElement | null>;
  onStop: (stop: number) => void;
  onChoose: (job: number) => void;
  onTheme: (theme: Theme) => void;
  /** Someone pressed something in the scene. */
  onPlay: () => void;
  onReady: () => void;
  /** The browser took the graphics away. */
  onLost: () => void;
};

type Shared = {
  /** 0 by day, 1 by night, and everything between while the sun sets. */
  nightRef: { current: number };
  /** While something is dragged the page must not scroll, and the mountain must not turn. */
  draggingRef: { current: boolean };
};
const SharedContext = createContext<Shared | null>(null);
function useShared() {
  const shared = use(SharedContext);
  if (!shared) throw new Error("This belongs inside the journey scene.");
  return shared;
}

const settle = 0.0012;
const brand = siteConfig.brandColor;
const upright = new Vector3(0, 1, 0);

const setCursor = (cursor: "grab" | "grabbing" | "pointer" | "") => {
  document.body.style.cursor = cursor;
};
const pointerCursor = {
  onPointerOver: (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setCursor("pointer");
  },
  onPointerOut: () => setCursor(""),
};

/** Three.js keeps textures and geometry on the GPU until they are released by hand. */
function useDispose(resource: { dispose(): void }) {
  useEffect(() => () => resource.dispose(), [resource]);
}

/** Camps are spread evenly, and the last stop is the summit. */
const placeOf = (stop: number, count: number) => (count < 2 ? 1 : 0.02 + (0.98 * stop) / (count - 1));

/** Moves toward a value and lands on it. Asks for another frame until it is there. */
function approach(current: number, target: number, speed: number, delta: number, still: boolean, invalidate: () => void) {
  if (still) return target;
  const next = MathUtils.damp(current, target, speed, delta);
  if (Math.abs(next - target) < settle) return target;
  invalidate();
  return next;
}

/* The sky */

const orbit = { x: 3, y: 3.65, height: 0.55, depth: -2.5 };
const dayAngle = 2.28;
const nightAngle = Math.PI + 0.4;
const moonGap = 2.72;
/** Below this the sun has set. */
const horizon = 1;

function paint(size: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) draw(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

const glowTexture = () =>
  paint(128, (context) => {
    const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgb(255 255 255 / 0.9)");
    gradient.addColorStop(0.35, "rgb(255 255 255 / 0.32)");
    gradient.addColorStop(1, "rgb(255 255 255 / 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);
  });

const moonTexture = () =>
  paint(256, (context) => {
    context.fillStyle = "#f1f1f1";
    context.fillRect(0, 0, 256, 256);
    context.fillStyle = "#d3d3d3";
    for (const [x, y, radius] of [[176, 96, 20], [212, 138, 12], [190, 160, 24], [160, 140, 9], [222, 92, 9], [150, 176, 13]]) {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
  });

/** The sun and the moon share one path. Pulling one down brings up the other, and changes the theme of the site. */
function Sky({ theme, still, onTheme }: Pick<SceneProps, "theme" | "still" | "onTheme">) {
  const { nightRef, draggingRef } = useShared();
  const invalidate = useThree((state) => state.invalidate);
  const root = useRef<Group>(null);
  const sun = useRef<Group>(null);
  const moon = useRef<Group>(null);
  const halo = useRef<SpriteMaterial>(null);
  const lamp = useRef<DirectionalLight>(null);
  const ambient = useRef<AmbientLight>(null);
  const bounce = useRef<HemisphereLight>(null);
  const angle = useRef(theme === "dark" ? nightAngle : dayAngle);
  const dragged = useRef<number | null>(null);
  const held = useRef<"sun" | "moon" | null>(null);
  const glow = useMemo(() => glowTexture(), []);
  const craters = useMemo(() => moonTexture(), []);
  useDispose(glow);
  useDispose(craters);
  useEffect(() => invalidate(), [theme, invalidate]);

  useFrame((state, frameDelta) => {
    const delta = Math.min(frameDelta, 0.05);
    const target = dragged.current ?? (theme === "dark" ? nightAngle : dayAngle);
    angle.current = approach(angle.current, target, dragged.current === null ? 3.4 : 16, delta, still, state.invalidate);
    const height = Math.sin(angle.current) * orbit.y + orbit.height;
    const isNight = height < horizon;
    nightRef.current = approach(nightRef.current, isNight ? 1 : 0, 5, delta, still, state.invalidate);

    const put = (body: Group | null, at: number, size: number) => {
      if (!body) return;
      body.position.set(-Math.cos(at) * orbit.x, Math.sin(at) * orbit.y + orbit.height, orbit.depth);
      body.scale.setScalar(Math.max(0.001, size));
      body.visible = size > 0.01;
    };
    put(sun.current, angle.current, 1 - nightRef.current);
    put(moon.current, angle.current - moonGap, nightRef.current);

    const daylight = MathUtils.clamp((height - 0.4) / 2.6, 0, 1);
    if (halo.current) halo.current.opacity = 0.55 * (1 - nightRef.current);
    if (lamp.current && sun.current) {
      lamp.current.position.set(MathUtils.lerp(sun.current.position.x * 1.6, -4, nightRef.current), MathUtils.lerp(Math.max(2, height * 1.7), 6, nightRef.current), 4.6);
      lamp.current.intensity = MathUtils.lerp(1.1 + daylight * 1.3, 1.15, nightRef.current);
      lamp.current.color.set("#ffffff").lerp(new Color("#ffd98a"), (1 - daylight) * (1 - nightRef.current) * 0.7);
    }
    if (ambient.current) ambient.current.intensity = MathUtils.lerp(0.75, 0.38, nightRef.current);
    if (bounce.current) bounce.current.intensity = MathUtils.lerp(0.7, 0.5, nightRef.current);
  });

  /** Where the pointer's ray meets the plane the sun moves in. */
  const follow = (event: ThreeEvent<PointerEvent>) => {
    if (!root.current || !held.current) return;
    const ray = event.ray.clone().applyMatrix4(new Matrix4().copy(root.current.matrixWorld).invert());
    const reach = (orbit.depth - ray.origin.z) / ray.direction.z;
    const x = ray.origin.x + ray.direction.x * reach;
    const y = ray.origin.y + ray.direction.y * reach;
    let turn = Math.atan2((y - orbit.height) / orbit.y, -x / orbit.x);
    if (turn < -Math.PI / 2) turn += Math.PI * 2;
    dragged.current = MathUtils.clamp(held.current === "moon" ? turn + moonGap : turn, 0.7, nightAngle);
    onTheme(Math.sin(dragged.current) * orbit.y + orbit.height < horizon ? "dark" : "light");
    invalidate();
  };
  const stop = () => {
    held.current = null;
    dragged.current = null;
    draggingRef.current = false;
    setCursor("");
    invalidate();
  };
  const isMoon = (event: ThreeEvent<unknown>) => event.eventObject === moon.current;
  const grips = {
    onPointerOver: () => {
      if (!held.current) setCursor("grab");
    },
    onPointerOut: () => {
      if (!held.current) setCursor("");
    },
    onPointerDown: (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      (event.target as Element).setPointerCapture(event.pointerId);
      held.current = isMoon(event) ? "moon" : "sun";
      draggingRef.current = true;
      setCursor("grabbing");
    },
    onPointerMove: (event: ThreeEvent<PointerEvent>) => {
      if (event.buttons !== 0) follow(event);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onClick: (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      // A press without a drag does the same.
      if (event.delta < 5) onTheme(isMoon(event) ? "light" : "dark");
    },
  };

  return (
    <group ref={root}>
      <ambientLight ref={ambient} />
      <hemisphereLight ref={bounce} args={["#ffffff", "#6f6f6f"]} />
      <directionalLight
        ref={lamp}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-radius={5}
      />
      <group ref={sun} {...grips}>
        <sprite scale={2.7} raycast={() => null}>
          <spriteMaterial ref={halo} map={glow} color={brand} transparent depthWrite={false} toneMapped={false} />
        </sprite>
        <mesh>
          <sphereGeometry args={[0.46, 40, 40]} />
          <meshBasicMaterial color={brand} toneMapped={false} />
        </mesh>
        {/* Easier to hit than the sun itself. It is never drawn. */}
        <mesh visible={false}>
          <sphereGeometry args={[0.72, 12, 12]} />
        </mesh>
      </group>
      <group ref={moon} {...grips}>
        <sprite scale={1.9} raycast={() => null}>
          <spriteMaterial map={glow} color="#ffffff" opacity={0.28} transparent depthWrite={false} toneMapped={false} />
        </sprite>
        <mesh rotation={[0.1, Math.PI, 0]}>
          <sphereGeometry args={[0.36, 40, 40]} />
          <meshBasicMaterial map={craters} toneMapped={false} />
        </mesh>
        <mesh visible={false}>
          <sphereGeometry args={[0.68, 12, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/* The mountain */

function Trees() {
  const mesh = useRef<InstancedMesh>(null);
  const trees = useMemo(() => {
    const random = createRandom(29);
    const found: Matrix4[] = [];
    const dummy = new Object3D();
    for (let attempt = 0; attempt < 500 && found.length < 46; attempt++) {
      const angle = random() * Math.PI * 2;
      const radius = 1.75 + random() * 0.95;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = heightAt(x, z);
      if (y > 0.95 || distanceToTrail(x, z) < 0.34) continue;
      const size = 0.65 + random() * 0.6;
      dummy.position.set(x, y + 0.17 * size, z);
      dummy.rotation.y = random() * 6;
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      found.push(dummy.matrix.clone());
    }
    return found;
  }, []);
  useEffect(() => {
    trees.forEach((matrix, index) => mesh.current?.setMatrixAt(index, matrix));
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [trees]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, trees.length]} castShadow raycast={() => null}>
      <coneGeometry args={[0.1, 0.4, 6]} />
      <meshStandardMaterial color="#2b2b2b" roughness={0.9} flatShading />
    </instancedMesh>
  );
}

const trailDots = 58;

/** Dots light up behind the climber. */
function Trail({ walkedRef }: { walkedRef: RefObject<number> }) {
  const mesh = useRef<InstancedMesh>(null);
  const shown = useRef(-1);
  useEffect(() => {
    const matrix = new Matrix4();
    for (let index = 0; index < trailDots; index++) {
      const point = trailAt(index / (trailDots - 1));
      mesh.current?.setMatrixAt(index, matrix.makeTranslation(point.x, point.y + 0.01, point.z));
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(() => {
    const count = Math.round(walkedRef.current * (trailDots - 1));
    if (!mesh.current || count === shown.current) return;
    shown.current = count;
    const color = new Color();
    for (let index = 0; index < trailDots; index++) mesh.current.setColorAt(index, color.set(index <= count ? brand : "#a8a8a8"));
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, trailDots]} raycast={() => null}>
      <sphereGeometry args={[0.032, 10, 8]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

/** A piece of cloth with a small wave in it. */
function createCloth(width: number, height: number) {
  const geometry = new PlaneGeometry(width, height, 8, 1);
  geometry.translate(width / 2, 0, 0);
  const position = geometry.attributes.position;
  for (let index = 0; index < position.count; index++) position.setZ(index, Math.sin((position.getX(index) / width) * 5) * width * 0.09);
  geometry.computeVertexNormals();
  return geometry;
}

function Flag({ position, height, isLit, onPress }: { position: Vector3; height: number; isLit: boolean; onPress: () => void }) {
  const cloth = useMemo(() => createCloth(0.38, 0.23), []);
  useDispose(cloth);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [isLit, invalidate]);
  return (
    <group
      position={position}
      {...pointerCursor}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onPress();
      }}
    >
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.016, 0.02, height, 8]} />
        <meshStandardMaterial color="#cfcfcf" roughness={0.5} />
      </mesh>
      <mesh geometry={cloth} position={[0.01, height - 0.13, 0]} castShadow>
        {/* The light in it keeps a lit flag bright at night. */}
        <meshStandardMaterial color={isLit ? brand : "#8c8c8c"} emissive={isLit ? brand : "#000000"} emissiveIntensity={0.45} roughness={0.7} side={DoubleSide} />
      </mesh>
      <mesh visible={false} position={[0.15, height * 0.6, 0]}>
        <boxGeometry args={[0.56, height, 0.4]} />
      </mesh>
    </group>
  );
}

function createTent() {
  const side = new Shape();
  side.moveTo(-0.2, 0);
  side.lineTo(0, 0.27);
  side.lineTo(0.2, 0);
  side.closePath();
  const geometry = new ExtrudeGeometry(side, { depth: 0.36, bevelEnabled: false });
  geometry.translate(0, 0, -0.18);
  return geometry;
}

function Camp({ place, isReached, isSmall, glow, onPress }: { place: number; isReached: boolean; isSmall: boolean; glow: CanvasTexture; onPress: () => void }) {
  const { nightRef } = useShared();
  const cloth = useRef<MeshStandardMaterial>(null);
  const light = useRef<SpriteMaterial>(null);
  const geometry = useMemo(() => createTent(), []);
  useDispose(geometry);
  const { flag, tent } = useMemo(() => {
    const flag = trailAt(place);
    // The tent stands on whichever side has more room.
    const x = flag.x + (flag.x > 0.9 ? -0.34 : 0.34);
    const z = flag.z + 0.1;
    return { flag, tent: new Vector3(x, Math.min(heightAt(x, z), flag.y + 0.06) - 0.02, z) };
  }, [place]);
  useFrame(() => {
    if (cloth.current) cloth.current.emissiveIntensity = nightRef.current * 0.42;
    if (light.current) light.current.opacity = nightRef.current * 0.5;
  });
  const size = isSmall ? 0.78 : 1;
  return (
    <>
      <Flag position={flag} height={isSmall ? 0.62 : 0.74} isLit={isReached} onPress={onPress} />
      <group
        position={tent}
        rotation={[0, 0.35, 0]}
        scale={size}
        {...pointerCursor}
        onClick={(event: ThreeEvent<MouseEvent>) => {
          event.stopPropagation();
          onPress();
        }}
      >
        <mesh geometry={geometry} castShadow receiveShadow>
          <meshStandardMaterial ref={cloth} color="#ececec" emissive={brand} emissiveIntensity={0} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, 0.075, 0.183]}>
          <circleGeometry args={[0.095, 3, Math.PI / 2]} />
          <meshBasicMaterial color="#1a1a1a" />
        </mesh>
        <sprite position={[0, 0.12, 0.1]} scale={1.25} raycast={() => null}>
          <spriteMaterial ref={light} map={glow} color={brand} transparent opacity={0} depthWrite={false} depthTest={false} blending={AdditiveBlending} toneMapped={false} />
        </sprite>
      </group>
    </>
  );
}

const summitSpots: Record<number, [x: number, height: number][]> = {
  1: [[0, 0.95]],
  2: [[-0.3, 0.95], [0.16, 0.8]],
  3: [[-0.5, 0.78], [-0.05, 1.08], [0.38, 0.78]],
};

const cloudPuffs = [[0, 0, 0, 0.3], [0.32, -0.05, 0.05, 0.22], [-0.33, -0.06, 0, 0.2], [0.1, 0.12, -0.05, 0.2]] as const;

function Cloud({ position, size }: { position: [number, number, number]; size: number }) {
  return (
    <group position={position} scale={[size, size * 0.72, size]}>
      {cloudPuffs.map(([x, y, z, radius]) => (
        <mesh key={x} position={[x, y, z]} raycast={() => null}>
          <icosahedronGeometry args={[radius, 2]} />
          <meshStandardMaterial color="#d9d9d9" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

/* The climber */

function Limb({ limb, position, length, color }: { limb: RefObject<Group | null>; position: [number, number, number]; length: number; color: string }) {
  return (
    <group ref={limb} position={position}>
      <mesh position={[0, -length / 2, 0]} castShadow>
        <capsuleGeometry args={[0.036, length - 0.05, 4, 8]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
    </group>
  );
}

function Climber({ stops, stop, still, labelRef, walkedRef, onStop }: Pick<SceneProps, "stops" | "stop" | "still" | "labelRef" | "onStop"> & { walkedRef: RefObject<number> }) {
  const { draggingRef } = useShared();
  const { invalidate, camera, size } = useThree();
  const body = useRef<Group>(null);
  const figure = useRef<Group>(null);
  const leftLeg = useRef<Group>(null);
  const rightLeg = useRef<Group>(null);
  const leftArm = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const dragged = useRef<number | null>(null);
  const stride = useRef(0);
  const facing = useRef(new Quaternion());
  useEffect(() => invalidate(), [stop, stops, size, invalidate]);

  useFrame((state, frameDelta) => {
    if (!body.current || !figure.current) return;
    const delta = Math.min(frameDelta, 0.05);
    const target = dragged.current ?? placeOf(stop, stops.length);
    const before = walkedRef.current;
    const eased = approach(before, target, dragged.current === null ? 3.4 : 12, delta, still, state.invalidate);
    // Never faster than a brisk walk, except under the pointer.
    const limit = still || dragged.current !== null ? 1 : 0.42 * delta;
    walkedRef.current = before + MathUtils.clamp(eased - before, -limit, limit);
    const moved = walkedRef.current - before;
    if (moved !== 0) state.invalidate();

    trailAt(walkedRef.current, body.current.position);
    if (Math.abs(moved) > 0.0002) {
      const ahead = trailAt(walkedRef.current + Math.sign(moved) * 0.012).sub(trailAt(walkedRef.current - Math.sign(moved) * 0.012));
      facing.current.setFromAxisAngle(upright, Math.atan2(ahead.x, ahead.z));
    } else {
      // At rest they turn round and look at you.
      facing.current.setFromAxisAngle(upright, 0.25);
    }
    if (figure.current.quaternion.angleTo(facing.current) > 0.01) {
      figure.current.quaternion.slerp(facing.current, still ? 1 : 1 - Math.exp(-9 * delta));
      state.invalidate();
    }
    stride.current += Math.abs(moved) * 150;
    const swing = Math.sin(stride.current) * Math.min(1, Math.abs(moved) * 260);
    if (leftLeg.current) leftLeg.current.rotation.x = swing * 0.7;
    if (rightLeg.current) rightLeg.current.rotation.x = -swing * 0.7;
    if (leftArm.current) leftArm.current.rotation.x = -swing * 0.6;
    if (rightArm.current) rightArm.current.rotation.x = -0.5 + swing * 0.35;
    figure.current.position.y = Math.abs(swing) * 0.03;

    const box = labelRef.current;
    if (!box) return;
    const place = placeOf(stop, stops.length);
    const isThere = stops.length > 0 && Math.abs(walkedRef.current - place) < 0.03;
    box.style.opacity = isThere ? "1" : "0";
    box.style.pointerEvents = isThere && stops[stop]?.kind === "older" ? "auto" : "none";
    const above = body.current.localToWorld(new Vector3(0, stops[stop]?.kind === "summit" ? 1.15 : 0.82, 0)).project(camera);
    const half = box.offsetWidth / 2;
    const x = MathUtils.clamp((above.x / 2 + 0.5) * size.width, half + 4, Math.max(half + 4, size.width - half - 4));
    // A tall label may stand a little above the scene.
    const y = Math.max(box.offsetHeight - 40, (-above.y / 2 + 0.5) * size.height);
    box.style.transform = `translate(${Math.round(x - half)}px, ${Math.round(y - box.offsetHeight)}px)`;
  });

  const follow = (event: ThreeEvent<PointerEvent>) => {
    const parent = body.current?.parent;
    if (!parent) return;
    const ray: Ray = event.ray.clone().applyMatrix4(new Matrix4().copy(parent.matrixWorld).invert());
    const place = nearestPlace((point) => ray.distanceSqToPoint(point));
    dragged.current = place;
    const nearest = stops.reduce((best, _, index) => (Math.abs(placeOf(index, stops.length) - place) < Math.abs(placeOf(best, stops.length) - place) ? index : best), 0);
    if (nearest !== stop) onStop(nearest);
    invalidate();
  };
  const isHeld = useRef(false);
  const release = () => {
    isHeld.current = false;
    dragged.current = null;
    draggingRef.current = false;
    setCursor("");
    invalidate();
  };

  return (
    <group
      ref={body}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        if (!isHeld.current) setCursor("grab");
      }}
      onPointerOut={() => isHeld.current || setCursor("")}
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        if (stops.length < 2) return;
        event.stopPropagation();
        (event.target as Element).setPointerCapture(event.pointerId);
        isHeld.current = true;
        draggingRef.current = true;
        setCursor("grabbing");
      }}
      onPointerMove={(event: ThreeEvent<PointerEvent>) => {
        if (isHeld.current && event.buttons !== 0) follow(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={(event: ThreeEvent<MouseEvent>) => event.stopPropagation()}
    >
      <group ref={figure} scale={1.12}>
        <Limb limb={leftLeg} position={[-0.05, 0.19, 0]} length={0.18} color="#1c1c1c" />
        <Limb limb={rightLeg} position={[0.05, 0.19, 0]} length={0.18} color="#1c1c1c" />
        <mesh position={[0, 0.28, 0]} castShadow>
          <capsuleGeometry args={[0.088, 0.1, 6, 14]} />
          <meshStandardMaterial color={brand} emissive={brand} emissiveIntensity={0.18} roughness={0.6} />
        </mesh>
        <Limb limb={leftArm} position={[-0.115, 0.35, 0]} length={0.17} color={brand} />
        <group ref={rightArm} position={[0.115, 0.35, 0]}>
          <mesh position={[0, -0.085, 0]} castShadow>
            <capsuleGeometry args={[0.034, 0.12, 4, 8]} />
            <meshStandardMaterial color={brand} roughness={0.6} />
          </mesh>
          {/* A walking stick. */}
          <mesh position={[0, -0.19, 0.06]} rotation={[0.5, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.4, 6]} />
            <meshStandardMaterial color="#d8d8d8" />
          </mesh>
        </group>
        <mesh position={[0, 0.3, -0.115]} castShadow>
          <boxGeometry args={[0.16, 0.2, 0.1]} />
          <meshStandardMaterial color="#262626" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.465, 0]} castShadow>
          <sphereGeometry args={[0.075, 18, 16]} />
          <meshStandardMaterial color="#e8c39e" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.49, -0.006]} castShadow>
          <sphereGeometry args={[0.08, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
          <meshStandardMaterial color="#262626" roughness={0.9} />
        </mesh>
      </group>
      <mesh visible={false} position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.42, 10, 10]} />
      </mesh>
    </group>
  );
}

function World(props: SceneProps) {
  const { stops, stop, chosen, theme, still, labelRef, onStop, onChoose, onTheme, onPlay, onReady } = props;
  const { draggingRef } = useShared();
  const { viewport, gl, scene, camera, invalidate, setFrameloop } = useThree();
  const play = <Value,>(act: (value: Value) => void) => (value: Value) => {
    onPlay();
    act(value);
  };
  const island = useMemo(() => createIsland(), []);
  const glow = useMemo(() => glowTexture(), []);
  useDispose(island);
  useDispose(glow);
  const turning = useRef<Group>(null);
  const walkedRef = useRef(still ? 1 : 0);
  const last = stops.length - 1;
  const summit = stops[last];

  // Shaders are prepared in the background, so the page never freezes for the first frame.
  useEffect(() => {
    let cancelled = false;
    void gl.compileAsync(scene, camera).then(() => {
      if (cancelled) return;
      setFrameloop("demand");
      onReady();
    });
    return () => {
      cancelled = true;
      setCursor("");
    };
  }, [gl, scene, camera, setFrameloop, onReady]);

  useEffect(() => {
    // The page may scroll under a finger, except while the finger holds the sun or the climber.
    const hold = (event: TouchEvent) => {
      if (draggingRef.current && event.cancelable) event.preventDefault();
    };
    gl.domElement.addEventListener("touchmove", hold, { passive: false });
    return () => gl.domElement.removeEventListener("touchmove", hold);
  }, [gl, draggingRef]);

  // The mountain turns a little toward the pointer. Rendering stops once it has settled.
  useEffect(() => {
    if (still) return;
    const wake = () => invalidate();
    window.addEventListener("pointermove", wake, { passive: true });
    return () => window.removeEventListener("pointermove", wake);
  }, [still, invalidate]);
  useFrame((state, delta) => {
    if (!turning.current || draggingRef.current) return;
    turning.current.rotation.y = approach(turning.current.rotation.y, -0.1 + state.pointer.x * 0.16, 4, Math.min(delta, 0.05), still, state.invalidate);
  });

  return (
    <group scale={Math.min(1, viewport.width / 6.9)}>
      <Sky theme={theme} still={still} onTheme={play(onTheme)} />
      <group ref={turning} rotation={[0, -0.1, 0]}>
        {/* Rock in front of the sun cannot be grabbed through. */}
        <mesh geometry={island} castShadow receiveShadow onPointerDown={(event: ThreeEvent<PointerEvent>) => event.stopPropagation()} onClick={(event: ThreeEvent<MouseEvent>) => event.stopPropagation()}>
          <meshStandardMaterial vertexColors flatShading roughness={0.92} />
        </mesh>
        <Trees />
        <Cloud position={[-2.35, 2.05, 0.5]} size={1.15} />
        <Cloud position={[2.45, 1.35, 0.9]} size={0.85} />
        <Trail walkedRef={walkedRef} />
        {stops.slice(0, -1).map((item, index) => (
          <Camp key={item.id} place={placeOf(index, stops.length)} isReached={index <= stop} isSmall={stops.length > 5} glow={glow} onPress={() => play(onStop)(index)} />
        ))}
        {summit?.jobs.map((job, index) => {
          const [x, height] = summitSpots[summit.jobs.length][index];
          return <Flag key={job.id} position={new Vector3(x, heightAt(x, -0.12) - 0.04, -0.12)} height={height} isLit={stop === last && (chosen === null || chosen === index)} onPress={() => play(onChoose)(index)} />;
        })}
        <Climber stops={stops} stop={stop} still={still} labelRef={labelRef} walkedRef={walkedRef} onStop={play(onStop)} />
      </group>
    </group>
  );
}

export default function JourneyScene(props: SceneProps) {
  const nightRef = useRef(props.theme === "dark" ? 1 : 0);
  const draggingRef = useRef(false);
  const shared = useMemo(() => ({ nightRef, draggingRef }), []);
  return (
    <Canvas
      shadows="percentage"
      frameloop="never"
      dpr={[1, 3]}
      // Tone mapping would wash out the brand colour.
      flat
      camera={{ position: [0, 4.1, 13], fov: 27 }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, 1.62, 0);
        gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
        gl.domElement.addEventListener("webglcontextlost", props.onLost, { once: true });
      }}
      gl={{ antialias: true, powerPreference: "low-power" }}
      // Vertical swipes still scroll the page on a phone.
      style={{ touchAction: "pan-y" }}
    >
      <SharedContext value={shared}>
        <World {...props} />
      </SharedContext>
    </Canvas>
  );
}
