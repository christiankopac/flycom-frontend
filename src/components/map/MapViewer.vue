<template>
  <div class="map-wrapper">
    <div
      ref="mapContainerRef"
      class="map-container"
    />
    <div class="map-controls">
      <Button
        variant="secondary"
        size="sm"
        @click="resetView"
      >
        Reset View
      </Button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { toLonLat } from 'ol/proj';
import type MapBrowserEvent from 'ol/MapBrowserEvent';
import type Map from 'ol/Map';
import { useMap } from '../../composables/useMap';
import type { GeoJSONFeature } from '../../types/geojson';
import Button from '../ui/Button.vue';

interface Props {
  features: GeoJSONFeature[];
  onFeatureClick?: ((feature: GeoJSONFeature) => void) | null;
  onMapClick?: ((coordinates: [number, number]) => void) | null;
  locationSelectionEnabled?: boolean;
  selectedFeature?: GeoJSONFeature | null;
}

const props = withDefaults(defineProps<Props>(), {
  onFeatureClick: null,
  onMapClick: null,
  locationSelectionEnabled: false,
  selectedFeature: null,
});

const mapContainerRef = ref<globalThis.HTMLElement | null>(null);

const {
  map,
  loadFeatures,
  addFeature,
  fitToFeatures,
  enableLocationSelection,
  disableLocationSelection,
  showTemporaryLocation,
  clearTemporaryLocation,
  setSelectedFeatureId,
  getFeaturePixelPosition,
  resetView,
} = useMap(mapContainerRef);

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
    // Wait for map to render before fitting
    map.value.once('rendercomplete', () => {
      fitToFeatures();
    });
    // Fallback: trigger render if not already rendered
    map.value.render();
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

// Watch for selected feature changes
watch(
  () => props.selectedFeature,
  (selectedFeature) => {
    setSelectedFeatureId(selectedFeature?.id ?? null);
  },
  { immediate: true }
);

// Watch for click handler changes (only when location selection is not enabled)
watch([() => props.onFeatureClick, () => props.onMapClick], () => {
  if (map.value && !props.locationSelectionEnabled) {
    setupMapClickHandler();
  }
});

// Watch for location selection enabled/disabled
watch(
  () => props.locationSelectionEnabled,
  (enabled) => {
    if (enabled && props.onMapClick) {
      // Remove regular click handler
      if (currentClickHandler && map.value) {
        map.value.un('singleclick', currentClickHandler);
        currentClickHandler = null;
      }
      // Enable location selection with temporary marker
      enableLocationSelection(props.onMapClick);
    } else {
      // Disable location selection
      disableLocationSelection();
      // Re-enable regular click handler
      if (map.value) {
        setupMapClickHandler();
      }
    }
  }
);

// Cleanup: explicitly unregister click handler on unmount
onUnmounted(() => {
  if (map.value && currentClickHandler) {
    map.value.un('singleclick', currentClickHandler);
    currentClickHandler = null;
  }
});

// Helper to wait for map to be ready and execute a callback
const whenMapReady = (callback: (map: Map) => void): void => {
  if (map.value) {
    callback(map.value);
  } else {
    // Wait for map to be available
    const unwatch = watch(map, (m) => {
      if (m) {
        callback(m);
        unwatch();
      }
    });
  }
};

// Expose methods
defineExpose({
  map,
  addFeatureToMap: (feature: GeoJSONFeature) => {
    if (map.value) {
      addFeature(feature);
    }
  },
  showTemporaryLocation,
  clearTemporaryLocation,
  getFeaturePixelPosition,
  resetView,
  whenMapReady,
});
</script>

<style scoped>
.map-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 500px;
}

.map-container {
  width: 100%;
  height: 100%;
  min-height: 500px;
  border: var(--border-width-thin) solid var(--color-border-light);
  border-radius: var(--border-radius-sm);
}

.map-controls {
  position: absolute;
  top: var(--spacing-md);
  right: var(--spacing-md);
  z-index: 1000;
}
</style>
