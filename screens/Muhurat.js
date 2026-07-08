// import React, { useState, useEffect } from 'react';
// import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
// import { MotiView, AnimatePresence } from 'moti';
// import { MaterialIcons } from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import { BlurView } from 'expo-blur';

// const categories = [
//   { id: "Wedding", label: "WEDDING", icon: "favorite" },
//   { id: "House Warm", label: "HOUSE WARM", icon: "home" },
//   { id: "Business", label: "BUSINESS", icon: "storefront" },
//   { id: "Property", label: "PROPERTY", icon: "domain" },
//   { id: "Vehicle", label: "VEHICLE", icon: "directions-car" }
// ];

// export default function Muhurat() {
//   const [city, setCity] = useState("New Delhi, India");
//   const [dateRange, setDateRange] = useState("Oct 2023 - Dec 2023");
//   const [activeCategory, setActiveCategory] = useState("Wedding");
//   const [data, setData] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [expandedDate, setExpandedDate] = useState(null);

//   const fetchMuhurats = async (cat, targetCity, range) => {
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await fetch("/api/muhurat", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ category: cat, city: targetCity, dateRange: range }),
//       });
//       const json = await response.json();
//       setData(json);
//     } catch (e) {
//       console.error(e);
//       setError("Trouble calculating planetary details. Returning traditional rules.");
//       // Fallback mock data
//       setData({
//         about: "Wedding muhurats are calculated based on planetary positions, Nakshatra, and Tithi.",
//         recommendedDates: [
//           { date: "Nov 15, 2024", weekday: "Friday", nakshatra: "Rohini", auspiciousDegree: "Highly Auspicious", badge: "Uttam", timeSlot: "09:30 - 12:00", yoga: "Vishkumbha", subMuhurat: "Abhijit", details: "Sun in Libra, Moon in Taurus. Great for lifelong commitments." },
//           { date: "Nov 22, 2024", weekday: "Friday", nakshatra: "Mrigashira", auspiciousDegree: "Good", badge: "Siddha", timeSlot: "14:00 - 16:30", yoga: "Vriddhi", subMuhurat: "Amrit", details: "Avoid Rahu Kaal after 3 PM." }
//         ]
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchMuhurats(activeCategory, city, dateRange);
//   }, [activeCategory]);

//   const handleManualSearch = () => {
//     fetchMuhurats(activeCategory, city, dateRange);
//   };

//   const getBadgeStyle = (badge) => {
//     if (badge === "Uttam") return { backgroundColor: "#ffe08820", color: "#ffe088", borderColor: "#ffe08850" };
//     if (badge === "Siddha") return { backgroundColor: "#f59e0b20", color: "#f59e0b", borderColor: "#f59e0b50" };
//     return { backgroundColor: "#ffffff20", color: "#ffe08880", borderColor: "#ffffff30" };
//   };

//   return (
//     <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
//       <Text style={styles.title}>Muhurat Finder</Text>
//       <Text style={styles.subtitle}>Find the most auspicious alignment of cosmic energies for life's celestial milestones.</Text>

//       {/* Input Controls */}
//       <View style={styles.inputGroup}>
//         <View style={styles.inputRow}>
//           <MaterialIcons name="location-city" size={22} color="#e9c349" />
//           <View style={styles.inputField}>
//             <Text style={styles.inputLabel}>CITY</Text>
//             <TextInput value={city} onChangeText={setCity} style={styles.input} placeholderTextColor="#ffe08880" />
//           </View>
//         </View>
//         <View style={styles.inputRow}>
//           <MaterialIcons name="calendar-today" size={22} color="#e9c349" />
//           <View style={styles.inputField}>
//             <Text style={styles.inputLabel}>DATE RANGE</Text>
//             <TextInput value={dateRange} onChangeText={setDateRange} style={styles.input} placeholderTextColor="#ffe08880" />
//           </View>
//         </View>
//         <TouchableOpacity onPress={handleManualSearch} style={styles.recalcBtn}>
//           <Text style={styles.recalcText}>Recalibrate Alignments</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Category Scroll */}
//       <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
//         {categories.map(cat => (
//           <TouchableOpacity key={cat.id} onPress={() => setActiveCategory(cat.id)} style={[styles.catItem, activeCategory === cat.id && styles.catActive]}>
//             <MaterialIcons name={cat.icon} size={28} color={activeCategory === cat.id ? "#e9c349" : "#ffe08880"} />
//             <Text style={[styles.catLabel, activeCategory === cat.id && styles.catLabelActive]}>{cat.label}</Text>
//           </TouchableOpacity>
//         ))}
//       </ScrollView>

//       {/* Results Header */}
//       <View style={styles.resultsHeader}>
//         <Text style={styles.resultsTitle}>Recommended Dates</Text>
//         <Text style={styles.resultsCount}>{data?.recommendedDates?.length || 0} RESULTS</Text>
//       </View>

//       {loading ? (
//         <View style={styles.loaderContainer}>
//           <ActivityIndicator size="large" color="#e9c349" />
//           <Text style={styles.loaderText}>Solving lunar orbits...</Text>
//         </View>
//       ) : error || !data ? (
//         <View style={styles.errorBox}><Text style={styles.errorText}>{error || "No data available"}</Text></View>
//       ) : (
//         data.recommendedDates.map((item, idx) => {
//           const isExpanded = expandedDate === item.date;
//           const badgeStyle = getBadgeStyle(item.badge);
//           return (
//             <View key={idx} style={styles.resultCard}>
//               <View style={styles.resultHeader}>
//                 <View>
//                   <Text style={styles.resultDegree}>{item.auspiciousDegree}</Text>
//                   <Text style={styles.resultDate}>{item.date}</Text>
//                   <Text style={styles.resultMeta}>{item.weekday} • {item.nakshatra}</Text>
//                 </View>
//                 <View style={[styles.badge, { backgroundColor: badgeStyle.backgroundColor, borderColor: badgeStyle.borderColor }]}>
//                   <Text style={[styles.badgeText, { color: badgeStyle.color }]}>{item.badge}</Text>
//                 </View>
//               </View>

