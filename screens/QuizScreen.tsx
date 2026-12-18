import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  Pressable,
  StyleSheet,
  AppState,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/types';
import type { Answer, Task } from '../data/tasks';
import { useTestDataService } from '../service/TestDataService';
import { useRemote } from '../api/useRemote';
import { FONTS } from '../constants/fonts';
import { shuffle } from '../utils/shuffle';

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;

type QuizState = {
  currentIndex: number;
  score: number;
  timeLeft: number;
  isFinished: boolean;
};

function advanceQuizState(
  prev: QuizState,
  isCorrect: boolean,
  tasks: Task[]
): QuizState {
  const nextScore = isCorrect ? prev.score + 1 : prev.score;
  const nextIndex = prev.currentIndex + 1;

  if (nextIndex < tasks.length) {
    return {
      ...prev,
      score: nextScore,
      currentIndex: nextIndex,
      timeLeft: tasks[nextIndex].duration,
    };
  }

  return {
    ...prev,
    score: nextScore,
    isFinished: true,
  };
}

export default function QuizScreen({ route, navigation }: Props) {
  const { testId } = route.params;
  const service = useTestDataService();

  const { data, loading, error, reload } = useRemote(
    () => service.getTasksForTest(testId),
    [testId]
  );

  const tasks = useMemo(
    () => shuffle((data?.data ?? []).filter((task) => task.answers.length > 0))
            .map((task) => ({ ...task, answers: shuffle(task.answers) })),
    [data?.data]
  );

  const [quiz, setQuiz] = useState<QuizState>({
    currentIndex: 0,
    score: 0,
    timeLeft: 0,
    isFinished: false,
  });
  const [isAppActive, setIsAppActive] = useState(
    () => AppState.currentState === 'active'
  );

  useEffect(() => {
  if (tasks.length === 0) return;

  setQuiz({
    currentIndex: 0,
    score: 0,
    timeLeft: tasks[0].duration,
    isFinished: false,
  });
}, [tasks]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (quiz.isFinished && tasks.length > 0) {
      navigation.replace('Score', {
        testId,
        score: quiz.score,
        total: tasks.length,
      });
    }
  }, [quiz.isFinished, quiz.score, testId, tasks.length, navigation]);

  const submitAnswer = useCallback(
    (questionIndex: number, isCorrect: boolean) => {
      setQuiz((prev) => {
        if (prev.isFinished || prev.currentIndex !== questionIndex) {
          return prev;
        }
        return advanceQuizState(prev, isCorrect, tasks);
      });
    },
    [tasks]
  );

  const isTimerRunning =
    !loading && !error && tasks.length > 0 && !quiz.isFinished && isAppActive;

  useEffect(() => {
    if (!isTimerRunning) return;

    const timerId = setInterval(() => {
      setQuiz((prev) => {
        if (prev.isFinished) return prev;
        if (prev.timeLeft > 1) {
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        }
        return advanceQuizState(prev, false, tasks);
      });
    }, 1000);

    return () => clearInterval(timerId);
  }, [isTimerRunning, quiz.currentIndex, tasks]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#111827" />
        <Text style={styles.emptySubtitle}>Ładowanie pytań...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>{error}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => void reload()}
        >
          <Text style={styles.backButtonText}>Spróbuj ponownie</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.secondaryButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.secondaryButtonText}>Wróć do listy testów</Text>
        </Pressable>
      </View>
    );
  }

  if (tasks.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Ten test nie zawiera jeszcze pytań</Text>
        <Text style={styles.emptySubtitle}>
          Spróbuj ponownie później lub wybierz inny zestaw.
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Wróć do listy testów</Text>
        </Pressable>
      </View>
    );
  }

  const currentTask = tasks[quiz.currentIndex] ?? tasks[0];

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.progressText}>
          Pytanie {quiz.currentIndex + 1} / {tasks.length}
        </Text>
        <Text style={[styles.timerText, quiz.timeLeft <= 5 && styles.timerWarning]}>
          {quiz.timeLeft}s
        </Text>
      </View>

      <View style={styles.questionCard}>
        <Text style={styles.questionText}>{currentTask.question}</Text>
      </View>

      <View style={styles.answersContainer}>
        {currentTask.answers.map((answer: Answer, index: number) => (
          <Pressable
            key={`${quiz.currentIndex}-${index}`}
            disabled={quiz.isFinished}
            style={({ pressed }) => [
              styles.answerButton,
              pressed && styles.answerButtonPressed,
            ]}
            onPress={() => submitAnswer(quiz.currentIndex, answer.isCorrect)}
          >
            <Text style={styles.answerText}>{answer.content}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f9fafb',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#f9fafb',
    gap: 12,
  },
  errorTitle: {
    fontSize: 16,
    fontFamily: FONTS.body,
    color: '#dc2626',
    textAlign: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: FONTS.heading,
    color: '#111827',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: FONTS.body,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 12,
  },
  backButton: {
    backgroundColor: '#111827',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontFamily: FONTS.body,
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 15,
    fontFamily: FONTS.body,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  progressText: {
    fontSize: 14,
    fontFamily: FONTS.body,
    color: '#374151',
  },
  timerText: {
    fontSize: 14,
    fontFamily: FONTS.heading,
    color: '#059669',
  },
  timerWarning: {
    color: '#dc2626',
  },
  questionCard: {
    backgroundColor: '#ffffff',
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  questionText: {
    fontSize: 20,
    fontFamily: FONTS.heading,
    color: '#111827',
    lineHeight: 28,
  },
  answersContainer: {
    gap: 12,
  },
  answerButton: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  answerButtonPressed: {
    backgroundColor: '#f3f4f6',
    borderColor: '#111827',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  answerText: {
    fontSize: 16,
    fontFamily: FONTS.body,
    color: '#1f2937',
  },
});
