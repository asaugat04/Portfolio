"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme/use-theme";
import { SceneBoundary } from "@/components/ui/scene-boundary";
import type { SingleKeyProps } from "./single-key-scene";
import { loadLegendFont } from "./textures";

const SingleKeyScene = dynamic(() => import("./single-key-scene"), { ssr: false });

/** One big key. It decorates a real button nearby, so it is hidden from assistive technology. */
export function SingleKey({ className, ...props }: Omit<SingleKeyProps, "theme"> & { className?: string }) {
  const { theme } = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [canRender, setCanRender] = useState(false);
  useEffect(() => {
    let cancelled = false;
    // Small screens hide it. Nothing 3D is downloaded or kept while it has no size.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === 0) return setCanRender(false);
      loadLegendFont().then(() => !cancelled && setCanRender(true));
    });
    if (box.current) observer.observe(box.current);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={box} aria-hidden="true" className={className}>
      {canRender && (
        <SceneBoundary>
          <SingleKeyScene {...props} theme={theme} />
        </SceneBoundary>
      )}
    </div>
  );
}
