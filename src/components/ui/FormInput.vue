<template>
  <div class="form-group">
    <label
      v-if="label"
      :for="id"
    >{{ label }}<span v-if="required"> *</span></label>
    <input
      :id="id"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :step="step"
      @input="handleInput"
      @blur="$emit('blur', $event)"
    >
  </div>
</template>

<script setup lang="ts">
interface Props {
  id: string;
  label?: string;
  type?: string;
  modelValue?: string | number;
  placeholder?: string;
  required?: boolean;
  step?: string | number;
}

const props = withDefaults(defineProps<Props>(), {
  label: '',
  type: 'text',
  modelValue: '',
  placeholder: '',
  required: false,
  step: undefined,
});

const emit = defineEmits<{
  'update:modelValue': [value: string | number];
  blur: [event: FocusEvent];
}>();

const handleInput = (event: Event): void => {
  const target = event.target as HTMLInputElement;
  const value = target.value;
  // If the input type is number and modelValue was a number, emit as number
  if (props.type === 'number' && typeof props.modelValue === 'number') {
    const numValue = value === '' ? NaN : Number(value);
    emit('update:modelValue', isNaN(numValue) ? 0 : numValue);
  } else {
    emit('update:modelValue', value);
  }
};
</script>

<style scoped>
.form-group {
  margin-bottom: var(--spacing-xl);
}

.form-group label {
  display: block;
  margin-bottom: var(--spacing-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
  font-size: var(--font-size-base);
}

.form-group label span {
  color: var(--color-error);
}

.form-group input {
  width: 100%;
  padding: var(--spacing-md) var(--spacing-lg);
  border: var(--border-width-thin) solid var(--color-border-medium);
  border-radius: var(--border-radius-none);
  font-size: var(--font-size-base);
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: var(--color-black);
}
</style>
