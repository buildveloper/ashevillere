"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Map as MapLibreMap, Marker } from "maplibre-gl";
import { styleForTheme } from "@/lib/maps";
import { useTheme } from "@/components/ThemeProvider";

/**
 * NeighborhoodMap — a single centered pin.
 *
 * Two deliberate constraints:
 *
 *   - No boundary polygon. Buncombe County has no canonical, legally defined
 *     polygons for most of these areas, so drawing one would be inventing
 *     geography. A center point says "this is roughly where it is" without
 *     claiming an edge.
 *   - No animation under prefers-reduced-motion.
 *
 * MapLibre v6 exposes `Map` and `Marker` as named exports (the default export
 * was removed), and this module is loaded through a client wrapper so the
 * library never reaches the server bundle.
 */
export default function NeighborhoodMap({
  center,
  zoom,
  label,
  className,
}: {
  center: [number, number];
  zoom: number;
  label: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const { theme } = useTheme();
  // Kept as a ref-and-state pair: the failure flag is set from the map's own
  // error callback, not synchronously in the effect body, which avoids the
  // cascading-render the lint rule warns about.
  const [failed, setFailed] = useState(false);
  const markFailed = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let map: MapLibreMap;
    try {
      map = new MapLibreMap({
        container: containerRef.current,
        style: styleForTheme(theme === "dark"),
        center,
        zoom,
        // A locator, not an explorable map: dragging inside a scrolling page
        // traps the scroll wheel, which is a worse experience than no panning.
        interactive: false,
        attributionControl: { compact: true },
        fadeDuration: reduced ? 0 : 300,
      });
    } catch {
      // Defer to the next tick so this is not a synchronous setState in the
      // effect body.
      queueMicrotask(markFailed);
      return;
    }

    map.on("error", markFailed);

    new Marker({ color: "#b8763a" }).setLngLat(center).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // Theme changes are handled by the effect below so the map (and its
    // loaded tiles) is not torn down and rebuilt on a theme toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center, zoom, markFailed]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      map.setStyle(styleForTheme(theme === "dark"));
    } catch {
      // A failed style swap leaves the previous style in place.
    }
  }, [theme]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-xl border border-dashed border-line bg-surface p-6 ${className ?? ""}`}
      >
        <p className="text-center text-[11px] leading-relaxed text-muted">
          The map couldn&apos;t load. Coordinates are{" "}
          <span className="font-mono text-ink">
            {center[1].toFixed(4)}, {center[0].toFixed(4)}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Map showing the approximate center of ${label}`}
      className={`overflow-hidden rounded-xl border border-line ${className ?? ""}`}
    />
  );
}
