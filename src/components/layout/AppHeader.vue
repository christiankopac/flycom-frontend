<template>
  <header class="app-header">
    <h1>{{ $t('app.title') }}</h1>
    <div class="header-actions">
      <div class="language-switcher">
        <Button
          :active="locale === 'sl'"
          variant="ghost"
          size="sm"
          @click="setLocale('sl')"
        >
          SL
        </Button>
        <Button
          :active="locale === 'en'"
          variant="ghost"
          size="sm"
          @click="setLocale('en')"
        >
          EN
        </Button>
      </div>
      <ViewSwitcher
        :current-view="currentView"
        @switch="$emit('view-change', $event)"
      />
    </div>
  </header>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import ViewSwitcher from './ViewSwitcher.vue';
import Button from '../ui/Button.vue';
import type { ViewType } from '../../composables/useViewSwitcher';

interface Props {
  currentView: ViewType;
}

defineProps<Props>();

defineEmits<{
  'view-change': [view: ViewType];
}>();

const { locale } = useI18n();

const setLocale = (lang: 'sl' | 'en'): void => {
  locale.value = lang;
};
</script>

<style scoped>
.app-header {
  background: var(--color-white);
  border-bottom: var(--border-width-medium) solid var(--color-black);
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header h1 {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.language-switcher {
  display: flex;
  gap: var(--spacing-xs);
}
</style>
