import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getDayPanchang, getMonthPanchang, getFestivals } from '../api/panchangApi';

const PanchangContext = createContext();

const DEFAULT_LOCATION = {
  name: 'New Delhi',
  lat: 28.6139,
  lon: 77.2090,
  timezone: 5.5
};

export const PanchangProvider = ({ children }) => {
  const [selectedLocation, setSelectedLocation] = useState(DEFAULT_LOCATION);
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  const [currentPanchang, setCurrentPanchang] = useState(null);
  const [monthData, setMonthData] = useState([]);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isMonthLoading, setIsMonthLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOffline, setIsOffline] = useState(false);

  // Load saved location from storage on startup
  useEffect(() => {
    async function loadSavedLocation() {
      try {
        const saved = await AsyncStorage.getItem('panchang_selected_location');
        if (saved) {
          setSelectedLocation(JSON.parse(saved));
        }
      } catch (err) {
        console.error('Failed to load saved location:', err);
      }
    }
    loadSavedLocation();
  }, []);

  // Save location to storage whenever it changes
  const updateLocation = async (location) => {
    try {
      setSelectedLocation(location);
      await AsyncStorage.setItem('panchang_selected_location', JSON.stringify(location));
    } catch (err) {
      console.error('Failed to save selected location:', err);
    }
  };

  /**
   * Fetch daily panchang data
   */
  const fetchDayPanchang = async (date, location = selectedLocation) => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getDayPanchang(date, location.lat, location.lon, location.timezone);
      setCurrentPanchang(data);
      setIsOffline(!!data.isOffline);
    } catch (err) {
      console.error('fetchDayPanchang failed:', err);
      setError(err.message || 'Failed to fetch today\'s Panchang.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Fetch month-wide calendar panchang data
   */
  const fetchMonthPanchang = async (year, monthVal, location = selectedLocation) => {
    setIsMonthLoading(true);
    setError('');
    try {
      const result = await getMonthPanchang(year, monthVal, location.lat, location.lon, location.timezone);
      setMonthData(result.days || []);
      setIsOffline(!!result.isOffline);
    } catch (err) {
      console.error('fetchMonthPanchang failed:', err);
      setError(err.message || 'Failed to fetch calendar data.');
    } finally {
      setIsMonthLoading(false);
    }
  };

  // Re-run daily fetch whenever selected date or location changes
  useEffect(() => {
    fetchDayPanchang(selectedDate, selectedLocation);
  }, [selectedDate, selectedLocation]);

  return (
    <PanchangContext.Provider
      value={{
        selectedLocation,
        setSelectedLocation: updateLocation,
        selectedDate,
        setSelectedDate,
        currentPanchang,
        monthData,
        isLoading,
        isMonthLoading,
        error,
        isOffline,
        fetchDayPanchang,
        fetchMonthPanchang
      }}
    >
      {children}
    </PanchangContext.Provider>
  );
};

export const usePanchang = () => useContext(PanchangContext);
export default PanchangContext;
