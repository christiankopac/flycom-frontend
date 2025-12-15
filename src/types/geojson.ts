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
  id?: string;
  properties: {
    name?: string;
    height?: number;
    altitude?: number;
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
