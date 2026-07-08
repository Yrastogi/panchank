import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Modal, StyleSheet, FlatList } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { MaterialIcons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

const calendarDays = [
  { day: 29, currentMonth: false }, { day: 30, currentMonth: false },
  { day: 1, currentMonth: true, hasDot: false }, { day: 2, currentMonth: true, hasDot: true, dotColor: "bg-secondary" },
  { day: 3, currentMonth: true, hasDot: false }, { day: 4, currentMonth: true, hasDot: false },
  { day: 5, currentMonth: true, hasDot: false }, { day: 6, currentMonth: true, hasDot: false },
  { day: 7, currentMonth: true, hasDot: false }, { day: 8, currentMonth: true, hasDot: false },
  { day: 9, currentMonth: true, hasDot: false }, { day: 10, currentMonth: true, hasDot: true, dotColor: "bg-secondary", doubleDot: true },
  { day: 11, currentMonth: true, hasDot: false }, { day: 12, currentMonth: true, hasDot: true, dotColor: "bg-secondary" },
  { day: 13, currentMonth: true, hasDot: false }, { day: 14, currentMonth: true, hasDot: false },
  { day: 15, currentMonth: true, hasDot: false }, { day: 16, currentMonth: true, hasDot: false },
  { day: 17, currentMonth: true, hasDot: true, dotColor: "bg-secondary" }, { day: 18, currentMonth: true, hasDot: false },
  { day: 19, currentMonth: true, hasDot: false }, { day: 20, currentMonth: true, hasDot: true, dotColor: "bg-secondary" },
  { day: 21, currentMonth: true, hasDot: false }, { day: 22, currentMonth: true, hasDot: false },
  { day: 23, currentMonth: true, hasDot: false }, { day: 24, currentMonth: true, hasDot: true, dotColor: "bg-primary-container" },
  { day: 25, currentMonth: true, hasDot: false }, { day: 26, currentMonth: true, hasDot: false },
  { day: 27, currentMonth: true, hasDot: false }, { day: 28, currentMonth: true, hasDot: false },
  { day: 29, currentMonth: true, hasDot: false }, { day: 30, currentMonth: true, hasDot: false },
  { day: 31, currentMonth: true, hasDot: true, dotColor: "bg-secondary" }
];

const festivals = [
  { name: "Sharad Purnima", date: "OCT 17, 2024", day: 17, monthText: "OCT", badge: "AUSPICIOUS", icon: "brightness-5", description: "Laxmi Puja & Kojagara Vrat. Cosmic moon rays offer health-giving nectar on this night." },
  { name: "Karwa Chauth", date: "OCT 20, 2024", day: 20, monthText: "OCT", badge: "TRADITION", icon: "nights-stay", description: "Sankashti Chaturthi vows for spousal safety, culminating in prayers to Chandra." },
  { name: "Deepavali", date: "OCT 31, 2024", day: 31, monthText: "OCT", badge: "BIG EVENT", icon: "auto-awesome", description: "The magnificent Festival of Lights celebrating Lakshmi's terrestrial descension." },
  { name: "Bhai Dooj", date: "NOV 02, 2024", day: 2, monthText: "NOV", badge: "TRADITION", icon: "family-restroom", description: "Yama Dwitiya celebrations honoring familial ties." }
];

export default function Calendar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDay, setSelectedDay] = useState(17);
  const [ritualModal, setRitualModal] = useState(false);

  const filteredFestivals = useMemo(() => {
    return festivals.filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()) || f.description.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm]);

  const renderDay = ({ item }) => {
    const isSelected = item.currentMonth && selectedDay === item.day;
    return (
      <TouchableOpacity
        disabled={!item.currentMonth}
        onPress={() => setSelectedDay(item.day)}
        style={[styles.dayCell, !item.currentMonth && styles.disabledDay, isSelected && styles.selectedDay]}
      >
        <Text style={[styles.dayNumber, isSelected && styles.selectedDayNumber]}>{item.day}</Text>
        {item.hasDot && !isSelected && (
          <View style={styles.dotContainer}>
            <View style={styles.dot} />
            {item.doubleDot && <View style={[styles.dot, { marginLeft: 2 }]} />}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={20} color="#ffe08880" style={styles.searchIcon} />
        <TextInput
          placeholder="Search festivals or tithis..."
          placeholderTextColor="#ffe08866"
          value={searchTerm}
          onChangeText={setSearchTerm}
          style={styles.searchInput}
        />
        {searchTerm !== "" && <TouchableOpacity onPress={() => setSearchTerm("")}><Text style={styles.clearBtn}>Clear</Text></TouchableOpacity>}
      </View>

      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.navBtn}><MaterialIcons name="chevron-left" size={24} color="#e9c349" /></TouchableOpacity>
        <View style={styles.monthHeader}><Text style={styles.monthTitle}>October 2024</Text><Text style={styles.monthSub}>Ashvin - Kartika</Text></View>
        <TouchableOpacity style={styles.navBtn}><MaterialIcons name="chevron-right" size={24} color="#e9c349" /></TouchableOpacity>
      </View>

      <BlurView intensity={20} tint="dark" style={styles.calendarCard}>
        <View style={styles.weekdays}>
          {["SUN","MON","TUE","WED","THU","FRI","SAT"].map(d => <Text key={d} style={styles.weekday}>{d}</Text>)}
        </View>
        <FlatList data={calendarDays} numColumns={7} renderItem={renderDay} keyExtractor={(_, idx) => idx.toString()} scrollEnabled={false} />
      </BlurView>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>{searchTerm ? "Search Results" : "Festivals & Fastings"}</Text>
        <Text style={styles.resultBadge}>{filteredFestivals.length} Found</Text>
      </View>

      {filteredFestivals.map((fest, idx) => {
        if (fest.name === "Deepavali") {
          return (
            <TouchableOpacity key={idx} onPress={() => setRitualModal(true)} style={styles.featuredCard}>
              <LinearGradient colors={['rgba(30,35,145,0.6)', 'rgba(30,35,145,0.2)']} style={styles.featuredGradient}>
                <View style={styles.featuredHeader}><Text style={styles.badgeBig}>BIG EVENT</Text><MaterialIcons name="auto-awesome" size={20} color="#e9c349" /></View>
                <Text style={styles.featuredDate}>{fest.date}</Text>
                <Text style={styles.featuredName}>{fest.name}</Text>
                <Text style={styles.featuredDesc}>{fest.description}</Text>
                <TouchableOpacity style={styles.ritualBtn}><Text style={styles.ritualBtnText}>View Ritual Guide</Text></TouchableOpacity>
              </LinearGradient>
            </TouchableOpacity>
          );
        }
        return (
          <View key={idx} style={styles.festCard}>
            <View style={styles.festDateBox}><Text style={styles.festDay}>{fest.day}</Text><Text style={styles.festMonth}>{fest.monthText}</Text></View>
            <View style={styles.festInfo}><Text style={styles.festNameSmall}>{fest.name}</Text><Text style={styles.festDescSmall}>{fest.description}</Text></View>
            <View><MaterialIcons name={fest.icon} size={24} color="#e9c349" /><Text style={styles.festBadge}>{fest.badge}</Text></View>
          </View>
        );
      })}

      <Modal visible={ritualModal} transparent animationType="none">
        <BlurView intensity={90} tint="dark" style={styles.modalBackdrop}>
          <MotiView from={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={styles.modalContent}>
            <TouchableOpacity onPress={() => setRitualModal(false)} style={styles.closeModal}><MaterialIcons name="close" size={24} color="#e9c349" /></TouchableOpacity>
            <Text style={styles.modalTitle}>Deepavali Puja Vidhi</Text>
            <Text style={styles.modalSub}>Follow Lakshmi Puja's traditional procedures</Text>
            <ScrollView style={styles.modalSteps}>
              <View style={styles.step}><Text style={styles.stepTitle}>1. Purify the Space</Text><Text style={styles.stepDesc}>Sprinkle holy Ganges water...</Text></View>
              <View style={styles.step}><Text style={styles.stepTitle}>2. Sankalpa</Text><Text style={styles.stepDesc}>Hold flowers, rice, water in right palm...</Text></View>
              <View style={styles.step}><Text style={styles.stepTitle}>3. Pratha Diya Lightings</Text><Text style={styles.stepDesc}>Light a four-wick Ghee Diya...</Text></View>
              <View style={styles.step}><Text style={styles.stepTitle}>4. Lakshmi Aarti recital</Text><Text style={styles.stepDesc}>Sing 'Om Jai Lakshmi Mata'...</Text></View>
            </ScrollView>
            <TouchableOpacity onPress={() => setRitualModal(false)} style={styles.doneBtn}><Text style={styles.doneText}>Done - May Blessings Be Upon You</Text></TouchableOpacity>
          </MotiView>
        </BlurView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000055', paddingHorizontal: 16 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(30,35,145,0.25)', borderRadius: 12, paddingHorizontal: 12, marginBottom: 20, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, paddingVertical: 12, color: 'white', fontFamily: 'Inter_400Regular', fontSize: 14 },
  clearBtn: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#e9c349' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  navBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1e239140', justifyContent: 'center', alignItems: 'center' },
  monthHeader: { alignItems: 'center' },
  monthTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 22, color: '#ffe088' },
  monthSub: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880', letterSpacing: 2 },
  calendarCard: { borderRadius: 20, overflow: 'hidden', padding: 16, marginBottom: 20, backgroundColor: 'rgba(30,35,145,0.35)' },
  weekdays: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  weekday: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880', width: 40, textAlign: 'center' },
  dayCell: { width: '14.28%', alignItems: 'center', paddingVertical: 12, borderRadius: 12 },
  disabledDay: { opacity: 0.2 },
  selectedDay: { backgroundColor: '#af8d1144', borderWidth: 1, borderColor: '#e9c349' },
  dayNumber: { fontFamily: 'Inter_700Bold', fontSize: 14, color: 'white' },
  selectedDayNumber: { color: '#ffe088' },
  dotContainer: { flexDirection: 'row', marginTop: 4 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#e9c349' },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  listTitle: { fontFamily: 'Inter_700Bold', fontSize: 14, color: '#ffe088', textTransform: 'uppercase' },
  resultBadge: { fontFamily: 'Inter_700Bold', fontSize: 10, backgroundColor: '#ff993320', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, color: '#ff9933' },
  featuredCard: { borderRadius: 24, overflow: 'hidden', marginBottom: 16 },
  featuredGradient: { padding: 20, borderWidth: 1, borderColor: '#e9c34955' },
  featuredHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  badgeBig: { backgroundColor: '#ffe088', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, fontFamily: 'Inter_700Bold', fontSize: 9, color: '#000055' },
  featuredDate: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#ff9933', marginTop: 12 },
  featuredName: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: 'white', marginTop: 4 },
  featuredDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe08880', marginTop: 8 },
  ritualBtn: { marginTop: 16, backgroundColor: '#e9c349', paddingVertical: 12, borderRadius: 40, alignItems: 'center' },
  ritualBtnText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#000055' },
  festCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, padding: 12, marginBottom: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  festDateBox: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#e9c34920', borderWidth: 1, borderColor: '#e9c34933', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  festDay: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: '#e9c349' },
  festMonth: { fontFamily: 'Inter_700Bold', fontSize: 8, color: '#ffe08880' },
  festInfo: { flex: 1 },
  festNameSmall: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 14, color: 'white' },
  festDescSmall: { fontFamily: 'Inter_400Regular', fontSize: 11, color: '#ffe08880', marginTop: 2 },
  festBadge: { fontFamily: 'Inter_700Bold', fontSize: 8, color: '#14b8a6', backgroundColor: '#14b8a620', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 12, textAlign: 'center', marginTop: 6 },
  modalBackdrop: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '85%', backgroundColor: '#000055', borderRadius: 28, padding: 20, borderWidth: 1.5, borderColor: '#e9c34966' },
  closeModal: { position: 'absolute', right: 16, top: 16, zIndex: 2 },
  modalTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, color: '#ffe088', marginTop: 8 },
  modalSub: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe08880', marginVertical: 8 },
  modalSteps: { maxHeight: 300, marginVertical: 12 },
  step: { backgroundColor: '#1e239155', padding: 12, borderRadius: 16, marginBottom: 8 },
  stepTitle: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#e9c349' },
  stepDesc: { fontFamily: 'Inter_400Regular', fontSize: 11, color: '#ffe08880', marginTop: 4 },
  doneBtn: { backgroundColor: '#e9c34920', borderWidth: 0.5, borderColor: '#e9c349', borderRadius: 40, paddingVertical: 12, alignItems: 'center', marginTop: 12 },
  doneText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#e9c349' }
});