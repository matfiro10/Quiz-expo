import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TESTS } from '../data/tests';
import type { HomeStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

export default function QuizScreen({ route }: Props) {
  const { testId } = route.params;
  const test = TESTS.find((item) => item.id === testId);

  if (!test) {
    return (
      <View style={styles.container}>
        <Text>Test not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text>Test ID: {testId}</Text>
      <Text>Test name: {test.name}</Text>
      <Text>Test description: {test.description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
