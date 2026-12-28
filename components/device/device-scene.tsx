"use client";

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, type Group, type Mesh, type MeshStandardMaterial } from "three";
import type { DeviceKey } from "@/lib/content/device";
import type { Theme } from "@/lib/theme/use-theme";
import { createKeyGeometry } from "./key-geometry";
import { devicePalette } from "./palette";
import { legendTexture, screenTexture } from "./textures";

type SceneProps = {
  keys: DeviceKey[];
  activeIndex: number | null;
  focusedIndex: number | null;
  /** The browser took the graphics away. */
  onLost: () => void;
  idle: { title: string; line: string };
  theme: Theme;
  still: boolean;
  onPress: (index: number) => void;
  onKnob: (origin: { x: number; y: number }) => void;
  onReady: () => void;
};

const keyPitch = 0.94;
const keyHeight = 0.42;
const restY = 0.52;
const pressedY = 0.33;
const settle = 0.0015;

/** Three.js keeps textures and geometry on the GPU until they are released by hand. */
function useDispose(resource: { dispose(): void }) {
  useEffect(() => () => resource.dispose(), [resource]);
}

function Keycap({
  item, index, isActive, isFocused, theme, still, geometry, onPress,
}: {
  item: DeviceKey;
  index: number;
  isActive: boolean;
  isFocused: boolean;
  theme: Theme;
  still: boolean;
  geometry: ReturnType<typeof createKeyGeometry>;
  onPress: (index: number) => void;
}) {
  const group = useRef<Group>(null);
  const isHeld = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const colors = devicePalette[theme];
  const legendColor = isActive ? colors.activeLegend : colors.legend;
  const legend = useMemo(() => legendTexture(item.label, legendColor), [item.label, legendColor]);
  useDispose(legend);
  const startsAt = useRef<number | null>(null);

  useEffect(() => invalidate(), [isActive, isFocused, theme, invalidate]);

  useFrame((state, delta) => {
    if (!group.current) return;
    startsAt.current ??= state.clock.elapsedTime + index * 0.055;
    // On load each key drops into its socket, one after the other.
    const waiting = !still && state.clock.elapsedTime < startsAt.current;
    const target = waiting ? restY + 1.7 : isHeld.current ? pressedY : isActive ? pressedY + 0.07 : isFocused ? restY + 0.1 : restY;
    const current = group.current.position.y;
    const next = still ? target : MathUtils.damp(current, target, 17, Math.min(delta, 0.05));
    group.current.position.y = Math.abs(next - target) < settle ? target : next;
    if (waiting || group.current.position.y !== target) state.invalidate();
  });

  const release = () => {
    isHeld.current = false;
    invalidate();
  };

  return (
    <group
      ref={group}
      position={[((index % 3) - 1) * keyPitch, still ? restY : restY + 1.7, (Math.floor(index / 3) - 1) * keyPitch]}
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        isHeld.current = true;
        invalidate();
      }}
      onPointerUp={release}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "";
        release();
      }}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onPress(index);
      }}
    >
      {isFocused && (
        <mesh geometry={geometry} position={[0, -0.1, 0]} scale={[1.2, 0.9, 1.2]}>
          <meshBasicMaterial color={colors.active} toneMapped={false} />
        </mesh>
      )}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={isActive ? colors.active : colors.cap} roughness={0.5} />
      </mesh>
      <mesh position={[0, keyHeight / 2 + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.6, 0.6]} />
        <meshBasicMaterial map={legend} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