//               <TouchableOpacity onPress={() => setExpandedDate(isExpanded ? null : item.date)} style={styles.timeSlot}>
//                 <MaterialIcons name="schedule" size={20} color="#e9c349" />
//                 <View style={styles.timeSlotText}><Text style={styles.timeSlotLabel}>BEST TIME SLOT</Text><Text style={styles.timeSlotValue}>{item.timeSlot}</Text></View>
//                 <Text style={styles.detailBtn}>{isExpanded ? "Close" : "Details"}</Text>
//               </TouchableOpacity>

//               {isExpanded && (
//                 <MotiView from={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} style={styles.expandedDetails}>
//                   <Text style={styles.detailsTitle}>Vedic Rationale:</Text>
//                   <Text style={styles.detailsText}>{item.details}</Text>
//                   <View style={styles.tagsRow}>
//                     <Text style={styles.tag}>{item.yoga}</Text>
//                     <Text style={styles.tagAlt}>{item.subMuhurat}</Text>
//                   </View>
//                 </MotiView>
//               )}
//             </View>
//           );
//         })
//       )}

//       {/* About Section */}
//       {!loading && data?.about && (
//         <LinearGradient colors={['rgba(0,0,122,0.4)', 'rgba(0,0,85,0.2)']} style={styles.aboutCard}>
//           <View style={styles.aboutHeader}>
//             <MaterialIcons name="info" size={24} color="#e9c349" />
//             <Text style={styles.aboutTitle}>About {activeCategory} Muhurats</Text>
//           </View>
//           <Text style={styles.aboutText}>{data.about}</Text>
//         </LinearGradient>
//       )}
//     </ScrollView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#000055', paddingHorizontal: 16, paddingTop: 12 },
//   title: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: '#ffe088' },
//   subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, color: '#ffe08880', marginTop: 4, marginBottom: 20 },
//   inputGroup: { backgroundColor: 'rgba(30,35,145,0.3)', borderRadius: 16, padding: 12, marginBottom: 20, gap: 12 },
//   inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(30,35,145,0.5)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
//   inputField: { flex: 1, marginLeft: 12 },
//   inputLabel: { fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880', letterSpacing: 1 },
//   input: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: 'white', padding: 0 },
//   recalcBtn: { backgroundColor: '#1e2391', borderRadius: 40, paddingVertical: 12, alignItems: 'center', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', marginTop: 4 },
//   recalcText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#e9c349', textTransform: 'uppercase' },
//   catScroll: { marginBottom: 20 },
//   catItem: { alignItems: 'center', backgroundColor: 'rgba(0,0,85,0.4)', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 20, marginRight: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
//   catActive: { backgroundColor: 'rgba(30,35,145,0.7)', borderColor: '#e9c349', borderWidth: 1 },
//   catLabel: { fontFamily: 'Inter_700Bold', fontSize: 8, color: '#ffe08880', marginTop: 6 },
//   catLabelActive: { color: '#e9c349' },
//   resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
//   resultsTitle: { fontFamily: 'Inter_700Bold', fontSize: 14, color: '#ffe088', textTransform: 'uppercase' },
//   resultsCount: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#ffe08880' },
//   loaderContainer: { alignItems: 'center', paddingVertical: 40 },
//   loaderText: { marginTop: 12, fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349' },
//   errorBox: { backgroundColor: '#ffb4ab20', borderRadius: 16, padding: 20, alignItems: 'center' },
//   errorText: { color: '#ffb4ab', fontFamily: 'Inter_400Regular', fontSize: 12 },
//   resultCard: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, padding: 16, marginBottom: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
//   resultHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
//   resultDegree: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349' },
//   resultDate: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 20, color: 'white', marginTop: 2 },
//   resultMeta: { fontFamily: 'Inter_400Regular', fontSize: 11, color: '#ffe08880', marginTop: 2 },
//   badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1, alignSelf: 'flex-start' },
//   badgeText: { fontFamily: 'Inter_700Bold', fontSize: 9, textTransform: 'uppercase' },
//   timeSlot: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 12, marginTop: 8 },
//   timeSlotText: { flex: 1, marginLeft: 12 },
//   timeSlotLabel: { fontFamily: 'Inter_700Bold', fontSize: 8, color: '#ffe08880', letterSpacing: 1 },
//   timeSlotValue: { fontFamily: 'Inter_700Bold', fontSize: 13, color: 'white', marginTop: 2 },
//   detailBtn: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#000055', backgroundColor: '#e9c349', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, overflow: 'hidden' },
//   expandedDetails: { marginTop: 12, paddingTop: 12, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.1)' },
//   detailsTitle: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#ffe088', marginBottom: 4 },
//   detailsText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe08880', lineHeight: 18 },
//   tagsRow: { flexDirection: 'row', marginTop: 12, gap: 8 },
//   tag: { backgroundColor: '#10b98120', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, fontFamily: 'Inter_700Bold', fontSize: 9, color: '#10b981', overflow: 'hidden' },
//   tagAlt: { backgroundColor: '#ffffff10', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, fontFamily: 'Inter_700Bold', fontSize: 9, color: '#ffe08880' },
//   aboutCard: { borderRadius: 24, padding: 20, marginVertical: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
//   aboutHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
//   aboutTitle: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 18, color: '#ffe088' },
//   aboutText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: '#ffe08880', lineHeight: 20 }
// });