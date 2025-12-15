<template>
  <header class="app-header">
    <h1>{{ title }}</h1>
    <ViewSwitcher
      :current-view="currentView"
      @switch="$emit('view-change', $event)"
    />
  </header>
</template>

<script setup lang="ts">
import ViewSwitcher from './ViewSwitcher.vue';
import type { ViewType } from '../../composables/useViewSwitcher';

interface Props {
  title?: string;
  currentView: ViewType;
}

withDefaults(defineProps<Props>(), {
  title: 'Flycom Frontend Test',
});

defineEmits<{
  'view-change': [view: ViewType];
}>();
</script>

<style scoped>
.app-header {
  background: var(--color-white);
  border-bottom: var(--border-width-medium) solid var(--color-black);
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header h1 {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}
</style>
