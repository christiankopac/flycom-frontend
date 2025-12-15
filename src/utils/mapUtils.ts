import { toLonLat } from 'ol/proj';
import type { Extent } from 'ol/extent';

/**
 * Calculate the center point from a map extent
 * @param extent - The extent in map projection (EPSG:3857)
 * @returns Center coordinates in lon/lat [longitude, latitude]
 */
export function getCenterFromExtent(extent: Extent): [number, number] {
  const centerX = (extent[0]! + extent[2]!) / 2;
  const centerY = (extent[1]! + extent[3]!) / 2;
  const lonLat = toLonLat([centerX, centerY]);
  return [lonLat[0]!, lonLat[1]!];
}

/**
 * Default fallback center if no features are available
 */
export const DEFAULT_MAP_CENTER: [number, number] = [13.95, 46.375];
export const DEFAULT_MAP_ZOOM = 15;
