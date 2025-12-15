<template>
  <div class="empty-state">
    <slot>
      <p>{{ message || $t('empty.noData') }}</p>
    </slot>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string;
}

withDefaults(defineProps<Props>(), {
  message: undefined,
});
</script>

<style scoped>
.empty-state {
  padding: var(--spacing-4xl);
  text-align: center;
  color: var(--color-text-tertiary);
}
</style>
