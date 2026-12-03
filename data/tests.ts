import { TASKS_BY_TEST_ID } from './tasks';

export type TestSummary = {
  id: string;
  name: string;
  description: string;
  type: string;
  numberOfTasks: number;
};

export const TESTS: TestSummary[] = [
  {
    id: '1',
    name: 'React Native Basics',
    description: 'Core components, Flexbox layout, and styling.',
    type: 'React Native',
    numberOfTasks: TASKS_BY_TEST_ID['1']?.length ?? 0,
  },
  {
    id: '2',
    name: 'TypeScript Fundamentals',
    description: 'Static types, interfaces, union types, and generics.',
    type: 'TypeScript',
    numberOfTasks: TASKS_BY_TEST_ID['2']?.length ?? 0,
  },
  {
    id: '3',
    name: 'React Navigation',
    description: 'Stack navigator, route params, and typed hooks.',
    type: 'Navigation',
    numberOfTasks: TASKS_BY_TEST_ID['3']?.length ?? 0,
  },
];
