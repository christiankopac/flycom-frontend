import { ref, type Ref } from 'vue';

export function useLocationSelection() {
  const isEnabled: Ref<boolean> = ref(false);

  const enable = (): void => {
    isEnabled.value = true;
  };

  const disable = (): void => {
    isEnabled.value = false;
  };

  const toggle = (): void => {
    isEnabled.value = !isEnabled.value;
  };

  return {
    isEnabled,
    enable,
    disable,
    toggle,
  };
}
