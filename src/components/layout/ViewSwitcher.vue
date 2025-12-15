<template>
  <div class="view-switcher">
    <Button
      :active="currentView === 'map'"
      variant="secondary"
      size="md"
      :aria-label="$t('views.switchToMap')"
      :aria-pressed="currentView === 'map'"
      @click="$emit('switch', 'map')"
    >
      <OhVueIcon name="co-map" />
    </Button>
    <Button
      :active="currentView === 'table'"
      variant="secondary"
      size="md"
      :aria-label="$t('views.switchToTable')"
      :aria-pressed="currentView === 'table'"
      @click="$emit('switch', 'table')"
    >
      <OhVueIcon name="px-table" />
    </Button>
  </div>
</template>

<script setup lang="ts">
import { OhVueIcon } from 'oh-vue-icons';
import Button from '../ui/Button.vue';
import type { ViewType } from '../../composables/useViewSwitcher';

interface Props {
  currentView: ViewType;
}

defineProps<Props>();

defineEmits<{
  switch: [view: ViewType];
}>();
</script>

<style scoped>
.view-switcher {
  display: flex;
  gap: var(--spacing-md);
}

.view-switcher :deep(.btn) {
  min-width: 44px;
  min-height: 44px;
}

.view-switcher :deep(.btn svg) {
  width: 20px;
  height: 20px;
}
</style>
