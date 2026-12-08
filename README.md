# Zadanie 5. Sprawdzian: co zostaje po zamknięciu

| Dana | Gdzie leży | Przeżywa zamknięcie? | Czy tak ma być? |
| :--- | :--- | :--- | :--- |
| zgoda na regulamin | `AsyncStorage` | Tak | Tak — regulamin ma wyświetlać się tylko przy pierwszym uruchomieniu aplikacji. |
| lista wyników | `AsyncStorage` | Tak | Tak — zapisane wyniki muszą pozostawać w pamięci urządzenia między uruchomieniami. |
| wynik właśnie zapisany | `AsyncStorage` | Tak | Tak — po kliknięciu zapisu wynik trafia na stałe do pamięci urządzenia i jest widoczny na liście wyników. |
| numer bieżącego pytania | `useState` | Nie | Tak — po zamknięciu aplikacji lub wyjściu z ekranu test powinien startować od początku. |
| punkty w trwającym teście | `useState` | Nie | Tak — punkty z nieukończonego podejścia są stanem ulotnym i zapisują się dopiero po zakończeniu testu. |
| pozycja przewinięcia listy | wewnętrzny stan `FlatList` | Nie | Tak — przy ponownym otwarciu aplikacji lista powinna zaczynać się od pierwszego elementu. |
