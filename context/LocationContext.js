import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAppContext } from './AppContext';

const LocationContext = createContext();

const coordinateMap = {
  'new delhi': { latitude: 28.6139, longitude: 77.2090 },
  'varanasi': { latitude: 25.3176, longitude: 82.9739 },
  'haridwar': { latitude: 29.9457, longitude: 78.1642 },
  'rishikesh': { latitude: 30.0869, longitude: 78.2676 },
  'ujjain': { latitude: 23.1760, longitude: 75.7885 },
  'rameshwaram': { latitude: 9.2876, longitude: 79.3129 },
  'kedarnath': { latitude: 30.7352, longitude: 79.0669 },
};

export const LocationProvider = ({ children }) => {
  const { location } = useAppContext();
  const [coords, setCoords] = useState({ latitude: 28.6139, longitude: 77.2090 });

  useEffect(() => {
    if (location) {
      const normalized = location.toLowerCase().trim();
      const matched = coordinateMap[normalized];
      if (matched) {
        setCoords(matched);
      } else {
        // Dynamic fuzzy matching / fallback coordinates
        if (normalized.includes('delhi')) {
          setCoords({ latitude: 28.6139, longitude: 77.2090 });
        } else if (normalized.includes('ayodhya')) {
          setCoords({ latitude: 26.7956, longitude: 82.1943 });
        } else if (normalized.includes('prayagraj') || normalized.includes('allahabad')) {
          setCoords({ latitude: 25.4358, longitude: 81.8463 });
        } else if (normalized.includes('mathura')) {
          setCoords({ latitude: 27.4924, longitude: 77.6737 });
        } else {
          // Default to New Delhi if it's an unrecognized custom location
          setCoords({ latitude: 28.6139, longitude: 77.2090 });
        }
      }
    }
  }, [location]);

  return (
    <LocationContext.Provider value={{ locationName: location || 'New Delhi', latitude: coords.latitude, longitude: coords.longitude }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => useContext(LocationContext);
