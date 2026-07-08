import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Switch, StyleSheet, ActivityIndicator } from 'react-native';
import { MotiView, AnimatePresence } from 'moti';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppContext } from '../context/AppContext';

export default function Profile() {
  const { location, setLocation, userName, setUserName, userSign, setUserSign } = useAppContext();
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(userName);
  const [tempLoc, setTempLoc] = useState(location);
  const [tempSign, setTempSign] = useState(userSign);
  const [language, setLanguage] = useState("Sanskrit, Hindi, English");
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [membershipUnlocked, setMembershipUnlocked] = useState(false);
  const [consultQuestion, setConsultQuestion] = useState("");
  const [consultAnswer, setConsultAnswer] = useState(null);
  const [consulting, setConsulting] = useState(false);

  const handleSave = () => {
    setUserName(tempName);
    setLocation(tempLoc);
    setUserSign(tempSign);
    setEditing(false);
  };

  const handleConsult = async () => {
    if (!consultQuestion.trim()) return;
    setConsulting(true);
    setConsultAnswer(null);
    try {
      const response = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sign: userSign, question: consultQuestion }),
      });
      const json = await response.json();
      setConsultAnswer(json.answer);
    } catch (err) {
      setConsultAnswer("Focus on your breath (Pranayama) inside the heart center. Trust the flow (Samsara). Acharya Shastri's prayers cover your household.");
    } finally {
      setConsulting(false);
    }
  };

  const toggleLanguage = () => {
    const list = ["Sanskrit, Hindi, English", "Sanskrit, English", "English Only", "Hindi, English"];
    const currIdx = list.indexOf(language);
    setLanguage(list[(currIdx + 1) % list.length]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Avatar and Name */}
      <View style={styles.avatarSection}>
        <LinearGradient colors={['#e9c349', '#ff9933']} style={styles.avatarBorder}>
          <View style={styles.avatarInner}>
            <MaterialIcons name="person" size={48} color="#ffe088" />
          </View>
        </LinearGradient>
        <TouchableOpacity onPress={() => setEditing(true)} style={styles.editIcon}><MaterialIcons name="edit" size={18} color="#000055" /></TouchableOpacity>
        <Text style={styles.userName}>{userName}</Text>
        <Text style={styles.userSign}>{userSign} • Bharani Nakshatra</Text>
      </View>

      {/* Edit Form Modal-like */}
      <AnimatePresence>
        {editing && (
          <MotiView from={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={styles.editForm}>
            <Text style={styles.editTitle}>Configure Seeker Profile</Text>
            <TextInput placeholder="Full Name" value={tempName} onChangeText={setTempName} style={styles.editInput} placeholderTextColor="#ffe08880" />
            <TextInput placeholder="Astrological Location" value={tempLoc} onChangeText={setTempLoc} style={styles.editInput} placeholderTextColor="#ffe08880" />
            <TextInput placeholder="Zodiac Sign" value={tempSign} onChangeText={setTempSign} style={styles.editInput} placeholderTextColor="#ffe08880" />
            <TouchableOpacity onPress={handleSave} style={styles.saveBtn}><Text style={styles.saveText}>Apply Cosmic Changes</Text></TouchableOpacity>
          </MotiView>
        )}
      </AnimatePresence>

      {/* Premium Card */}
      <LinearGradient colors={['rgba(30,35,145,0.45)', 'rgba(15,19,135,0.2)']} style={styles.premiumCard}>
        <MaterialIcons name="workspace-premium" size={32} color="#e9c349" />
        <Text style={styles.premiumTitle}>{membershipUnlocked ? "Premium Membership Status" : "Premium Membership"}</Text>
        <Text style={styles.premiumDesc}>{membershipUnlocked ? "Your profile is synchronized with Varanasi Jyotish servers." : "Access personalized Muhurats, detailed Kundli analyses, and ad-free spiritual guidance."}</Text>
        {!membershipUnlocked ? (
          <TouchableOpacity onPress={() => setMembershipUnlocked(true)} style={styles.premiumBtn}><Text style={styles.premiumBtnText}>Explore Premium Features</Text></TouchableOpacity>
        ) : (
          <View style={styles.verifiedBadge}><Text style={styles.verifiedText}>Verified Practitioner Badge Awarded</Text></View>
        )}
      </LinearGradient>

      {/* Settings List */}
      <View style={styles.settingsCard}>
        <TouchableOpacity onPress={toggleLanguage} style={styles.settingItem}>
          <MaterialIcons name="translate" size={22} color="#e9c349" /><View style={styles.settingText}><Text style={styles.settingTitle}>Language</Text><Text style={styles.settingSub}>{language}</Text></View>
          <MaterialIcons name="chevron-right" size={20} color="#ffe08880" />
        </TouchableOpacity>
        <View style={styles.settingItem}>
          <MaterialIcons name="dark-mode" size={22} color="#e9c349" /><View style={styles.settingText}><Text style={styles.settingTitle}>Dark Mode</Text><Text style={styles.settingSub}>System optimized light contrast toggle</Text></View>
          <Switch value={darkMode} onValueChange={setDarkMode} trackColor={{ false: "#1e2391", true: "#e9c349" }} thumbColor={darkMode ? "#ffe088" : "#ffffff"} />
        </View>
        <View style={styles.settingItem}>
          <MaterialIcons name="location-on" size={22} color="#e9c349" /><View style={styles.settingText}><Text style={styles.settingTitle}>Location Settings</Text><Text style={styles.settingSub}>{location}, Uttar Pradesh</Text></View>
          <MaterialIcons name="chevron-right" size={20} color="#ffe08880" />
        </View>
        <View style={styles.settingItem}>
          <MaterialIcons name="notifications" size={22} color="#e9c349" /><View style={styles.settingText}><Text style={styles.settingTitle}>Notifications</Text><Text style={styles.settingSub}>Auspicious times & Daily Horoscopes alerts</Text></View>
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ false: "#1e2391", true: "#e9c349" }} thumbColor={notifications ? "#ffe088" : "#ffffff"} />
        </View>
      </View>

      {/* AI Consulting Desk */}
      <View style={styles.consultCard}>
        <MaterialIcons name="chat-bubble" size={24} color="#ff9933" /><Text style={styles.consultTitle}>Sadhana Consulting Desk</Text>
        <Text style={styles.consultDesc}>Ask Acharya Shastri a custom question about today's planetary transit, spiritual devotion practice, or daily rituals.</Text>
        <TextInput placeholder="Type your question..." value={consultQuestion} onChangeText={setConsultQuestion} multiline numberOfLines={3} style={styles.consultInput} placeholderTextColor="#ffe08880" />
        <TouchableOpacity onPress={handleConsult} disabled={consulting} style={styles.consultBtn}>
          {consulting ? <ActivityIndicator color="#000055" /> : <><MaterialIcons name="send" size={16} color="#000055" /><Text style={styles.consultBtnText}>Send Query to Acharya</Text></>}
        </TouchableOpacity>
        {consultAnswer && (
          <MotiView from={{ opacity: 0, translateY: 5 }} animate={{ opacity: 1, translateY: 0 }} style={styles.answerBox}>
            <Text style={styles.answerTitle}>Acharya Shastri's Counsel:</Text>
            <Text style={styles.answerText}>{consultAnswer}</Text>
          </MotiView>
        )}
      </View>

      <TouchableOpacity style={styles.signOutBtn}><MaterialIcons name="logout" size={18} color="#ffe088" /><Text style={styles.signOutText}>Sign Out</Text></TouchableOpacity>
      <Text style={styles.version}>Vedic Panchang v4.2.0 • Made with mindfulness</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000055', paddingHorizontal: 16, paddingTop: 20 },
  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarBorder: { width: 100, height: 100, borderRadius: 50, padding: 3 },
  avatarInner: { width: '100%', height: '100%', borderRadius: 50, backgroundColor: '#000055', alignItems: 'center', justifyContent: 'center' },
  editIcon: { position: 'absolute', bottom: 0, right: '35%', backgroundColor: '#e9c349', borderRadius: 20, padding: 6 },
  userName: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 24, color: 'white', marginTop: 12 },
  userSign: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#ffe08880', marginTop: 4 },
  editForm: { backgroundColor: '#1e239155', borderRadius: 20, padding: 16, marginBottom: 20, gap: 12 },
  editTitle: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349', textTransform: 'uppercase' },
  editInput: { backgroundColor: '#00005550', borderRadius: 12, padding: 12, color: 'white', fontFamily: 'Inter_400Regular', fontSize: 13, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  saveBtn: { backgroundColor: '#e9c349', borderRadius: 40, paddingVertical: 12, alignItems: 'center' },
  saveText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#000055', textTransform: 'uppercase' },
  premiumCard: { borderRadius: 24, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#e9c34950', marginBottom: 20 },
  premiumTitle: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#e9c349', marginTop: 8, letterSpacing: 1 },
  premiumDesc: { fontFamily: 'Inter_400Regular', fontSize: 11, color: '#ffe08880', textAlign: 'center', marginTop: 8, marginBottom: 12 },
  premiumBtn: { backgroundColor: '#e9c349', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 40 },
  premiumBtnText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#000055' },
  verifiedBadge: { backgroundColor: '#14b8a620', paddingVertical: 6, paddingHorizontal: 16, borderRadius: 40 },
  verifiedText: { fontFamily: 'Inter_700Bold', fontSize: 10, color: '#14b8a6' },
  settingsCard: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, marginBottom: 20, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  settingItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.05)' },
  settingText: { flex: 1, marginLeft: 12 },
  settingTitle: { fontFamily: 'Inter_700Bold', fontSize: 13, color: 'white' },
  settingSub: { fontFamily: 'Inter_400Regular', fontSize: 10, color: '#ffe08880', marginTop: 2 },
  consultCard: { backgroundColor: 'rgba(30,35,145,0.4)', borderRadius: 20, padding: 16, marginBottom: 20, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)' },
  consultTitle: { fontFamily: 'Inter_700Bold', fontSize: 14, color: '#ffe088', marginTop: 8, marginLeft: 32 },
  consultDesc: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe08880', marginTop: 8, marginBottom: 12 },
  consultInput: { backgroundColor: '#00005580', borderRadius: 16, padding: 12, color: 'white', fontFamily: 'Inter_400Regular', fontSize: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', textAlignVertical: 'top', minHeight: 80 },
  consultBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#e9c349', borderRadius: 40, paddingVertical: 12, marginTop: 12, gap: 8 },
  consultBtnText: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#000055' },
  answerBox: { marginTop: 16, backgroundColor: '#00007a40', borderRadius: 16, padding: 12, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)', borderStyle: 'dashed' },
  answerTitle: { fontFamily: 'Inter_700Bold', fontSize: 11, color: '#e9c349', marginBottom: 6 },
  answerText: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#ffe088cc', lineHeight: 18 },
  signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffe08810', borderWidth: 1, borderColor: '#ffe08830', borderRadius: 40, paddingVertical: 14, marginBottom: 20, gap: 8 },
  signOutText: { fontFamily: 'Inter_700Bold', fontSize: 13, color: '#ffe088' },
  version: { textAlign: 'center', fontFamily: 'Inter_400Regular', fontSize: 10, color: '#ffe08840', marginBottom: 30 }
});