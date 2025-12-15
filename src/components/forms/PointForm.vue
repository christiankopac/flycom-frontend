<template>
  <div class="point-form">
    <h3>{{ $t('form.addNewPoint') }}</h3>
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="name">{{ $t('form.name') }} *</label>
        <input
          id="name"
          v-model="formData.name"
          type="text"
          required
          :maxlength="maxNameLength"
          :placeholder="$t('form.namePlaceholder')"
          :class="{ error: errors.name }"
          @blur="validateName"
        >
        <span
          v-if="errors.name"
          class="error-message"
        >{{ errors.name }}</span>
      </div>
      <div class="form-group">
        <label for="altitude">{{ $t('form.altitude') }} *</label>
        <input
          id="altitude"
          v-model.number="formData.altitude"
          type="number"
          required
          step="0.1"
          :placeholder="$t('form.altitudePlaceholder')"
          :class="{ error: errors.altitude }"
          @blur="validateAltitude"
        >
        <span
          v-if="errors.altitude"
          class="error-message"
        >{{ errors.altitude }}</span>
      </div>
      <div class="form-group">
        <label>{{ $t('form.location') }} *</label>
        <div class="location-selector">
          <Button
            type="button"
            :active="isSelectingLocation"
            :class="{ error: errors.location }"
            variant="secondary"
            class="location-btn"
            @click="enableLocationSelection"
          >
            {{ isSelectingLocation ? $t('form.selectingLocation') : $t('form.selectLocation') }}
          </Button>
          <div
            v-if="formData.coordinates"
            class="coordinates-display"
          >
            <span>{{ $t('form.selected') }}: {{ formData.coordinates[0].toFixed(6) }},
              {{ formData.coordinates[1].toFixed(6) }}</span>
            <Button
              type="button"
              variant="danger"
              size="sm"
              @click="clearLocation"
            >
              {{ $t('form.clear') }}
            </Button>
          </div>
          <span
            v-if="errors.location"
            class="error-message"
          >{{ errors.location }}</span>
        </div>
      </div>
      <div class="form-actions">
        <Button
          type="submit"
          :disabled="!isFormValid"
          variant="primary"
        >
          {{ $t('form.addPoint') }}
        </Button>
        <Button
          type="button"
          variant="secondary"
          @click="resetForm"
        >
          {{ $t('form.reset') }}
        </Button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import Button from '../ui/Button.vue';
import type { PointFormData } from '../../types/geojson';

interface Props {
  onLocationSelect?: ((coordinates: [number, number]) => void) | null;
}

const props = withDefaults(defineProps<Props>(), {
  onLocationSelect: null,
});

const emit = defineEmits<{
  submit: [data: PointFormData];
  enableLocationSelection: [];
  disableLocationSelection: [];
  clearLocation: [];
}>();

const { t } = useI18n();
const maxNameLength = 255;
const MIN_ALTITUDE = -500; // Dead Sea is about -430m, so -500m is a safe lower bound
const MAX_ALTITUDE = 30000; // Stratosphere/upper atmosphere limit for practical purposes

interface FormData {
  name: string;
  altitude: number | null;
  coordinates: [number, number] | null;
}

interface FormErrors {
  name: string;
  altitude: string;
  location: string;
}

const formData = ref<FormData>({
  name: '',
  altitude: null,
  coordinates: null,
});

const errors = ref<FormErrors>({
  name: '',
  altitude: '',
  location: '',
});

const isSelectingLocation = ref(false);

const validateName = (): void => {
  if (!formData.value.name || formData.value.name.trim() === '') {
    errors.value.name = t('form.nameRequired');
  } else if (formData.value.name.length > maxNameLength) {
    errors.value.name = t('form.nameMaxLength', { max: maxNameLength });
  } else {
    errors.value.name = '';
  }
};

const validateAltitude = (): void => {
  if (formData.value.altitude === null || formData.value.altitude === undefined) {
    errors.value.altitude = t('form.altitudeRequired');
  } else if (isNaN(Number(formData.value.altitude))) {
    errors.value.altitude = t('form.altitudeInvalid');
  } else {
    const altitude = Number(formData.value.altitude);
    if (altitude < MIN_ALTITUDE) {
      errors.value.altitude = t('form.altitudeMin', { min: MIN_ALTITUDE });
    } else if (altitude > MAX_ALTITUDE) {
      errors.value.altitude = t('form.altitudeMax', { max: MAX_ALTITUDE });
    } else {
      errors.value.altitude = '';
    }
  }
};

