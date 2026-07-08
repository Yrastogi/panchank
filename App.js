import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialIcons } from '@expo/vector-icons';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { PlayfairDisplay_400Regular, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import * as SplashScreen from 'expo-splash-screen';

import { PanchangProvider } from './context/PanchangContext';
import { AppProvider } from './context/AppContext';
import { LocationProvider } from './context/LocationContext';
import Splash from './screens/Splash';
import Onboarding from './screens/Onboarding';
import HomeScreen from './screens/HomeScreen';
import CalendarScreen from './screens/CalendarScreen';
import DayDetailScreen from './screens/DayDetailScreen';
import Muhurat from './screens/Muhurat';
import Horoscope from './screens/Horoscope';
import Profile from './screens/Profile';
import PanchangDetail from './screens/PanchangDetail';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Calendar') iconName = 'event-note';
          else if (route.name === 'Panchang') iconName = 'wb-sunny';
          else if (route.name === 'Muhurat') iconName = 'schedule';
          else if (route.name === 'Profile') iconName = 'person';
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#8B0000',
        tabBarInactiveTintColor: 'rgba(44,24,16,0.4)',
        tabBarStyle: { 
          backgroundColor: '#FFF8E7', 
          borderTopWidth: 1.5, 
          borderTopColor: '#D4A85350',
          height: 70, 
          paddingBottom: 10,
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0
        },
        headerStyle: { 
          backgroundColor: '#8B0000', 
          elevation: 0, 
          shadowOpacity: 0, 
          borderBottomWidth: 0 
        },
        headerTitleStyle: { 
          fontFamily: 'PlayfairDisplay_700Bold', 
          color: '#FFF8E7', 
          fontSize: 20 
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Panchang" component={DayDetailScreen} />
      {/* <Tab.Screen name="Muhurat" component={Muhurat} /> */}
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

function RootStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={Splash} />
      <Stack.Screen name="Onboarding" component={Onboarding} />
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="PanchangDetail" component={PanchangDetail} />
    </Stack.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold,
    PlayfairDisplay_400Regular, PlayfairDisplay_700Bold
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <AppProvider>
      <LocationProvider>
        <PanchangProvider>
          <NavigationContainer>
            <RootStack />
          </NavigationContainer>
        </PanchangProvider>
      </LocationProvider>
    </AppProvider>
  );
}