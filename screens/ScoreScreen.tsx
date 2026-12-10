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
import { useTests } from '../api/TestsContext';
import { postResult } from '../api/client';
import { saveQuizResult } from '../storage/resultsStorage';
import { FONTS } from '../constants/fonts';

type Props = NativeStackScreenProps<HomeStackParamList, 'Score'>;

type SaveStatus = 'idle' | 'saving' | 'saved' | 'localOnly';

export default function ScoreScreen({ route, navigation }: Props) {
  const { testId, score, total } = route.params;
  const { tests } = useTests();
  const test = tests.find((t) => t.id === testId);
  const testName = test?.name ?? 'Test';
  const testType = test?.type || testName;

  const [nick, setNick] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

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
    setStatusMessage('');
    setSaveStatus('saving');

    try {
      await saveQuizResult({
        nick: trimmedNick,
        score,
        total,
        type: testType,
      });
    } catch {
      setSaveStatus('idle');
      setError('Nie udało się zapisać wyniku na urządzeniu.');
      return;
    }

    try {
      await postResult({
        nick: trimmedNick,
        score,
        total,
        type: testType,
      });
      setSaveStatus('saved');
    } catch {
      setSaveStatus('localOnly');
      setStatusMessage(
        'Zapisano na urządzeniu, ale nie udało się wysłać wyniku na serwer.'
      );
    }
  };

  const buttonLabel =
    saveStatus === 'saved'
      ? 'Wynik zapisany i wysłany'
      : saveStatus === 'localOnly'
        ? 'Zapisano na urządzeniu'
        : saveStatus === 'saving'
          ? 'Wysyłanie...'
          : 'Zapisz i wyślij wynik';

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
        {statusMessage ? (
          <Text style={styles.warningText}>{statusMessage}</Text>
        ) : null}

        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            saveStatus === 'saved' && styles.savedButton,
            saveStatus === 'localOnly' && styles.localOnlyButton,
            saveStatus === 'saving' && styles.disabledButton,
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
  warningText: {
    color: '#b45309',
    fontSize: 14,
    fontFamily: FONTS.body,
  },
  primaryButton: {
    backgroundColor: '#111827',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  savedButton: {
    backgroundColor: '#059669',
  },
  localOnlyButton: {
    backgroundColor: '#d97706',
  },
  disabledButton: {
    opacity: 0.7,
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
