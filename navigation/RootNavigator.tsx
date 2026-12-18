import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  createDrawerNavigator,
  DrawerToggleButton,
} from '@react-navigation/drawer';
import type { HomeStackParamList, RootDrawerParamList } from './types';
import DrawerContent from './DrawerContent';
import HomeScreen from '../screens/HomeScreen';
import QuizScreen from '../screens/QuizScreen';
import ScoreScreen from '../screens/ScoreScreen';
import ResultsScreen from '../screens/ResultsScreen';
import { useTests } from '../screens/TestsContext';
import { FONTS } from '../constants/fonts';

const Stack = createNativeStackNavigator<HomeStackParamList>();
const Drawer = createDrawerNavigator<RootDrawerParamList>();

function HomeStack() {
  const { tests } = useTests();

  return (
    <Stack.Navigator
      screenOptions={{
        headerTitleStyle: { fontFamily: FONTS.heading },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Quiz',
          headerLeft: () => <DrawerToggleButton />,
        }}
      />
      <Stack.Screen
        name="Quiz"
        component={QuizScreen}
        options={({ route }) => ({
          title:
            tests.find((t) => t.id === route.params.testId)?.name ?? 'Test',
        })}
      />
      <Stack.Screen
        name="Score"
        component={ScoreScreen}
        options={{ title: 'Wynik' }}
      />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerTitleStyle: { fontFamily: FONTS.heading },
        drawerLabelStyle: { fontFamily: FONTS.body },
      }}
    >
      <Drawer.Screen
        name="Main"
        component={HomeStack}
        options={{
          title: 'Home',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Results"
        component={ResultsScreen}
        options={{ title: 'Results' }}
      />
    </Drawer.Navigator>
  );
}
