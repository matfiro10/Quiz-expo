import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  AppState,
  ActivityIndicator,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { HomeStackParamList } from '../navigation/types';
import { TASKS_BY_TEST_ID, type Answer } from '../data/tasks';

type Props = NativeStackScreenProps<HomeStackParamList, 'Quiz'>;
type Task = (typeof TASKS_BY_TEST_ID)[string][number];

type FetchState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tasks: Task[] };

type QuizState = {
  currentIndex: number;
  score: number;
  timeLeft: number;
  isFinished: boolean;
};

const EMPTY_TASKS: Task[] = [];

async function fetchTasksForTest(
  testId: string,
  _signal: AbortSignal
): Promise<Task[]> {
  return TASKS_BY_TEST_ID[testId] ?? EMPTY_TASKS;
}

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

  const [fetchState, setFetchState] = useState<FetchState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);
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
    const subscription = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTasks() {
      setFetchState({ status: 'loading' });

      try {
        const rawTasks = await fetchTasksForTest(testId, controller.signal);
        if (controller.signal.aborted) return;

        const validTasks = rawTasks.filter((task) => task.answers.length > 0);
        setFetchState({ status: 'ready', tasks: validTasks });
        setQuiz({
          currentIndex: 0,
          score: 0,
          timeLeft: validTasks[0]?.duration ?? 0,
          isFinished: false,
        });
      } catch {
        if (controller.signal.aborted) return;
        setFetchState({
          status: 'error',
          message: 'Nie udało się pobrać pytań z serwera.',
        });
      }
    }

    loadTasks();

    return () => controller.abort();
  }, [testId, retryCount]);

  const tasks = fetchState.status === 'ready' ? fetchState.tasks : EMPTY_TASKS;

  useEffect(() => {
    if (fetchState.status === 'ready' && quiz.isFinished && tasks.length > 0) {
      navigation.replace('Score', {
        testId,
        score: quiz.score,
        total: tasks.length,
      });
    }
  }, [
    fetchState.status,
    quiz.isFinished,
    quiz.score,
    testId,
    tasks.length,
    navigation,
  ]);

  const submitAnswer = useCallback(
    (questionIndex: number, isCorrect: boolean) => {
      if (fetchState.status !== 'ready') return;

      setQuiz((prev) => {
        if (prev.isFinished || prev.currentIndex !== questionIndex) {
          return prev;
        }
        return advanceQuizState(prev, isCorrect, tasks);
      });
    },
    [fetchState.status, tasks]
  );

  const isTimerRunning =
    fetchState.status === 'ready' &&
    tasks.length > 0 &&
    !quiz.isFinished &&
    isAppActive;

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

  if (fetchState.status === 'loading') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.emptySubtitle}>Pobieranie pytań...</Text>
      </View>
    );
  }

  if (fetchState.status === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyTitle}>Błąd połączenia</Text>
        <Text style={styles.emptySubtitle}>{fetchState.message}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.buttonPressed,
          ]}
          onPress={() => setRetryCount((prev) => prev + 1)}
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
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 12,
  },
  backButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  secondaryButtonText: {
    color: '#374151',
    fontSize: 15,
    fontWeight: '600',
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
    fontWeight: '600',
    color: '#374151',
  },
  timerText: {
    fontSize: 14,
    fontWeight: '700',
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
    fontWeight: '700',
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
    backgroundColor: '#eff6ff',
    borderColor: '#2563eb',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  answerText: {
    fontSize: 16,
    color: '#1f2937',
    fontWeight: '500',
  },
});
