/**
 * Map configuration — MapLibre GL JS + OpenFreeMap.
 *
 * No tile token, no paid account: OpenFreeMap serves vector tiles and style
 * documents for free, and the vercel.json CSP already allows
 * tiles.openfreemap.org. The previously-planned Mapbox path is deliberately not
 * used because it requires a paid token and the infrastructure budget is $0.
 */

/** OpenFreeMap style endpoints, by intended use. */
export const MAP_STYLES = {
  /** Light, low-contrast basemap — reads as paper, not as a map app. */
  light: "https://tiles.openfreemap.org/styles/positron",
  /** Dark counterpart for the dark theme. */
  dark: "https://tiles.openfreemap.org/styles/dark",
  /** Mountain-forward option if a richer basemap is ever wanted. */
  terrain: "https://tiles.openfreemap.org/styles/fiord",
} as const;

export type MapStyleName = keyof typeof MAP_STYLES;

/** Style URL for a theme. */
export function styleForTheme(dark: boolean): string {
  return dark ? MAP_STYLES.dark : MAP_STYLES.light;
}

export const BUNCOMBE_CENTER: [number, number] = [-82.5306, 35.5951];

export interface MapView {
  center: [number, number];
  zoom: number;
}

/**
 * Whether a coordinate is inside the county bounding box. Used to reject a
 * bad seed before it renders a pin in the wrong state.
 */
export function isInBuncombe(lng: number, lat: number): boolean {
  return lng > -83.0 && lng < -82.1 && lat > 35.3 && lat < 35.9;
}

/**
 * A sane view for a neighborhood. Zoom is clamped because a too-close zoom on
 * an approximate center implies precision the data does not have.
 */
export function neighborhoodView(
  center: [number, number],
  zoom: number
): MapView {
  return {
    center: isInBuncombe(center[0], center[1]) ? center : BUNCOMBE_CENTER,
    zoom: Math.min(16, Math.max(10, zoom)),
  };
}
