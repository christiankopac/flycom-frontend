<template>
  <div class="map-view">
    <div class="map-wrapper">
      <MapViewer
        ref="mapViewerRef"
        :features="features"
        :on-feature-click="handleFeatureClick"
        :on-map-click="handleMapClick"
      />
      <FeatureInfo
        v-if="selectedFeature"
        :feature="selectedFeature"
        @close="handleClose"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, type Ref } from 'vue';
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
