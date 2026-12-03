import 'react-native-gesture-handler';

import { useState, useEffect, useCallback } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import RootNavigator from './navigation/RootNavigator';
import WelcomeScreen from './screens/WelcomeScreen';
import { hasAcceptedTerms, acceptTerms } from './storage/terms';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    hasAcceptedTerms()
      .then((value) => setAccepted(value === true))
      .catch(() => setAccepted(false));
  }, []);

  const handleAccept = async () => {
    try {
      await acceptTerms();
    } catch {

    }
    setAccepted(true);
  };

  const onLayoutRootView = useCallback(() => {
    if (accepted !== null) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [accepted]);

  if (accepted === null) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        {!accepted ? (
          <WelcomeScreen onAccept={handleAccept} />
        ) : (
          <NavigationContainer>
            <RootNavigator />
            <StatusBar style="light" />
          </NavigationContainer>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
