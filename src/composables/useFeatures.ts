import { ref, computed, type Ref, type ComputedRef } from 'vue';
import type { GeoJSONFeature, PointFormData } from '../types/geojson';
import sampleFeaturesRaw from '../assets/sample_features.geojson?raw';

const STORAGE_KEY = 'flycom-user-features';

// Parse sample features from raw JSON string
const parseSampleFeatures = (): GeoJSONFeature[] => {
  try {
    const data = JSON.parse(sampleFeaturesRaw) as {
      features: GeoJSONFeature[];
    };
    return data.features || [];
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error parsing sample features:', error);
    return [];
  }
};

interface StorageEnvelope {
  version: number;
  features: GeoJSONFeature[];
}

const STORAGE_VERSION = 1;

// Normalize feature to ensure it has an ID
const normalizeFeature = (feature: GeoJSONFeature, fallbackId: string): GeoJSONFeature => {
  if (!feature.id) {
    return { ...feature, id: fallbackId };
  }
  return feature;
};

// Load features from localStorage with versioning
const loadFromStorage = (): GeoJSONFeature[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      let features: GeoJSONFeature[] = [];

      // Check if it's the new versioned format
      if (parsed && typeof parsed === 'object' && 'version' in parsed) {
        const envelope = parsed as StorageEnvelope;
        // Handle version migration if needed in the future
        if (envelope.version === STORAGE_VERSION && Array.isArray(envelope.features)) {
          features = envelope.features;
        }
        // If version mismatch, return empty array (could implement migration here)
      } else if (Array.isArray(parsed)) {
        // Legacy format (no version) - try to parse as array directly
        features = parsed;
      }

      // Normalize all features to ensure they have IDs
      return features.map((feature, index) =>
        normalizeFeature(feature, `user-feature-${Date.now()}-${index}`)
      );
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error loading features from localStorage:', error);
  }
  return [];
};

// Save features to localStorage with versioning
const saveToStorage = (userFeatures: GeoJSONFeature[]): void => {
  try {
    const envelope: StorageEnvelope = {
      version: STORAGE_VERSION,
      features: userFeatures,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error saving features to localStorage:', error);
  }
};

export function useFeatures() {
  const features: Ref<GeoJSONFeature[]> = ref([]);
  const selectedFeature: Ref<GeoJSONFeature | null> = ref(null);
  const userFeatures: Ref<GeoJSONFeature[]> = ref([]); // Track user-created features separately

  // Load initial features from GeoJSON
  const loadInitialFeatures = (): GeoJSONFeature[] => {
    const sampleFeatures = parseSampleFeatures();
    return sampleFeatures.map((feature, index) => normalizeFeature(feature, `feature-${index}`));
  };

  // Load all features (initial + user-created)
  const loadFeatures = (): void => {
    const initialFeatures = loadInitialFeatures();
    const savedUserFeatures = loadFromStorage();
    userFeatures.value = savedUserFeatures;

    // Merge initial features with user-created features
    features.value = [...initialFeatures, ...savedUserFeatures];
  };

  // Add a new feature
  const addFeature = (featureData: PointFormData): GeoJSONFeature => {
    const newFeature: GeoJSONFeature = {
      type: 'Feature',
      id: `feature-${Date.now()}`,
      properties: {
        name: featureData.name,
        height: featureData.altitude ?? undefined,
        type: 'Point',
      },
      geometry: {
        type: 'Point',
        coordinates: featureData.coordinates, // [lon, lat]
      },
    };

    // Add to user features and save to localStorage
    userFeatures.value.push(newFeature);
    saveToStorage(userFeatures.value);

    // Add to main features array
    features.value.push(newFeature);

    return newFeature;
  };

  // Select a feature
  const selectFeature = (feature: GeoJSONFeature | null): void => {
    selectedFeature.value = feature;
  };

  // Clear selection
  const clearSelection = (): void => {
    selectedFeature.value = null;
  };

  // Get features by type
  const points: ComputedRef<GeoJSONFeature[]> = computed(() =>
    features.value.filter((f) => f.geometry.type === 'Point')
  );

  const polygons: ComputedRef<GeoJSONFeature[]> = computed(() =>
    features.value.filter((f) => f.geometry.type === 'Polygon')
  );

  // Initialize on creation
  loadFeatures();

  return {
    features,
    selectedFeature,
    points,
    polygons,
    userFeatures,
    loadFeatures,
    addFeature,
    selectFeature,
    clearSelection,
  };
}
