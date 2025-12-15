<template>
  <div class="info-row">
    <strong class="info-label">{{ label }}</strong>
    <span class="info-value">
      <slot />
    </span>
  </div>
</template>

<script setup lang="ts">
interface Props {
  label: string;
}

defineProps<Props>();
</script>

<style scoped>
.info-row {
  display: flex;
  justify-content: space-between;
  padding: var(--spacing-md) 0;
  border-bottom: var(--border-width-thin) solid var(--color-background-light);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  color: var(--color-text-primary);
  margin-right: var(--spacing-lg);
}

.info-value {
  color: var(--color-text-secondary);
  text-align: right;
}
</style>