function Knob({ theme, still, onKnob }: Pick<SceneProps, "theme" | "still" | "onKnob">) {
  const knob = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const colors = devicePalette[theme];
  const target = theme === "dark" ? -0.85 : 0.85;
  useEffect(() => invalidate(), [theme, invalidate]);

  useFrame((state, delta) => {
    if (!knob.current) return;
    const next = still ? target : MathUtils.damp(knob.current.rotation.y, target, 9, Math.min(delta, 0.05));
    knob.current.rotation.y = Math.abs(next - target) < settle ? target : next;
    if (knob.current.rotation.y !== target) state.invalidate();
  });

  return (
    <group
      position={[2.02, 0.36, 0.84]}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onKnob({ x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
      }}
    >
      <group ref={knob} rotation={[0, target, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.5, 0.56, 0.5, 48]} />
          <meshStandardMaterial color={colors.knob} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.455, -0.26]}>
          <boxGeometry args={[0.085, 0.02, 0.34]} />
          <meshBasicMaterial color={colors.mark} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Vents({ color }: { color: string }) {
  return [0, 1, 2, 3].map((index) => (
    <mesh key={index} position={[0.98, 0.342, 0.45 + index * 0.26]}>
      <boxGeometry args={[0.7, 0.012, 0.09]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  ));
}

function Device({ keys, activeIndex, focusedIndex, idle, theme, still, onPress, onKnob, onReady }: SceneProps) {
  const root = useRef<Group>(null);
  const screen = useRef<Mesh>(null);
  const { invalidate, viewport, gl, scene, camera, setFrameloop } = useThree();
  const colors = devicePalette[theme];
  const active = activeIndex === null ? null : keys[activeIndex];
  const keyGeometry = useMemo(() => createKeyGeometry(0.84, keyHeight, 0.84), []);
  useDispose(keyGeometry);
  const display = useMemo(
    () => screenTexture(active, { title: idle.title, line: idle.line }),
    [active, idle.title, idle.line],
  );
  useDispose(display);

  useEffect(() => {
    if (screen.current) (screen.current.material as MeshStandardMaterial).needsUpdate = true;
    invalidate();
  }, [display, invalidate]);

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
    };
  }, [gl, scene, camera, setFrameloop, onReady]);

  // The device leans a little toward the pointer. Rendering stops once it has settled.
  useEffect(() => {
    if (still) return;
    const wake = () => invalidate();
    window.addEventListener("pointermove", wake, { passive: true });
    return () => window.removeEventListener("pointermove", wake);
  }, [still, invalidate]);

  useFrame((state, delta) => {
    if (!root.current || still) return;
    const step = Math.min(delta, 0.05);
    const x = 0.02 - state.pointer.y * 0.09;
    const y = -0.3 + state.pointer.x * 0.16;
    root.current.rotation.x = MathUtils.damp(root.current.rotation.x, x, 5, step);
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, y, 5, step);
    if (Math.abs(root.current.rotation.x - x) + Math.abs(root.current.rotation.y - y) > settle) state.invalidate();
  });

  return (
    <group ref={root} rotation={[0.02, -0.3, 0]} scale={Math.min(1, viewport.width / 7.1)}>
      <RoundedBox args={[5.9, 0.66, 3.5]} radius={0.24} smoothness={6} castShadow receiveShadow>
        <meshStandardMaterial color={colors.casing} roughness={0.48} />
      </RoundedBox>

      <group position={[-1.24, 0, 0]}>
        <RoundedBox args={[2.98, 0.05, 2.98]} radius={0.024} position={[0, 0.322, 0]} receiveShadow>
          <meshStandardMaterial color={colors.well} roughness={0.85} />
        </RoundedBox>
        {keys.map((item, index) => (
          <Keycap
            key={item.name}
            item={item}
            index={index}
            isActive={index === activeIndex}
            isFocused={index === focusedIndex}
            theme={theme}
            still={still}
            geometry={keyGeometry}
            onPress={onPress}
          />
        ))}
      </group>

      <group position={[1.56, 0.33, -0.78]}>
        <RoundedBox args={[2.2, 0.1, 1.46]} radius={0.045} receiveShadow>
          <meshStandardMaterial color="#0b0b0b" roughness={0.3} />
        </RoundedBox>
        <mesh ref={screen} position={[0, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.04, 1.275]} />
          <meshBasicMaterial map={display} toneMapped={false} />
        </mesh>
      </group>

      <Vents color={colors.well} />
      <Knob theme={theme} still={still} onKnob={onKnob} />
    </group>
  );
}

export default function DeviceScene(props: SceneProps) {
  return (
    <Canvas
      shadows="percentage"
      frameloop="never"
      dpr={[1, 3]}
      // Tone mapping would wash out the brand colour.
      flat
      camera={{ position: [0, 6.7, 5.5], fov: 31 }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, -0.1, 0.1);
        gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
        gl.domElement.addEventListener("webglcontextlost", props.onLost, { once: true });
      }}
      gl={{ antialias: true, powerPreference: "low-power" }}
      // Vertical swipes still scroll the page on a phone.
      style={{ touchAction: "pan-y" }}
    >
      <ambientLight intensity={0.85} />
      <directionalLight
        castShadow
        position={[-3.5, 7, 2.5]}
        intensity={1.95}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-radius={6}
      />
      {/* A sky above and a floor below. An environment map looks the same here and takes a second to start on a slow phone. */}
      <hemisphereLight args={["#ffffff", "#8a8a8a", 0.55]} />
      <Device {...props} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.36, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <shadowMaterial opacity={0.26} />
      </mesh>
    </Canvas>
  );
}
