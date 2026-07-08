import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { LinearGradient } from 'expo-linear-gradient';

export default function Onboarding({ navigation }) {
  return (
    <LinearGradient colors={['#000055', '#1e2391', '#af8d11']} style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.replace('Main')}>
          <Text style={styles.skip}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.main}>
        <MotiView
          from={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1500 }}
          style={styles.imageWrapper}
        >
          <Image
            source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCO22M0DLI2VhlPn4cV_addQ3YckZ29P9_YhR7C1ciT53mF_tFE-FJSPlQclRhBNsUSI5McdbMp8LpGLTRbpEd20RI0yHTdUyKpVrofcnlg6_oy0-2A82PSybFTUATdAmrOoC3ViSuwKB-ufV0-1MYI0WbFpj4SQzXMBAOAz1LWrnBLTP5HDUS7MShSMpTQLY8ltFfmJdnm3KiegaA0VWWBxcF3lXkd63e8BxTWiXoBQNB7nFgzRZif2hm88vt0kIGhs7URK0m_YJuF' }}
            style={styles.sunImage}
          />
        </MotiView>
        <Text style={styles.heading}>Daily Panchang Information</Text>
        <Text style={styles.description}>
          Access accurate Tithi, Nakshatra, and spiritual timings every day.
        </Text>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity onPress={() => navigation.replace('Main')} style={styles.button}>
          <LinearGradient colors={['#ff9933', '#e9c349']} style={styles.gradientButton}>
            <Text style={styles.buttonText}>Continue</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingHorizontal: 24, alignItems: 'flex-end' },
  skip: { fontFamily: 'Inter_700Bold', fontSize: 12, color: '#ffe088', opacity: 0.75 },
  main: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  imageWrapper: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(30,35,145,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  sunImage: { width: 150, height: 150, borderRadius: 75 },
  heading: { fontFamily: 'PlayfairDisplay_700Bold', fontSize: 28, color: 'white', textAlign: 'center' },
  description: { fontFamily: 'Inter_400Regular', fontSize: 14, color: '#ffe088', textAlign: 'center', marginTop: 12, opacity: 0.9 },
  footer: { paddingHorizontal: 24, paddingBottom: 50 },
  button: { width: '100%', borderRadius: 40, overflow: 'hidden' },
  gradientButton: { paddingVertical: 16, alignItems: 'center' },
  buttonText: { fontFamily: 'Inter_700Bold', fontSize: 14, color: '#000055', textTransform: 'uppercase' },
});