import React, { useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { MotiView } from 'moti';

const { width, height } = Dimensions.get('window');

export default function Splash({ navigation }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <TouchableOpacity style={styles.container} activeOpacity={1} onPress={() => navigation.replace('Onboarding')}>
      <MotiView
        from={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'timing', duration: 1200 }}
        style={styles.content}
      >
        <Image
          source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA6SAw_6q_pYT38PvBUVneZNCaiHXD6iUn06t7UZO-tu32ygp_sTxC-fWTNvwIykkhoLpV_ooMsW_4_uWvUBiw3oY1TY97pJt14-7HUNEYC4ytER4woL0Ixrd-0xCpAR6JfM8mioUpxrztA-aqAuxx9GxTu9klRJyDsC_1b1jbdyIiKejV4TzH-n22Qut2loQx9fgsrD9Aprij1ro2_zRsPVJ9jeXNeWdmImtbzG0760yRPyk9y4a0RVavqFIsH3fN_6LyBGcGNz7W-' }}
          style={styles.logo}
        />
        <Text style={styles.title}>Daily Panchang</Text>
        <Text style={styles.subtitle}>ENLIGHTENED CLARITY</Text>
      </MotiView>
      <View style={styles.footer}>
        <Text style={styles.footerText}>Ancient Wisdom for Modern Life</Text>
        <Text style={styles.tapText}>Tap screen to begin</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000055',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.5,
    height: width * 0.5,
    borderRadius: 24,
    marginBottom: 20,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 32,
    color: '#ffe088',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 2,
    color: '#e9c349',
    marginTop: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: '#ffe088',
    opacity: 0.6,
  },
  tapText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    color: '#e9c349',
    marginTop: 6,
  },
});