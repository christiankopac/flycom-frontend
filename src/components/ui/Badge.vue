<template>
  <span :class="['badge', variant, size]">
    <slot />
  </span>
</template>

<script setup lang="ts">
interface Props {
  variant?: 'default' | 'point' | 'polygon';
  size?: 'sm' | 'md';
}

withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
});
</script>

<style scoped>
.badge {
  display: inline-block;
  border: var(--border-width-thin) solid var(--color-black);
  border-radius: var(--border-radius-none);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  background: var(--color-white);
  color: var(--color-black);
}

.badge.sm {
  padding: var(--spacing-xs) var(--spacing-md);
  font-size: var(--font-size-xs);
}

.badge.md {
  padding: var(--spacing-xs) var(--spacing-md);
  font-size: var(--font-size-xs);
}

.badge.point {
  /* Can add specific styling for point type */
}

.badge.polygon {
  /* Can add specific styling for polygon type */
}
</style>
