import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Dimensions, Modal } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { usePanchang } from '../context/PanchangContext';
import LocationModal from '../components/LocationModal';

const { width } = Dimensions.get('window');
const CELL_SIZE = (width - 32) / 7;

const MONTHS_LIST = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const YEARS_LIST = Array.from({ length: 41 }, (_, i) => 2010 + i); // 2010 to 2050

const SOLAR_MONTHS = [
  'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
  'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)'
];

const SOLAR_TO_LUNAR = [
  'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana',
  'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha',
  'Pausha', 'Magha', 'Phalguna', 'Chaitra'
];

export default function CalendarScreen({ navigation }) {
  const { 
    selectedLocation, 
    monthData, 
    isMonthLoading, 
    fetchMonthPanchang,
    isOffline,
    setSelectedDate
  } = usePanchang();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [pickerModalVisible, setPickerModalVisible] = useState(false);
  const [calendarType, setCalendarType] = useState('Purnimanta'); // Purnimanta, Amanta, Solar
  const [zoomLevel, setZoomLevel] = useState('full'); // 'full' or 'zoomed'
  
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-indexed (1=Jan, 12=Dec)

  // Fetch month data on change
  useEffect(() => {
    fetchMonthPanchang(year, month, selectedLocation);
  }, [currentDate, selectedLocation]);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 2, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month, 1));
  };

  const selectDay = (dayData) => {
    const d = new Date(dayData.date);
    setSelectedDate(d);
    navigation.navigate('Panchang');
  };

  // Determine current Hindu month name from monthData tithis based on Calendar System Type
  const getHinduMonthName = () => {
    if (monthData && monthData.length > 0) {
      const loadedDay = monthData.find(d => d.hinduMonth);
      if (loadedDay) {
        if (calendarType === 'Solar') {
          const idx = SOLAR_TO_LUNAR.indexOf(loadedDay.hinduMonth);
          return idx !== -1 ? SOLAR_MONTHS[idx] : 'Mesha';
        }
        return calendarType === 'Purnimanta' ? loadedDay.hinduMonthPurnimanta : loadedDay.hinduMonth;
      }
    }
    // Fallback
    const fallbacks = [
      'Pausha', 'Magha', 'Phalguna', 'Chaitra', 'Vaishakha', 'Jyeshtha',
      'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha'
    ];
    return fallbacks[(month - 1 + 12) % 12];
  };

  const hinduMonthName = getHinduMonthName();
  const vikramSamvat = year + 57;

  // Calendar Grid Layout calculations
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  const cells = [];
  // 1. Add empty padding cells
  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  // 2. Add actual month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }

  const getDayTextColor = (dayIndex) => {
    if (dayIndex === 0) return styles.sundayText; // Sunday is red
    if (dayIndex === 6) return styles.saturdayText; // Saturday is dark red
    return styles.weekdayText; // Others are dark brown
  };

  const handleSelectMonthYear = (selectedMonthIndex, selectedYear) => {
    setCurrentDate(new Date(selectedYear, selectedMonthIndex, 1));
    setPickerModalVisible(false);
  };

  const renderCell = (dayNumber, index) => {
    if (dayNumber === null) {
      return <View key={`empty-${index}`} style={styles.cellEmpty} />;
    }

    const dayData = monthData && monthData[dayNumber - 1];
    const dayOfWeek = index % 7;
    const isToday = new Date().getDate() === dayNumber && 
                    new Date().getMonth() + 1 === month && 
                    new Date().getFullYear() === year;

    if (!dayData || isMonthLoading) {
      return (
        <View key={`loading-${dayNumber}`} style={styles.cellSkeleton}>
          <Text style={styles.skeletonText}>{dayNumber}</Text>
          <ActivityIndicator size="small" color="#D4A85350" style={{ marginTop: 4 }} />
        </View>
      );
    }

    const isShukla = dayData.paksha === 'Shukla';
    const isEkadashi = dayData.tithi.name === 'Ekadashi';
    const isPurnima = dayData.tithi.name === 'Purnima';
    const isAmavasya = dayData.tithi.name === 'Amavasya';
    const hasFestival = dayData.specialEvents && dayData.specialEvents.length > 0;

    // Dynamic cell size for zoom mode
    const cellSize = (width - 32) / (zoomLevel === 'full' ? 7 : 3);
    const dynamicStyle = zoomLevel === 'zoomed' ? { width: cellSize - 4, height: cellSize + 44 } : {};

    return (
      <TouchableOpacity
        key={`day-${dayNumber}`}
        style={[
          styles.cell,
          dynamicStyle,
          isToday && styles.todayHighlight,
          hasFestival && styles.festivalHighlight,
          isEkadashi && styles.ekadashiHighlight,
          isPurnima && styles.purnimaHighlight,
          isAmavasya && styles.amavasyaHighlight
        ]}
        onPress={() => selectDay(dayData)}
      >
        {/* Top Right Paksha Triangle */}
        <View style={[
          styles.pakshaTriangle,
          isShukla ? styles.shuklaTriangle : styles.krishnaTriangle
        ]} />

        {/* Tithi Label */}
        <Text numberOfLines={1} style={[styles.cellTithiText, isToday && { color: '#8B0000' }]}>
          {dayData.tithi.name.substring(0, 5)}
        </Text>

        {/* Gregorian Date and Hindu Date Number */}
        <View style={styles.dateContainer}>
          <Text style={[styles.cellDateText, getDayTextColor(dayOfWeek), isToday && styles.todayDateText]}>
            {dayNumber}
          </Text>
          <Text style={styles.hinduDateNo}>
            {dayData.tithi.number}
          </Text>
          {isPurnima && <Text style={styles.moonIcon}>🌕</Text>}
          {isAmavasya && <Text style={styles.moonIcon}>🌑</Text>}
        </View>

        {/* Nakshatra */}
        <Text numberOfLines={1} style={styles.cellNakText}>
          {dayData.nakshatra.name.substring(0, 6)}
        </Text>

        {/* Mini Festival Label (Vertical Space optimization) */}
        {hasFestival ? (
          <View style={styles.festDotContainer}>
            <View style={styles.festDot} />
            <Text numberOfLines={1} style={styles.festMiniText}>
              {dayData.specialEvents[0]}
            </Text>
          </View>
        ) : (
          <View style={styles.festSpace} />
        )}

        {/* Solar Rise / Set times */}
        <View style={styles.cellSunRow}>
          <Text style={styles.cellSunText}>🌅 {dayData.sunrise}</Text>
          <Text style={styles.cellSunText}>🌇 {dayData.sunset}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Offline banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <MaterialIcons name="cloud-off" size={16} color="#fff" />
          <Text style={styles.offlineText}>Viewing Offline / Cached Data</Text>
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.samvatLabel}>Vikrama Samvat {vikramSamvat}</Text>
            <Text style={styles.hinduMonth}>{hinduMonthName} Month</Text>
          </View>
          <TouchableOpacity onPress={() => setLocationModalVisible(true)} style={styles.locationBtn}>
            <MaterialIcons name="pin-drop" size={16} color="#8B0000" />
            <Text style={styles.locationText}>{selectedLocation.name}</Text>
          </TouchableOpacity>
          {/* Zoom toggle button */}
          <TouchableOpacity onPress={() => setZoomLevel(prev => prev === 'full' ? 'zoomed' : 'full')} style={styles.zoomBtn}>
            <MaterialIcons name={zoomLevel === 'full' ? 'zoom-out-map' : 'zoom-in-map'} size={16} color="#8B0000" />
          </TouchableOpacity>
        </View>
        <LocationModal visible={locationModalVisible} onClose={() => setLocationModalVisible(false)} />
      </View>

      {/* Calendar System Type Selector */}
      <View style={styles.typeSelectorRow}>
        {['Purnimanta', 'Amanta', 'Solar'].map((type) => {
          const isActive = calendarType === type;
          return (
            <TouchableOpacity 
              key={type} 
              onPress={() => setCalendarType(type)}
              style={[styles.typeBtn, isActive && styles.typeBtnActive]}
            >
              <Text style={[styles.typeBtnText, isActive && styles.typeBtnTextActive]}>
                {type === 'Solar' ? 'Solar (Rashi)' : `${type} System`}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Month Navigation */}
      <View style={styles.navRow}>
        <TouchableOpacity onPress={handlePrevMonth} style={styles.navBtn}>
          <MaterialIcons name="chevron-left" size={28} color="#2C1810" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setPickerModalVisible(true)} style={styles.navMonthPress}>
          <Text style={styles.navMonth}>
            {MONTHS_LIST[month - 1]} {year}
          </Text>
          <MaterialIcons name="arrow-drop-down" size={24} color="#8B0000" />
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNextMonth} style={styles.navBtn}>
          <MaterialIcons name="chevron-right" size={28} color="#2C1810" />
        </TouchableOpacity>
      </View>

      {/* Saffron Calendar Grid */}
      <View style={styles.calendarCard}>
        {/* Days Header */}
        <View style={styles.weekHeader}>
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day, idx) => (
            <Text key={day} style={[styles.weekLabel, getDayTextColor(idx)]}>
              {day}
            </Text>
          ))}
        </View>

        {/* Days Grid */}
        <View style={styles.daysGrid}>
          {(zoomLevel === 'zoomed' ? cells.filter(c => c !== null).slice(0, 9) : cells).map((dayNumber, index) => renderCell(dayNumber, index))}
        </View>
      </View>

      {/* Saffron Calendar legends */}
      <View style={styles.legendCard}>
        <Text style={styles.legendTitle}>Paksha & Special Highlights</Text>
        <View style={styles.legendGrid}>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#FF4444' }]} />
            <Text style={styles.legendText}>Shukla Paksha (Waxing)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#333333' }]} />
            <Text style={styles.legendText}>Krishna Paksha (Waning)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#FFF3CD', borderWidth: 1, borderColor: '#D4A85340' }]} />
            <Text style={styles.legendText}>Vrat / Festival Days</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#E2F0D9', borderWidth: 1, borderColor: '#38572340' }]} />
            <Text style={styles.legendText}>Ekadashi Vrat</Text>
          </View>
        </View>
      </View>

      {/* Month Year Picker Modal */}
      <Modal visible={pickerModalVisible} transparent animationType="fade">
        <View style={styles.pickerOverlay}>
          <View style={styles.pickerContainer}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Jump to Month & Year</Text>
              <TouchableOpacity onPress={() => setPickerModalVisible(false)}>
                <MaterialIcons name="close" size={24} color="#8B0000" />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerColumns}>
              {/* Months Column */}
              <View style={styles.pickerColumn}>
                <Text style={styles.columnLabel}>MONTH</Text>
                <ScrollView showsVerticalScrollIndicator={false} style={styles.columnScroll}>
                  {MONTHS_LIST.map((mName, idx) => {
                    const isSel = idx === month - 1;
                    return (
                      <TouchableOpacity 
                        key={mName}
                        style={[styles.pickerItem, isSel && styles.pickerItemSel]}
                        onPress={() => handleSelectMonthYear(idx, year)}
                      >
                        <Text style={[styles.pickerItemText, isSel && styles.pickerItemTextSel]}>
                          {mName}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Years Column */}
              <View style={styles.pickerColumn}>
                <Text style={styles.columnLabel}>YEAR</Text>
                <ScrollView showsVerticalScrollIndicator={false} style={styles.columnScroll}>
                  {YEARS_LIST.map((yNum) => {
                    const isSel = yNum === year;
                    return (
                      <TouchableOpacity 
                        key={yNum}
                        style={[styles.pickerItem, isSel && styles.pickerItemSel]}
                        onPress={() => handleSelectMonthYear(month - 1, yNum)}
                      >
                        <Text style={[styles.pickerItemText, isSel && styles.pickerItemTextSel]}>
                          {yNum}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
    backgroundColor: '#FFF3CD',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#D4A85350',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  samvatLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    color: '#8B0000',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  hinduMonth: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: '#2C1810',
    marginTop: 2,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D4A85320',
  },
  locationText: {
    marginLeft: 4,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: '#8B0000',
  },
  typeSelectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFF3CD30',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#D4A85330',
    marginBottom: 16,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeBtnActive: {
    backgroundColor: '#8B0000',
  },
  typeBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    color: '#2C181080',
  },
  typeBtnTextActive: {
    color: '#FFF8E7',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF3CD',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  navBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF3CD',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D4A85320',
  },
  navMonthPress: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3CD50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: '#D4A85320',
  },
  navMonth: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: '#2C1810',
  },
  calendarCard: {
    backgroundColor: '#FFFCEE',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4A853',
    padding: 8,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#2C1810',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  weekHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#D4A85320',
    paddingBottom: 8,
    marginBottom: 8,
  },
  weekLabel: {
    width: CELL_SIZE,
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: CELL_SIZE - 4,
    height: CELL_SIZE + 44, // ELONGATED CELL FOR VERBOSE PERFECT DATA VISUALIZATION
    margin: 2,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D4A85315',
    padding: 4,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  cellEmpty: {
    width: CELL_SIZE - 4,
    height: CELL_SIZE + 44,
    margin: 2,
    opacity: 0,
  },
  cellSkeleton: {
    width: CELL_SIZE - 4,
    height: CELL_SIZE + 44,
    margin: 2,
    borderRadius: 8,
    backgroundColor: '#EAEAEA30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  skeletonText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
    color: '#D1D1D1',
  },
  todayHighlight: {
    backgroundColor: '#FFE4B5',
    borderColor: '#8B0000',
    borderWidth: 1.5,
  },
  festivalHighlight: {
    backgroundColor: '#FFF3CD', // Gold
  },
  ekadashiHighlight: {
    backgroundColor: '#E2F0D9', // Green
  },
  purnimaHighlight: {
    backgroundColor: '#EDF2FA', // Light blue tint
  },
  amavasyaHighlight: {
    backgroundColor: '#F2F2F2', // Light grey tint
  },
  pakshaTriangle: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderTopWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 0,
    borderLeftWidth: 0,
    borderBottomColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  shuklaTriangle: {
    borderTopColor: '#FF4444',
    borderRightColor: '#FF4444',
  },
  krishnaTriangle: {
    borderTopColor: '#333333',
    borderRightColor: '#333333',
  },
  cellTithiText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 7.5,
    color: '#D4A853',
    textAlign: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  cellDateText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    textAlign: 'center',
  },
  todayDateText: {
    color: '#8B0000',
  },
  hinduDateNo: {
    fontFamily: 'Inter_500Medium',
    fontSize: 8,
    color: '#2C181060',
    alignSelf: 'flex-start',
  },
  moonIcon: {
    fontSize: 9,
  },
  cellNakText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 8,
    color: '#2C181060',
    textAlign: 'center',
  },
  festDotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    backgroundColor: '#8B000010',
    borderRadius: 4,
    paddingHorizontal: 2,
    paddingVertical: 1,
  },
  festDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#8B0000',
  },
  festMiniText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 6.5,
    color: '#8B0000',
    maxWidth: '90%',
  },
  festSpace: {
    height: 10,
  },
  cellSunRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 0.5,
    borderTopColor: '#D4A85315',
    paddingTop: 3,
  },
  cellSunText: {
    fontSize: 6,
    fontFamily: 'Inter_500Medium',
    color: '#2C181060',
  },
  sundayText: {
    color: '#CC0000',
  },
  saturdayText: {
    color: '#8B0000',
  },
  weekdayText: {
    color: '#2C1810',
  },
  legendCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D4A85320',
    marginBottom: 30,
  },
  legendTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 14,
    color: '#8B0000',
    marginBottom: 12,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '46%',
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: 6,
  },
  legendText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    color: '#2C181080',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: '#00000077',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    width: '85%',
    backgroundColor: '#FFF8E7',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#D4A853',
    maxHeight: '60%',
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#D4A85330',
    paddingBottom: 10,
    marginBottom: 15,
  },
  pickerTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: '#8B0000',
  },
  pickerColumns: {
    flexDirection: 'row',
    gap: 15,
    height: 250,
  },
  pickerColumn: {
    flex: 1,
  },
  columnLabel: {
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    color: '#2C181050',
    marginBottom: 8,
    textAlign: 'center',
  },
  columnScroll: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D4A85320',
  },
  pickerItem: {
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: '#2C181005',
  },
  pickerItemSel: {
    backgroundColor: '#FFF3CD',
  },
  pickerItemText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: '#2C1810',
  },
  pickerItemTextSel: {
    fontFamily: 'Inter_700Bold',
    color: '#8B0000',
  },
});
