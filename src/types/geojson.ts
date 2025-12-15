export interface GeoJSONPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface GeoJSONPolygon {
  type: 'Polygon';
  coordinates: [[number, number][]];
}

export type GeoJSONGeometry = GeoJSONPoint | GeoJSONPolygon;

export interface GeoJSONFeature {
  type: 'Feature';
  id: string; // Required - used for table keys, selection, etc.
  properties: {
    name?: string;
    height?: number;
    altitude?: number;
    // Note: type in properties is redundant with geometry.type
    // Consider removing or using a discriminator like FeatureKind
    type?: string;
    [key: string]: unknown;
  };
  geometry: GeoJSONGeometry;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

export interface PointFormData {
  name: string;
  altitude: number;
  coordinates: [number, number];
}
