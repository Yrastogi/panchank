import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { usePanchang } from '../context/PanchangContext';

const { width } = Dimensions.get('window');

export default function DayDetailScreen() {
  const { currentPanchang, isLoading, isOffline } = usePanchang();

  if (isLoading || !currentPanchang) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B0000" />
        <Text style={styles.loadingText}>Fetching astronomical ephemeris...</Text>
      </View>
    );
  }

  const isShukla = currentPanchang.paksha === 'Shukla';

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Offline banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <MaterialIcons name="cloud-off" size={16} color="#fff" />
          <Text style={styles.offlineText}>Viewing Offline / Cached Data</Text>
        </View>
      )}

      {/* Maroon Date Header */}
      <View style={styles.dateHeader}>
        <Text style={styles.samvatLabel}>Vikrama Samvat {currentPanchang.vikramaSamvat}</Text>
        <Text style={styles.hinduMonth}>{currentPanchang.hinduMonth} Month</Text>
        <Text style={styles.pakshaLabel}>{currentPanchang.paksha} Paksha</Text>
        <View style={styles.divider} />
        <Text style={styles.gregDate}>{currentPanchang.gregorianDate}</Text>
      </View>

      {/* Transit times */}
      <View style={styles.row}>
        <View style={styles.transitItem}>
          <MaterialIcons name="wb-sunny" size={20} color="#F5A623" />
          <View style={{ marginLeft: 8 }}>
            <Text style={styles.transitLabel}>SUNRISE</Text>
            <Text style={styles.transitValue}>{currentPanchang.sunrise}</Text>
          </View>
        </View>
        <View style={styles.transitItem}>
          <MaterialIcons name="wb-twilight" size={20} color="#8B0000" />
          <View style={{ marginLeft: 8 }}>
            <Text style={styles.transitLabel}>SUNSET</Text>
            <Text style={styles.transitValue}>{currentPanchang.sunset}</Text>
          </View>
        </View>
      </View>

      {/* Moon Phase Icon Card */}
      <View style={styles.moonCard}>
        <Text style={styles.moonText}>Active Lunar Orbit / Moon Phase</Text>
        <Text style={styles.moonPhaseBig}>{isShukla ? '🌕' : '🌑'}</Text>
        <Text style={styles.moonPhaseLabel}>
          {isShukla ? 'Waxing Moon (Shukla Paksha)' : 'Waning Moon (Krishna Paksha)'}
        </Text>
      </View>

      {/* The Five Elements Breakdown */}
      <Text style={styles.sectionTitle}>The Five Panchang Elements</Text>
      <View style={styles.elementsCard}>
        <View style={styles.elementRow}>
          <Text style={styles.elementLabel}>Tithi (Lunar Day)</Text>
          <Text style={styles.elementValue}>{currentPanchang.tithi.name} ({currentPanchang.tithi.symbol} #{currentPanchang.tithi.number})</Text>
        </View>
        <View style={styles.elementRow}>
          <Text style={styles.elementLabel}>Nakshatra (Constellation)</Text>
          <Text style={styles.elementValue}>{currentPanchang.nakshatra.name} (#{currentPanchang.nakshatra.number})</Text>
        </View>
        <View style={styles.elementRow}>
          <Text style={styles.elementLabel}>Yoga (Luni-Solar Angle)</Text>
          <Text style={styles.elementValue}>{currentPanchang.yoga.name} (#{currentPanchang.yoga.number})</Text>
        </View>
        <View style={styles.elementRow}>
          <Text style={styles.elementLabel}>Karana (Half Lunar Day)</Text>
          <Text style={styles.elementValue}>{currentPanchang.karana.name} (#{currentPanchang.karana.number})</Text>
        </View>
        <View style={[styles.elementRow, { borderBottomWidth: 0 }]}>
          <Text style={styles.elementLabel}>Vara (Weekday)</Text>
          <Text style={styles.elementValue}>{currentPanchang.vara.name} ({currentPanchang.vara.english})</Text>
        </View>
      </View>

      {/* Auspicious & Inauspicious Periods */}
      <Text style={styles.sectionTitle}>Timing Guidelines</Text>
      
      {/* Auspicious Abhijit Muhurat (Green highlight) */}
      <View style={styles.auspiciousCard}>
        <View style={styles.timingHeader}>
          <MaterialIcons name="check-circle" size={18} color="#385723" />
          <Text style={[styles.timingTitle, { color: '#385723' }]}>Abhijit Muhurat (Highly Auspicious)</Text>
        </View>
        <Text style={styles.timingTime}>{currentPanchang.abhijitMuhurat.start} — {currentPanchang.abhijitMuhurat.end}</Text>
        <Text style={styles.timingDesc}>Auspicious window centered around Apparent Noon. Perfect for starting new ventures.</Text>
      </View>

      {/* Rahu Kala & Gulika Kala (Red highlights) */}
      <View style={styles.inauspiciousCard}>
        <View style={styles.timingHeader}>
          <MaterialIcons name="warning" size={18} color="#C00000" />
          <Text style={[styles.timingTitle, { color: '#C00000' }]}>Rahu Kaal (Avoid Major Actions)</Text>
        </View>
        <Text style={styles.timingTime}>{currentPanchang.rahuKala.start} — {currentPanchang.rahuKala.end}</Text>
        <Text style={styles.timingDesc}>Inauspicious Rahu period. Postpone key business or spiritual covenants.</Text>
      </View>

      <View style={[styles.inauspiciousCard, { borderLeftColor: '#F5A623' }]}>
        <View style={styles.timingHeader}>
          <MaterialIcons name="error-outline" size={18} color="#F5A623" />
          <Text style={[styles.timingTitle, { color: '#F5A623' }]}>Gulika Kaal (Delayed Results)</Text>
        </View>
        <Text style={styles.timingTime}>{currentPanchang.gulikaKala.start} — {currentPanchang.gulikaKala.end}</Text>
        <Text style={styles.timingDesc}>Gulika period. Task outcomes started during this window are often delayed.</Text>
      </View>

      {/* Choghadiya Day & Night Tables */}
      <Text style={styles.sectionTitle}>Choghadiya Muhurats</Text>
      
      {/* Day Choghadiya */}
      <Text style={styles.tableSubtitle}>Day Choghadiya (Sunrise to Sunset)</Text>
      <View style={styles.tableCard}>
        {currentPanchang.choghadiya.day.map((item, idx) => {
          const isAuspicious = ['Amrita', 'Labha', 'Shubh', 'Chara'].includes(item.name);
          return (
            <View key={`day-chog-${idx}`} style={styles.tableRow}>
              <Text style={styles.tableTime}>{item.start} — {item.end}</Text>
              <Text style={[styles.tableName, isAuspicious ? styles.auspText : styles.inauspText]}>
                {item.name}
              </Text>
              <Text style={styles.tableStatus}>
                {isAuspicious ? 'Auspicious' : 'Inauspicious'}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Night Choghadiya */}
      <Text style={styles.tableSubtitle}>Night Choghadiya (Sunset to Next Sunrise)</Text>
      <View style={[styles.tableCard, { marginBottom: 30 }]}>
        {currentPanchang.choghadiya.night.map((item, idx) => {
          const isAuspicious = ['Amrita', 'Labha', 'Shubh', 'Chara'].includes(item.name);
          return (
            <View key={`night-chog-${idx}`} style={styles.tableRow}>
              <Text style={styles.tableTime}>{item.start} — {item.end}</Text>
              <Text style={[styles.tableName, isAuspicious ? styles.auspText : styles.inauspText]}>
                {item.name}
              </Text>
              <Text style={styles.tableStatus}>
                {isAuspicious ? 'Auspicious' : 'Inauspicious'}
              </Text>
            </View>
          );
        })}
      </View>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF8E7',
  },
  loadingText: {
    marginTop: 12,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: '#8B0000',
  },
  dateHeader: {
    backgroundColor: '#8B0000',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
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
    fontSize: 26,
    color: '#FFF8E7',
    marginTop: 4,
  },
  pakshaLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    color: '#FFF8E790',
    marginTop: 2,
  },
  divider: {
    width: '40%',
    height: 1,
    backgroundColor: '#D4A85350',
    marginVertical: 12,
  },
  gregDate: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#FFF8E790',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  transitItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D4A85330',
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
  moonCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D4A85330',
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  moonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    color: '#2C181050',
    textTransform: 'uppercase',
  },
  moonPhaseBig: {
    fontSize: 48,
    marginVertical: 6,
  },
  moonPhaseLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#8B0000',
  },
  sectionTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#8B0000',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginTop: 12,
    marginBottom: 12,
  },
  elementsCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4A853',
    padding: 16,
    marginBottom: 16,
  },
  elementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#D4A85320',
  },
  elementLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    color: '#2C181050',
  },
  elementValue: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#2C1810',
  },
  auspiciousCard: {
    backgroundColor: '#E2F0D980', // green tint
    borderLeftWidth: 4,
    borderLeftColor: '#385723',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  inauspiciousCard: {
    backgroundColor: '#FCE4D680', // red tint
    borderLeftWidth: 4,
    borderLeftColor: '#C00000',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  timingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  timingTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
  },
  timingTime: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: '#2C1810',
    marginVertical: 4,
  },
  timingDesc: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#2C181070',
    lineHeight: 16,
  },
  tableSubtitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    color: '#2C181060',
    marginBottom: 8,
  },
  tableCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D4A85330',
    overflow: 'hidden',
    marginBottom: 16,
  },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#D4A85315',
  },
  tableTime: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#2C1810',
    flex: 2,
  },
  tableName: {
    fontFamily: 'Inter_700Bold',
    fontSize: 12,
    flex: 1.2,
  },
  auspText: {
    color: '#385723',
  },
  inauspText: {
    color: '#C00000',
  },
  tableStatus: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    color: '#2C181050',
    flex: 1,
    textAlign: 'right',
  },
});
