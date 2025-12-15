import { ref, onMounted, onUnmounted, type Ref } from 'vue';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat, toLonLat } from 'ol/proj';
import { GeoJSON } from 'ol/format';
import { Style, Circle, Fill, Stroke, Text } from 'ol/style';
import type { Feature } from 'ol';
import type { Geometry } from 'ol/geom';
import type { FeatureLike } from 'ol/Feature';
import type MapBrowserEvent from 'ol/MapBrowserEvent';
import type { GeoJSONFeature } from '../types/geojson';

export function useMap(mapContainerId: string) {
  const map: Ref<Map | null> = ref(null);
  const vectorSource: Ref<VectorSource<Feature<Geometry>> | null> = ref(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vectorLayer: Ref<VectorLayer<any> | null> = ref(null);
  const clickCoordinate: Ref<[number, number] | null> = ref(null);
  const mapClickHandler: Ref<((event: MapBrowserEvent<UIEvent>) => void) | null> = ref(null);

  onMounted(() => {
    // Create vector source for features
    const source = new VectorSource<Feature<Geometry>>();
    vectorSource.value = source;

    // Create vector layer with styles
    const layer = new VectorLayer({
      source: source,
      style: (feature: FeatureLike) => {
        // Check if it's a Feature instance (not RenderFeature)
        if (!('getGeometry' in feature)) {
          return undefined;
        }

        const olFeature = feature as Feature<Geometry>;
        const geometry = olFeature.getGeometry();
        if (!geometry) return undefined;

        const props = olFeature.getProperties();
        const featureType = props.type || (geometry.getType() === 'Point' ? 'Point' : 'Polygon');

        if (featureType === 'Point') {
          return new Style({
            image: new Circle({
              radius: 8,
              fill: new Fill({ color: '#3399CC' }),
              stroke: new Stroke({ color: '#fff', width: 2 }),
            }),
            text: new Text({
              text: (props.name as string) || '',
              offsetY: -15,
              fill: new Fill({ color: '#000' }),
              stroke: new Stroke({ color: '#fff', width: 3 }),
            }),
          });
        } else {
          // Polygon style
          return new Style({
            fill: new Fill({ color: 'rgba(51, 153, 204, 0.3)' }),
            stroke: new Stroke({ color: '#3399CC', width: 2 }),
            text: new Text({
              text: (props.name as string) || '',
              fill: new Fill({ color: '#000' }),
              stroke: new Stroke({ color: '#fff', width: 3 }),
            }),
          });
        }
      },
    });
    vectorLayer.value = layer;

    // Create map
    map.value = new Map({
      target: mapContainerId,
      layers: [
        new TileLayer({
          source: new OSM({
            attributions: '',
          }),
        }),
        layer,
      ],
      view: new View({
        center: fromLonLat([13.95, 46.375]),
        zoom: 12,
      }),
      controls: [], // Remove all default controls including attribution
    });
  });

  onUnmounted(() => {
    if (map.value) {
      map.value.setTarget(undefined);
      map.value = null;
    }
  });

  // Load features from GeoJSON
  const loadFeatures = (features: GeoJSONFeature[]): void => {
    if (!vectorSource.value) return;

    vectorSource.value.clear();
    const geoJsonFormat = new GeoJSON();

    features.forEach((feature) => {
      const olFeature = geoJsonFormat.readFeature(feature, {
        dataProjection: 'EPSG:4326',
        featureProjection: 'EPSG:3857',
      });

      // Store original properties
      olFeature.setProperties({
        ...feature.properties,
        id: feature.id,
        originalFeature: feature,
      });

      vectorSource.value!.addFeature(olFeature);
    });
  };

  // Add a single feature
  const addFeature = (feature: GeoJSONFeature): void => {
    if (!vectorSource.value) return;

    const geoJsonFormat = new GeoJSON();
    const olFeature = geoJsonFormat.readFeature(feature, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857',
    });

    olFeature.setProperties({
      ...feature.properties,
      id: feature.id,
      originalFeature: feature,
    });

    vectorSource.value.addFeature(olFeature);
  };

  // Set up click handler
  const setupClickHandler = (
    onFeatureClick?: (feature: GeoJSONFeature) => void,
    onMapClick?: (coordinates: [number, number]) => void
  ): void => {
    if (!map.value) return;

    map.value.on('singleclick', (event: MapBrowserEvent<UIEvent>) => {
      if (!map.value) return;
      const clickedFeature = map.value.forEachFeatureAtPixel(
        event.pixel,
        (feature: FeatureLike) => {
          // Only return actual Feature instances, not RenderFeature
          if ('getGeometry' in feature) {
            return feature as Feature<Geometry>;
          }
          return null;
        }
      );

      if (clickedFeature && 'getProperties' in clickedFeature) {
        const olFeature = clickedFeature as Feature<Geometry>;
        const lonLat = toLonLat(event.coordinate) as [number, number];
        clickCoordinate.value = lonLat;
        const props = olFeature.getProperties();
        const originalFeature = props.originalFeature as GeoJSONFeature;
        if (originalFeature && onFeatureClick) {
          onFeatureClick(originalFeature);
        }
      } else if (onMapClick) {
        const lonLat = toLonLat(event.coordinate) as [number, number];
        clickCoordinate.value = lonLat;
        onMapClick(lonLat);
      }
    });
  };

  // Enable/disable map click for location selection
  const enableLocationSelection = (callback: (coordinates: [number, number]) => void): void => {
    if (!map.value) return;

    const handler = (event: MapBrowserEvent<UIEvent>) => {
      const lonLat = toLonLat(event.coordinate) as [number, number];
      clickCoordinate.value = lonLat;
      callback(lonLat);
    };

    map.value.on('singleclick', handler);
    mapClickHandler.value = handler;
  };

  const disableLocationSelection = (): void => {
    if (map.value && mapClickHandler.value) {
      map.value.un('singleclick', mapClickHandler.value);
      mapClickHandler.value = null;
    }
  };

  // Fit view to features
  const fitToFeatures = (): void => {
    if (!map.value || !vectorSource.value) return;

    const extent = vectorSource.value.getExtent();
    const firstCoord = extent?.[0];
    if (extent && firstCoord !== undefined && !isNaN(firstCoord)) {
      map.value.getView().fit(extent, {
        padding: [50, 50, 50, 50],
        duration: 500,
      });
    }
  };

  return {
    map,
    vectorSource,
    vectorLayer,
    clickCoordinate,
    loadFeatures,
    addFeature,
    setupClickHandler,
    enableLocationSelection,
    disableLocationSelection,
    fitToFeatures,
  };
}
