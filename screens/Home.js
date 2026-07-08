import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

const diwaliUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBvK0nAU5nqc8tbU8wemiU0Eb2lJ-KJrM-eS9edZ7CiSsTKyiQURvxDbXPk1fK95NHQH2kkUxgmASj8Ifo90LSXmhI1q4QBU901BkGFRL4gT3EiT6uoU6bRg9XoEiKCJ6EaoP6BFSdf1J5mM1ggvaMXvnsBB-to9GuSrevg6_bywg_Etjp9DofUJ-Y1tmejrbIoJSgrpb2PG-vIo8T49Z5gGc05WvpsC0yOAiBfkGvFb9OOuzEnLKn95u7GgBjnePKW8f382Hbr3-6H";
const chhathPujaUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuBOixErz8bcyoIPvHy1rQISULo8wZlS3dxNke2WOZ6hUAdrVko7adG6kyL5Zwfvqy1YI0njH1p70ZLtjDEB6U8l4_UG_D72mnrCBflyZKmOgcr7iydbvJ98xDmMpzm4dh5HqsX8nv21zTnGjgFsDzA_fuU3rq5FoCp6Z4RQL-gQ8i-xEqgRuhDUWf7-1vRN1jXd_g-mlB_P9XekRdHeUi-Q6upebYhS2JP_81HO9CQjeA5v45MExdjDX_zp1pseUWkO90AVJud0JKOk";
const devDeepawaliUrl = "https://lh3.googleusercontent.com/aida-public/AB6AXuDclUeHJO2qdYG7E7bNjvE68h47QA93jz5cgnBiROX5BdSTPOVpzAs0KPvAJrS13pCixy3R3M1ADFLSZSr2zTwWcEvqRvUK3jRADRAC0WLG6QOQdDSNfTFd1x_IXMu3ZMHXDjD1VvQTX6TOu6C63cBN2F6ivLAUJ2KSn1dh9lW3_3D8D9m1AuvWL83iqKzwhRQAa30_GKmeM935W7re26JKdys4aZsqMc-CSDwJDjG57Cnoy37rCKc__Hanvx1OA3nXFOWxtM1mAcUW";

const upcomingFestivals = [
  { name: "Diwali", date: "Nov 12", badge: "BIG EVENT", image: diwaliUrl, icon: "wb_sunny", description: "Planetary rows of lights. Favorable for financial progress and home prosperity." },
  { name: "Chhath Puja", date: "Nov 19", badge: "TRADITION", image: chhathPujaUrl, icon: "wb_twilight", description: "Sunset worship of Surya on river banks, purification of vital energies." },
  { name: "Dev Deepawali", date: "Nov 27", badge: "AUSPICIOUS", image: devDeepawaliUrl, icon: "bedtime", description: "Celestial assembly of light offering at Varanasi ghats under full moon." }
];

