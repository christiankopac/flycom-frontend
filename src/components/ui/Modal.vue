<template>
  <div
    v-if="modelValue"
    class="modal-overlay"
    @click.self="handleOverlayClick"
  >
    <div :class="['modal', size]">
      <div
        v-if="title || $slots.header"
        class="modal-header"
      >
        <slot name="header">
          <h3 v-if="title">
            {{ title }}
          </h3>
        </slot>
        <CloseButton
          v-if="showClose"
          @close="handleClose"
        />
      </div>
      <div class="modal-content">
        <slot />
      </div>
      <div
        v-if="$slots.footer"
        class="modal-footer"
      >
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CloseButton from './CloseButton.vue';

interface Props {
  modelValue: boolean;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  showClose?: boolean;
  closeOnOverlay?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: undefined,
  showClose: true,
  closeOnOverlay: true,
  size: 'md',
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  close: [];
}>();

const handleClose = (): void => {
  emit('update:modelValue', false);
  emit('close');
};

const handleOverlayClick = (): void => {
  if (props.closeOnOverlay) {
    handleClose();
  }
};
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: var(--color-white);
  border: var(--border-width-medium) solid var(--color-black);
  border-radius: var(--border-radius-none);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  max-width: 90vw;
}

.modal.sm {
  min-width: 300px;
}

.modal.md {
  min-width: 400px;
}

.modal.lg {
  min-width: 600px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-lg) var(--spacing-xl);
  border-bottom: var(--border-width-medium) solid var(--color-black);
  background: var(--color-black);
  color: var(--color-white);
}

.modal-header h3 {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
}

.modal-content {
  padding: var(--spacing-xl);
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  padding: var(--spacing-lg) var(--spacing-xl);
  border-top: var(--border-width-thin) solid var(--color-border-light);
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
}
</style>
