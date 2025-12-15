<template>
  <div class="table-view">
    <table class="features-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Type</th>
          <th>Height/Altitude (m)</th>
          <th>Coordinates</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="feature in features"
          :key="feature.id"
          class="table-row"
          :class="{ selected: selectedFeature?.id === feature.id }"
          @click="$emit('select', feature)"
        >
          <td>{{ feature.properties.name || 'N/A' }}</td>
          <td>
            <Badge :variant="(feature.geometry.type.toLowerCase() as 'point' | 'polygon')">
              {{ feature.geometry.type }}
            </Badge>
          </td>
          <td>{{ feature.properties.height || feature.properties.altitude || 'N/A' }}</td>
          <td>
            <span v-if="feature.geometry.type === 'Point'">
              {{ feature.geometry.coordinates[0].toFixed(6) }},
              {{ feature.geometry.coordinates[1].toFixed(6) }}
            </span>
            <span v-else> {{ feature.geometry.coordinates[0].length - 1 }} vertices </span>
          </td>
          <td>
            <Button
              variant="primary"
              size="sm"
              @click.stop="$emit('select', feature)"
            >
              View Details
            </Button>
          </td>
        </tr>
      </tbody>
    </table>
    <EmptyState
      v-if="features.length === 0"
      message="No features available"
    />
  </div>
</template>

<script setup lang="ts">
import Badge from '../ui/Badge.vue';
import Button from '../ui/Button.vue';
import EmptyState from '../ui/EmptyState.vue';
import type { GeoJSONFeature } from '../../types/geojson';

interface Props {
  features: GeoJSONFeature[];
  selectedFeature?: GeoJSONFeature | null;
}

const props = withDefaults(defineProps<Props>(), {
  selectedFeature: null,
});

defineEmits<{
  select: [feature: GeoJSONFeature];
}>();
</script>

<style scoped>
.table-view {
  width: 100%;
  overflow-x: auto;
  border: var(--border-width-thin) solid var(--color-black);
  border-radius: var(--border-radius-none);
  background: var(--color-white);
}

.features-table {
  width: 100%;
  border-collapse: collapse;
}

.features-table thead {
  background: var(--color-black);
  position: sticky;
  top: 0;
}

.features-table th {
  padding: var(--spacing-lg) var(--spacing-xl);
  text-align: left;
  font-weight: var(--font-weight-semibold);
  color: var(--color-white);
  border-bottom: var(--border-width-medium) solid var(--color-black);
}

.features-table td {
  padding: var(--spacing-lg) var(--spacing-xl);
  border-bottom: var(--border-width-thin) solid var(--color-border-lighter);
}

.table-row {
  cursor: pointer;
}

.table-row:hover {
  background-color: var(--color-background-light);
}

.table-row.selected {
  background-color: var(--color-background-selected);
}

.features-table td :deep(.btn.primary) {
  background: var(--color-background-lighter);
  color: var(--color-black);
  border-color: var(--color-black);
}

.features-table td :deep(.btn.primary:hover:not(:disabled)) {
  background: var(--color-black);
  color: var(--color-white);
}
</style>
