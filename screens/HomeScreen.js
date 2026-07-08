import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { usePanchang } from '../context/PanchangContext';
import LocationModal from '../components/LocationModal';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { 
    selectedLocation, 
    selectedDate, 
    currentPanchang, 
    isLoading, 
    isOffline 
  } = usePanchang();

  const [modalVisible, setModalVisible] = useState(false);
  const [liveTime, setLiveTime] = useState(new Date());

  // Live updating clock
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatLiveTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const hasEvents = currentPanchang?.specialEvents && currentPanchang.specialEvents.length > 0;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Top Banner Stale Caching indicator */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <MaterialIcons name="cloud-off" size={16} color="#fff" />
          <Text style={styles.offlineText}>Viewing Offline / Cached Data</Text>
        </View>
      )}

      {/* Header Info */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.liveTimeLabel}>Vedic Standard Time</Text>
            <Text style={styles.liveTime}>{formatLiveTime(liveTime)}</Text>
          </View>
          <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.locationBtn}>
            <MaterialIcons name="pin-drop" size={16} color="#8B0000" />
            <Text style={styles.locationText}>{selectedLocation.name}</Text>
          </TouchableOpacity>
        </View>
        <LocationModal visible={modalVisible} onClose={() => setModalVisible(false)} />
      </View>

      {/* Hero Panchang Date Card */}
      <View style={styles.heroCard}>
        {isLoading || !currentPanchang ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Aligning Vedic Ephemeris...</Text>
          </View>
        ) : (
          <View>
            <Text style={styles.samvatLabel}>Vikrama Samvat {currentPanchang.vikramaSamvat}</Text>
            <Text style={styles.hinduMonth}>{currentPanchang.hinduMonth} Month</Text>
            <Text style={styles.pakshaText}>{currentPanchang.paksha} Paksha</Text>
            <Text style={styles.gregDate}>{currentPanchang.gregorianDate}</Text>
          </View>
        )}
      </View>

      {/* Major Elements row */}
      <Text style={styles.sectionTitle}>Essential Five Elements</Text>
      {isLoading || !currentPanchang ? (
        <View style={styles.cardSkeleton} />
      ) : (
        <View style={styles.panchangCard}>
          <View style={styles.attrRow}>
            <View style={styles.attrBox}>
              <Text style={styles.attrLabel}>TITHI</Text>
              <Text style={styles.attrValue}>{currentPanchang.tithi.name}</Text>
              <Text style={styles.attrMeta}>Tithi #{currentPanchang.tithi.number}</Text>
            </View>
            <View style={styles.attrBox}>
              <Text style={styles.attrLabel}>NAKSHATRA</Text>
              <Text style={styles.attrValue}>{currentPanchang.nakshatra.name}</Text>
              <Text style={styles.attrMeta}>Nakshatra #{currentPanchang.nakshatra.number}</Text>
            </View>
          </View>

          <View style={[styles.attrRow, { marginTop: 16, borderTopWidth: 0.5, borderTopColor: '#D4A85320', paddingTop: 16 }]}>
            <View style={styles.attrBox}>
              <Text style={styles.attrLabel}>YOGA</Text>
              <Text style={styles.attrValue}>{currentPanchang.yoga.name}</Text>
            </View>
            <View style={styles.attrBox}>
              <Text style={styles.attrLabel}>KARANA</Text>
              <Text style={styles.attrValue}>{currentPanchang.karana.name}</Text>
            </View>
          </View>
        </View>
      )}

      {/* Transit Times (Sunrise/Sunset) */}
      <View style={styles.transitRow}>
        <View style={styles.transitCard}>
          <MaterialIcons name="wb-sunny" size={24} color="#F5A623" />
          <View style={styles.transitTextCol}>
            <Text style={styles.transitLabel}>SUNRISE</Text>
            <Text style={styles.transitValue}>
              {isLoading || !currentPanchang ? '--:--' : currentPanchang.sunrise}
            </Text>
          </View>
        </View>
        <View style={styles.transitCard}>
          <MaterialIcons name="wb-twilight" size={24} color="#8B0000" />
          <View style={styles.transitTextCol}>
            <Text style={styles.transitLabel}>SUNSET</Text>
            <Text style={styles.transitValue}>
              {isLoading || !currentPanchang ? '--:--' : currentPanchang.sunset}
            </Text>
          </View>
        </View>
      </View>

      {/* Today's fasts and festivals */}
      <View style={styles.festivalsCard}>
        <View style={styles.festivalsHeader}>
          <MaterialIcons name="auto-awesome" size={20} color="#8B0000" />
          <Text style={styles.festivalsTitle}>Today's Fasts & Festivals</Text>
        </View>
        {isLoading ? (
          <Text style={styles.festLoading}>Retrieving events...</Text>
        ) : hasEvents ? (
          <View style={styles.eventsList}>
            {currentPanchang.specialEvents.map((evt, idx) => (
              <View key={idx} style={styles.eventItem}>
                <Text style={styles.eventBullet}>✦</Text>
                <Text style={styles.eventText}>{evt}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={styles.noEventsText}>No major festivals or fasts scheduled for today.</Text>
        )}
      </View>

      {/* Quick Nav Grid */}
      <Text style={styles.sectionTitle}>Devotion Utilities</Text>
      <View style={styles.grid}>
        <TouchableOpacity onPress={() => navigation.navigate('Calendar')} style={styles.gridItem}>
          <MaterialIcons name="calendar-today" size={28} color="#8B0000" />
          <Text style={styles.gridText}>Hindu Calendar</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Panchang', { screen: 'DayDetail' })} 
          style={styles.gridItem}
        >
          <MaterialIcons name="explore" size={28} color="#F5A623" />
          <Text style={styles.gridText}>Detailed Panchang</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Muhurat')} 
          style={styles.gridItem}
        >
          <MaterialIcons name="schedule" size={28} color="#8B0000" />
          <Text style={styles.gridText}>Muhurat Finder</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => navigation.navigate('Horoscope')} 
          style={styles.gridItem}
        >
          <MaterialIcons name="track-changes" size={28} color="#F5A623" />
          <Text style={styles.gridText}>Kundali Analysis</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footerCopyright}>
        Calculated locally using High-Precision Keplerian Perturbations. Replicating DrikPanchang.com.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8B0000',
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8,
  },
  offlineText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    color: '#fff',
  },
  header: {
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveTimeLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    color: '#2C181050',
    textTransform: 'uppercase',
  },
  liveTime: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    color: '#8B0000',
    marginTop: 2,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D4A85340',
  },
  locationText: {
    marginLeft: 4,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#8B0000',
  },
  heroCard: {
    backgroundColor: '#8B0000',
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    elevation: 3,
  },
  samvatLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    color: '#D4A853',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  hinduMonth: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 32,
    color: '#FFF8E7',
    marginTop: 4,
  },
  pakshaText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#FFF8E799',
    marginTop: 2,
  },
  gregDate: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#D4A85390',
    marginTop: 12,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    color: '#FFF8E7',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#8B0000',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  panchangCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#D4A853',
    marginBottom: 16,
    elevation: 1,
  },
  cardSkeleton: {
    height: 180,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4A85320',
    marginBottom: 16,
  },
  attrRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  attrBox: {
    flex: 1,
  },
  attrLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
    color: '#2C181050',
    letterSpacing: 1,
  },
  attrValue: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: '#8B0000',
    marginTop: 4,
  },
  attrMeta: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    color: '#D4A853',
    marginTop: 2,
  },
  transitRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  transitCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D4A85330',
  },
  transitTextCol: {
    marginLeft: 12,
  },
  transitLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 8,
    color: '#2C181050',
  },
  transitValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#2C1810',
    marginTop: 2,
  },
  festivalsCard: {
    backgroundColor: '#FFF3CD',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D4A85340',
    marginBottom: 20,
  },
  festivalsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#D4A85320',
    paddingBottom: 8,
    marginBottom: 12,
  },
  festivalsTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 16,
    color: '#8B0000',
  },
  festLoading: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#2C181050',
  },
  eventsList: {
    gap: 6,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventBullet: {
    color: '#8B0000',
    fontSize: 12,
  },
  eventText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: '#2C1810',
  },
  noEventsText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: '#2C181060',
    fontStyle: 'italic',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#D4A85320',
  },
  gridText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#2C1810',
    marginTop: 8,
  },
  footerCopyright: {
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
    fontSize: 10,
    color: '#2C181040',
    marginBottom: 40,
  },
});