export default function Home({ navigation }) {
  const { location } = useAppContext();

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Date Card */}
      <TouchableOpacity onPress={() => navigation.navigate('PanchangDetail')} style={styles.dateCard}>
        <LinearGradient colors={['rgba(30,35,145,0.4)', 'rgba(30,35,145,0.2)']} style={styles.gradientCard}>
          <Text style={styles.paksha}>Shukla Paksha</Text>
          <Text style={styles.day}>Monday</Text>
          <Text style={styles.date}>October 23, 2023 • Vikram Samvat 2080</Text>
          <View style={styles.tapHint}>
            <MaterialIcons name="keyboard-double-arrow-down" size={12} color="#e9c349" />
            <Text style={styles.tapText}>Tap to View Today's Timeline</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* Daily Attributes */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Daily Attributes</Text>
        <View style={styles.activeBadge}><Text style={styles.activeText}>Active Now</Text></View>
      </View>
      <TouchableOpacity onPress={() => navigation.navigate('PanchangDetail')} style={styles.attributesCard}>
        <View style={styles.rowAttributes}>
          <View style={styles.attrBlock}>
            <Text style={styles.attrLabel}>TITHI</Text>
            <Text style={styles.attrValue}>Dashami</Text>
            <Text style={styles.attrMeta}>Ends at 17:44</Text>
          </View>
          <View style={styles.attrBlock}>
            <Text style={styles.attrLabel}>NAKSHATRA</Text>
            <Text style={styles.attrValue}>Dhanishtha</Text>
            <Text style={styles.attrMeta}>Ends at 14:12</Text>
          </View>
        </View>
        <View style={styles.rowAttributes}>
          <View style={styles.attrHalf}>
            <Text style={styles.attrLabel}>YOGA</Text>
            <Text style={styles.attrValueSm}>Vriddhi</Text>
          </View>
          <View style={styles.attrHalf}>
            <Text style={styles.attrLabel}>KARANA</Text>
            <Text style={styles.attrValueSm}>Taitila</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Devotion Utilities Grid */}
      <Text style={styles.sectionTitle}>Devotion Utilities</Text>
      <View style={styles.grid}>
        <TouchableOpacity onPress={() => navigation.navigate('PanchangDetail')} style={styles.gridItem}>
          <MaterialIcons name="calendar-today" size={24} color="#ff9933" />
          <Text style={styles.gridText}>Today's Panchang</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Calendar')} style={styles.gridItem}>
          <MaterialIcons name="event-note" size={24} color="#e9c349" />
          <Text style={styles.gridText}>Festival Calendar</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Horoscope')} style={styles.gridItem}>
          <MaterialIcons name="explore" size={24} color="#a5b4fc" />
          <Text style={styles.gridText}>Horoscope Analysis</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Muhurat')} style={styles.gridItem}>
          <MaterialIcons name="schedule" size={24} color="#ff6b6b" />
          <Text style={styles.gridText}>Muhurat Finder</Text>
        </TouchableOpacity>
      </View>

      {/* Upcoming Festivals Scroll */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Festivals</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Calendar')}><Text style={styles.seeAll}>See All</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
        {upcomingFestivals.map((fest, idx) => (
          <TouchableOpacity key={idx} onPress={() => navigation.navigate('Calendar')} style={styles.festCard}>
            <Image source={{ uri: fest.image }} style={styles.festImage} />
            <View style={styles.festContent}>
              <Text style={styles.festDate}>{fest.date}</Text>
              <Text style={styles.festName}>{fest.name}</Text>
              <Text style={styles.festDesc} numberOfLines={2}>{fest.description}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Quote */}
      <View style={styles.quoteBox}>
        <Text style={styles.quote}>"Time is the essence of creation; understand its flow to master your destiny."</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000055', paddingHorizontal: 16 },
  dateCard: { marginTop: 8, marginBottom: 20, borderRadius: 24, overflow: 'hidden' },
  gradientCard: { padding: 20, alignItems: 'center', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', borderRadius: 24 },
  paksha: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349', letterSpacing: 2 },
  day: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 36, color: '#ffe088', marginTop: 6 },
  date: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: '#ffe088', marginTop: 8 },
  tapHint: { flexDirection: 'row', alignItems: 'center', marginTop: 12, backgroundColor: '#00007a66', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  tapText: { marginLeft: 6, fontSize: 10, color: '#e9c349' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 12 },
  sectionTitle: { fontFamily: 'Inter_700Bold', fontSize: 14, color: '#ffe088', textTransform: 'uppercase', letterSpacing: 1 },
  activeBadge: { backgroundColor: '#10b98120', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  activeText: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#10b981' },
  attributesCard: { backgroundColor: 'rgba(30,35,145,0.35)', borderRadius: 20, padding: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', marginBottom: 16 },
  rowAttributes: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  attrBlock: { flex: 1, borderRightWidth: 0.5, borderRightColor: 'rgba(255,255,255,0.1)', paddingRight: 12 },
  attrLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880', letterSpacing: 1 },
  attrValue: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: 'white', marginTop: 4 },
  attrMeta: { fontFamily: 'Inter_500Medium', fontSize: 11, color: '#e9c349', marginTop: 4 },
  attrHalf: { flex: 1 },
  attrValueSm: { fontFamily: 'Inter_700Bold', fontSize: 14, color: 'white', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 16 },
  gridItem: { width: '48%', backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 16, padding: 16, marginBottom: 12, alignItems: 'center', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.08)' },
  gridText: { marginTop: 10, fontFamily: 'Inter_700Bold', fontSize: 13, color: 'white', textAlign: 'center' },
  seeAll: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#ff9933', backgroundColor: '#ff993310', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, overflow: 'hidden' },
  horizontalScroll: { marginBottom: 20 },
  festCard: { width: 200, backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 16, marginRight: 12, overflow: 'hidden' },
  festImage: { width: '100%', height: 100, resizeMode: 'cover' },
  festContent: { padding: 12 },
  festDate: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349' },
  festName: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 18, color: 'white', marginTop: 4 },
  festDesc: { fontFamily: 'Inter_400Regular', fontSize: 11, color: '#ffe08880', marginTop: 6 },
  quoteBox: { backgroundColor: '#00007a30', borderRadius: 16, padding: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', borderStyle: 'dashed', marginBottom: 30 },
  quote: { fontFamily: 'PlayfairDisplay_400Regular', fontSize: 13, color: '#ffe088', textAlign: 'center', fontStyle: 'italic' }
});