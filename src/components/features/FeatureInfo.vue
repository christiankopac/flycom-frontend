<template>
  <div
    v-if="feature"
    class="feature-info"
  >
    <div class="feature-info-header">
      <h3>Feature Information</h3>
      <CloseButton @close="$emit('close')" />
    </div>
    <div class="feature-info-content">
      <InfoRow label="Name">
        {{ feature.properties.name || 'N/A' }}
      </InfoRow>
      <InfoRow label="Type">
        {{ feature.geometry.type }}
      </InfoRow>
      <InfoRow label="Height/Altitude">
        {{ feature.properties.height || feature.properties.altitude || 'N/A' }} m
      </InfoRow>
      <InfoRow
        v-if="feature.geometry.type === 'Point'"
        label="Coordinates"
      >
        {{ feature.geometry.coordinates[0].toFixed(6) }},
        {{ feature.geometry.coordinates[1].toFixed(6) }}
      </InfoRow>
      <InfoRow
        v-if="feature.geometry.type === 'Polygon'"
        label="Vertices"
      >
        {{ feature.geometry.coordinates[0].length - 1 }}
      </InfoRow>
    </div>
  </div>
</template>

<script setup lang="ts">
import InfoRow from '../ui/InfoRow.vue';
import CloseButton from '../ui/CloseButton.vue';
import type { GeoJSONFeature } from '../../types/geojson';

interface Props {
  feature: GeoJSONFeature | null;
}

defineProps<Props>();

defineEmits<{
  close: [];
}>();
</script>

<style scoped>
.feature-info {
  position: absolute;
  top: var(--spacing-2xl);
  right: var(--spacing-2xl);
  background: var(--color-white);
  border: var(--border-width-medium) solid var(--color-black);
  border-radius: var(--border-radius-none);
  min-width: 300px;
  z-index: 1000;
}

.feature-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg) var(--spacing-xl);
  border-bottom: var(--border-width-medium) solid var(--color-black);
  background: var(--color-black);
  color: var(--color-white);
}

.feature-info-header h3 {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
}

.feature-info-content {
  padding: var(--spacing-xl);
}
</style>
