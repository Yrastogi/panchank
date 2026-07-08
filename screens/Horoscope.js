import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { MaterialIcons } from '@expo/vector-icons';

const signs = [
  { name: "Aries", icon: "article" }, { name: "Taurus", icon: "article" }, { name: "Gemini", icon: "article" },
  { name: "Cancer", icon: "article" }, { name: "Leo", icon: "article" }, { name: "Virgo", icon: "article" },
  { name: "Libra", icon: "article" }, { name: "Scorpio", icon: "article" }, { name: "Sagittarius", icon: "article", label: "Sagit." },
  { name: "Capricorn", icon: "article", label: "Capri." }, { name: "Aquarius", icon: "article", label: "Aqua." }, { name: "Pisces", icon: "article" }
];

export default function Horoscope() {
  const [timeframe, setTimeframe] = useState("Daily");
  const [selectedSign, setSelectedSign] = useState("Leo");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHoroscope = async (sign, tf) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/horoscope", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sign, timeframe: tf }),
      });
      const json = await response.json();
      setData(json);
    } catch (err) {
      console.error(err);
      setError("Trouble calling Vedic core, loaded local alignments.");
      // Mock fallback
      setData({
        career: "Unexpected opportunities arise. Stay open to collaboration.",
        love: "Venus brings harmony. A heartfelt conversation deepens bonds.",
        health: "Excellent vitality. Focus on digestive fire.",
        luckyColor: "Saffron Orange",
        luckyNumber: [3, 7, 11]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHoroscope(selectedSign, timeframe);
  }, [selectedSign, timeframe]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Tabs */}
      <View style={styles.tabBar}>
        {["Daily", "Weekly", "Monthly"].map(tf => (
          <TouchableOpacity key={tf} onPress={() => setTimeframe(tf)} style={styles.tab}>
            <Text style={[styles.tabText, timeframe === tf && styles.tabActive]}>{tf}</Text>
            {timeframe === tf && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Zodiac Grid */}
      <View style={styles.signGrid}>
        {signs.map(sign => {
          const isActive = selectedSign === sign.name;
          return (
            <TouchableOpacity key={sign.name} onPress={() => setSelectedSign(sign.name)} style={[styles.signCard, isActive && styles.signActive]}>
              <MaterialIcons name={sign.icon} size={28} color={isActive ? "#e9c349" : "#ffe08880"} />
              <Text style={[styles.signName, isActive && styles.signNameActive]}>{sign.label || sign.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Insights */}
      {loading ? (
        <View style={styles.loader}><ActivityIndicator size="large" color="#e9c349" /><Text style={styles.loaderText}>Reading celestial alignments...</Text></View>
      ) : error || !data ? (
        <View style={styles.errorBox}><Text style={styles.errorText}>{error || "Select a sign above"}</Text></View>
      ) : (
        <MotiView from={{ opacity: 0, translateY: 10 }} animate={{ opacity: 1, translateY: 0 }} style={styles.insightsContainer}>
          <View style={styles.insightsHeader}>
            <View><Text style={styles.signTitle}>{selectedSign} Insights</Text><Text style={styles.timeframeLabel}>{timeframe} focus • Cosmic Guidance</Text></View>
            <View style={styles.goldRing}><MaterialIcons name="auto-awesome" size={24} color="#e9c349" /></View>
          </View>
          <View style={styles.insightCard}><MaterialIcons name="work" size={20} color="#ff9933" /><Text style={styles.insightTitle}>Career Progress</Text><Text style={styles.insightText}>{data.career}</Text></View>
          <View style={styles.insightCard}><MaterialIcons name="favorite" size={20} color="#f43f5e" /><Text style={styles.insightTitle}>Love & Relationships</Text><Text style={styles.insightText}>{data.love}</Text></View>
          <View style={styles.insightCard}><MaterialIcons name="spa" size={20} color="#14b8a6" /><Text style={styles.insightTitle}>Health & Vitality</Text><Text style={styles.insightText}>{data.health}</Text></View>
          <View style={styles.luckyRow}>
            <View style={styles.luckyItem}><Text style={styles.luckyLabel}>Lucky Color</Text><Text style={styles.luckyValue}>{data.luckyColor}</Text></View>
            <View style={styles.luckyItem}><Text style={styles.luckyLabel}>Numbers</Text><Text style={styles.luckyValue}>{data.luckyNumber.join(", ")}</Text></View>
          </View>
        </MotiView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000055', paddingHorizontal: 16, paddingTop: 12 },
  tabBar: { flexDirection: 'row', justifyContent: 'center', borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.1)', marginBottom: 20 },
  tab: { paddingVertical: 10, marginHorizontal: 20, position: 'relative' },
  tabText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#ffe08880', textTransform: 'uppercase' },
  tabActive: { color: '#ffe088' },
  tabIndicator: { position: 'absolute', bottom: -2, left: 0, right: 0, height: 2, backgroundColor: '#ff9933', borderRadius: 2 },
  signGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 24, gap: 8 },
  signCard: { width: '23%', alignItems: 'center', backgroundColor: 'rgba(0,0,85,0.4)', paddingVertical: 12, borderRadius: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  signActive: { backgroundColor: 'rgba(30,35,145,0.7)', borderColor: '#e9c349', borderWidth: 1 },
  signName: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#ffe08880', marginTop: 6, textTransform: 'uppercase' },
  signNameActive: { color: '#ffe088' },
  loader: { alignItems: 'center', paddingVertical: 40 },
  loaderText: { marginTop: 12, fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349' },
  errorBox: { backgroundColor: '#ffb4ab20', borderRadius: 16, padding: 20, alignItems: 'center' },
  errorText: { color: '#ffb4ab', fontFamily: 'Inter_400Regular', fontSize: 12 },
  insightsContainer: { marginTop: 8 },
  insightsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  signTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: '#ffe088' },
  timeframeLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880', marginTop: 4 },
  goldRing: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,0,85,0.4)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  insightCard: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  insightTitle: { fontFamily: 'Inter_700Bold', fontSize: 13, color: '#ffe088', marginLeft: 32, marginTop: -18, marginBottom: 6 },
  insightText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: '#ffe08880', lineHeight: 20, marginTop: 4 },
  luckyRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  luckyItem: { flex: 1, backgroundColor: 'rgba(0,0,85,0.45)', borderRadius: 16, padding: 12, alignItems: 'center', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  luckyLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880', textTransform: 'uppercase' },
  luckyValue: { fontFamily: 'Inter_700Bold', fontSize: 13, color: '#e9c349', marginTop: 6 }
});