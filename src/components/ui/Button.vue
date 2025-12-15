<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="['btn', variant, size, { active: active }]"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
interface Props {
  type?: 'button' | 'submit' | 'reset';
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  active?: boolean;
}

withDefaults(defineProps<Props>(), {
  type: 'button',
  variant: 'primary',
  size: 'md',
  disabled: false,
  active: false,
});

defineEmits<{
  click: [event: MouseEvent];
}>();
</script>

<style scoped>
.btn {
  border: var(--border-width-thin) solid var(--color-black);
  border-radius: var(--border-radius-none);
  cursor: pointer;
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn:disabled {
  background: var(--color-border-light);
  color: var(--color-text-secondary);
  border-color: var(--color-border-light);
  cursor: not-allowed;
}

/* Variants */
.btn.primary {
  background: var(--color-black);
  color: var(--color-white);
}

.btn.primary:hover:not(:disabled) {
  background: var(--color-white);
  color: var(--color-black);
}

.btn.primary.active {
  background: var(--color-black);
  color: var(--color-white);
}

.btn.secondary {
  background: var(--color-white);
  color: var(--color-black);
}

.btn.secondary:hover:not(:disabled) {
  background: var(--color-black);
  color: var(--color-white);
}

.btn.danger {
  background: var(--color-black);
  color: var(--color-white);
}

.btn.danger:hover:not(:disabled) {
  background: var(--color-white);
  color: var(--color-black);
}

.btn.ghost {
  background: transparent;
  color: var(--color-black);
  border: none;
}

.btn.ghost:hover:not(:disabled) {
  background: var(--color-background-light);
}

.btn.ghost.active {
  font-weight: var(--font-weight-bold);
}

/* Sizes */
.btn.sm {
  padding: var(--spacing-xs) var(--spacing-md);
  font-size: var(--font-size-xs);
}

.btn.md {
  padding: 10px var(--spacing-xl);
}

.btn.lg {
  padding: var(--spacing-lg) var(--spacing-2xl);
  font-size: var(--font-size-lg);
}
</style>
