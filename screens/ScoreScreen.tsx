import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/types';
import { TESTS } from '../data/tests';
import { saveQuizResult } from '../storage/resultsStorage';
import { FONTS } from '../constants/fonts';

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

type SaveStatus = 'idle' | 'saving' | 'saved';

export default function ScoreScreen({ route, navigation }: Props) {
  const { testId, score, total } = route.params;
  const test = TESTS.find((t) => t.id === testId);
  const testName = test?.name ?? 'Test';
  const testType = test?.type ?? 'Inny';

  const [nick, setNick] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [error, setError] = useState('');

  const isLocked = saveStatus !== 'idle';

  useEffect(() => {
    if (saveStatus !== 'saved') return;

    const timerId = setTimeout(() => {
      navigation.popToTop();
    }, 1000);

    return () => clearTimeout(timerId);
  }, [saveStatus, navigation]);

  const handleSave = async () => {
    if (isLocked) return;

    const trimmedNick = nick.trim();
    if (!trimmedNick) {
      setError('Wpisz pseudonim przed zapisaniem wyniku.');
      return;
    }

    setError('');
    setSaveStatus('saving');

    try {
      await saveQuizResult({
        nick: trimmedNick,
        score,
        total,
        type: testType,
      });
      setSaveStatus('saved');
    } catch {
      setSaveStatus('idle');
      setError('Nie udało się zapisać wyniku.');
    }
  };

  const buttonLabel =
    saveStatus === 'saved'
      ? 'Wynik zapisany'
      : saveStatus === 'saving'
        ? 'Zapisywanie...'
        : 'Zapisz wynik';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.summaryBox}>
        <Text style={styles.scoreText}>
          {score}/{total}
        </Text>
        <Text style={styles.testNameText}>{testName}</Text>
      </View>

      <View style={styles.formBox}>
        <TextInput
          style={styles.input}
          placeholder="Wpisz pseudonim"
          placeholderTextColor="#9ca3af"
          value={nick}
          onChangeText={(text) => {
            setNick(text);
            if (error) setError('');
          }}
          editable={!isLocked}
          autoCorrect={false}
        />

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            saveStatus === 'saved' && styles.savedButton,
            pressed && !isLocked && styles.buttonPressed,
          ]}
          onPress={handleSave}
          disabled={isLocked}
        >
          <Text style={styles.primaryButtonText}>{buttonLabel}</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => navigation.popToTop()}
        >
          <Text style={styles.secondaryButtonText}>Wróć do listy testów</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f9fafb',
    gap: 32,
  },
  summaryBox: {
    alignItems: 'center',
    gap: 8,
  },
  scoreText: {
    fontSize: 56,
    fontFamily: FONTS.heading,
    color: '#111827',
  },
  testNameText: {
    fontSize: 20,
    fontFamily: FONTS.heading,
    color: '#4b5563',
  },
  formBox: {
    gap: 12,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: FONTS.body,
    color: '#111827',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    fontFamily: FONTS.body,
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  savedButton: {
    backgroundColor: '#059669',
  },
  secondaryButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: FONTS.body,
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 16,
    fontFamily: FONTS.body,
  },
});
