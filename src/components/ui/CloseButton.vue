<template>
  <button
    class="close-btn"
    :aria-label="ariaLabel"
    type="button"
    @click="$emit('close')"
  >
    <slot>×</slot>
  </button>
</template>

<script setup lang="ts">
interface Props {
  ariaLabel?: string;
}

withDefaults(defineProps<Props>(), {
  ariaLabel: 'Close',
});

defineEmits<{
  close: [];
}>();
</script>

<style scoped>
.close-btn {
  background: none;
  border: var(--border-width-thin) solid var(--color-white);
  font-size: var(--font-size-xl);
  cursor: pointer;
  color: var(--color-white);
  padding: 0;
  width: var(--font-size-xl);
  height: var(--font-size-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--border-radius-none);
}

.close-btn:hover {
  background: var(--color-white);
  color: var(--color-black);
}
</style>
