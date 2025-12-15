<template>
  <div
    id="map"
    class="map-container"
  />
</template>

<script setup lang="ts">
import { watch, onMounted, nextTick, type Ref } from 'vue';
import { toLonLat } from 'ol/proj';
import type Map from 'ol/Map';
import type MapBrowserEvent from 'ol/MapBrowserEvent';
import { useMap } from '../../composables/useMap';
import type { GeoJSONFeature } from '../../types/geojson';

interface Props {
  features: GeoJSONFeature[];
  onFeatureClick?: ((feature: GeoJSONFeature) => void) | null;
  onMapClick?: ((coordinates: [number, number]) => void) | null;
}

const props = withDefaults(defineProps<Props>(), {
  onFeatureClick: null,
  onMapClick: null,
});

const { map, loadFeatures, addFeature, fitToFeatures } = useMap('map');

let currentClickHandler: ((event: MapBrowserEvent<UIEvent>) => void) | null = null;

const setupMapClickHandler = (): void => {
  if (!map.value) return;

  // Remove existing handler if any
  if (currentClickHandler) {
    map.value.un('singleclick', currentClickHandler);
  }

  // Create new handler
  currentClickHandler = (event: MapBrowserEvent<UIEvent>) => {
    if (!map.value) return;
    const clickedFeature = map.value.forEachFeatureAtPixel(event.pixel, (feature) => feature);

    if (clickedFeature && props.onFeatureClick) {
      const featureProps = clickedFeature.getProperties();
      const originalFeature = featureProps.originalFeature as GeoJSONFeature | undefined;
      if (originalFeature) {
        props.onFeatureClick(originalFeature);
      }
    } else if (!clickedFeature && props.onMapClick) {
      const lonLat = toLonLat(event.coordinate) as [number, number];
      props.onMapClick(lonLat);
    }
  };

  // Add new handler
  map.value.on('singleclick', currentClickHandler);
};

onMounted(async () => {
  await nextTick();

  // Load features when map is ready
  if (map.value && props.features.length > 0) {
    loadFeatures(props.features);
    setTimeout(() => fitToFeatures(), 100);
  }

  // Setup click handlers
  setupMapClickHandler();
});

// Watch for feature changes
watch(
  () => props.features,
  (newFeatures) => {
    if (map.value && newFeatures.length > 0) {
      loadFeatures(newFeatures);
    }
  },
  { deep: true }
);

// Watch for click handler changes
watch([() => props.onFeatureClick, () => props.onMapClick], () => {
  if (map.value) {
    setupMapClickHandler();
  }
});

// Expose methods
defineExpose({
  map,
  addFeatureToMap: (feature: GeoJSONFeature) => {
    if (map.value) {
      addFeature(feature);
    }
  },
});
</script>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
  min-height: 500px;
  border: var(--border-width-thin) solid var(--color-border-light);
  border-radius: var(--border-radius-sm);
}
</style>
