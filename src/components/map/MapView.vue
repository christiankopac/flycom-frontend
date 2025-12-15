<template>
  <div class="map-view">
    <div
      ref="mapWrapperRef"
      class="map-wrapper"
    >
      <MapViewer
        ref="mapViewerRef"
        :features="features"
        :on-feature-click="handleFeatureClick"
        :on-map-click="handleMapClick"
        :location-selection-enabled="locationSelectionEnabled"
        :selected-feature="selectedFeature"
      />
      <FeatureInfo
        v-if="selectedFeature"
        :feature="selectedFeature"
        :position="featureInfoPosition"
        :container-width="containerWidth"
        :container-height="containerHeight"
        @close="handleClose"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onUnmounted, type Ref } from 'vue';
import MapViewer from './MapViewer.vue';
import FeatureInfo from '../features/FeatureInfo.vue';
import type { GeoJSONFeature } from '../../types/geojson';

interface Props {
  features: GeoJSONFeature[];
  selectedFeature: GeoJSONFeature | null;
  locationSelectionEnabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  locationSelectionEnabled: false,
});

const emit = defineEmits<{
  'feature-click': [feature: GeoJSONFeature | null];
  'map-click': [coordinates: [number, number]];
}>();

const mapViewerRef: Ref<InstanceType<typeof MapViewer> | null> = ref(null);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const mapWrapperRef = ref<any>(null);
const featureInfoPosition = ref<{ x: number; y: number } | null>(null);

const containerWidth = computed(() => mapWrapperRef.value?.clientWidth ?? 0);
const containerHeight = computed(() => mapWrapperRef.value?.clientHeight ?? 0);

// Calculate position for feature info panel
const updateFeatureInfoPosition = async (): Promise<void> => {
  if (!props.selectedFeature || !mapViewerRef.value) {
    featureInfoPosition.value = null;
    return;
  }

  await nextTick();
  const position = mapViewerRef.value.getFeaturePixelPosition?.(props.selectedFeature);
  if (position) {
    featureInfoPosition.value = position;
  } else {
    // Fallback to top-right if position can't be determined
    featureInfoPosition.value = null;
  }
};

// Watch for selected feature changes
watch(() => props.selectedFeature, updateFeatureInfoPosition, { immediate: true });

// Set up map view change listener
let viewChangeHandler: (() => void) | null = null;
watch(
  () => mapViewerRef.value?.map,
  (map) => {
    // Remove old listener
    if (viewChangeHandler && mapViewerRef.value?.map) {
      mapViewerRef.value.map.getView().un('change', viewChangeHandler);
    }

    // Add new listener
    if (map) {
      viewChangeHandler = updateFeatureInfoPosition;
      map.getView().on('change', viewChangeHandler);
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  if (viewChangeHandler && mapViewerRef.value?.map) {
    mapViewerRef.value.map.getView().un('change', viewChangeHandler);
  }
});

const showTemporaryLocation = (coordinates: [number, number]): void => {
  if (mapViewerRef.value) {
    mapViewerRef.value.showTemporaryLocation(coordinates);
  }
};

const clearTemporaryLocation = (): void => {
  if (mapViewerRef.value) {
    mapViewerRef.value.clearTemporaryLocation();
  }
};

const handleFeatureClick = (feature: GeoJSONFeature | null): void => {
  emit('feature-click', feature);
};

const handleMapClick = (coordinates: [number, number]): void => {
  if (props.locationSelectionEnabled) {
    emit('map-click', coordinates);
  }
};

const handleClose = (): void => {
  emit('feature-click', null);
};

defineExpose({
  mapViewerRef,
  showTemporaryLocation,
  clearTemporaryLocation,
});
</script>

<style scoped>
.map-view {
  width: 100%;
  height: 100%;
}

.map-wrapper {
  position: relative;
  flex: 1;
  min-height: 500px;
  width: 100%;
  height: 100%;
}
</style>
