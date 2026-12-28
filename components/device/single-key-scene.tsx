"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { MathUtils, type Group } from "three";
import type { Theme } from "@/lib/theme/use-theme";
import { siteConfig } from "@/config/site";
import { createKeyGeometry } from "./key-geometry";
import { legendTexture } from "./textures";

export type SingleKeyProps = { label: string; isDown: boolean; tone: "brand" | "plain"; theme: Theme; onPress?: () => void };

function Key({ label, isDown, tone, theme, onPress }: SingleKeyProps) {
  const cap = useRef<Group>(null);
  const root = useRef<Group>(null);
  const isHeld = useRef(false);
  const invalidate = useThree((state) => state.invalidate);
  const color = tone === "brand" ? siteConfig.brandColor : theme === "dark" ? siteConfig.brandColor : "#242424";
  const legendColor = color === siteConfig.brandColor ? "#121212" : "#ffffff";
  const geometry = useMemo(() => createKeyGeometry(2.3, 1.05, 2.3, 0.78), []);
  const legend = useMemo(() => legendTexture(label, legendColor), [label, legendColor]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => legend.dispose(), [legend]);
  useEffect(() => invalidate(), [isDown, legend, color, invalidate]);
  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener("pointermove", wake, { passive: true });
    return () => window.removeEventListener("pointermove", wake);
  }, [invalidate]);

  useFrame((state, delta) => {
    if (!cap.current || !root.current) return;
    const step = Math.min(delta, 0.05);
    const y = isHeld.current || isDown ? 0.32 : 0.78;
    const turn = -0.42 + state.pointer.x * 0.28;
    cap.current.position.y = MathUtils.damp(cap.current.position.y, y, 18, step);
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, turn, 5, step);
    if (Math.abs(cap.current.position.y - y) + Math.abs(root.current.rotation.y - turn) > 0.002) state.invalidate();
  });

  const release = () => {
    isHeld.current = false;
    invalidate();
  };

  return (
    <group ref={root} rotation={[0, -0.42, 0]}>
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[2.75, 0.34, 2.75]} />
        <meshStandardMaterial color="#0d0d0d" roughness={0.8} />
      </mesh>
      <group
        ref={cap}
        position={[0, 0.78, 0]}
        onPointerDown={() => {
          isHeld.current = true;
          invalidate();
        }}
        onPointerUp={release}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => {
          document.body.style.cursor = "";
          release();
        }}
        onClick={onPress}
      >
        <mesh geometry={geometry} castShadow>
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.529, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshBasicMaterial map={legend} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function SingleKeyScene(props: SingleKeyProps) {
  return (
    <Canvas shadows="percentage" frameloop="demand" dpr={[1, 3]} flat camera={{ position: [0, 5, 4.6], fov: 34 }} onCreated={({ camera }) => camera.lookAt(0, 0.25, 0)} style={{ touchAction: "pan-y" }}>
      <ambientLight intensity={1.5} />
      <directionalLight castShadow position={[-3, 6, 2]} intensity={2} />
      <Key {...props} />
    </Canvas>
  );
}
