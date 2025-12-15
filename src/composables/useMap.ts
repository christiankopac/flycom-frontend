import { ref, onMounted, onUnmounted, watch, type Ref } from 'vue';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import OSM from 'ol/source/OSM';
import { fromLonLat, toLonLat } from 'ol/proj';
import { GeoJSON } from 'ol/format';
import { Style, Circle, Fill, Stroke, Text } from 'ol/style';
import Point from 'ol/geom/Point';
import { Feature } from 'ol';
import type { Geometry } from 'ol/geom';
import type { FeatureLike } from 'ol/Feature';
import type MapBrowserEvent from 'ol/MapBrowserEvent';
import type { GeoJSONFeature } from '../types/geojson';
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM, getCenterFromExtent } from '../utils/mapUtils';

export function useMap(mapContainerElement: string | HTMLElement | Ref<HTMLElement | null>) {
  const map: Ref<Map | null> = ref(null);
  const vectorSource: Ref<VectorSource<Feature<Geometry>> | null> = ref(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vectorLayer: Ref<VectorLayer<any> | null> = ref(null);
  // Temporary location marker for location selection
  const tempLocationSource: Ref<VectorSource<Feature<Geometry>> | null> = ref(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tempLocationLayer: Ref<VectorLayer<any> | null> = ref(null);
  const clickCoordinate: Ref<[number, number] | null> = ref(null);
  const mapClickHandler: Ref<((event: MapBrowserEvent<UIEvent>) => void) | null> = ref(null);
  const pointerMoveHandler: Ref<((event: MapBrowserEvent<UIEvent>) => void) | null> = ref(null);
  const selectedFeatureId: Ref<string | number | null> = ref(null);

  // Resolve the actual container element
  const getContainerElement = (): string | HTMLElement | null => {
    if (typeof mapContainerElement === 'string') {
      return mapContainerElement;
    }
    if (mapContainerElement instanceof HTMLElement) {
      return mapContainerElement;
    }
    // It's a ref
    return mapContainerElement.value;
  };

  // Style cache to reduce GC pressure
  type StyleCacheKey = `${string}-${boolean}`; // geometryType-selected
  // Use global Map to avoid conflict with OpenLayers Map
  const styleCache = new globalThis.Map<StyleCacheKey, Style>();

  const getCachedStyle = (geometryType: string, isSelected: boolean, label: string): Style => {
    const cacheKey: StyleCacheKey = `${geometryType}-${isSelected}`;
    let cachedStyle = styleCache.get(cacheKey);

    if (!cachedStyle) {
      if (geometryType === 'Point') {
        cachedStyle = new Style({
          image: new Circle({
            radius: isSelected ? 12 : 8,
            fill: new Fill({ color: isSelected ? 'rgba(255, 255, 255, 0.3)' : '#000000' }),
            stroke: new Stroke({
              color: isSelected ? '#ffffff' : '#ffffff',
              width: isSelected ? 3 : 2,
            }),
          }),
          text: new Text({
            text: label,
            offsetY: isSelected ? -18 : -15,
            fill: new Fill({ color: '#000000' }),
            stroke: new Stroke({ color: '#ffffff', width: 3 }),
          }),
        });
      } else {
        // Polygon style
        cachedStyle = new Style({
          fill: new Fill({
            color: isSelected ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
          }),
          stroke: new Stroke({
            color: isSelected ? 'rgba(255, 255, 255, 0.7)' : '#000000',
            width: isSelected ? 3 : 2,
          }),
          text: new Text({
            text: label,
            fill: new Fill({ color: '#000000' }),
            stroke: new Stroke({ color: '#ffffff', width: 3 }),
          }),
        });
      }
      styleCache.set(cacheKey, cachedStyle);
    } else {
      // Update label text if it changed (text is mutable)
      const textStyle = cachedStyle.getText();
      if (textStyle) {
        textStyle.setText(label);
      }
    }

    return cachedStyle;
  };

  const initializeMap = (containerElement: string | HTMLElement): void => {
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
        const featureId = props.id;
        const isSelected =
          selectedFeatureId.value !== null && featureId === selectedFeatureId.value;

        const label = (props.name as string) || '';
        return getCachedStyle(featureType, isSelected, label);
      },
    });
    vectorLayer.value = layer;

    // Create temporary location marker source and layer
    const tempSource = new VectorSource<Feature<Geometry>>();
    tempLocationSource.value = tempSource;
    const tempLayer = new VectorLayer({
      source: tempSource,
      style: new Style({
        image: new Circle({
          radius: 12,
          fill: new Fill({ color: 'rgba(255, 255, 255, 0.8)' }),
          stroke: new Stroke({ color: '#000000', width: 3 }),
        }),
      }),
    });
    tempLocationLayer.value = tempLayer;

    // Create map
    map.value = new Map({
      target: containerElement,
      layers: [
        new TileLayer({
          source: new OSM({
            attributions: '',
          }),
        }),
        layer,
        tempLayer,
      ],
      view: new View({
        center: fromLonLat(DEFAULT_MAP_CENTER),
        zoom: DEFAULT_MAP_ZOOM,
      }),
      controls: [], // Remove all default controls including attribution
    });
  };

  onMounted(() => {
    // Wait for container element to be available if it's a ref
    const containerElement = getContainerElement();
    if (!containerElement) {
      // If ref is not ready, watch for it
      if (
        typeof mapContainerElement !== 'string' &&
        !(mapContainerElement instanceof HTMLElement)
      ) {
        const unwatch = watch(
          () => mapContainerElement.value,
          (element) => {
            if (element) {
              initializeMap(element);
              unwatch();
            }
          },
          { immediate: true }
        );
        return;
      }
      return;
    }

    initializeMap(containerElement);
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
    if (!map.value || !tempLocationSource.value) return;

    // Create a single feature that will be reused
    const tempFeature = new Feature(new Point([0, 0]));
    tempLocationSource.value.addFeature(tempFeature);

    let rafId: number | null = null;

    // Show temporary marker on pointer move (throttled with requestAnimationFrame)
    const pointerHandler = (event: MapBrowserEvent<UIEvent>) => {
      if (!tempLocationSource.value || !tempFeature) return;

      // Cancel previous animation frame if pending
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        const geometry = tempFeature.getGeometry();
        if (geometry && geometry instanceof Point) {
          geometry.setCoordinates(event.coordinate);
        }
        rafId = null;
      });
    };

    // Handle click to select location
    const clickHandler = (event: MapBrowserEvent<UIEvent>) => {
      const lonLat = toLonLat(event.coordinate) as [number, number];
      clickCoordinate.value = lonLat;
      callback(lonLat);
      // Update the marker at the clicked location
      if (tempFeature) {
        const geometry = tempFeature.getGeometry();
        if (geometry && geometry instanceof Point) {
          geometry.setCoordinates(event.coordinate);
        }
      }
    };

    map.value.on('pointermove', pointerHandler);
    map.value.on('singleclick', clickHandler);
    mapClickHandler.value = clickHandler;
    pointerMoveHandler.value = pointerHandler;

    // Change cursor to crosshair
    if (map.value.getViewport()) {
      map.value.getViewport().style.cursor = 'crosshair';
    }
  };

  const disableLocationSelection = (): void => {
    if (map.value) {
      if (mapClickHandler.value) {
        map.value.un('singleclick', mapClickHandler.value);
        mapClickHandler.value = null;
      }
      if (pointerMoveHandler.value) {
        map.value.un('pointermove', pointerMoveHandler.value);
        pointerMoveHandler.value = null;
      }
      // Reset cursor
      if (map.value.getViewport()) {
        map.value.getViewport().style.cursor = '';
      }
    }
    // Note: Don't clear the marker here - it should stay visible after selection
  };

  // Show temporary marker at a specific location (for selected coordinates)
  const showTemporaryLocation = (coordinates: [number, number]): void => {
    if (!tempLocationSource.value || !map.value) return;
    const coordinate = fromLonLat(coordinates);
    const point = new Point(coordinate);
    const feature = new Feature(point);
    tempLocationSource.value.clear();
    tempLocationSource.value.addFeature(feature);
  };

  // Clear temporary marker
  const clearTemporaryLocation = (): void => {
    if (tempLocationSource.value) {
      tempLocationSource.value.clear();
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

  // Set selected feature ID to update styling
  const setSelectedFeatureId = (id: string | number | null): void => {
    selectedFeatureId.value = id;
    // Trigger style refresh by changing the layer's style
    if (vectorLayer.value) {
      vectorLayer.value.changed();
    }
  };

  // Get pixel coordinates of a feature for positioning UI elements
  const getFeaturePixelPosition = (
    targetFeature: GeoJSONFeature
  ): { x: number; y: number } | null => {
    if (!map.value || !vectorSource.value) return null;

    // Find the corresponding OpenLayers feature
    const features = vectorSource.value.getFeatures();
    const foundFeature = features.find((f) => {
      const props = f.getProperties();
      return props.id === targetFeature.id || props.originalFeature?.id === targetFeature.id;
    });

    if (!foundFeature) return null;

    const geometry = foundFeature.getGeometry();
    if (!geometry) return null;

    let coordinate: number[] | null = null;

    if (geometry.getType() === 'Point') {
      coordinate = (geometry as Point).getCoordinates();
    } else if (geometry.getType() === 'Polygon') {
      // Use the centroid or first coordinate of the polygon
      const extent = geometry.getExtent();
      if (extent && extent.length >= 4) {
        coordinate = [
          (extent[0]! + extent[2]!) / 2, // center X
          (extent[1]! + extent[3]!) / 2, // center Y
        ];
      }
    }

    if (!coordinate || coordinate.length < 2) return null;

    // Convert map coordinate to pixel coordinate
    const pixel = map.value.getPixelFromCoordinate(coordinate);
    if (!pixel || pixel.length < 2 || pixel[0] === undefined || pixel[1] === undefined) {
      return null;
    }
    return { x: pixel[0], y: pixel[1] };
  };

  // Reset view to initial position (calculated from features or default)
  const resetView = (): void => {
    if (!map.value) return;
    const view = map.value.getView();

    // Try to calculate center from features' extent
    if (vectorSource.value) {
      const extent = vectorSource.value.getExtent();
      const firstCoord = extent?.[0];
      if (extent && firstCoord !== undefined && !isNaN(firstCoord)) {
        // Calculate center from features' extent
        const center = getCenterFromExtent(extent);
        view.animate({
          center: fromLonLat(center),
          zoom: DEFAULT_MAP_ZOOM,
          duration: 500,
        });
        return;
      }
    }

    // Fallback to default center if no features
    view.animate({
      center: fromLonLat(DEFAULT_MAP_CENTER),
      zoom: DEFAULT_MAP_ZOOM,
      duration: 500,
    });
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
    showTemporaryLocation,
    clearTemporaryLocation,
    fitToFeatures,
    setSelectedFeatureId,
    getFeaturePixelPosition,
    resetView,
  };
}
