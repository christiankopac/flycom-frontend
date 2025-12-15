import { ref, type Ref } from 'vue';

export type ViewType = 'map' | 'table';

export function useViewSwitcher(initialView: ViewType = 'map') {
  const currentView: Ref<ViewType> = ref(initialView);

  const switchToMap = () => {
    currentView.value = 'map';
  };

  const switchToTable = () => {
    currentView.value = 'table';
  };

  const switchView = (view: ViewType) => {
    if (view === 'map' || view === 'table') {
      currentView.value = view;
    }
  };

  const isMapView = (): boolean => currentView.value === 'map';
  const isTableView = (): boolean => currentView.value === 'table';

  return {
    currentView,
    switchToMap,
    switchToTable,
    switchView,
    isMapView,
    isTableView,
  };
}
