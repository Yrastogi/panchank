import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Dynamic host resolution for iOS simulator (localhost) vs. Android emulator (10.0.2.2)
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 
  (Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000');

const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const TIMEOUT_MS = 5000; // 5 second API timeout

/**
 * Custom fetch with timeout
 */
async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

/**
 * Utility to format Date to YYYY-MM-DD
 */
function getFormattedDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Fetch and Cache a Single Day's Panchang
 */
export async function getDayPanchang(dateObj, lat, lon, tz = 5.5) {
  const dateStr = getFormattedDate(dateObj);
  const cacheKey = `panchang_${dateStr}_${lat.toFixed(4)}_${lon.toFixed(4)}`;

  try {
    // 1. Try to read from cache first
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      const age = Date.now() - parsed.timestamp;
      
      // If cached data is fresh (within 24h), return it immediately
      if (age < CACHE_EXPIRY) {
        return { ...parsed.data, isOffline: false, isStale: false, fromCache: true };
      }
    }

    // 2. Fetch fresh data from backend
    const url = `${BASE_URL}/api/panchang?date=${dateStr}&lat=${lat}&lon=${lon}&tz=${tz}`;
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      throw new Error(`Server returned code ${response.status}`);
    }

    const freshData = await response.json();
    
    // Save to cache
    const cacheVal = { timestamp: Date.now(), data: freshData };
    await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheVal));

    return { ...freshData, isOffline: false, isStale: false, fromCache: false };
  } catch (error) {
    console.warn(`getDayPanchang fetch failed: ${error.message}. Returning cached fallback if exists.`);
    
    // 3. Network failed: Load cached fallback, even if expired/stale
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      return { ...parsed.data, isOffline: true, isStale: true, fromCache: true };
    }

    // Completely offline and no cache
    throw new Error('Network connection failed and no local cache was found.');
  }
}

/**
 * Fetch and Cache a Month's Panchang
 */
export async function getMonthPanchang(year, month, lat, lon, tz = 5.5) {
  const cacheKey = `panchang_month_${year}_${month}_${lat.toFixed(4)}_${lon.toFixed(4)}`;

  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      const age = Date.now() - parsed.timestamp;
      if (age < CACHE_EXPIRY) {
        return { days: parsed.data, isOffline: false, isStale: false, fromCache: true };
      }
    }

    const url = `${BASE_URL}/api/panchang/month?year=${year}&month=${month}&lat=${lat}&lon=${lon}&tz=${tz}`;
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      throw new Error(`Server returned code ${response.status}`);
    }

    const freshData = await response.json();
    
    const cacheVal = { timestamp: Date.now(), data: freshData };
    await AsyncStorage.setItem(cacheKey, JSON.stringify(cacheVal));

    return { days: freshData, isOffline: false, isStale: false, fromCache: false };
  } catch (error) {
    console.warn(`getMonthPanchang failed: ${error.message}. Returning cached month.`);
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      return { days: parsed.data, isOffline: true, isStale: true, fromCache: true };
    }
    throw new Error('Offline and no monthly cache found.');
  }
}

/**
 * Fetch festivals for a given month
 */
export async function getFestivals(year, month) {
  const cacheKey = `festivals_${year}_${month}`;

  try {
    const cached = await AsyncStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      const age = Date.now() - parsed.timestamp;
      if (age < CACHE_EXPIRY) {
        return parsed.data;
      }
    }

    const url = `${BASE_URL}/api/festivals?year=${year}&month=${month}`;
    const response = await fetchWithTimeout(url);
    if (!response.ok) {
      throw new Error('Festivals request failed');
    }

    const freshData = await response.json();
    await AsyncStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: freshData }));
    return freshData;
  } catch (error) {
    console.warn('getFestivals fetch failed:', error);
    const cached = await AsyncStorage.getItem(cacheKey);
    return cached ? JSON.parse(cached).data : [];
  }
}
