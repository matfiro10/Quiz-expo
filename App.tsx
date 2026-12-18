import 'react-native-gesture-handler';

import { useState, useEffect, Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SQLiteProvider } from 'expo-sqlite';
import {
  useFonts,
  Merriweather_700Bold,
} from '@expo-google-fonts/merriweather';
import { OpenSans_400Regular } from '@expo-google-fonts/open-sans';
import RootNavigator from './navigation/RootNavigator';
import { TestsProvider } from './screens/TestsContext';
import WelcomeScreen from './screens/WelcomeScreen';
import { hasAcceptedTerms, acceptTerms } from './storage/terms';
import { QuizDatabase } from './data/local/database';

function FullScreenLoader() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color="#111827" />
    </View>
  );
}

export default function App() {
  const [fontsReady] = useFonts({
    Merriweather_700Bold,
    OpenSans_400Regular,
  });
  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    hasAcceptedTerms()
      .then((value) => setAccepted(value === true))
      .catch(() => setAccepted(false));
  }, []);

  const handleAccept = async () => {
    try {
      await acceptTerms();
    } catch {}
    setAccepted(true);
  };

  const isLoading = !fontsReady || accepted === null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {isLoading ? (
          <FullScreenLoader />
        ) : !accepted ? (
          <WelcomeScreen onAccept={handleAccept} />
        ) : (
          <Suspense fallback={<FullScreenLoader />}>
            <SQLiteProvider
              databaseName="quiz.db"
              onInit={QuizDatabase.initSchema}
              useSuspense
            >
              <NavigationContainer>
                <TestsProvider>
                  <RootNavigator />
                  <StatusBar style="auto" />
                </TestsProvider>
              </NavigationContainer>
            </SQLiteProvider>
          </Suspense>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
