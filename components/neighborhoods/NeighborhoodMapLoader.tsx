"use client";

import dynamic from "next/dynamic";

/**
 * Client-side loader for the map.
 *
 * `ssr: false` is only legal inside a Client Component, so this wrapper exists
 * purely to own that boundary. It keeps MapLibre and its CSS out of the server
 * bundle and off the initial critical path — the neighborhood page's LCP is the
 * heading, not the map.
 */
const NeighborhoodMapClient = dynamic(
  () => import("@/components/neighborhoods/NeighborhoodMap"),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-[260px] w-full animate-pulse rounded-xl border border-line bg-surface md:h-[340px]"
        aria-hidden="true"
      />
    ),
  }
);

export default function NeighborhoodMapLoader({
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
  return (
    <NeighborhoodMapClient
      center={center}
      zoom={zoom}
      label={label}
      className={className}
    />
  );
}
