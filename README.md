# Zadanie 5. Sprawdzian: co zostaje po zamknięciu

| Dana | Gdzie leży | Przeżywa zamknięcie? | Czy tak ma być? |
| :--- | :--- | :--- | :--- |
| zgoda na regulamin | `AsyncStorage` | Tak | Tak — regulamin ma wyświetlać się tylko przy pierwszym uruchomieniu aplikacji. |
| lista wyników | `AsyncStorage` | Tak | Tak — zapisane wyniki muszą pozostawać w pamięci urządzenia między uruchomieniami. |
| wynik właśnie zapisany | `AsyncStorage` | Tak | Tak — po kliknięciu zapisu wynik trafia na stałe do pamięci urządzenia i jest widoczny na liście wyników. |
| numer bieżącego pytania | `useState` | Nie | Tak — po zamknięciu aplikacji lub wyjściu z ekranu test powinien startować od początku. |
| punkty w trwającym teście | `useState` | Nie | Tak — punkty z nieukończonego podejścia są stanem ulotnym i zapisują się dopiero po zakończeniu testu. |
| pozycja przewinięcia listy | wewnętrzny stan `FlatList` | Nie | Tak — przy ponownym otwarciu aplikacji lista powinna zaczynać się od pierwszego elementu. |

# Brak sieci: co widać i co jest możliwe

| Screen | What is visible with no network | Is anything still possible |
| :--- | :--- | :--- |
| home screen | Jeśli brak danych w pamięci: komunikat błędu i przycisk „Spróbuj ponownie” oraz przycisk „Results”. Jeśli lista była już pobrana: lista testów z pamięci (dopiero po ręcznym pull-to-refresh pojawia się banner błędu nad listą). | Tak — przejście do `Results`, ręczne odświeżenie oraz (gdy lista jest w pamięci) próba otwarcia testu. |
| drawer | Jeśli brak danych w pamięci: komunikat błędu i przycisk „Spróbuj ponownie” w sekcji `Tests`. Jeśli lista była już pobrana: lista testów z pamięci bez komunikatu błędu. | Tak — nawigacja po elementach drawera i próba otwarcia testu. |
| quiz screen | Przy wejściu bez sieci: komunikat błędu, przycisk „Spróbuj ponownie” i „Wróć do listy testów”. Jeśli sieć zniknie w trakcie testu: normalny ekran pytań (pytania są już w pamięci). | Tak, jeśli pytania zostały pobrane przed utratą sieci — można dokończyć quiz i przejść do ekranu wyniku. Jeśli nie — tylko ponowienie lub powrót. |
| results screen | Jeśli brak wyników w pamięci: komunikat błędu i przycisk „Spróbuj ponownie”. Jeśli wyniki były już pobrane: lista wyników (po powrocie na ekran lub pull-to-refresh pojawia się banner błędu nad listą). | Tak — przeglądanie wcześniej załadowanych wyników oraz ręczne odświeżenie. |
| score screen after a test | Przed zapisem: wynik, nazwa testu, pole na pseudonim i przyciski (bez błędu). Po próbie zapisu: komunikat „Zapisano na urządzeniu, ale nie udało się wysłać wyniku na serwer.” i przycisk „Zapisano na urządzeniu”. | Tak — zapisanie wyniku lokalnie w `AsyncStorage` oraz powrót do listy testów („Wróć do listy testów”). |

