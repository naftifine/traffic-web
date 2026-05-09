import { loadGoogleMapsApi } from './googleMapsApi';

/**
 * Geocoding utilities using Google Maps Platform.
 */

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

function extractAddress(addressComponents = []) {
  const find = (...types) => {
    const component = addressComponents.find((item) => types.some((type) => item.types?.includes(type)));
    return component?.long_name || '';
  };

  return {
    city: find('administrative_area_level_2', 'locality', 'sublocality_level_1'),
    province: find('administrative_area_level_1'),
    country: find('country'),
  };
}

function dedupeByLatLon(items = []) {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${Number(item.lat).toFixed(6)}:${Number(item.lon).toFixed(6)}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

async function searchPlacesWithGoogleTextSearch(query) {
  const maps = await loadGoogleMapsApi(['places']);
  const autocompleteService = new maps.places.AutocompleteService();
  const geocoder = new maps.Geocoder();

  const predictions = await new Promise((resolve, reject) => {
    autocompleteService.getPlacePredictions(
      {
        input: query,
        language: 'vi',
        componentRestrictions: { country: 'vn' },
      },
      (results, status) => {
        if (status !== maps.places.PlacesServiceStatus.OK && status !== maps.places.PlacesServiceStatus.ZERO_RESULTS) {
          reject(new Error(`Places autocomplete status: ${status}`));
          return;
        }

        resolve(results || []);
      },
    );
  });

  const detailedResults = await Promise.all(
    predictions.slice(0, 8).map(async (prediction) => {
      const geocodeResults = await new Promise((resolve) => {
        geocoder.geocode({ placeId: prediction.place_id }, (results, status) => {
          resolve({ results: results || [], status });
        });
      });
      const result = geocodeResults.results?.[0];
      if (!result?.geometry?.location) {
        return null;
      }

      return {
        name: prediction.description,
        displayName: prediction.structured_formatting?.main_text || prediction.description,
        lat: result.geometry.location.lat(),
        lon: result.geometry.location.lng(),
        type: prediction.types?.[0] || 'place',
        address: extractAddress(result.address_components || []),
        placeId: prediction.place_id,
      };
    }),
  );

  return detailedResults.filter((item) => item && Number.isFinite(item.lat) && Number.isFinite(item.lon));
}

async function searchPlacesWithNominatim(query) {
  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: 10,
    countrycodes: 'vn',
  });

  const response = await fetch(`${NOMINATIM_BASE_URL}/search?${params}`, {
    headers: {
      'Accept-Language': 'vi,en',
    },
  });

  if (!response.ok) {
    throw new Error(`Geocoding fallback error: ${response.status}`);
  }

  const results = await response.json();
  return results.map((item) => ({
    name: item.display_name,
    lat: parseFloat(item.lat),
    lon: parseFloat(item.lon),
    type: item.type,
    address: item.address || {},
  }));
}

async function reverseGeocodeWithNominatim(lat, lon) {
  const params = new URLSearchParams({
    lat: lat.toString(),
    lon: lon.toString(),
    format: 'json',
    zoom: 18,
  });

  const response = await fetch(`${NOMINATIM_BASE_URL}/reverse?${params}`, {
    headers: {
      'Accept-Language': 'vi,en',
    },
  });

  if (!response.ok) {
    throw new Error(`Reverse geocoding fallback error: ${response.status}`);
  }

  const result = await response.json();
  return result.display_name || result.name || `${lat}, ${lon}`;
}

/**
 * Search for place names and get coordinates.
 * @param {string} query - Place name to search (e.g., "Bến Thành, TP.HCM")
 * @returns {Promise<Array>} Array of results with {name, lat, lon, type}
 */
export async function searchPlaces(query) {
  if (!query || query.trim().length < 1) {
    return [];
  }

  const normalizedQuery = query.trim();

  try {
    return await searchPlacesWithGoogleTextSearch(normalizedQuery);
  } catch (error) {
    console.warn('Google geocoding failed, falling back to Nominatim:', error);

    try {
      return await searchPlacesWithNominatim(normalizedQuery);
    } catch (fallbackError) {
      console.error('Geocoding search fallback error:', fallbackError);
      return [];
    }
  }
}

/**
 * Get place name from coordinates (reverse geocoding).
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<string>} Place name
 */
export async function getPlaceName(lat, lon) {
  try {
    const maps = await loadGoogleMapsApi();
    const geocoder = new maps.Geocoder();
    const payload = await new Promise((resolve) => {
      geocoder.geocode({ location: { lat, lng: lon } }, (results, status) => {
        resolve({ results: results || [], status });
      });
    });
    const result = payload.results?.[0];
    return result?.formatted_address || result?.address_components?.[0]?.long_name || `${lat}, ${lon}`;
  } catch (error) {
    console.warn('Google reverse geocoding failed, falling back to Nominatim:', error);

    try {
      return await reverseGeocodeWithNominatim(lat, lon);
    } catch (fallbackError) {
      console.error('Reverse geocoding fallback error:', fallbackError);
      return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    }
  }
}

/**
 * Extract coordinates from search result
 * @param {Object} searchResult - Result from searchPlaces
 * @returns {Object} {lat, lon} coordinates
 */
export function extractCoordinates(searchResult) {
  if (!searchResult) {
    return null;
  }
  return {
    lat: searchResult.lat,
    lon: searchResult.lon,
  };
}

/**
 * Common place names in Ho Chi Minh City for quick access
 */
export const POPULAR_PLACES_HCMC = [];
