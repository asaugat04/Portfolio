"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useTheme } from "@/lib/theme/use-theme";
import { SceneBoundary } from "./scene-boundary";
import type { SingleKeyProps } from "./single-key-scene";
import { loadDeviceFont } from "./textures";

const SingleKeyScene = dynamic(() => import("./single-key-scene"), { ssr: false });

/** One big key. It decorates a real button nearby, so it is hidden from assistive technology. */
export function SingleKey({ className, ...props }: Omit<SingleKeyProps, "theme"> & { className?: string }) {
  const { theme } = useTheme();
  const [canRender, setCanRender] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadDeviceFont().then(() => !cancelled && setCanRender(true));
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <div aria-hidden="true" className={className}>
      {canRender && (
        <SceneBoundary>
          <SingleKeyScene {...props} theme={theme} />
        </SceneBoundary>
      )}
    </div>
  );
}
