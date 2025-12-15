import type { GeoJSONGeometry } from '../types/geojson';

export type BadgeVariant = 'point' | 'polygon';

/**
 * Converts a GeoJSON geometry type to a badge variant.
 * Returns 'point' for Point geometry, 'polygon' for Polygon geometry.
 * This is an exhaustive helper that ensures type safety.
 */
export function toBadgeVariant(geometry: GeoJSONGeometry): BadgeVariant {
  switch (geometry.type) {
    case 'Point':
      return 'point';
    case 'Polygon':
      return 'polygon';
    default: {
      // TypeScript will error if a new geometry type is added without handling it
      const _exhaustive: never = geometry;
      void _exhaustive; // Suppress unused variable warning
      return 'point'; // Fallback
    }
  }
}