const validateLocation = (): void => {
  if (formData.value.coordinates === null) {
    errors.value.location = t('form.locationRequired');
  } else {
    errors.value.location = '';
  }
};

const isFormValid = computed(() => {
  const nameValid =
    formData.value.name &&
    formData.value.name.trim() !== '' &&
    formData.value.name.length <= maxNameLength;
  const altitudeValue = formData.value.altitude;
  const altitudeValid =
    altitudeValue !== null &&
    altitudeValue !== undefined &&
    !isNaN(Number(altitudeValue)) &&
    Number(altitudeValue) >= MIN_ALTITUDE &&
    Number(altitudeValue) <= MAX_ALTITUDE;
  const locationValid = formData.value.coordinates !== null;

  return (
    nameValid &&
    altitudeValid &&
    locationValid &&
    !errors.value.name &&
    !errors.value.altitude &&
    !errors.value.location
  );
});

// Watch for changes to validate in real-time
watch(
  () => formData.value.name,
  () => {
    if (errors.value.name) {
      validateName();
    }
  }
);

watch(
  () => formData.value.altitude,
  () => {
    if (errors.value.altitude) {
      validateAltitude();
    }
  }
);

watch(
  () => formData.value.coordinates,
  () => {
    if (errors.value.location) {
      validateLocation();
    }
  }
);

const enableLocationSelection = (): void => {
  isSelectingLocation.value = true;
  emit('enableLocationSelection');
};

const clearLocation = (): void => {
  formData.value.coordinates = null;
  isSelectingLocation.value = false;
  validateLocation();
  emit('disableLocationSelection');
  emit('clearLocation');
};

const handleSubmit = (): void => {
  // Validate all fields before submit
  validateName();
  validateAltitude();
  validateLocation();

  if (isFormValid.value && formData.value.coordinates && formData.value.altitude !== null) {
    emit('submit', {
      name: formData.value.name.trim(),
      altitude: formData.value.altitude,
      coordinates: formData.value.coordinates,
    });
    resetForm();
  }
};

const resetForm = (): void => {
  formData.value = {
    name: '',
    altitude: null,
    coordinates: null,
  };
  errors.value = {
    name: '',
    altitude: '',
    location: '',
  };
  isSelectingLocation.value = false;
  emit('disableLocationSelection');
};

// Handle location selection from map
const setLocation = (coordinates: [number, number]): void => {
  formData.value.coordinates = coordinates;
  isSelectingLocation.value = false;
  validateLocation();
  emit('disableLocationSelection');
};

// Expose method for parent to call
defineExpose({
  setLocation,
});
</script>

<style scoped>
.point-form {
  background: var(--color-white);
  border: var(--border-width-thin) solid var(--color-black);
  border-radius: var(--border-radius-none);
  padding: var(--spacing-2xl);
  margin-bottom: var(--spacing-2xl);
}

.point-form h3 {
  margin: 0 0 var(--spacing-2xl) 0;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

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

.form-group input {
  width: 100%;
  padding: var(--spacing-md) var(--spacing-lg);
  border: var(--border-width-thin) solid var(--color-black);
  border-radius: var(--border-radius-none);
  font-size: var(--font-size-base);
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: var(--color-black);
  background: var(--color-background-lighter);
}

.form-group input.error {
  border-color: var(--color-black);
  background: var(--color-error-background);
}

.form-group input.error:focus {
  border-color: var(--color-black);
  background: var(--color-error-background);
}

.error-message {
  display: block;
  color: var(--color-black);
  font-size: var(--font-size-xs);
  margin-top: var(--spacing-xs);
  font-weight: var(--font-weight-semibold);
}

.location-selector {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.location-btn.error {
  border-color: var(--color-error);
}

.coordinates-display {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md) var(--spacing-lg);
  background: var(--color-background-lighter);
  border: var(--border-width-thin) solid var(--color-black);
  border-radius: var(--border-radius-none);
  font-size: var(--font-size-sm);
  color: var(--color-black);
}

.form-actions {
  display: flex;
  gap: var(--spacing-lg);
  margin-top: var(--spacing-2xl);
}

.form-actions :deep(.btn) {
  flex: 1;
}
</style>
