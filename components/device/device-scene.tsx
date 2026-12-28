"use client";

import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, Matrix4, type Group, type Mesh } from "three";
import { siteConfig } from "@/config/site";
import { tempoAt, tempoPosition, type Pattern } from "@/lib/device/beat";
import type { Theme } from "@/lib/theme/use-theme";
import { createKeyGeometry } from "./key-geometry";
import { devicePalette } from "./palette";
import { screenTexture, type ScreenText } from "./textures";

type SceneProps = {
  pattern: Pattern;
  /** The key the loop is on, or -1 when nothing plays. */
  step: number;
  tempo: number;
  /** What the keyboard is on: a key, or the speed slider. */
  focus: number | "tempo" | null;
  /** Words for the screen. Without any, the screen shows the beat. */
  text: ScreenText | null;
  theme: Theme;
  still: boolean;
  onPress: (key: number) => void;
  onTempo: (tempo: number) => void;
  onKnob: (origin: { x: number; y: number }) => void;
  onReady: () => void;
  /** The browser took the graphics away. */
  onLost: () => void;
};

const keyPitch = 0.94;
const keyHeight = 0.42;
const restY = 0.52;
const pressedY = 0.33;
const litY = 0.41;
const jumpY = 0.74;
const settle = 0.0015;
const slideLength = 1.72;

const setCursor = (cursor: "pointer" | "") => {
  document.body.style.cursor = cursor;
};

/** Three.js keeps textures and geometry on the GPU until they are released by hand. */
function useDispose(resource: { dispose(): void }) {
  useEffect(() => () => resource.dispose(), [resource]);
}

function Keycap({ index, isOn, isPlaying, isFocused, theme, still, geometry, onPress }: {
  index: number;
  isOn: boolean;
  isPlaying: boolean;
  isFocused: boolean;
  theme: Theme;
  still: boolean;
  geometry: ReturnType<typeof createKeyGeometry>;
  onPress: (key: number) => void;
}) {
  const group = useRef<Group>(null);
  const isHeld = useRef(false);
  const startsAt = useRef<number | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const colors = devicePalette[theme];

  useEffect(() => invalidate(), [isOn, isPlaying, isFocused, theme, invalidate]);

  useFrame((state, delta) => {
    if (!group.current) return;
    startsAt.current ??= state.clock.elapsedTime + index * 0.055;
    // On load each key drops into its socket, one after the other.
    const waiting = !still && state.clock.elapsedTime < startsAt.current;
    const target = waiting ? restY + 1.7 : isHeld.current ? pressedY : isPlaying && !still ? jumpY : isOn ? litY : restY;
    const current = group.current.position.y;
    const next = still ? target : MathUtils.damp(current, target, isPlaying ? 30 : 15, Math.min(delta, 0.05));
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
        setCursor("pointer");
      }}
      onPointerOut={() => {
        setCursor("");
        release();
      }}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onPress(index);
      }}
    >
      {isFocused && (
        <mesh geometry={geometry} position={[0, -0.1, 0]} scale={[1.2, 0.9, 1.2]}>
          <meshBasicMaterial color={isOn ? "#ffffff" : siteConfig.brandColor} toneMapped={false} />
        </mesh>
      )}
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial color={isOn ? colors.active : colors.cap} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** One bar for each key. A lit key throws its bar up when the loop reaches it. */
function Bars({ pattern, step, still }: Pick<SceneProps, "pattern" | "step" | "still">) {
  const bars = useRef<(Mesh | null)[]>([]);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => invalidate(), [pattern, step, invalidate]);

  useFrame((state, delta) => {
    bars.current.forEach((bar, index) => {
      if (!bar) return;
      const target = !pattern[index] ? 0.06 : index === step ? 1 : 0.24;
      const next = still ? target : MathUtils.damp(bar.scale.y, target, index === step ? 32 : 7, Math.min(delta, 0.05));
      bar.scale.y = Math.abs(next - target) < settle ? target : next;
      bar.position.y = -0.4 + bar.scale.y * 0.4;
      if (bar.scale.y !== target) state.invalidate();
    });
  });

  return pattern.map((isOn, index) => (
    <mesh key={index} ref={(mesh) => void (bars.current[index] = mesh)} position={[(index - 4) * 0.2, -0.4, 0.004]} scale={[1, 0.06, 1]}>
      <planeGeometry args={[0.13, 0.8]} />
      <meshBasicMaterial color={isOn ? siteConfig.brandColor : index === step ? "#8a8a8a" : "#3a3a3a"} toneMapped={false} />
    </mesh>
  ));
}

