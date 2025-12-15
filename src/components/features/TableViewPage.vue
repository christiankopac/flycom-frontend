<template>
  <div class="table-view-page">
    <div class="table-wrapper">
      <TableView
        :features="features"
        :selected-feature="selectedFeature"
        @select="handleSelect"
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
import TableView from './TableView.vue';
import FeatureInfo from './FeatureInfo.vue';
import type { GeoJSONFeature } from '../../types/geojson';

interface Props {
  features: GeoJSONFeature[];
  selectedFeature: GeoJSONFeature | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  select: [feature: GeoJSONFeature | null];
}>();

const handleSelect = (feature: GeoJSONFeature | null): void => {
  emit('select', feature);
};

const handleClose = (): void => {
  emit('select', null);
};
</script>

<style scoped>
.table-view-page {
  width: 100%;
  height: 100%;
}

.table-wrapper {
  position: relative;
  flex: 1;
  overflow: auto;
  width: 100%;
  height: 100%;
}
</style>
