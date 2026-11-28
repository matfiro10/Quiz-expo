export type Answer = {
  content: string;
  isCorrect: boolean;
};

export type Task = {
  question: string;
  answers: Answer[];
  /** Seconds allowed for this question. */
  duration: number;
};

export const TASKS_BY_TEST_ID: Record<string, Task[]> = {
  '1': [
    {
      question: 'Który komponent służy do renderowania tekstu w React Native?',
      answers: [
        { content: '<p>', isCorrect: false },
        { content: '<Text>', isCorrect: true },
        { content: '<span>', isCorrect: false },
        { content: '<Label>', isCorrect: false },
      ],
      duration: 15,
    },
    {
      question: 'Jaki jest domyślny kierunek osi głównej (flexDirection) w React Native?',
      answers: [
        { content: 'row', isCorrect: false },
        { content: 'column', isCorrect: true },
        { content: 'row-reverse', isCorrect: false },
        { content: 'grid', isCorrect: false },
      ],
      duration: 15,
    },
    {
      question: 'Który komponent optymalizuje długie, przewijane listy elementów?',
      answers: [
        { content: 'ScrollView', isCorrect: false },
        { content: 'View', isCorrect: false },
        { content: 'FlatList', isCorrect: true },
        { content: 'ListView', isCorrect: false },
      ],
      duration: 20,
    },
    {
      question: 'Jak tworzymy zoptymalizowane arkusze stylów w React Native?',
      answers: [
        { content: 'StyleSheet.create({...})', isCorrect: true },
        { content: 'CSS.create({...})', isCorrect: false },
        { content: 'new Style({...})', isCorrect: false },
        { content: 'Styled.sheet({...})', isCorrect: false },
      ],
      duration: 15,
    },
  ],
  '2': [
    {
      question: 'Czym różni się typ `unknown` od `any` w TypeScript?',
      answers: [
        { content: 'Niczym, są w pełni zamienne', isCorrect: false },
        { content: '`unknown` wymaga zawężenia typu przed użyciem', isCorrect: true },
        { content: '`unknown` działa tylko dla typów prymitywnych', isCorrect: false },
        { content: '`any` sprawdza typy w czasie kompilacji', isCorrect: false },
      ],
      duration: 20,
    },
    {
      question: 'Który zapis poprawnie definiuje typ unii (Union Type)?',
      answers: [
        { content: 'string & number', isCorrect: false },
        { content: 'string | number', isCorrect: true },
        { content: 'string || number', isCorrect: false },
        { content: 'union<string, number>', isCorrect: false },
      ],
      duration: 15,
    },
    {
      question: 'Do czego służy operator `keyof`?',
      answers: [
        { content: 'Zwraca tablicę wartości obiektu w runtime', isCorrect: false },
        { content: 'Tworzy unię literałów z nazw kluczy danego typu', isCorrect: true },
        { content: 'Sprawdza czy klucz istnieje w obiekcie (jak `in`)', isCorrect: false },
        { content: 'Usuwa właściwość z interfejsu', isCorrect: false },
      ],
      duration: 20,
    },
  ],
  '3': [
    {
      question: 'Która metoda nawigacji zastępuje bieżący ekran nowym, usuwając go ze stosu?',
      answers: [
        { content: 'navigation.navigate()', isCorrect: false },
        { content: 'navigation.push()', isCorrect: false },
        { content: 'navigation.replace()', isCorrect: true },
        { content: 'navigation.goBack()', isCorrect: false },
      ],
      duration: 15,
    },
    {
      question: 'Skąd odczytujemy parametry przekazane do ekranu w React Navigation?',
      answers: [
        { content: 'useRoute().params', isCorrect: true },
        { content: 'useNavigation().params', isCorrect: false },
        { content: 'window.location.search', isCorrect: false },
        { content: 'useParams().state', isCorrect: false },
      ],
      duration: 15,
    },
    {
      question: 'Który hook uruchamia efekt wyłącznie wtedy, gdy ekran jest aktywny (na wierzchu)?',
      answers: [
        { content: 'useEffect', isCorrect: false },
        { content: 'useFocusEffect', isCorrect: true },
        { content: 'useLayoutEffect', isCorrect: false },
        { content: 'useScreenEffect', isCorrect: false },
      ],
      duration: 20,
    },
  ],
};