function Screen({ text, ...beat }: Pick<SceneProps, "text" | "pattern" | "step" | "still">) {
  const invalidate = useThree((state) => state.invalidate);
  return (
    <group position={[1.56, 0.33, -0.92]}>
      <RoundedBox args={[2.2, 0.1, 1.18]} radius={0.045} receiveShadow>
        <meshStandardMaterial color="#0b0b0b" roughness={0.3} />
      </RoundedBox>
      <group position={[0, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {text ? <Words key={`${text.title} ${text.line}`} text={text} invalidate={invalidate} /> : <Bars {...beat} />}
      </group>
    </group>
  );
}

function Words({ text, invalidate }: { text: ScreenText; invalidate: () => void }) {
  const texture = useMemo(() => screenTexture(text), [text]);
  useDispose(texture);
  useEffect(() => invalidate(), [texture, invalidate]);
  return (
    <mesh>
      <planeGeometry args={[2.04, 1.02]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/** Slides sideways, because an up and down drag on a phone scrolls the page. */
function Slider({ tempo, isFocused, theme, still, onTempo }: Pick<SceneProps, "tempo" | "theme" | "still" | "onTempo"> & { isFocused: boolean }) {
  const track = useRef<Group>(null);
  const thumb = useRef<Group>(null);
  const isDragging = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const colors = devicePalette[theme];
  const target = (tempoPosition(tempo) - 0.5) * slideLength;
  useEffect(() => invalidate(), [target, isFocused, theme, invalidate]);

  useFrame((state, delta) => {
    if (!thumb.current) return;
    const next = still ? target : MathUtils.damp(thumb.current.position.x, target, 24, Math.min(delta, 0.05));
    thumb.current.position.x = Math.abs(next - target) < settle ? target : next;
    if (thumb.current.position.x !== target) state.invalidate();
  });

  /** Where the pointer's ray meets the slider, even when the pointer has left it. */
  const follow = (event: ThreeEvent<PointerEvent>) => {
    if (!track.current) return;
    const ray = event.ray.clone().applyMatrix4(new Matrix4().copy(track.current.matrixWorld).invert());
    const x = ray.origin.x - (ray.origin.y / ray.direction.y) * ray.direction.x;
    onTempo(tempoAt(x / slideLength + 0.5));
  };
  const stop = () => {
    isDragging.current = false;
  };

  return (
    <group
      ref={track}
      position={[1.56, 0.34, 1.26]}
      onPointerOver={() => setCursor("pointer")}
      onPointerOut={() => setCursor("")}
      onPointerDown={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation();
        (event.target as Element).setPointerCapture(event.pointerId);
        isDragging.current = true;
        follow(event);
      }}
      onPointerMove={(event: ThreeEvent<PointerEvent>) => isDragging.current && follow(event)}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
    >
      {/* Easier to hit than the thin groove. It is never drawn. */}
      <mesh visible={false}>
        <boxGeometry args={[slideLength + 0.5, 0.3, 0.6]} />
      </mesh>
      <mesh>
        <boxGeometry args={[slideLength + 0.24, 0.012, 0.1]} />
        <meshStandardMaterial color={colors.well} roughness={0.9} />
      </mesh>
      <group ref={thumb} position={[target, 0, 0]}>
        {isFocused && (
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.44, 0.03, 0.58]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        )}
        <RoundedBox args={[0.3, 0.26, 0.44]} radius={0.06} position={[0, 0.13, 0]} castShadow>
          <meshStandardMaterial color={colors.cap} roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.262, 0]}>
          <boxGeometry args={[0.04, 0.008, 0.3]} />
          <meshBasicMaterial color={siteConfig.brandColor} toneMapped={false} />
        </mesh>
      </group>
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
      position={[2.14, 0.36, 0.5]}
      onPointerOver={() => setCursor("pointer")}
      onPointerOut={() => setCursor("")}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onKnob({ x: event.nativeEvent.clientX, y: event.nativeEvent.clientY });
      }}
    >
      <group ref={knob} rotation={[0, target, 0]}>
        <mesh castShadow receiveShadow position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.41, 0.46, 0.36, 48]} />
          <meshStandardMaterial color={colors.knob} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.325, -0.21]}>
          <boxGeometry args={[0.08, 0.02, 0.29]} />
          <meshBasicMaterial color={colors.mark} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Grille({ color }: { color: string }) {
  return [0, 1, 2, 3].map((index) => (
    <mesh key={index} position={[0.94, 0.342, 0.02 + index * 0.23]}>
      <boxGeometry args={[0.86, 0.012, 0.08]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  ));
}

function Device({ pattern, step, tempo, focus, text, theme, still, onPress, onTempo, onKnob, onReady }: SceneProps) {
  const root = useRef<Group>(null);
  const { invalidate, viewport, gl, scene, camera, setFrameloop } = useThree();
  const colors = devicePalette[theme];
  const keyGeometry = useMemo(() => createKeyGeometry(0.84, keyHeight, 0.84), []);
  useDispose(keyGeometry);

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
    const ease = Math.min(delta, 0.05);
    const x = 0.02 - state.pointer.y * 0.09;
    const y = -0.3 + state.pointer.x * 0.16;
    root.current.rotation.x = MathUtils.damp(root.current.rotation.x, x, 5, ease);
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, y, 5, ease);
    if (Math.abs(root.current.rotation.x - x) + Math.abs(root.current.rotation.y - y) > settle) state.invalidate();
  });

  return (
    <group ref={root} rotation={[0.02, -0.3, 0]} scale={Math.min(1, viewport.width / 7.2)}>
      <RoundedBox args={[5.9, 0.66, 3.5]} radius={0.24} smoothness={6} castShadow receiveShadow>
        <meshStandardMaterial color={colors.casing} roughness={0.48} />
      </RoundedBox>

      <group position={[-1.24, 0, 0]}>
        <RoundedBox args={[2.98, 0.05, 2.98]} radius={0.024} position={[0, 0.322, 0]} receiveShadow>
          <meshStandardMaterial color={colors.well} roughness={0.85} />
        </RoundedBox>
        {pattern.map((isOn, index) => (
          <Keycap key={index} index={index} isOn={isOn} isPlaying={isOn && index === step} isFocused={index === focus} theme={theme} still={still} geometry={keyGeometry} onPress={onPress} />
        ))}
      </group>

      <Screen text={text} pattern={pattern} step={step} still={still} />
      <Grille color={colors.well} />
      <Knob theme={theme} still={still} onKnob={onKnob} />
      <Slider tempo={tempo} isFocused={focus === "tempo"} theme={theme} still={still} onTempo={onTempo} />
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
        camera.lookAt(0, -0.2, 0.28);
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
