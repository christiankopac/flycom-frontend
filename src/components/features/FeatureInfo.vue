<template>
  <div
    v-if="feature"
    ref="featureInfoRef"
    class="feature-info"
    :style="positionStyle"
  >
    <div class="feature-info-header">
      <h3>{{ $t('feature.information') }}</h3>
      <CloseButton @close="$emit('close')" />
    </div>
    <div class="feature-info-content">
      <InfoRow :label="$t('feature.name')">
        {{ feature.properties.name || $t('feature.notAvailable') }}
      </InfoRow>
      <InfoRow :label="$t('feature.type')">
        {{ feature.geometry.type }}
      </InfoRow>
      <InfoRow :label="$t('feature.heightAltitude')">
        {{ feature.properties.height || feature.properties.altitude || $t('feature.notAvailable') }}
        m
      </InfoRow>
      <InfoRow
        v-if="feature.geometry.type === 'Point'"
        :label="$t('feature.coordinates')"
      >
        {{ feature.geometry.coordinates[0].toFixed(6) }},
        {{ feature.geometry.coordinates[1].toFixed(6) }}
      </InfoRow>
      <InfoRow
        v-if="feature.geometry.type === 'Polygon'"
        :label="$t('feature.vertices')"
      >
        {{ feature.geometry.coordinates[0].length - 1 }}
      </InfoRow>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, watch, ref, nextTick } from 'vue';
import InfoRow from '../ui/InfoRow.vue';
import CloseButton from '../ui/CloseButton.vue';
import type { GeoJSONFeature } from '../../types/geojson';

interface Props {
  feature: GeoJSONFeature | null;
  position?: { x: number; y: number } | null;
  containerWidth?: number;
  containerHeight?: number;
}

const props = withDefaults(defineProps<Props>(), {
  position: null,
  containerWidth: 0,
  containerHeight: 0,
});

const emit = defineEmits<{
  close: [];
}>();

const featureInfoRef = ref<HTMLElement | null>(null);
const panelDimensions = ref({ width: 300, height: 200 });

// Measure panel dimensions when feature changes
watch(
  () => props.feature,
  async () => {
    if (props.feature) {
      await nextTick();
      if (featureInfoRef.value) {
        const rect = featureInfoRef.value.getBoundingClientRect();
        panelDimensions.value = {
          width: rect.width,
          height: rect.height,
        };
      }
    }
  },
  { immediate: true }
);

const positionStyle = computed(() => {
  if (!props.position) {
    // Default position: top-right
    return {
      top: 'var(--spacing-2xl)',
      right: 'var(--spacing-2xl)',
      left: 'auto',
      bottom: 'auto',
    };
  }

  // Position relative to the feature on the map
  // Offset to the right and slightly below the point
  const offsetX = 20;
  const offsetY = 20;

  // Use actual measured panel dimensions
  const panelWidth = panelDimensions.value.width;
  const panelHeight = panelDimensions.value.height;

  // Use container dimensions if available, otherwise fallback to window
  const containerW =
    props.containerWidth || (typeof window !== 'undefined' ? window.innerWidth : 1200);
  const containerH =
    props.containerHeight || (typeof window !== 'undefined' ? window.innerHeight : 800);

  let left = props.position.x + offsetX;
  let top = props.position.y + offsetY;

  // Adjust if panel would go off the right edge
  if (left + panelWidth > containerW - 20) {
    left = props.position.x - panelWidth - offsetX; // Position to the left instead
  }

  // Adjust if panel would go off the bottom edge
  if (top + panelHeight > containerH - 20) {
    top = props.position.y - panelHeight - offsetY; // Position above instead
  }

  // Ensure panel doesn't go off the left or top edges
  left = Math.max(20, left);
  top = Math.max(20, top);

  return {
    left: `${left}px`,
    top: `${top}px`,
    right: 'auto',
    bottom: 'auto',
  };
});

// Handle ESC key to close the popup
const handleKeyDown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && props.feature) {
    emit('close');
  }
};

// Add keyboard listener when feature is shown, remove when hidden
watch(
  () => props.feature,
  (feature) => {
    if (feature) {
      window.addEventListener('keydown', handleKeyDown);
    } else {
      window.removeEventListener('keydown', handleKeyDown);
    }
  },
  { immediate: true }
);

// Cleanup on unmount
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>

<style scoped>
.feature-info {
  position: absolute;
  background: var(--color-white);
  border: var(--border-width-medium) solid var(--color-black);
  border-radius: var(--border-radius-none);
  min-width: 300px;
  z-index: 1000;
  max-width: calc(100% - var(--spacing-2xl) * 2);
}

.feature-info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg) var(--spacing-xl);
  border-bottom: var(--border-width-medium) solid var(--color-black);
  background-color: var(--color-background-light);

  color: var(--color-black);
}

.feature-info-header h3 {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
}

.feature-info-content {
  padding: var(--spacing-xl);
}

.feature-info-header :deep(.close-btn) {
  border-color: var(--color-black);
  color: var(--color-black);
}

.feature-info-header :deep(.close-btn:hover) {
  background: var(--color-black);
  color: var(--color-white);
}
</style>
