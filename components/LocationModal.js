import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { MotiView } from 'moti';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { usePanchang } from '../context/PanchangContext';

const PRESETS = [
  { name: 'New Delhi', lat: 28.6139, lon: 77.2090, timezone: 5.5 },
  { name: 'Mumbai', lat: 19.0760, lon: 72.8777, timezone: 5.5 },
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639, timezone: 5.5 },
  { name: 'Chennai', lat: 13.0827, lon: 80.2707, timezone: 5.5 },
  { name: 'Bangalore', lat: 12.9716, lon: 77.5946, timezone: 5.5 },
  { name: 'Hyderabad', lat: 17.3850, lon: 78.4867, timezone: 5.5 },
  { name: 'Ahmedabad', lat: 23.0225, lon: 72.5714, timezone: 5.5 },
  { name: 'Pune', lat: 18.5204, lon: 73.8567, timezone: 5.5 },
  { name: 'Jaipur', lat: 26.9124, lon: 75.7873, timezone: 5.5 },
  { name: 'Lucknow', lat: 26.8467, lon: 80.9462, timezone: 5.5 },
  { name: 'Mathura', lat: 27.4924, lon: 77.6737, timezone: 5.5 },
  { name: 'Vrindavan', lat: 27.5650, lon: 77.7008, timezone: 5.5 },
  { name: 'Varanasi', lat: 25.3176, lon: 82.9739, timezone: 5.5 },
  { name: 'Haridwar', lat: 29.9457, lon: 78.1642, timezone: 5.5 },
  { name: 'Prayagraj', lat: 25.4358, lon: 81.8463, timezone: 5.5 }
];

export default function LocationModal({ visible, onClose }) {
  const { selectedLocation, setSelectedLocation } = usePanchang();
  const [searchTerm, setSearchTerm] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectCity = (city) => {
    setSelectedLocation(city);
    onClose();
  };

  const getGPSLocation = async () => {
    setGpsLoading(true);
    setErrorMsg('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permission to access location was denied.');
        setGpsLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      const coords = {
        name: 'Current GPS Location',
        lat: loc.coords.latitude,
        lon: loc.coords.longitude,
        timezone: 5.5 // Default Indian timezone
      };

      // Try reverse geocoding to find city name
      const reverse = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude
      });

      if (reverse && reverse[0] && reverse[0].city) {
        coords.name = `${reverse[0].city} (GPS)`;
      }

      setSelectedLocation(coords);
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to fetch GPS coordinates.');
    } finally {
      setGpsLoading(false);
    }
  };

  const filteredPresets = PRESETS.filter(city =>
    city.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <MotiView
          from={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          style={styles.modalContainer}
        >
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color="#8B0000" />
          </TouchableOpacity>
          
          <Text style={styles.title}>Location Coordinator</Text>
          <Text style={styles.subtitle}>Select a preset city or detect via GPS</Text>

          {/* Search bar */}
          <View style={styles.searchContainer}>
            <MaterialIcons name="search" size={20} color="#D4A853" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Search Indian cities..."
              placeholderTextColor="#2C181050"
              value={searchTerm}
              onChangeText={setSearchTerm}
              style={styles.searchInput}
            />
          </View>

          {/* Preset list */}
          <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
            {filteredPresets.map((city, idx) => {
              const isSelected = selectedLocation.name === city.name;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.cityItem, isSelected && styles.selectedCity]}
                  onPress={() => selectCity(city)}
                >
                  <MaterialIcons name="place" size={18} color={isSelected ? "#8B0000" : "#D4A853"} />
                  <Text style={[styles.cityName, isSelected && styles.selectedCityName]}>
                    {city.name}
                  </Text>
                  <Text style={styles.coordsText}>
                    ({city.lat.toFixed(2)}°, {city.lon.toFixed(2)}°)
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {errorMsg !== '' && <Text style={styles.errorText}>{errorMsg}</Text>}

          {/* Actions */}
          <View style={styles.actionRow}>
            <TouchableOpacity onPress={getGPSLocation} disabled={gpsLoading} style={styles.gpsButton}>
              {gpsLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <MaterialIcons name="my-location" size={18} color="#fff" />
                  <Text style={styles.gpsText}>Detect GPS Location</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </MotiView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#FFF8E7',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#D4A853',
    elevation: 5,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    top: 16,
    zIndex: 1,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: '#8B0000',
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#2C181080',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#D4A85330',
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#2C1810',
  },
  listContainer: {
    maxHeight: 280,
    marginBottom: 16,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#D4A85320',
  },
  selectedCity: {
    backgroundColor: '#FFF3CD',
    borderRadius: 8,
  },
  cityName: {
    marginLeft: 8,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#2C1810',
    flex: 1,
  },
  selectedCityName: {
    color: '#8B0000',
  },
  coordsText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#2C181050',
  },
  errorText: {
    color: '#D32F2F',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B0000',
    borderRadius: 40,
    paddingVertical: 12,
    paddingHorizontal: 24,
    gap: 8,
  },
  gpsText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    color: '#fff',
  },
});