import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

export default function PanchangDetail({ navigation }) {
  const { location } = useAppContext();
  const [tithiExpanded, setTithiExpanded] = useState(false);
  const [nakshatraExpanded, setNakshatraExpanded] = useState(false);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.breadcrumb}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={styles.link}>Home</Text></TouchableOpacity>
        <Text style={styles.sep}>/</Text>
        <Text style={styles.current}>Panchang Timeline</Text>
      </View>

      <View style={styles.hero}>
        <Text style={styles.dateLabel}>October 24, 2023</Text>
        <Text style={styles.pakshaTitle}>Ashwin, Shukla Paksha</Text>
        <View style={styles.locationRow}>
          <MaterialIcons name="near-me" size={14} color="#e9c349" />
          <Text style={styles.locationText}>{location}, Uttar Pradesh</Text>
        </View>
      </View>

      {/* Tithi Card */}
      <TouchableOpacity onPress={() => setTithiExpanded(!tithiExpanded)} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardLabel}>TITHI</Text>
          <MaterialIcons name={tithiExpanded ? "expand-less" : "expand-more"} size={22} color="#ffe088" />
        </View>
        <Text style={styles.cardValue}>Dashami</Text>
        <Text style={styles.cardMeta}>Ends at 15:14:23</Text>
        {tithiExpanded && (
          <MotiView from={{ opacity: 0, translateY: -10 }} animate={{ opacity: 1, translateY: 0 }} style={styles.expanded}>
            <Text>• Next Tithi: Ekadashi begins at 15:15</Text>
            <Text>• Saptami rituals conclusion cycle is complete</Text>
            <Text>• Rule: Auspicious to conduct standard worship offerings</Text>
          </MotiView>
        )}
      </TouchableOpacity>

      {/* Nakshatra Card */}
      <TouchableOpacity onPress={() => setNakshatraExpanded(!nakshatraExpanded)} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardLabel}>NAKSHATRA</Text>
          <MaterialIcons name={nakshatraExpanded ? "expand-less" : "expand-more"} size={22} color="#ffe088" />
        </View>
        <Text style={styles.cardValue}>Shravana</Text>
        <Text style={styles.cardMeta}>Ends at 18:45:09</Text>
        {nakshatraExpanded && (
          <MotiView from={{ opacity: 0, translateY: -10 }} animate={{ opacity: 1, translateY: 0 }} style={styles.expanded}>
            <Text>• Lord: Shani Dev / Chandra governing grid</Text>
            <Text>• Rashi: Makara (Capricorn)</Text>
            <Text>• Significance: Perfect for learning, writing, or pilgrimage</Text>
          </MotiView>
        )}
      </TouchableOpacity>

      {/* Auspicious Timings */}
      <Text style={styles.subsectionTitle}>Auspicious Timings</Text>
      <View style={styles.timingRow}>
        <View style={styles.timingCard}>
          <Text style={styles.timingLabel}>ABHIJIT MUHURAT</Text>
          <Text style={styles.timingValue}>11:43 — 12:28</Text>
        </View>
        <View style={styles.timingCardAlt}>
          <Text style={styles.timingLabel}>BRAHMA MUHURAT</Text>
          <Text style={styles.timingValue}>04:45 — 05:33</Text>
        </View>
      </View>

      {/* Vertical Journey */}
      <Text style={styles.subsectionTitle}>Day's Vertical Journey</Text>
      <View style={styles.timeline}>
        <View style={styles.timelineItem}>
          <View style={styles.timelineDot}><MaterialIcons name="wb-twilight" size={14} color="#000055" /></View>
          <View><Text style={styles.timelineTime}>06:21 AM</Text><Text style={styles.timelineTitle}>Sunrise (Suryoday)</Text></View>
        </View>
        <View style={styles.timelineItem}>
          <View style={[styles.timelineDot, { backgroundColor: '#ffb4ab' }]}><MaterialIcons name="priority-high" size={14} color="#000055" /></View>
          <View><Text style={styles.timelineTime}>15:02 PM</Text><Text style={styles.timelineTitle}>Rahu Kaal Begins</Text></View>
        </View>
        <View style={styles.timelineItem}>
          <View style={[styles.timelineDot, { backgroundColor: '#1e2391', borderWidth: 1, borderColor: '#e9c349' }]}><MaterialIcons name="bedtime" size={14} color="#e9c349" /></View>
          <View><Text style={styles.timelineTime}>17:42 PM</Text><Text style={styles.timelineTitle}>Sunset (Suryast)</Text></View>
        </View>
      </View>

      {/* Choghadiya Table - simplified as list */}
      <Text style={styles.subsectionTitle}>Choghadiya (Day)</Text>
      <View style={styles.table}>
        {[
          { time: "06:21 — 07:46", status: "AMRIT", type: "Auspicious", color: "#10b981" },
          { time: "07:46 — 09:11", status: "KAAL", type: "Inauspicious", color: "#f43f5e" },
          { time: "09:11 — 10:36", status: "SHUBH", type: "Auspicious", color: "#f59e0b" },
          { time: "10:36 — 12:01", status: "ROG", type: "Cautions", color: "#3b82f6" }
        ].map((item, idx) => (
          <View key={idx} style={styles.tableRow}>
            <Text style={styles.tableTime}>{item.time}</Text>
            <Text style={[styles.tableStatus, { color: item.color }]}>{item.status}</Text>
            <Text style={styles.tableType}>{item.type}</Text>
          </View>
        ))}
      </View>

      {/* Inauspicious Timings */}
      <Text style={styles.subsectionTitle}>Inauspicious Timings</Text>
      <View style={styles.warningCard}>
        <Text style={styles.warningLabel}>RAHU KAAL</Text>
        <Text style={styles.warningTime}>15:02 — 16:27</Text>
        <Text style={styles.warningDesc}>Avoid launching any new spiritual, business or marriage ventures.</Text>
      </View>
      <View style={[styles.warningCard, { borderLeftColor: '#fb923c' }]}>
        <Text style={[styles.warningLabel, { color: '#fb923c' }]}>GULIKA KAAL</Text>
        <Text style={styles.warningTime}>12:12 — 13:37</Text>
        <Text style={styles.warningDesc}>Normal tasks remain permissible, but delay covenants if possible.</Text>
      </View>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <MaterialIcons name="arrow-back" size={14} color="#ffe088" />
        <Text style={styles.backText}>Back to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000055', paddingHorizontal: 16, paddingTop: 8 },
  breadcrumb: { flexDirection: 'row', marginBottom: 20 },
  link: { color: '#e9c349', fontFamily: 'Inter_500Medium', fontSize: 12 },
  sep: { color: '#ffe08880', marginHorizontal: 6 },
  current: { color: 'white', fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  hero: { alignItems: 'center', marginBottom: 24 },
  dateLabel: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#ff9933', letterSpacing: 2 },
  pakshaTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: '#ffe088', marginTop: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  locationText: { marginLeft: 6, color: '#ffe08880', fontFamily: 'Inter_500Medium', fontSize: 12 },
  card: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#ffe088', letterSpacing: 1 },
  cardValue: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, color: 'white', marginTop: 8 },
  cardMeta: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe08880', marginTop: 4 },
  expanded: { marginTop: 16, paddingTop: 16, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.1)', gap: 6 },
  subsectionTitle: { fontFamily: 'Inter_700Bold', fontSize: 14, color: '#ffe088', marginTop: 16, marginBottom: 12 },
  timingRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  timingCard: { flex: 1, backgroundColor: '#e9c3490c', borderWidth: 1, borderColor: '#e9c34966', borderRadius: 16, padding: 12 },
  timingCardAlt: { flex: 1, backgroundColor: '#e9c34908', borderWidth: 1, borderColor: '#e9c34933', borderRadius: 16, padding: 12 },
  timingLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#e9c349' },
  timingValue: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 16, color: '#ffe088', marginTop: 6 },
  timeline: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, padding: 20, marginBottom: 16 },
  timelineItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  timelineDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#e9c349', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  timelineTime: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349' },
  timelineTitle: { fontFamily: 'Inter_700Bold', fontSize: 14, color: 'white' },
  table: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, overflow: 'hidden', marginBottom: 16 },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.05)' },
  tableTime: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: 'white', flex: 2 },
  tableStatus: { fontFamily: 'Inter_700Bold', fontSize: 10, flex: 1 },
  tableType: { fontFamily: 'Inter_400Regular', fontSize: 11, color: '#ffe08880', flex: 1 },
  warningCard: { backgroundColor: '#ffb4ab0a', borderLeftWidth: 4, borderLeftColor: '#ffb4ab', borderRadius: 16, padding: 16, marginBottom: 12 },
  warningLabel: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#ffb4ab', letterSpacing: 1 },
  warningTime: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: 'white', marginTop: 6 },
  warningDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe08880', marginTop: 6 },
  backButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1e239166', borderWidth: 0.5, borderColor: '#ffe08833', borderRadius: 40, paddingVertical: 12, marginVertical: 24, gap: 8 },
  backText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#ffe088' }
});