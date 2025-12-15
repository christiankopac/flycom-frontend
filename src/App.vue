<template>
  <div id="app">
    <AppHeader
      :current-view="currentView"
      @view-change="handleViewChange"
    />

    <div class="app-content">
      <div
        v-if="currentView === 'map'"
        class="sidebar"
      >
        <PointForm
          ref="pointFormRef"
          @submit="handleAddPoint"
          @enable-location-selection="handleEnableLocationSelection"
          @disable-location-selection="handleDisableLocationSelection"
          @clear-location="handleClearLocation"
        />
      </div>

      <div class="main-content">
        <MapView
          v-if="currentView === 'map'"
          ref="mapViewRef"
          :features="features"
          :selected-feature="selectedFeature"
          :location-selection-enabled="locationSelection.isEnabled.value"
          @feature-click="handleFeatureClick"
          @map-click="handleMapClick"
        />

        <TableViewPage
          v-if="currentView === 'table'"
          :features="features"
          :selected-feature="selectedFeature"
          @select="handleFeatureClick"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, type Ref } from 'vue';
import { addIcons } from 'oh-vue-icons';
import { CoMap, PxTable } from 'oh-vue-icons/icons';
import AppHeader from './components/layout/AppHeader.vue';
import MapView from './components/map/MapView.vue';
import TableViewPage from './components/features/TableViewPage.vue';
import PointForm from './components/forms/PointForm.vue';
import { useFeatures } from './composables/useFeatures';
import { useViewSwitcher, type ViewType } from './composables/useViewSwitcher';
import { useLocationSelection } from './composables/useLocationSelection';
import type { GeoJSONFeature, PointFormData } from './types/geojson';

// Add icons
addIcons(CoMap, PxTable);

// Composables
const { currentView, switchView } = useViewSwitcher('map');
const { features, selectedFeature, addFeature, selectFeature, clearSelection } = useFeatures();
const locationSelection = useLocationSelection();

// Component refs
const mapViewRef: Ref<InstanceType<typeof MapView> | null> = ref(null);
const pointFormRef: Ref<InstanceType<typeof PointForm> | null> = ref(null);

// Event handlers
const handleViewChange = (view: ViewType): void => {
  switchView(view);
};

const handleFeatureClick = (feature: GeoJSONFeature | null): void => {
  if (feature === null) {
    clearSelection();
  } else {
    selectFeature(feature);
  }
};

const handleMapClick = (coordinates: [number, number]): void => {
  if (locationSelection.isEnabled.value && pointFormRef.value) {
    pointFormRef.value.setLocation(coordinates);
    locationSelection.disable();
    // Show the temporary marker at the selected location
    if (mapViewRef.value) {
      mapViewRef.value.showTemporaryLocation(coordinates);
    }
  }
};

const handleEnableLocationSelection = (): void => {
  locationSelection.enable();
  // Ensure we're in map view
  if (currentView.value !== 'map') {
    switchView('map');
  }
};

const handleDisableLocationSelection = (): void => {
  locationSelection.disable();
};

const handleClearLocation = (): void => {
  // Clear the temporary marker when location is cleared in the form
  if (mapViewRef.value) {
    mapViewRef.value.clearTemporaryLocation();
  }
};

const handleAddPoint = (pointData: PointFormData): void => {
  const newFeature = addFeature(pointData);

  // Clear temporary marker after adding the point
  if (mapViewRef.value) {
    mapViewRef.value.clearTemporaryLocation();
  }

  // Switch to map view to show the new point
  switchView('map');

  // Select the new feature after a short delay to ensure map is updated
  setTimeout(() => {
    selectFeature(newFeature);
  }, 200);
};
</script>

<style>
#app {
  padding: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-content {
  flex: 1;
  display: flex;
  gap: var(--spacing-2xl);
  padding: var(--spacing-2xl);
  overflow: hidden;
}

.sidebar {
  width: 350px;
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
</style>
