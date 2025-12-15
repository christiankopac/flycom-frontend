<template>
  <div class="empty-state">
    <slot>
      <p>{{ message }}</p>
    </slot>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string;
}

withDefaults(defineProps<Props>(), {
  message: 'No data available',
});
</script>

<style scoped>
.empty-state {
  padding: var(--spacing-4xl);
  text-align: center;
  color: var(--color-text-tertiary);
}
</style>
